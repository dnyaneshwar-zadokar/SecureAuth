import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { ShieldCheck, User, Activity, Lock, Laptop, Smartphone, Globe } from 'lucide-react';

const Dashboard = () => {
  const { user } = useContext(AuthContext);

  const getDeviceIcon = (device) => {
    switch (device.toLowerCase()) {
      case 'mobile':
        return <Smartphone className="h-5 w-5" />;
      case 'desktop':
      default:
        return <Laptop className="h-5 w-5" />;
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
            Dashboard
          </h1>
          <p className="text-slate-400">Welcome back, {user?.name}. Here is your account overview.</p>
        </div>
        <div className="bg-[#1E293B] border border-[#334155] rounded-xl px-4 py-2 flex items-center gap-3 w-fit">
          <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse"></div>
          <span className="text-sm font-medium text-slate-300">System Secure</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass p-6 rounded-2xl relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 h-24 w-24 bg-indigo-500/10 rounded-full group-hover:bg-indigo-500/20 transition-colors"></div>
          <User className="h-8 w-8 text-indigo-400 mb-4" />
          <p className="text-slate-400 text-sm font-medium">Account Role</p>
          <div className="flex items-center gap-2 mt-1">
            <h3 className="text-2xl font-bold text-white capitalize">{user?.role}</h3>
            {user?.role === 'admin' && <ShieldCheck className="h-5 w-5 text-emerald-400" />}
          </div>
        </div>

        <div className="glass p-6 rounded-2xl relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 h-24 w-24 bg-blue-500/10 rounded-full group-hover:bg-blue-500/20 transition-colors"></div>
          <Lock className="h-8 w-8 text-blue-400 mb-4" />
          <p className="text-slate-400 text-sm font-medium">Security Level</p>
          <h3 className="text-2xl font-bold text-white mt-1">Strictest (Dual Tokens)</h3>
        </div>

        <div className="glass p-6 rounded-2xl relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 h-24 w-24 bg-purple-500/10 rounded-full group-hover:bg-purple-500/20 transition-colors"></div>
          <Activity className="h-8 w-8 text-purple-400 mb-4" />
          <p className="text-slate-400 text-sm font-medium">Session Status</p>
          <h3 className="text-2xl font-bold text-white mt-1">Active</h3>
        </div>
      </div>

      <div className="glass p-8 rounded-2xl mt-8">
        <h2 className="text-xl font-bold text-white mb-6">Device & Login History</h2>
        {(!user?.loginHistory || user.loginHistory.length === 0) ? (
            <p className="text-slate-400">No login history recorded yet.</p>
        ) : (
            <div className="space-y-4">
            {[...(user?.loginHistory || [])].reverse().map((historyItem, i) => (
                <div key={i} className={`flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl bg-[#0F172A] border ${i === 0 ? 'border-indigo-500/50' : 'border-[#334155]'}`}>
                <div className={`h-12 w-12 shrink-0 rounded-full flex items-center justify-center ${i === 0 ? 'bg-indigo-500/20 text-indigo-400' : 'bg-slate-800 text-slate-400'}`}>
                    {getDeviceIcon(historyItem.device || 'Desktop')}
                </div>
                <div className="flex-grow">
                    <div className="flex flex-col sm:flex-row py-1 sm:items-center gap-2 mb-1">
                       <p className="text-white font-medium flex items-center gap-1.5">
                           {historyItem.browser} on {historyItem.os}
                       </p>
                       {i === 0 && <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-indigo-500/20 text-indigo-400 w-fit">Current Session</span>}
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-400">
                      <span className="flex items-center gap-1"><Globe className="h-3 w-3"/> IP: {historyItem.ip}</span>
                      <span>Device: {historyItem.device || 'Unknown'}</span>
                    </div>
                </div>
                <div className="mt-2 sm:mt-0 sm:ml-auto text-sm text-slate-500 font-medium whitespace-nowrap bg-slate-800/50 px-3 py-1.5 rounded-lg w-fit">
                    {new Date(historyItem.timestamp).toLocaleString()}
                </div>
                </div>
            ))}
            </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
