import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { db, collection, addDoc } from '../firebase';
import { PickupSubscription } from '../types';
import { motion } from 'motion/react';
import { Calendar, Clock, RefreshCw, ArrowLeft, CheckCircle2, Info } from 'lucide-react';

export default function SubscriptionPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    frequency: 'weekly' as 'weekly' | 'monthly',
    dayOfWeek: 'Monday',
    items: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    const subscription: Omit<PickupSubscription, 'id'> = {
      donorId: user.uid,
      frequency: formData.frequency,
      dayOfWeek: formData.dayOfWeek,
      items: formData.items,
      status: 'active',
      createdAt: new Date().toISOString()
    };

    try {
      await addDoc(collection(db, 'subscriptions'), subscription);
      setSuccess(true);
    } catch (error) {
      console.error("Error creating subscription:", error);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl mx-auto bg-white p-12 rounded-3xl shadow-xl text-center space-y-8"
      >
        <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto">
          <RefreshCw size={48} className="animate-spin-slow" />
        </div>
        <h2 className="text-3xl font-display font-bold text-slate-900">Subscription Active!</h2>
        <p className="text-slate-500">We'll automatically schedule pickups for you every {formData.frequency}.</p>
        <button onClick={() => navigate('/dashboard')} className="btn-primary px-8">Back to Dashboard</button>
      </motion.div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 hover:text-primary transition-colors">
        <ArrowLeft size={20} /> Back
      </button>

      <div className="bg-white p-10 rounded-3xl shadow-sm border border-slate-100 space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">Recurring Pickups</h1>
          <p className="text-slate-500">Schedule regular donations and we'll handle the rest.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">What do you usually donate?</label>
            <textarea
              required
              value={formData.items}
              onChange={(e) => setFormData({ ...formData, items: e.target.value })}
              placeholder="e.g. Weekly surplus bread, monthly clothing clear-out..."
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary/10 min-h-[100px]"
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Frequency</label>
              <select 
                value={formData.frequency}
                onChange={(e) => setFormData({ ...formData, frequency: e.target.value as any })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary/10"
              >
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Preferred Day</label>
              <select 
                value={formData.dayOfWeek}
                onChange={(e) => setFormData({ ...formData, dayOfWeek: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary/10"
              >
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                  <option key={day} value={day}>{day}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="p-4 bg-primary/5 rounded-2xl flex gap-3 text-sm text-slate-600">
            <Info size={18} className="text-primary shrink-0" />
            <p>Our system will automatically create a donation entry and notify a driver on your scheduled day.</p>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full btn-primary py-4 text-lg flex items-center justify-center gap-2"
          >
            {loading ? "Setting up..." : "Start Subscription"}
          </button>
        </form>
      </div>
    </div>
  );
}
