import { ReactNode, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  PackagePlus, 
  History, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  Leaf,
  Users,
  Truck,
  Building2,
  TrendingUp
} from 'lucide-react';
import { useAuth } from '../App';
import { auth, signOut } from '../firebase';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import ChatBot from './ChatBot';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleSignOut = async () => {
    await signOut(auth);
    navigate('/');
  };

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard', roles: ['donor', 'ngo', 'driver', 'admin'] },
    { icon: PackagePlus, label: 'Donate', path: '/dashboard/donate', roles: ['donor'] },
    { icon: History, label: 'My Donations', path: '/dashboard/history', roles: ['donor'] },
    { icon: Building2, label: 'NGO Portal', path: '/dashboard/ngo', roles: ['ngo'] },
    { icon: Truck, label: 'Pickups', path: '/dashboard/driver', roles: ['driver'] },
    { icon: Users, label: 'Manage Users', path: '/dashboard/admin/users', roles: ['admin'] },
    { icon: TrendingUp, label: 'Analytics', path: '/dashboard/analytics', roles: ['admin', 'ngo'] },
    { icon: Settings, label: 'Settings', path: '/dashboard/settings', roles: ['donor', 'ngo', 'driver', 'admin'] },
  ].filter(item => user && item.roles.includes(user.role));

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="bg-white border-right border-slate-200 flex flex-col fixed h-full z-50"
      >
        <div className="p-6 flex items-center justify-between">
          <div className={cn("flex items-center gap-2 overflow-hidden", !isSidebarOpen && "hidden")}>
            <Leaf className="text-primary shrink-0" size={28} />
            <span className="text-xl font-display font-bold text-slate-900 whitespace-nowrap">EcoRedistribute</span>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-500"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={cn(
                "w-full flex items-center gap-4 p-3 rounded-xl transition-all group",
                location.pathname === item.path 
                  ? "bg-primary text-white shadow-lg shadow-primary/20" 
                  : "text-slate-500 hover:bg-slate-50 hover:text-primary"
              )}
            >
              <item.icon size={22} className={cn("shrink-0", location.pathname === item.path ? "text-white" : "group-hover:text-primary")} />
              {isSidebarOpen && <span className="font-medium">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button
            onClick={handleSignOut}
            className={cn(
              "w-full flex items-center gap-4 p-3 rounded-xl text-red-500 hover:bg-red-50 transition-all",
              !isSidebarOpen && "justify-center"
            )}
          >
            <LogOut size={22} />
            {isSidebarOpen && <span className="font-medium">Sign Out</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className={cn(
        "flex-1 transition-all duration-300",
        isSidebarOpen ? "ml-[280px]" : "ml-[80px]"
      )}>
        <header className="h-20 bg-white border-bottom border-slate-100 flex items-center justify-between px-8 sticky top-0 z-40">
          <h2 className="text-2xl font-display font-bold text-slate-900">
            {navItems.find(i => i.path === location.pathname)?.label || 'Dashboard'}
          </h2>
          
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-slate-900">{user?.name}</p>
              <p className="text-xs text-slate-500 capitalize">{user?.role}</p>
            </div>
            <img 
              src={user?.photoURL || `https://ui-avatars.com/api/?name=${user?.name}`} 
              alt="Profile" 
              className="w-10 h-10 rounded-full border-2 border-primary/20"
              referrerPolicy="no-referrer"
            />
          </div>
        </header>

        <div className="p-8">
          {children}
        </div>
      </main>
      <ChatBot />
    </div>
  );
}

