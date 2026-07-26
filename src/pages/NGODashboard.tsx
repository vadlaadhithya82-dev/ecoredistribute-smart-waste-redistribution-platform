import { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { db, collection, query, where, onSnapshot, updateDoc, doc, arrayUnion } from '../firebase';
import { Donation, EmergencyRequest } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Building2, Check, X, MapPin, Phone, CreditCard, PieChart, AlertCircle, Plus, Trash2, Package, Clock } from 'lucide-react';
import { formatDate, cn } from '../lib/utils';

export default function NGODashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'incoming' | 'inventory' | 'broadcasts'>('incoming');
  const [donations, setDonations] = useState<Donation[]>([]);
  const [emergencyRequests, setEmergencyRequests] = useState<EmergencyRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [newEmergency, setNewEmergency] = useState({ title: '', description: '', priority: 'High' as 'High' | 'Critical' });

  useEffect(() => {
    if (!user) return;

    // Show all donations relevant to this NGO
    const q = query(
      collection(db, 'donations'), 
      where('status', 'in', ['pending', 'assigned', 'picked_up', 'delivered'])
    );

    const unsubscribeDonations = onSnapshot(q, (snapshot) => {
      const allDocs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Donation));
      setDonations(allDocs);
      setLoading(false);
    });

    const unsubscribeNGO = onSnapshot(doc(db, 'ngos', user.uid), (doc) => {
      if (doc.exists()) {
        setEmergencyRequests(doc.data().emergencyRequests || []);
      }
    });

    return () => {
      unsubscribeDonations();
      unsubscribeNGO();
    };
  }, [user]);

  const incomingDonations = donations.filter(d => d.status === 'pending');
  const myInventory = donations.filter(d => d.ngoId === user?.uid && (d.status === 'assigned' || d.status === 'picked_up' || d.status === 'delivered'));

  const handleAction = async (donationId: string, status: 'assigned' | 'rejected') => {
    try {
      await updateDoc(doc(db, 'donations', donationId), {
        status,
        ngoId: user?.uid,
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error updating donation:", error);
    }
  };

  const handleCreateEmergency = async () => {
    if (!user || !newEmergency.title) return;
    const request: EmergencyRequest = {
      id: Math.random().toString(36).substring(2, 15),
      ngoId: user.uid,
      title: newEmergency.title,
      description: newEmergency.description,
      priority: newEmergency.priority,
      createdAt: new Date().toISOString(),
      status: 'active'
    };

    try {
      await updateDoc(doc(db, 'ngos', user.uid), {
        emergencyRequests: arrayUnion(request)
      });
      setShowEmergencyModal(false);
      setNewEmergency({ title: '', description: '', priority: 'High' });
    } catch (error) {
      console.error("Error creating emergency request:", error);
    }
  };

  return (
    <div className="space-y-8">
      {/* Tab Navigation */}
      <div className="flex border-b border-slate-100 overflow-x-auto no-scrollbar">
        {[
          { id: 'incoming', label: 'Incoming Donations', count: incomingDonations.length },
          { id: 'inventory', label: 'My Inventory', count: myInventory.length },
          { id: 'broadcasts', label: 'Emergency Alerts', count: emergencyRequests.length }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              "px-6 py-4 text-sm font-bold whitespace-nowrap transition-all border-b-2",
              activeTab === tab.id 
                ? "border-primary text-primary" 
                : "border-transparent text-slate-500 hover:text-slate-700"
            )}
          >
            {tab.label}
            {tab.count > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full text-[10px]">
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          {activeTab === 'broadcasts' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <AlertCircle size={20} className="text-red-500" />
                  Your Active Signals
                </h3>
                <button 
                  onClick={() => setShowEmergencyModal(true)}
                  className="btn-primary px-4 py-2 text-sm flex items-center gap-2"
                >
                  <Plus size={18} /> New Signal
                </button>
              </div>

              <div className="grid gap-4">
                {emergencyRequests.length === 0 ? (
                  <div className="bg-slate-50 p-12 rounded-3xl text-center border border-dashed border-slate-200">
                    <p className="text-slate-400 text-sm">No active signals. Broadcast a need to alert nearby donors.</p>
                  </div>
                ) : (
                  emergencyRequests.map((req) => (
                    <div key={req.id} className="bg-white p-6 rounded-2xl border border-red-100 shadow-sm flex items-center justify-between group">
                      <div className="flex gap-4">
                        <div className={cn(
                          "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
                          req.priority === 'Critical' ? "bg-red-100 text-red-600" : "bg-orange-100 text-orange-600"
                        )}>
                          <AlertCircle size={24} />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900">{req.title}</h4>
                          <p className="text-sm text-slate-500">{req.description}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] bg-red-50 text-red-600 font-bold px-2 py-0.5 rounded uppercase">{req.priority}</span>
                            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider underline">{formatDate(req.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                      <button className="p-2 text-slate-200 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'incoming' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Building2 size={20} className="text-primary" />
                  Available Donations
                </h3>
                <span className="text-xs font-bold text-slate-400">Showing all pending items</span>
              </div>

              <div className="grid gap-6">
                {loading ? (
                  [1, 2, 3].map(i => <div key={i} className="h-32 bg-white animate-pulse rounded-2xl" />)
                ) : incomingDonations.length === 0 ? (
                  <div className="bg-white p-12 rounded-3xl text-center border border-slate-100 shadow-sm">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                      <Package size={32} />
                    </div>
                    <p className="text-slate-400 font-medium">Your donation radar is clear right now.</p>
                  </div>
                ) : (
                  incomingDonations.map((donation) => (
                    <motion.div
                      key={donation.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-primary/20 transition-all"
                    >
                      <div className="flex gap-4">
                        <div className="relative w-20 h-20 bg-slate-50 rounded-2xl flex items-center justify-center text-primary shrink-0 overflow-hidden group">
                          {donation.imageURL ? (
                            <img src={donation.imageURL} className="w-full h-full object-cover group-hover:scale-110 transition-transform" alt="" />
                          ) : (
                            <Building2 size={32} />
                          )}
                          <div className={cn(
                            "absolute top-1 right-1 w-2 h-2 rounded-full",
                            donation.priorityLevel === 'High' ? "bg-red-500" : "bg-orange-500"
                          )} />
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-lg text-slate-900 capitalize">{donation.items}</span>
                            <span className={cn(
                              "px-2 py-0.5 text-[10px] font-bold rounded-full",
                              donation.priorityLevel === 'High' ? "bg-red-50 text-red-600" : "bg-orange-50 text-orange-600"
                            )}>
                              {donation.priorityLevel} PRIORITY
                            </span>
                          </div>
                          <p className="text-sm text-slate-600 font-medium">{donation.quantity} • <span className="capitalize">{donation.type}</span></p>
                          <div className="flex items-center gap-2 text-xs text-slate-400">
                            <Clock size={12} />
                            <span>Received {formatDate(donation.createdAt)}</span>
                            {donation.expiryDate && (
                              <>
                                <span>•</span>
                                <span className="text-red-400 font-bold">Expires: {donation.expiryDate}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleAction(donation.id, 'rejected')}
                          className="flex-1 md:flex-none p-4 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all"
                          title="Reject"
                        >
                          <X size={20} />
                        </button>
                        <button
                          onClick={() => handleAction(donation.id, 'assigned')}
                          className="flex-1 md:flex-none btn-primary flex items-center justify-center gap-3 px-8 py-4 shadow-lg shadow-primary/20"
                        >
                          <Check size={20} /> Accept & Dispatch
                        </button>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'inventory' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Package size={20} className="text-primary" />
                  Your Managed History
                </h3>
                <div className="flex gap-2">
                   <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold">
                     {myInventory.filter(d => d.status === 'delivered').length} Delivered
                   </div>
                   <div className="bg-orange-100 text-orange-600 px-3 py-1 rounded-full text-xs font-bold">
                     {myInventory.filter(d => d.status !== 'delivered').length} In Transit
                   </div>
                </div>
              </div>

              <div className="grid gap-4">
                {myInventory.length === 0 ? (
                  <div className="bg-white p-20 rounded-3xl text-center border border-slate-100 shadow-sm">
                    <PieChart size={48} className="text-slate-100 mx-auto mb-4" />
                    <p className="text-slate-400">Your history is looking empty. Accept donations to start making an impact.</p>
                  </div>
                ) : (
                  myInventory.map((donation) => (
                    <div key={donation.id} className="bg-white p-5 rounded-2xl border border-slate-100 flex items-center justify-between shadow-sm hover:shadow-md transition-all">
                       <div className="flex items-center gap-4">
                         <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center">
                            {donation.imageURL ? (
                              <img src={donation.imageURL} className="w-full h-full object-cover rounded-xl" alt="" />
                            ) : (
                              <Package size={24} className="text-slate-300" />
                            )}
                         </div>
                         <div>
                           <p className="font-bold text-slate-900 capitalize">{donation.items}</p>
                           <p className="text-xs text-slate-500 uppercase font-bold tracking-tighter">
                             {formatDate(donation.createdAt)} • {donation.quantity}
                           </p>
                         </div>
                       </div>
                       <div className={cn(
                         "px-3 py-1 rounded-full text-[10px] font-bold uppercase",
                         donation.status === 'delivered' ? "bg-green-100 text-green-600" : "bg-blue-100 text-blue-600"
                       )}>
                         {donation.status.replace('_', ' ')}
                       </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-8">
          {/* NGO Profile Card */}
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-4">NGO Details</h4>
            <div className="space-y-4">
              <div className="flex gap-3">
                <MapPin size={18} className="text-slate-400 shrink-0" />
                <p className="text-sm text-slate-600">123 Green Valley, Eco City, 560001</p>
              </div>
              <div className="flex gap-3">
                <Phone size={18} className="text-slate-400 shrink-0" />
                <p className="text-sm text-slate-600">+91 98765 43210</p>
              </div>
              <div className="flex gap-3">
                <CreditCard size={18} className="text-slate-400 shrink-0" />
                <div className="text-sm text-slate-600">
                  <p className="font-medium">Bank Details</p>
                  <p>Acc: **** 5678</p>
                  <p>IFSC: ECOB0001234</p>
                </div>
              </div>
            </div>
            <button className="w-full btn-secondary py-2 text-sm">Edit Profile</button>
          </div>

          {/* Quick Stats */}
          <div className="bg-slate-900 p-8 rounded-3xl text-white space-y-6">
            <div className="flex items-center justify-between">
              <h4 className="font-bold">Impact Overview</h4>
              <PieChart size={20} className="text-primary" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-white/5 rounded-2xl">
                <p className="text-2xl font-bold">42</p>
                <p className="text-xs text-slate-400">Total Accepted</p>
              </div>
              <div className="p-4 bg-white/5 rounded-2xl">
                <p className="text-2xl font-bold">1.2t</p>
                <p className="text-xs text-slate-400">Waste Managed</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Emergency Modal */}
      <AnimatePresence>
        {showEmergencyModal && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-md rounded-3xl p-8 space-y-6"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900">New Emergency Request</h3>
                <button onClick={() => setShowEmergencyModal(false)} className="p-2 hover:bg-slate-50 rounded-lg">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Request Title</label>
                  <input 
                    type="text" 
                    value={newEmergency.title}
                    onChange={(e) => setNewEmergency({ ...newEmergency, title: e.target.value })}
                    placeholder="e.g. Urgent Food Shortage" 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary/10"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Description</label>
                  <textarea 
                    value={newEmergency.description}
                    onChange={(e) => setNewEmergency({ ...newEmergency, description: e.target.value })}
                    placeholder="Describe the urgency..." 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary/10 min-h-[100px]"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Priority Level</label>
                  <div className="flex gap-4">
                    {['High', 'Critical'].map((p) => (
                      <button 
                        key={p}
                        onClick={() => setNewEmergency({ ...newEmergency, priority: p as any })}
                        className={cn(
                          "flex-1 py-3 rounded-xl font-bold text-sm transition-all",
                          newEmergency.priority === p 
                            ? "bg-red-500 text-white shadow-lg shadow-red-200" 
                            : "bg-slate-50 text-slate-500 hover:bg-slate-100"
                        )}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button 
                onClick={handleCreateEmergency}
                className="w-full btn-primary py-4 text-lg"
              >
                Broadcast Request
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

