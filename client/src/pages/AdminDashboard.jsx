import React, { useState, useEffect } from 'react';
import { 
  Users, Trash2, UserCog, AlertCircle, Lock, Unlock, KeyRound, 
  Search, Activity, ShieldAlert, CheckCircle2, History, 
  Laptop, Smartphone, Globe, Ban, RotateCcw, Calendar, LogIn 
} from 'lucide-react';
import api from '../services/api';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('users'); // 'users', 'logs', or 'logins'
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loginHistory, setLoginHistory] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null); // Track which user is being updated
  const [error, setError] = useState(null);
  
  // Modal states
  const [resetModal, setResetModal] = useState({ isOpen: false, userId: null, newPassword: '' });

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  useEffect(() => {
    // Debounce search
    const delayDebounceFn = setTimeout(() => {
      if (activeTab === 'users') {
        fetchUsers(searchQuery);
      }
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'users') {
         await Promise.all([fetchStats(), fetchUsers()]);
      } else if (activeTab === 'logs') {
         await fetchLogs();
      } else if (activeTab === 'logins') {
         await fetchLogins();
      }
    } catch (err) {
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    const res = await api.get('/admin/stats');
    setStats(res.data.data);
  };

  const fetchUsers = async (query = '') => {
    const res = await api.get(`/admin/users${query ? `?search=${query}` : ''}`);
    setUsers(res.data.data);
  };

  const fetchLogs = async () => {
    const res = await api.get('/admin/logs');
    setLogs(res.data.data);
  };

  const fetchLogins = async () => {
    const res = await api.get('/admin/logins');
    setLoginHistory(res.data.data);
  };

  const handleAction = async (userId, callback, confirmMsg = null) => {
    if (confirmMsg && !window.confirm(confirmMsg)) return;
    
    setActionLoading(userId);
    try {
      await callback();
      fetchUsers(searchQuery);
      fetchStats();
    } catch (err) {
      alert(err.response?.data?.error || 'Action failed');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRoleUpdate = (id, currentRole) => {
    handleAction(id, () => {
      const newRole = currentRole === 'admin' ? 'user' : 'admin';
      return api.put(`/admin/users/${id}/role`, { role: newRole });
    });
  };

  const handleToggleLock = (id) => {
    handleAction(id, () => api.put(`/admin/users/${id}/lock`));
  };

  const handleToggleStatus = (id, currentStatus) => {
    const action = currentStatus === 'Active' ? 'block' : 'unblock';
    handleAction(id, () => api.put(`/admin/users/${id}/status`), `Are you sure you want to ${action} this user?`);
  };

  const handleResetAttempts = (id) => {
    handleAction(id, () => api.put(`/admin/users/${id}/reset-attempts`), 'Reset failed login attempts for this user?');
  };

  const handleDelete = (id) => {
    handleAction(id, () => api.delete(`/admin/users/${id}`), 'Are you sure you want to permanently delete this user? This action cannot be undone.');
  };

  const submitResetPassword = async () => {
    if (!resetModal.newPassword || resetModal.newPassword.length < 6) return alert('Password must be 6+ chars');
    try {
      await api.put(`/admin/users/${resetModal.userId}/reset-password`, { password: resetModal.newPassword });
      alert('Password reset successfully');
      setResetModal({ isOpen: false, userId: null, newPassword: '' });
      fetchUsers(searchQuery);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to reset password');
    }
  }

  const getDeviceIcon = (device) => {
    switch (device?.toLowerCase()) {
      case 'mobile': return <Smartphone className="h-4 w-4" />;
      case 'desktop': return <Laptop className="h-4 w-4" />;
      default: return <Laptop className="h-4 w-4" />;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(dateString));
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">Admin Management</h1>
          <p className="text-slate-400">Total system overview and user regulation</p>
        </div>
        <div className="bg-[#1E293B] border border-[#334155] rounded-xl flex items-center p-1">
           <button 
             onClick={() => setActiveTab('users')}
             className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'users' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
           >
             User Control
           </button>
           <button 
             onClick={() => setActiveTab('logins')}
             className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'logins' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
           >
             Logins
           </button>
           <button 
             onClick={() => setActiveTab('logs')}
             className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'logs' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
           >
             Audit
           </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-500 px-4 py-3 rounded-xl mb-6 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Content */}
      {activeTab === 'users' && !loading && stats && (
        <>
          {/* Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            <div className="glass p-5 rounded-2xl border-l-4 border-indigo-500 hover:scale-[1.02] transition-transform">
              <p className="text-slate-400 text-sm font-medium mb-1">Total Users</p>
              <h3 className="text-3xl font-bold text-white">{stats.totalUsers}</h3>
            </div>
            <div className="glass p-5 rounded-2xl border-l-4 border-emerald-500 hover:scale-[1.02] transition-transform">
              <p className="text-slate-400 text-sm font-medium mb-1">Active Accounts</p>
              <h3 className="text-3xl font-bold text-white">{stats.activeUsers}</h3>
            </div>
            <div className="glass p-5 rounded-2xl border-l-4 border-orange-500 hover:scale-[1.02] transition-transform">
              <p className="text-slate-400 text-sm font-medium mb-1">Failed Attempts</p>
              <h3 className="text-3xl font-bold text-white">{stats.totalFailedAttempts}</h3>
            </div>
            <div className="glass p-5 rounded-2xl border-l-4 border-red-500 hover:scale-[1.02] transition-transform">
              <p className="text-slate-400 text-sm font-medium mb-1">Locked Users</p>
              <h3 className="text-3xl font-bold text-white">{stats.lockedUsers}</h3>
            </div>
            <div className="glass p-5 rounded-2xl border-l-4 border-blue-500 hover:scale-[1.02] transition-transform">
              <p className="text-slate-400 text-sm font-medium mb-1">7D Growth</p>
              <h3 className="text-3xl font-bold text-white">{stats.recentRegistrations}</h3>
            </div>
          </div>

          {/* User Table Header/Search */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-4">
             <h2 className="text-xl font-bold text-white">System Users</h2>
             <div className="relative w-full sm:w-72">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-slate-500" />
                </div>
                <input
                  type="text"
                  placeholder="Search name or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#0F172A] border border-[#334155] rounded-xl pl-10 pr-4 py-2 text-sm text-[#F8FAFC] focus:outline-none focus:ring-1 focus:ring-[#4F46E5] transition-all"
                />
             </div>
          </div>

          {/* Table */}
          <div className="glass rounded-xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#0F172A]/80 text-slate-400 border-b border-[#334155]">
                  <tr>
                    <th className="px-6 py-4 font-medium whitespace-nowrap">User Details</th>
                    <th className="px-6 py-4 font-medium whitespace-nowrap text-center">Status</th>
                    <th className="px-6 py-4 font-medium whitespace-nowrap">Account Info</th>
                    <th className="px-6 py-4 font-medium whitespace-nowrap">Engagement</th>
                    <th className="px-6 py-4 font-medium text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#334155]">
                  {users.length === 0 ? (
                      <tr><td colSpan="5" className="text-center py-12 text-slate-500">No users found matching your search</td></tr>
                  ) : users.map((u) => (
                    <tr key={u._id} className={`hover:bg-[#334155]/30 transition-colors ${actionLoading === u._id ? 'opacity-50 pointer-events-none' : ''}`}>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`h-10 w-10 rounded-xl flex items-center justify-center font-bold text-lg ${u.accountStatus === 'Blocked' ? 'bg-red-500/10 text-red-500' : 'bg-indigo-500/10 text-indigo-400'}`}>
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-white">{u.name}</p>
                            <p className="text-xs text-slate-400">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex flex-col items-center gap-1.5">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${u.accountStatus === 'Blocked' ? 'bg-red-500/10 text-red-500 border-red-500/20' : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'}`}>
                            {u.accountStatus}
                          </span>
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${u.role === 'admin' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' : 'bg-slate-500/10 text-slate-400 border-slate-500/20'}`}>
                            {u.role.toUpperCase()}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2 text-xs text-slate-300">
                             <Calendar className="h-3 w-3 text-indigo-400" />
                             <span>Joined: {new Date(u.createdAt).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-300">
                             <LogIn className="h-3 w-3 text-indigo-400" />
                             <span>Last: {formatDate(u.lastLogin)}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                         <div className="space-y-1.5">
                            <div className="flex items-center gap-2 text-xs text-slate-300">
                               <Activity className="h-3 w-3 text-emerald-400" />
                               <span className="font-medium text-white">{u.activityCount} logins</span>
                            </div>
                            {u.isLocked ? (
                               <span className="text-[10px] font-medium text-red-400 flex items-center gap-1">
                                 <Lock className="h-3 w-3" /> Locked: {new Date(u.lockUntil).toLocaleTimeString()}
                               </span>
                            ) : (
                               u.failedAttempts > 0 && 
                               <span className="text-[10px] font-medium text-orange-400 flex items-center gap-1">
                                 <AlertCircle className="h-3 w-3" /> {u.failedAttempts} Failed Attempts
                               </span>
                            )}
                         </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <div className="flex bg-[#0F172A] rounded-lg border border-[#334155] p-0.5">
                            <button 
                              onClick={() => handleToggleStatus(u._id, u.accountStatus)}
                              className={`p-1.5 rounded transition-all ${u.accountStatus === 'Blocked' ? 'text-emerald-500 hover:bg-emerald-500/10' : 'text-red-500 hover:bg-red-500/10'}`}
                              title={u.accountStatus === 'Blocked' ? "Unblock Account" : "Block Account"}
                            >
                              {u.accountStatus === 'Blocked' ? <Unlock className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
                            </button>
                            <button 
                              onClick={() => handleToggleLock(u._id)}
                              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded transition-all"
                              title={u.isLocked ? "Unlock Security" : "Force Lock Account"}
                            >
                              {u.isLocked ? <Unlock className="h-4 w-4 text-emerald-400" /> : <Lock className="h-4 w-4" />}
                            </button>
                            <button 
                              onClick={() => handleResetAttempts(u._id)}
                              className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-400/10 rounded transition-all"
                              title="Reset Login Attempts"
                            >
                              <RotateCcw className="h-4 w-4" />
                            </button>
                          </div>
                          
                          <div className="flex bg-[#0F172A] rounded-lg border border-[#334155] p-0.5">
                            <button 
                              onClick={() => setResetModal({ isOpen: true, userId: u._id, newPassword: '' })}
                              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded transition-all"
                              title="Force password Reset"
                            >
                              <KeyRound className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => handleRoleUpdate(u._id, u.role)}
                              className="p-1.5 text-slate-400 hover:text-purple-400 hover:bg-purple-400/10 rounded transition-all"
                              title="Modify Role"
                            >
                              <UserCog className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => handleDelete(u._id)}
                              className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded transition-all"
                              title="Permanently Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Global Login History View */}
      {activeTab === 'logins' && !loading && (
          <div className="glass rounded-xl p-6">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <History className="text-blue-400 h-5 w-5" /> 
                Recent User Login History
            </h2>
            <div className="space-y-4">
               {loginHistory.length === 0 ? <p className="text-slate-500 text-center py-8">No login activity recorded.</p> :
                  loginHistory.map((item, i) => (
                   <div key={i} className="flex flex-col sm:flex-row sm:items-center gap-4 border-b border-slate-700/50 pb-4 last:border-0 last:pb-0 hover:bg-slate-800/10 transition-colors p-2 rounded-lg">
                      <div className="h-10 w-10 shrink-0 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-indigo-400">
                         {getDeviceIcon(item.device)}
                      </div>
                      <div className="flex-grow">
                         <div className="flex items-center gap-2">
                            <span className="text-white font-medium">{item.userName}</span>
                            <span className="text-slate-500 text-xs">{item.userEmail}</span>
                         </div>
                         <div className="flex items-center gap-4 text-xs text-slate-500 mt-0.5">
                            <span className="flex items-center gap-1">
                               {item.browser} on {item.os}
                            </span>
                            <span className="flex items-center gap-1">
                               <Globe className="h-3 w-3" /> {item.ip}
                            </span>
                         </div>
                      </div>
                      <div className="sm:ml-auto text-xs text-slate-400 font-medium whitespace-nowrap bg-slate-800/50 px-2 py-1 rounded">
                          {formatDate(item.timestamp)}
                      </div>
                   </div>
               ))}
            </div>
          </div>
      )}

      {/* Audit Logs View */}
      {activeTab === 'logs' && !loading && (
          <div className="glass rounded-xl p-6">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <ShieldAlert className="text-indigo-400 h-5 w-5" /> 
                System Audit Trail (Admin Actions)
            </h2>
            <div className="space-y-4">
               {logs.length === 0 ? <p className="text-slate-500 text-center py-8">No admin logs generated yet.</p> :
                  logs.map(log => (
                   <div key={log._id} className="flex flex-col sm:flex-row sm:items-center gap-4 border-b border-slate-700/50 pb-4 last:border-0 last:pb-0 p-2">
                      <div className="px-3 py-1 bg-[#0F172A] border border-slate-700 rounded-lg text-[10px] font-mono text-indigo-300 whitespace-nowrap uppercase">
                         {log.action.replace('_', ' ')}
                      </div>
                      <div className="text-sm">
                         <span className="text-slate-300 font-medium">{log.adminName}</span>
                         <span className="text-slate-500 mx-2">modified</span>
                         <span className="text-slate-300 font-medium">{log.targetUserEmail}</span>
                         {log.details && <p className="text-xs text-slate-500 mt-1 italic">{log.details}</p>}
                      </div>
                      <div className="sm:ml-auto text-xs text-slate-400 whitespace-nowrap">
                          {formatDate(log.createdAt)}
                      </div>
                   </div>
               ))}
            </div>
          </div>
      )}

      {/* Reset Password Modal */}
      {resetModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
           <div className="glass w-full max-w-sm rounded-2xl p-6 border border-slate-700">
              <h3 className="text-lg font-bold text-white mb-2">Force reset password</h3>
              <p className="text-sm text-slate-400 mb-4">Enter a new secure password for this account. This will take effect immediately.</p>
              <input 
                 autoFocus
                 type="password"
                 placeholder="New password (min 6 chars)"
                 className="w-full bg-[#0F172A] border border-[#334155] rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-4"
                 value={resetModal.newPassword}
                 onChange={e => setResetModal({...resetModal, newPassword: e.target.value})}
              />
              <div className="flex gap-2 justify-end">
                 <button 
                   onClick={() => setResetModal({ isOpen: false, userId: null, newPassword: '' })}
                   className="px-4 py-2 text-sm text-slate-300 hover:text-white transition-colors"
                 >Cancel</button>
                 <button 
                   onClick={submitResetPassword}
                   className="px-4 py-2 text-sm bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium shadow-lg shadow-indigo-500/20 transition-all active:scale-95"
                 >Confirm Change</button>
              </div>
           </div>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;
