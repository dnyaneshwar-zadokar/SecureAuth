import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ShieldCheck, LogOut, User, LayoutDashboard, Settings } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-[#1E293B] border-b border-[#334155] shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 text-white hover:opacity-80 transition-opacity">
            <ShieldCheck className="h-8 w-8 text-indigo-500" />
            <span className="text-xl font-bold tracking-tight">SecureAuth</span>
          </Link>

          <div className="flex items-center gap-4">
            {user ? (
              <>
                <Link to="/dashboard" className="text-slate-300 hover:text-white transition-colors flex items-center gap-1.5 text-sm font-medium">
                  <LayoutDashboard className="h-4 w-4" />
                  <span className="hidden sm:inline">Dashboard</span>
                </Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className="text-slate-300 hover:text-white transition-colors flex items-center gap-1.5 text-sm font-medium">
                    <Settings className="h-4 w-4" />
                    <span className="hidden sm:inline">Admin</span>
                  </Link>
                )}
                <div className="h-6 w-px bg-slate-700 mx-2"></div>
                <div className="flex items-center gap-3">
                  <Link to="/profile" className="flex items-center justify-center h-8 w-8 rounded-full bg-slate-800 border border-slate-700 text-indigo-400 hover:bg-slate-700 transition">
                    <User className="h-4 w-4" />
                  </Link>
                  <button onClick={handleLogout} className="text-slate-400 hover:text-red-400 transition-colors flex items-center gap-1.5">
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="text-slate-300 hover:text-white text-sm font-medium transition-colors">
                  Sign In
                </Link>
                <Link to="/register" className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg shadow-md shadow-indigo-900/20 transition-all active:scale-95">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
