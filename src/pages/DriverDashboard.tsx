import { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { db, collection, query, where, onSnapshot, updateDoc, doc } from '../firebase';
import { Donation } from '../types';
import { motion } from 'motion/react';
import { Truck, MapPin, Navigation, CheckCircle2, Phone, User, Building2, Info, Navigation2 } from 'lucide-react';
import { formatDate } from '../lib/utils';

export default function DriverDashboard() {
  const { user } = useAuth();
  const [pickups, setPickups] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    // Show donations assigned (but no driver yet) OR already picked up by this driver
    const q = query(
      collection(db, 'donations'),
      where('status', 'in', ['assigned', 'picked_up'])
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const allPickups = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Donation));
      // Filter: Uncollected assigned tasks OR tasks already accepted by this driver
      const filtered = allPickups.filter(p => !p.driverId || p.driverId === user.uid);
      setPickups(filtered);
      setLoading(false);
    });

    // Simulate Location Tracking (Uber-style)
    const trackingInterval = setInterval(() => {
      const activePickup = pickups.find(p => p.status === 'picked_up');
      if (activePickup) {
        // Just simulate a small move for demo purposes
        const newLat = (activePickup.driverLocation?.lat || 12.9716) + (Math.random() - 0.5) * 0.001;
        const newLng = (activePickup.driverLocation?.lng || 77.5946) + (Math.random() - 0.5) * 0.001;
        
        updateDoc(doc(db, 'donations', activePickup.id), {
          driverLocation: {
            lat: newLat,
            lng: newLng,
            lastUpdated: new Date().toISOString()
          },
          eta: '12 mins'
        });
      }
    }, 10000); // Every 10 seconds

    return () => {
      unsubscribe();
      clearInterval(trackingInterval);
    };
  }, [user, pickups]);

  const updateStatus = async (donationId: string, status: 'picked_up' | 'delivered') => {
    try {
      await updateDoc(doc(db, 'donations', donationId), {
        status,
        driverId: user?.uid,
        updatedAt: new Date().toISOString(),
        // Initial location when picked up
        ...(status === 'picked_up' ? {
          driverLocation: {
            lat: 12.9716, // Demo start coords (Bangalore)
            lng: 77.5946,
            lastUpdated: new Date().toISOString()
          }
        } : {})
      });
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Truck size={20} className="text-primary" />
            Assigned Pickups
          </h3>

          <div className="space-y-6">
            {loading ? (
              <div className="h-48 bg-white animate-pulse rounded-3xl" />
            ) : pickups.length === 0 ? (
              <div className="bg-white p-12 rounded-3xl text-center border border-slate-100">
                <p className="text-slate-400">No pickups assigned to you yet.</p>
              </div>
            ) : (
              pickups.map((pickup) => (
                <motion.div
                  key={pickup.id}
                  layout
                  className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex gap-4">
                      <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                        <Navigation size={28} />
                      </div>
                      <div>
                        <h4 className="font-bold text-lg text-slate-900 capitalize">{pickup.items}</h4>
                        <p className="text-sm text-slate-500">{pickup.quantity} • {pickup.type}</p>
                      </div>
                    </div>
                    <span className={cn(
                      "px-4 py-1.5 rounded-full text-xs font-bold capitalize",
                      pickup.status === 'assigned' ? "bg-blue-100 text-blue-600" : "bg-orange-100 text-orange-600"
                    )}>
                      {pickup.status}
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-2xl">
                      <MapPin size={18} className="text-slate-400 mt-1" />
                      <div>
                        <p className="text-xs font-bold text-slate-400 uppercase">Pickup Address</p>
                        <p className="text-sm text-slate-700">Donor Address, Eco City</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-2xl">
                      <Building2 size={18} className="text-slate-400 mt-1" />
                      <div>
                        <p className="text-xs font-bold text-slate-400 uppercase">Dropoff NGO</p>
                        <p className="text-sm text-slate-700">Matched NGO Center</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    {!pickup.driverId ? (
                      <button
                        onClick={() => updateStatus(pickup.id, 'picked_up')}
                        className="flex-1 bg-primary text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-primary-dark transition-all shadow-lg shadow-primary/20"
                      >
                        <Truck size={20} /> Accept This Task
                      </button>
                    ) : pickup.status === 'assigned' ? (
                      <button
                        onClick={() => updateStatus(pickup.id, 'picked_up')}
                        className="flex-1 btn-primary py-4 flex items-center justify-center gap-2 animate-pulse"
                      >
                        Confirm Collection
                      </button>
                    ) : (
                      <button
                        onClick={() => updateStatus(pickup.id, 'delivered')}
                        className="flex-1 bg-green-500 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-green-600 transition-colors"
                      >
                        <CheckCircle2 size={20} /> Finish Delivery
                      </button>
                    )}
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>

        <div className="space-y-8">
          {/* Driver Profile */}
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <div className="flex flex-col items-center text-center space-y-4">
              <img 
                src={user?.photoURL || `https://ui-avatars.com/api/?name=${user?.name}`} 
                alt="Driver" 
                className="w-24 h-24 rounded-full border-4 border-primary/10"
                referrerPolicy="no-referrer"
              />
              <div>
                <h4 className="font-bold text-xl text-slate-900">{user?.name}</h4>
                <p className="text-sm text-primary font-medium">Verified Driver</p>
              </div>
            </div>
            
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-2"><Truck size={16} /> Total Pickups</span>
                <span className="font-bold">128</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-2"><Phone size={16} /> Contact</span>
                <span className="font-bold">{user?.phone || 'Not set'}</span>
              </div>
            </div>
            <button className="w-full btn-secondary py-2 text-sm">Edit Profile</button>
          </div>

          {/* Safety Notice */}
          <div className="bg-orange-50 p-6 rounded-3xl border border-orange-100 space-y-3">
            <h5 className="font-bold text-orange-800 flex items-center gap-2">
              <Info size={18} /> Safety First
            </h5>
            <p className="text-xs text-orange-700 leading-relaxed">
              Always verify the donation QR code before picking up. Ensure food items are handled with care and delivered promptly.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

import { cn } from '../lib/utils';
