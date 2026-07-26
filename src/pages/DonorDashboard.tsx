import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { db, collection, query, where, orderBy, limit, onSnapshot } from '../firebase';
import { Donation, NGOProfile, EmergencyRequest } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Recycle, Wind, Clock, ArrowRight, Sparkles, AlertTriangle, MapPin, Truck, Medal, RefreshCw } from 'lucide-react';
import { suggestWasteReduction } from '../services/aiService';
import { formatDate, cn } from '../lib/utils';

export default function DonorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [emergencyAlerts, setEmergencyAlerts] = useState<(EmergencyRequest & { ngoName: string })[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'donations'),
      where('donorId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(5)
    );

    const unsubscribeDonations = onSnapshot(q, (snapshot) => {
      setDonations(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Donation)));
    });

    const unsubscribeNGOs = onSnapshot(collection(db, 'ngos'), (snapshot) => {
      const alerts: (EmergencyRequest & { ngoName: string })[] = [];
      snapshot.docs.forEach(doc => {
        const ngo = doc.data() as NGOProfile;
        if (ngo.emergencyRequests) {
          ngo.emergencyRequests.forEach(req => {
            if (req.status === 'active') {
              alerts.push({ ...req, ngoName: ngo.name });
            }
          });
        }
      });
      setEmergencyAlerts(alerts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    });

    return () => {
      unsubscribeDonations();
      unsubscribeNGOs();
    };
  }, [user]);

  useEffect(() => {
    async function getSuggestions() {
      if (donations.length > 0) {
        setLoadingSuggestions(true);
        const tips = await suggestWasteReduction(donations);
        setSuggestions(tips);
        setLoadingSuggestions(false);
      }
    }
    getSuggestions();
  }, [donations.length]);

  const stats = [
    { label: 'Reward Points', value: user?.points || 0, icon: Trophy, color: 'text-yellow-500', bg: 'bg-yellow-50' },
    { label: 'Waste Saved', value: `${donations.reduce((acc, d) => acc + (d.wasteSavedKg || 0), 0)} kg`, icon: Recycle, color: 'text-primary', bg: 'bg-primary/10' },
    { label: 'CO2 Reduction', value: `${donations.reduce((acc, d) => acc + (d.co2Reduction || 0), 0)} kg`, icon: Wind, color: 'text-blue-500', bg: 'bg-blue-50' },
  ];

  const activePickups = donations.filter(d => d.status === 'assigned' || d.status === 'picked_up');

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">Welcome back, {user?.name}! 👋</h1>
          <p className="text-slate-500">You're making a real difference today.</p>
        </div>
        <div className="flex gap-4">
          <button onClick={() => navigate('/dashboard/subscriptions')} className="btn-secondary flex items-center gap-2">
            <RefreshCw size={18} /> Recurring Pickups
          </button>
          {stats.map((stat, i) => (
            <div key={i} className={cn("px-6 py-4 rounded-2xl flex items-center gap-4 shadow-sm border border-slate-100 bg-white")}>
              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", stat.bg, stat.color)}>
                <stat.icon size={24} />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">{stat.label}</p>
                <p className="text-xl font-bold text-slate-900">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Emergency Alerts */}
      <AnimatePresence>
        {emergencyAlerts.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="space-y-4"
          >
            <h3 className="text-sm font-bold text-red-500 flex items-center gap-2 uppercase tracking-wider">
              <AlertTriangle size={16} />
              Emergency Needs Near You
            </h3>
            <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
              {emergencyAlerts.map((alert) => (
                <div key={alert.id} className="min-w-[300px] bg-red-50 border border-red-100 p-4 rounded-2xl flex gap-4">
                  <div className="w-10 h-10 bg-red-100 text-red-600 rounded-xl flex items-center justify-center shrink-0">
                    <AlertTriangle size={20} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-red-600 uppercase">{alert.ngoName}</p>
                    <h4 className="font-bold text-slate-900 text-sm">{alert.title}</h4>
                    <p className="text-xs text-slate-600 mt-1">{alert.description}</p>
                    <button className="mt-3 text-xs font-bold text-red-600 hover:underline">Donate Now</button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Active Pickups / Driver Tracking */}
          {activePickups.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Truck size={20} className="text-primary" />
                Live Pickup Tracking
              </h3>
              <div className="grid gap-4">
                {activePickups.map((pickup) => (
                  <div key={pickup.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-6">
                    <div className="flex-1 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
                            <Truck size={20} />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">{pickup.items}</p>
                            <p className="text-xs text-slate-500">Status: {pickup.status.replace('_', ' ')}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-slate-400">ETA</p>
                          <p className="font-bold text-primary">{pickup.eta || 'Calculating...'}</p>
                        </div>
                      </div>
                      <div className="relative h-2 bg-slate-100 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: pickup.status === 'picked_up' ? '75%' : '25%' }}
                          className="absolute top-0 left-0 h-full bg-primary"
                        />
                      </div>
                    </div>
                    <div className="w-full md:w-64 h-40 bg-slate-50 rounded-2xl relative overflow-hidden border border-slate-200">
                      <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:20px_20px]" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <motion.div
                          animate={{ 
                            x: pickup.driverLocation ? (pickup.driverLocation.lng % 0.01) * 5000 : 0,
                            y: pickup.driverLocation ? (pickup.driverLocation.lat % 0.01) * 5000 : 0
                          }}
                          className="relative"
                        >
                          <div className="w-8 h-8 bg-primary/20 rounded-full animate-ping absolute -inset-0" />
                          <div className="relative w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center shadow-lg shadow-primary/30">
                            <Truck size={16} />
                          </div>
                        </motion.div>
                      </div>
                      <div className="absolute bottom-3 left-3 right-3 bg-white/90 backdrop-blur-sm p-2 rounded-xl border border-slate-100 flex items-center justify-between text-[10px]">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                          <span className="font-bold text-slate-700">LIVE TRACKING</span>
                        </div>
                        <span className="text-slate-500">{pickup.driverLocation?.lat.toFixed(4)}, {pickup.driverLocation?.lng.toFixed(4)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent Donations */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Clock size={20} className="text-primary" />
                Recent Donations
              </h3>
              <button className="text-primary font-medium flex items-center gap-1 hover:underline">
                View All <ArrowRight size={16} />
              </button>
            </div>

            <div className="space-y-4">
              {donations.length === 0 ? (
                <div className="bg-white p-12 rounded-3xl text-center border border-dashed border-slate-200">
                  <p className="text-slate-400">No donations yet. Start your first one today!</p>
                </div>
              ) : (
                donations.map((donation) => (
                  <motion.div
                    key={donation.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between group hover:border-primary/30 transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors overflow-hidden">
                        {donation.imageURL ? (
                          <img src={donation.imageURL} className="w-full h-full object-cover" alt="" />
                        ) : (
                          <Recycle size={24} />
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 capitalize">{donation.type}: {donation.items}</p>
                        <p className="text-sm text-slate-500">{formatDate(donation.createdAt)} • {donation.quantity}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={cn(
                        "px-3 py-1 rounded-full text-xs font-bold capitalize",
                        donation.status === 'delivered' ? "bg-green-100 text-green-600" :
                        donation.status === 'pending' ? "bg-yellow-100 text-yellow-600" :
                        "bg-blue-100 text-blue-600"
                      )}>
                        {donation.status}
                      </span>
                      <ArrowRight size={18} className="text-slate-300 group-hover:text-primary transition-colors" />
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          {/* Gamification Badges */}
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <h4 className="font-bold text-slate-900 flex items-center gap-2">
              <Medal size={20} className="text-primary" />
              Your Badges
            </h4>
            <div className="flex flex-wrap gap-3">
              {user?.badges && user.badges.length > 0 ? (
                user.badges.map((badge, i) => (
                  <div key={i} className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center" title={badge}>
                    <Trophy size={24} />
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-400">Donate more to earn badges!</p>
              )}
            </div>
          </div>

          {/* AI Suggestions */}
          <div className="bg-primary/5 p-8 rounded-3xl border border-primary/10 space-y-6 relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/10 rounded-full blur-2xl" />
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Sparkles size={20} className="text-primary" />
              AI Waste Tips
            </h3>
            
            {loadingSuggestions ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-12 bg-white/50 animate-pulse rounded-xl" />
                ))}
              </div>
            ) : (
              suggestions.map((tip, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex gap-4"
                >
                  <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-1">
                    {i + 1}
                  </div>
                  <p className="text-slate-700 leading-relaxed text-sm">{tip}</p>
                </motion.div>
              ))
            )}
          </div>

          {/* Leaderboard */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h4 className="font-bold text-slate-900 mb-4">Top Contributors</h4>
            <div className="space-y-4">
              {[
                { name: 'Sarah J.', points: 1250 },
                { name: 'Mike R.', points: 980 },
                { name: 'EcoWarrior', points: 850 }
              ].map((u, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-slate-400 w-4">{i + 1}</span>
                    <div className="w-8 h-8 bg-slate-100 rounded-full" />
                    <span className="text-sm font-medium text-slate-700">{u.name}</span>
                  </div>
                  <span className="text-sm font-bold text-primary">{u.points} pts</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
