import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { db, collection, onSnapshot, query, orderBy, updateDoc, doc, getDocs } from '../firebase';
import { Donation, UserProfile } from '../types';
import { motion } from 'motion/react';
import { Users, Truck, Package, Activity, Search, Filter, MoreVertical, CheckCircle2 } from 'lucide-react';
import { formatDate } from '../lib/utils';

export default function AdminDashboard() {
  const location = useLocation();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'overview' | 'users'>(
    location.pathname.includes('/admin/users') ? 'users' : 'overview'
  );

  useEffect(() => {
    if (location.pathname.includes('/admin/users')) {
      setView('users');
    } else {
      setView('overview');
    }
  }, [location.pathname]);

  useEffect(() => {
    const qDonations = query(collection(db, 'donations'), orderBy('createdAt', 'desc'));
    const qUsers = query(collection(db, 'users'));

    const unsubDonations = onSnapshot(qDonations, (snapshot) => {
      setDonations(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Donation)));
    });

    const unsubUsers = onSnapshot(qUsers, (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ ...doc.data() } as UserProfile)));
      setLoading(false);
    });

    return () => {
      unsubDonations();
      unsubUsers();
    };
  }, []);

  const updateUserRole = async (uid: string, role: string) => {
    try {
      await updateDoc(doc(db, 'users', uid), { role });
    } catch (error) {
      console.error("Error updating user role:", error);
    }
  };

  const stats = [
    { label: 'Total Users', value: users.length, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50' },
    { label: 'Active Donations', value: donations.filter(d => d.status !== 'delivered').length, icon: Package, color: 'text-orange-500', bg: 'bg-orange-50' },
    { label: 'Completed', value: donations.filter(d => d.status === 'delivered').length, icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-50' },
    { label: 'System Health', value: '98%', icon: Activity, color: 'text-primary', bg: 'bg-primary/10' },
  ];

  if (view === 'users') {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-display font-bold text-slate-900">User Management</h2>
          <button onClick={() => setView('overview')} className="btn-secondary px-6 py-2">Back to Overview</button>
        </div>

        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Joined</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.uid} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={u.photoURL || `https://ui-avatars.com/api/?name=${u.name}`} className="w-8 h-8 rounded-full" alt="" />
                        <span className="font-bold text-slate-900">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">{u.email}</td>
                    <td className="px-6 py-4">
                      <select 
                        value={u.role}
                        onChange={(e) => updateUserRole(u.uid, e.target.value)}
                        className="bg-slate-50 border border-slate-100 rounded-lg px-2 py-1 text-xs font-bold capitalize"
                      >
                        <option value="donor">Donor</option>
                        <option value="ngo">NGO</option>
                        <option value="driver">Driver</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-50">{formatDate(u.createdAt)}</td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-red-500 hover:underline text-xs font-bold">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center", stat.bg, stat.color)}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">{stat.label}</p>
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Recent Activity Table */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-900">System Activity</h3>
            <div className="flex gap-2">
              <button className="p-2 hover:bg-slate-50 rounded-lg text-slate-400"><Search size={20} /></button>
              <button className="p-2 hover:bg-slate-50 rounded-lg text-slate-400"><Filter size={20} /></button>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Item</th>
                  <th className="px-6 py-4">Donor</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {donations.slice(0, 10).map((donation) => (
                  <tr key={donation.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900 capitalize">{donation.items}</p>
                      <p className="text-xs text-slate-500">{donation.type}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {users.find(u => u.uid === donation.donorId)?.name || 'Unknown'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-3 py-1 rounded-full text-[10px] font-bold uppercase",
                        donation.status === 'delivered' ? "bg-green-100 text-green-600" :
                        donation.status === 'pending' ? "bg-yellow-100 text-yellow-600" :
                        "bg-blue-100 text-blue-600"
                      )}>
                        {donation.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {formatDate(donation.createdAt)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-400">
                        <MoreVertical size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* User Management Quick View */}
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="text-xl font-bold text-slate-900 mb-6">Recent Users</h3>
            <div className="space-y-6">
              {users.slice(0, 5).map((user) => (
                <div key={user.uid} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img 
                      src={user.photoURL || `https://ui-avatars.com/api/?name=${user.name}`} 
                      className="w-10 h-10 rounded-full border border-slate-100"
                      alt=""
                    />
                    <div>
                      <p className="text-sm font-bold text-slate-900">{user.name}</p>
                      <p className="text-xs text-slate-500 capitalize">{user.role}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setView('users')}
                    className="text-xs font-bold text-primary hover:underline"
                  >
                    Manage
                  </button>
                </div>
              ))}
            </div>
            <button 
              onClick={() => setView('users')}
              className="w-full mt-8 btn-secondary py-2 text-sm"
            >
              View All Users
            </button>
          </div>

          <div className="bg-primary p-8 rounded-3xl text-white space-y-4">
            <h4 className="text-xl font-bold">Driver Assignment</h4>
            <p className="text-primary-foreground/80 text-sm leading-relaxed">
              There are {donations.filter(d => d.status === 'assigned' && !d.driverId).length} donations waiting for driver assignment.
            </p>
            <button className="w-full bg-white text-primary py-3 rounded-xl font-bold text-sm hover:bg-slate-50 transition-colors">
              Assign Drivers Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import { cn } from '../lib/utils';
