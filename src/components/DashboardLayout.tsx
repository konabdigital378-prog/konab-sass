import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  School, 
  Trophy, 
  LogOut, 
  Settings,
  Menu,
  X,
  PlusCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SidebarItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
  key?: React.Key;
}

const SidebarItem = ({ icon, label, active, onClick }: SidebarItemProps) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
      active 
        ? 'bg-emerald-600 text-white' 
        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
    }`}
  >
    {icon}
    <span className="font-medium">{label}</span>
  </button>
);

export const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const menuItems = [
    { label: 'Tableau de bord', icon: <LayoutDashboard size={20} />, roles: ['SUPER_ADMIN', 'UNIVERSITY_ADMIN', 'CLUB_ADMIN', 'MEMBER'] },
    { label: 'Universités', icon: <School size={20} />, roles: ['SUPER_ADMIN'] },
    { label: 'Clubs', icon: <PlusCircle size={20} />, roles: ['SUPER_ADMIN', 'UNIVERSITY_ADMIN'] },
    { label: 'Membres', icon: <Users size={20} />, roles: ['CLUB_ADMIN', 'UNIVERSITY_ADMIN'] },
    { label: 'Événements', icon: <Trophy size={20} />, roles: ['CLUB_ADMIN', 'MEMBER'] },
    { label: 'Paramètres', icon: <Settings size={20} />, roles: ['SUPER_ADMIN', 'UNIVERSITY_ADMIN', 'CLUB_ADMIN', 'MEMBER'] },
  ];

  const filteredItems = menuItems.filter(item => user && item.roles.includes(user.role));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 border-r border-slate-800 p-6">
        <div className="mb-10 flex items-center space-x-2">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center font-bold text-white">F</div>
          <h1 className="text-xl font-bold tracking-tight">Faso Coder</h1>
        </div>

        <nav className="flex-1 space-y-2">
          {filteredItems.map((item, idx) => (
            <SidebarItem key={idx} icon={item.icon} label={item.label} active={idx === 0} />
          ))}
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-800">
          <div className="flex items-center space-x-3 mb-6 px-2">
            <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-sm font-bold">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate">{user?.firstName} {user?.lastName}</p>
              <p className="text-xs text-slate-500 truncate">{user?.role.replace('_', ' ')}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-400 hover:bg-red-400/10 transition-colors"
          >
            <LogOut size={20} />
            <span className="font-medium">Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-slate-900 border-bottom border-slate-800 flex items-center justify-between px-6 z-50">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center font-bold text-white">F</div>
          <span className="font-bold">Faso Coder</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: -100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            className="md:hidden fixed inset-0 bg-slate-900 z-40 pt-20 px-6"
          >
            <nav className="space-y-4">
              {filteredItems.map((item, idx) => (
                <SidebarItem key={idx} icon={item.icon} label={item.label} active={idx === 0} onClick={() => setIsMobileMenuOpen(false)} />
              ))}
              <button
                onClick={logout}
                className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-400"
              >
                <LogOut size={20} />
                <span className="font-medium">Déconnexion</span>
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 mt-16 md:mt-0 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
};
