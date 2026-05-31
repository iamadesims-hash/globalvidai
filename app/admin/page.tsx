'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { Users, Video, DollarSign, Shield, Ban, Edit3 } from 'lucide-react';

const supabase = createClient();

export default function AdminPanel() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalGenerations: 0,
    totalRevenue: 0,
    activePro: 0,
  });
  const [users, setUsers] = useState<any[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    const { count: userCount } = await supabase.from('profiles').select('*', { count: 'exact' });
    const { count: genCount } = await supabase.from('generations').select('*', { count: 'exact' });
    const { count: proCount } = await supabase.from('profiles').select('*', { count: 'exact' }).eq('subscription_tier', 'pro');

    setStats({
      totalUsers: userCount || 0,
      totalGenerations: genCount || 0,
      totalRevenue: 245000,
      activePro: proCount || 0,
    });

    const { data: allUsers } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    setUsers(allUsers || []);
    setFilteredUsers(allUsers || []);
    setLoading(false);
  };

  // Search & Filter
  useEffect(() => {
    let result = [...users];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(user => 
        user.full_name?.toLowerCase().includes(term) ||
        user.business_type?.toLowerCase().includes(term)
      );
    }

    if (filterRole !== 'all') {
      result = result.filter(user => user.role === filterRole);
    }

    setFilteredUsers(result);
  }, [searchTerm, filterRole, users]);

  const toggleSuspension = async (userId: string, currentStatus: boolean) => {
    const newStatus = !currentStatus;
    const { error } = await supabase
      .from('profiles')
      .update({ 
        is_suspended: newStatus,
        suspension_reason: newStatus ? "Admin suspended" : null 
      })
      .eq('id', userId);

    if (error) alert("Failed to update status");
    else {
      alert(newStatus ? "User suspended" : "User unsuspended");
      fetchAdminData();
    }
  };

  const updateUserRole = async (userId: string, newRole: string) => {
    await supabase.from('profiles').update({ role: newRole }).eq('id', userId);
    alert(`Role updated to ${newRole}`);
    fetchAdminData();
  };

  if (loading) return <div className="p-20 text-center">Loading Admin Panel...</div>;

  return (
    <div className="min-h-screen bg-zinc-950 p-8 text-white">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-5xl font-bold mb-2">Admin Panel</h1>
        <p className="text-zinc-400 mb-12">User Management & Platform Control</p>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-zinc-900 rounded-3xl p-8">
            <Users className="w-10 h-10 text-violet-400 mb-4" />
            <p className="text-5xl font-bold">{stats.totalUsers}</p>
            <p className="text-zinc-400">Total Users</p>
          </div>
          <div className="bg-zinc-900 rounded-3xl p-8">
            <Video className="w-10 h-10 text-fuchsia-400 mb-4" />
            <p className="text-5xl font-bold">{stats.totalGenerations}</p>
            <p className="text-zinc-400">Videos Generated</p>
          </div>
          <div className="bg-zinc-900 rounded-3xl p-8">
            <DollarSign className="w-10 h-10 text-emerald-400 mb-4" />
            <p className="text-5xl font-bold">₦{stats.totalRevenue.toLocaleString()}</p>
            <p className="text-zinc-400">Total Revenue</p>
          </div>
          <div className="bg-zinc-900 rounded-3xl p-8">
            <Shield className="w-10 h-10 text-amber-400 mb-4" />
            <p className="text-5xl font-bold">{stats.activePro}</p>
            <p className="text-zinc-400">Pro Users</p>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="flex gap-4 mb-8">
          <input
            type="text"
            placeholder="Search by name or business..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 bg-zinc-900 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none"
          />
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="bg-zinc-900 border border-white/10 rounded-2xl px-6 py-4"
          >
            <option value="all">All Roles</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        {/* User Management Table */}
        <div className="bg-zinc-900 rounded-3xl p-8">
          <h2 className="text-2xl font-semibold mb-6">User Management ({filteredUsers.length})</h2>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10 text-left">
                  <th className="p-6">User</th>
                  <th className="p-6">Business</th>
                  <th className="p-6">Role</th>
                  <th className="p-6">Tier</th>
                  <th className="p-6">Credits</th>
                  <th className="p-6">Status</th>
                  <th className="p-6">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="border-b border-white/10 hover:bg-zinc-950/50">
                    <td className="p-6 font-medium">{user.full_name}</td>
                    <td className="p-6 text-zinc-400">{user.business_type || '—'}</td>
                    <td className="p-6">
                      <select
                        value={user.role || 'user'}
                        onChange={(e) => updateUserRole(user.id, e.target.value)}
                        className="bg-zinc-800 border border-white/20 rounded-xl px-4 py-2 text-sm"
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="p-6 capitalize">{user.subscription_tier}</td>
                    <td className="p-6 font-mono">{user.credits || 0}</td>
                    <td className="p-6">
                      <span className={`px-4 py-1 rounded-full text-xs ${user.is_suspended ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                        {user.is_suspended ? 'Suspended' : 'Active'}
                      </span>
                    </td>
                    <td className="p-6 flex gap-3">
                      <button
                        onClick={() => toggleSuspension(user.id, user.is_suspended)}
                        className={`px-4 py-2 rounded-xl text-sm flex items-center gap-2 ${user.is_suspended ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}
                      >
                        {user.is_suspended ? 'Unsuspend' : 'Suspend'}
                      </button>
                      <button className="text-violet-400 hover:text-violet-300">View Details</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}