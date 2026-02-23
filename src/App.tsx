import React, { useState } from 'react';
import { useAuth } from './contexts/AuthContext';
import { DashboardLayout } from './components/DashboardLayout';
import { 
  TrendingUp, 
  Users, 
  Calendar, 
  Award,
  ArrowRight,
  Download,
  QrCode,
  PlusCircle,
  Trophy
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';

const StatCard = ({ title, value, icon, trend, color }: any) => (
  <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-xl ${color} bg-opacity-10 text-${color.split('-')[1]}-500`}>
        {icon}
      </div>
      {trend && (
        <span className="text-emerald-500 text-xs font-medium flex items-center">
          <TrendingUp size={12} className="mr-1" /> {trend}
        </span>
      )}
    </div>
    <h3 className="text-slate-400 text-sm font-medium mb-1">{title}</h3>
    <p className="text-2xl font-bold">{value}</p>
  </div>
);

const data = [
  { name: 'Jan', members: 400 },
  { name: 'Feb', members: 600 },
  { name: 'Mar', members: 800 },
  { name: 'Apr', members: 1200 },
  { name: 'May', members: 1500 },
  { name: 'Jun', members: 1800 },
];

const LoginPage = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('admin@fasocoder.bf');
  const [password, setPassword] = useState('password');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.token) {
        login(data.token, data.user);
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center font-bold text-2xl text-white mx-auto mb-4 shadow-lg shadow-emerald-500/20">F</div>
          <h1 className="text-2xl font-bold">Bienvenue sur Faso Coder</h1>
          <p className="text-slate-400 mt-2">Gérez vos clubs universitaires avec excellence</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">Email professionnel</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              placeholder="nom@universite.bf"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">Mot de passe</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              placeholder="••••••••"
              required
            />
          </div>
          <button 
            type="submit"
            disabled={isLoading}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-emerald-600/20 disabled:opacity-50"
          >
            {isLoading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-slate-800 text-center">
          <p className="text-slate-500 text-sm">
            Vous n'avez pas de compte ? <a href="#" className="text-emerald-500 hover:underline">Inscrivez votre université</a>
          </p>
        </div>
      </div>
    </div>
  );
};

const MemberCard = ({ user }: { user: any }) => {
  const generatePDF = async () => {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: [85.6, 54] // Standard ID card size
    });

    const memberId = `FC-${Math.floor(100000 + Math.random() * 900000)}`;
    const qrData = await QRCode.toDataURL(JSON.stringify({ id: memberId, name: `${user.firstName} ${user.lastName}` }));

    // Background
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 85.6, 54, 'F');

    // Accent line
    doc.setDrawColor(16, 185, 129);
    doc.setLineWidth(2);
    doc.line(0, 5, 85.6, 5);

    // Text
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.text('FASO CODER', 10, 15);
    
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text('CARTE DE MEMBRE OFFICIELLE', 10, 20);

    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.text(`${user.firstName} ${user.lastName}`, 10, 32);
    
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(`ID: ${memberId}`, 10, 37);
    doc.text('Université Aube Nouvelle', 10, 42);

    // QR Code
    doc.addImage(qrData, 'PNG', 60, 25, 20, 20);

    doc.save(`carte-membre-${user.lastName}.pdf`);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-2xl mx-auto">
      <div className="flex flex-col md:flex-row items-center gap-8">
        <div className="w-32 h-32 rounded-full bg-emerald-500/10 border-4 border-emerald-500/20 flex items-center justify-center text-4xl font-bold text-emerald-500">
          {user.firstName[0]}{user.lastName[0]}
        </div>
        <div className="flex-1 text-center md:text-left">
          <h2 className="text-2xl font-bold mb-1">{user.firstName} {user.lastName}</h2>
          <p className="text-slate-400 mb-4">Membre Actif • Club Informatique</p>
          <div className="flex flex-wrap gap-3 justify-center md:justify-start">
            <button 
              onClick={generatePDF}
              className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              <Download size={16} />
              <span>Télécharger la carte</span>
            </button>
            <button className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
              <QrCode size={16} />
              <span>Afficher QR</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const { user, token, isLoading } = useAuth();

  const handleExportCSV = async () => {
    if (!user) return;
    
    try {
      // In a real app, we'd need to know which club the admin manages.
      // For this demo, we'll fetch the first club available to the user.
      const clubsRes = await fetch('/api/clubs', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const clubs = await clubsRes.json();
      
      if (clubs.length === 0) {
        alert("Aucun club trouvé pour l'exportation.");
        return;
      }

      const clubId = clubs[0].id;
      const res = await fetch(`/api/clubs/${clubId}/export-members`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Erreur lors de l'exportation");
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `membres_club_${clubId}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (isLoading) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-emerald-500">Chargement...</div>;

  if (!user) return <LoginPage />;

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <header className="mb-10">
          <h1 className="text-3xl font-bold mb-2">Bonjour, {user.firstName} 👋</h1>
          <p className="text-slate-400">Voici ce qui se passe dans votre communauté aujourd'hui.</p>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <StatCard 
            title="Membres totaux" 
            value="1,284" 
            icon={<Users size={24} />} 
            trend="+12% ce mois"
            color="bg-blue-500"
          />
          <StatCard 
            title="Événements à venir" 
            value="8" 
            icon={<Calendar size={24} />} 
            color="bg-emerald-500"
          />
          <StatCard 
            title="Points cumulés" 
            value="4,500" 
            icon={<Award size={24} />} 
            trend="+850 pts"
            color="bg-amber-500"
          />
          <StatCard 
            title="Clubs actifs" 
            value="12" 
            icon={<PlusCircle size={24} />} 
            color="bg-purple-500"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
          {/* Chart Section */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold">Croissance des membres</h3>
              <select className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1 text-sm focus:outline-none">
                <option>6 derniers mois</option>
                <option>Cette année</option>
              </select>
            </div>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorMembers" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                    itemStyle={{ color: '#10b981' }}
                  />
                  <Area type="monotone" dataKey="members" stroke="#10b981" fillOpacity={1} fill="url(#colorMembers)" strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
            <h3 className="text-lg font-bold mb-6">Activités récentes</h3>
            <div className="space-y-6">
              {[
                { title: 'Nouveau Hackathon', desc: 'HackFaso 2024 est ouvert !', time: 'Il y a 2h', icon: <Trophy size={16} />, color: 'text-amber-500' },
                { title: 'Adhésion validée', desc: 'Bienvenue à Moussa Traoré', time: 'Il y a 5h', icon: <Users size={16} />, color: 'text-blue-500' },
                { title: 'Nouveau cours', desc: 'Introduction à React Native', time: 'Hier', icon: <Calendar size={16} />, color: 'text-emerald-500' },
              ].map((item, i) => (
                <div key={i} className="flex space-x-4">
                  <div className={`mt-1 p-2 rounded-lg bg-slate-800 ${item.color}`}>
                    {item.icon}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold">{item.title}</h4>
                    <p className="text-xs text-slate-400 mt-1">{item.desc}</p>
                    <p className="text-[10px] text-slate-500 mt-1">{item.time}</p>
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full mt-8 flex items-center justify-center space-x-2 text-sm font-medium text-emerald-500 hover:text-emerald-400 transition-colors">
              <span>Voir tout</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>

        {/* Member Card Section (for Members) */}
        {user.role === 'MEMBER' && (
          <div className="mb-10">
            <h3 className="text-xl font-bold mb-6">Ma Carte de Membre</h3>
            <MemberCard user={user} />
          </div>
        )}

        {/* Quick Actions (for Admins) */}
        {user.role !== 'MEMBER' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-emerald-600/10 border border-emerald-600/20 p-6 rounded-2xl hover:bg-emerald-600/20 transition-colors cursor-pointer group">
              <h4 className="font-bold mb-2 flex items-center">
                Créer un événement <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
              </h4>
              <p className="text-sm text-slate-400">Lancez un nouveau hackathon ou atelier pour votre club.</p>
            </div>
            <div className="bg-blue-600/10 border border-blue-600/20 p-6 rounded-2xl hover:bg-blue-600/20 transition-colors cursor-pointer group">
              <h4 className="font-bold mb-2 flex items-center">
                Valider des membres <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
              </h4>
              <p className="text-sm text-slate-400">Vous avez 12 demandes d'adhésion en attente.</p>
            </div>
            <div 
              onClick={handleExportCSV}
              className="bg-purple-600/10 border border-purple-600/20 p-6 rounded-2xl hover:bg-purple-600/20 transition-colors cursor-pointer group"
            >
              <h4 className="font-bold mb-2 flex items-center">
                Exporter les données <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
              </h4>
              <p className="text-sm text-slate-400">Téléchargez la liste des membres au format CSV.</p>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
