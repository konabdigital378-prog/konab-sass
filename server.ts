import express from "express";
import { createServer as createViteServer } from "vite";
import cors from "cors";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import db, { initDb } from "./src/db.ts";
import path from "path";

const JWT_SECRET = process.env.JWT_SECRET || "faso-coder-secret-key";

async function startServer() {
  initDb();
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // --- Auth Middleware ---
  const authenticate = (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "Unauthorized" });
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
      next();
    } catch (err) {
      res.status(401).json({ error: "Invalid token" });
    }
  };

  const authorize = (roles: string[]) => (req: any, res: any, next: any) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Forbidden" });
    }
    next();
  };

  // --- Auth Routes ---
  app.post("/api/auth/register", async (req, res) => {
    const { email, password, firstName, lastName, role, universityId } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    try {
      const result = db.prepare(
        "INSERT INTO users (email, password, first_name, last_name, role, university_id) VALUES (?, ?, ?, ?, ?, ?)"
      ).run(email, hashedPassword, firstName, lastName, role || 'MEMBER', universityId);
      res.json({ id: result.lastInsertRowid });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    const user: any = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, universityId: user.university_id },
      JWT_SECRET,
      { expiresIn: "24h" }
    );
    res.json({ token, user: { id: user.id, email: user.email, role: user.role, firstName: user.first_name, lastName: user.last_name } });
  });

  // --- University Routes (Super Admin) ---
  app.get("/api/universities", authenticate, (req, res) => {
    const universities = db.prepare("SELECT * FROM universities").all();
    res.json(universities);
  });

  app.post("/api/universities", authenticate, authorize(['SUPER_ADMIN']), (req, res) => {
    const { name, slug, location } = req.body;
    const result = db.prepare("INSERT INTO universities (name, slug, location) VALUES (?, ?, ?)").run(name, slug, location);
    res.json({ id: result.lastInsertRowid });
  });

  // --- Club Routes ---
  app.get("/api/clubs", authenticate, (req: any, res) => {
    let clubs;
    if (req.user.role === 'SUPER_ADMIN') {
      clubs = db.prepare("SELECT * FROM clubs").all();
    } else {
      clubs = db.prepare("SELECT * FROM clubs WHERE university_id = ?").all(req.user.universityId);
    }
    res.json(clubs);
  });

  app.post("/api/clubs", authenticate, authorize(['SUPER_ADMIN', 'UNIVERSITY_ADMIN']), (req: any, res) => {
    const { name, description, universityId, adminId } = req.body;
    const targetUniId = req.user.role === 'SUPER_ADMIN' ? universityId : req.user.universityId;
    const result = db.prepare("INSERT INTO clubs (name, description, university_id, admin_id) VALUES (?, ?, ?, ?)")
      .run(name, description, targetUniId, adminId);
    res.json({ id: result.lastInsertRowid });
  });

  // --- Membership Routes ---
  app.post("/api/memberships/apply", authenticate, (req: any, res) => {
    const { clubId } = req.body;
    const result = db.prepare("INSERT INTO memberships (user_id, club_id) VALUES (?, ?)")
      .run(req.user.id, clubId);
    res.json({ id: result.lastInsertRowid });
  });

  app.get("/api/memberships/club/:clubId", authenticate, authorize(['CLUB_ADMIN', 'UNIVERSITY_ADMIN', 'SUPER_ADMIN']), (req, res) => {
    const memberships = db.prepare(`
      SELECT m.*, u.first_name, u.last_name, u.email 
      FROM memberships m 
      JOIN users u ON m.user_id = u.id 
      WHERE m.club_id = ?
    `).all(req.params.clubId);
    res.json(memberships);
  });

  app.patch("/api/memberships/:id/status", authenticate, authorize(['CLUB_ADMIN', 'UNIVERSITY_ADMIN']), (req, res) => {
    const { status } = req.body;
    const memberNumber = status === 'APPROVED' ? `FC-${Math.floor(100000 + Math.random() * 900000)}` : null;
    db.prepare("UPDATE memberships SET status = ?, member_number = ? WHERE id = ?")
      .run(status, memberNumber, req.params.id);
    res.json({ success: true, memberNumber });
  });

  // --- Export Members CSV ---
  app.get("/api/clubs/:clubId/export-members", authenticate, authorize(['CLUB_ADMIN', 'UNIVERSITY_ADMIN', 'SUPER_ADMIN']), (req: any, res) => {
    const { clubId } = req.params;
    
    // Security check: Club Admin can only export their own club
    if (req.user.role === 'CLUB_ADMIN') {
      const club: any = db.prepare("SELECT admin_id FROM clubs WHERE id = ?").get(clubId);
      if (!club || club.admin_id !== req.user.id) {
        return res.status(403).json({ error: "Forbidden: You are not the admin of this club" });
      }
    }

    const members = db.prepare(`
      SELECT u.first_name, u.last_name, u.email, m.member_number, m.status, m.joined_at
      FROM memberships m
      JOIN users u ON m.user_id = u.id
      WHERE m.club_id = ?
    `).all(clubId);

    if (members.length === 0) {
      return res.status(404).json({ error: "No members found for this club" });
    }

    const header = "Prénom,Nom,Email,Numéro Membre,Statut,Date Adhésion\n";
    const rows = members.map((m: any) => 
      `"${m.first_name}","${m.last_name}","${m.email}","${m.member_number || ''}","${m.status}","${m.joined_at}"`
    ).join("\n");

    const csvContent = header + rows;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=membres_club_${clubId}.csv`);
    res.status(200).send(csvContent);
  });

  // --- Stats Route ---
  app.get("/api/stats/national", authenticate, authorize(['SUPER_ADMIN']), (req, res) => {
    const stats = {
      totalUniversities: db.prepare("SELECT COUNT(*) as count FROM universities").get(),
      totalClubs: db.prepare("SELECT COUNT(*) as count FROM clubs").get(),
      totalMembers: db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'MEMBER'").get(),
      totalEvents: db.prepare("SELECT COUNT(*) as count FROM events").get(),
    };
    res.json(stats);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
