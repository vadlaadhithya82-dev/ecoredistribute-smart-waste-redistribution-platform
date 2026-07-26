import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { db, collection, setDoc, doc } from '../firebase';
import { DonationType, Donation, PriorityLevel } from '../types';
import { motion } from 'motion/react';
import { Package, Calendar, Info, Sparkles, QrCode, ArrowLeft, CheckCircle2, Camera, Upload, X } from 'lucide-react';
import { categorizeItem, calculatePriority, analyzeImage } from '../services/aiService';
import { QRCodeSVG } from 'qrcode.react';

export default function DonatePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [donationId, setDonationId] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    description: '',
    quantity: '',
    expiryDate: '',
  });

  const [aiData, setAiData] = useState<{ type: DonationType; category: string; priorityScore: number; priorityLevel: PriorityLevel } | null>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      setImagePreview(base64);
      setLoading(true);
      try {
        const result = await analyzeImage(base64.split(',')[1]);
        setFormData(prev => ({ ...prev, description: result.description }));
        const prio = await calculatePriority({ type: result.type, quantity: '1', expiryDate: '' });
        setAiData({ ...result, priorityScore: prio.score, priorityLevel: prio.level });
      } catch (error) {
        console.error("Image analysis failed:", error);
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!formData.description || imagePreview) return;
    setLoading(true);
    const cat = await categorizeItem(formData.description);
    const prio = await calculatePriority({ ...formData, type: cat.type });
    setAiData({ ...cat, priorityScore: prio.score, priorityLevel: prio.level });
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !aiData) return;

    setLoading(true);
    const newDonationId = Math.random().toString(36).substring(2, 15);
    const donation: Donation = {
      id: newDonationId,
      donorId: user.uid,
      type: aiData.type,
      category: aiData.category,
      items: formData.description,
      quantity: formData.quantity,
      expiryDate: formData.expiryDate,
      status: 'pending',
      priorityScore: aiData.priorityScore,
      priorityLevel: aiData.priorityLevel,
      createdAt: new Date().toISOString(),
      wasteSavedKg: Math.floor(Math.random() * 5) + 1,
      co2Reduction: Math.floor(Math.random() * 10) + 1,
      qrData: `donation-${newDonationId}`,
      imageURL: imagePreview || undefined
    };

    try {
      await setDoc(doc(db, 'donations', newDonationId), donation);
      setDonationId(newDonationId);
      setSuccess(true);
    } catch (error) {
      console.error("Error adding donation:", error);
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
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 size={48} />
        </div>
        <h2 className="text-3xl font-display font-bold text-slate-900">Donation Registered!</h2>
        <p className="text-slate-500">Your donation has been successfully listed. An NGO will be matched shortly.</p>
        
        <div className="bg-slate-50 p-8 rounded-2xl inline-block">
          <QRCodeSVG value={`https://ecoredistribute.app/donation/${donationId}`} size={200} />
          <p className="mt-4 text-xs text-slate-400 font-mono">ID: {donationId}</p>
        </div>

        <div className="flex gap-4 justify-center">
          <button onClick={() => navigate('/dashboard')} className="btn-secondary">Go to Dashboard</button>
          <button onClick={() => { setSuccess(false); setFormData({ description: '', quantity: '', expiryDate: '' }); setAiData(null); setImagePreview(null); }} className="btn-primary">Donate More</button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 hover:text-primary mb-8 transition-colors">
        <ArrowLeft size={20} /> Back
      </button>

      <div className="grid md:grid-cols-2 gap-12">
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-slate-900">New Donation</h1>
            <p className="text-slate-500">Tell us what you'd like to share.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <label className="text-sm font-bold text-slate-700">Item Image (AI Analysis)</label>
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="relative group cursor-pointer"
              >
                {imagePreview ? (
                  <div className="relative aspect-video rounded-2xl overflow-hidden border-2 border-primary/20">
                    <img src={imagePreview} className="w-full h-full object-cover" alt="Preview" />
                    <button 
                      onClick={(e) => { e.stopPropagation(); setImagePreview(null); setAiData(null); }}
                      className="absolute top-2 right-2 p-1 bg-white/80 rounded-full text-slate-600 hover:bg-white"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="aspect-video rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-2 text-slate-400 group-hover:border-primary/40 group-hover:text-primary/60 transition-all">
                    <Camera size={32} />
                    <span className="text-sm font-medium">Take Photo or Upload</span>
                  </div>
                )}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                  accept="image/*" 
                  className="hidden" 
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Item Description</label>
              <div className="relative">
                <Package className="absolute left-4 top-4 text-slate-400" size={20} />
                <textarea
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  onBlur={handleAnalyze}
                  placeholder="e.g. 5kg fresh apples, 3 pairs of winter jackets..."
                  className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none min-h-[120px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Quantity</label>
                <input
                  type="text"
                  required
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  placeholder="e.g. 5kg, 3 units"
                  className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Expiry Date (Optional)</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <input
                    type="date"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                    className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !aiData}
              className="w-full btn-primary py-4 text-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Processing..." : "Register Donation"}
            </button>
          </form>
        </div>

        <div className="space-y-8">
          <div className="bg-primary/5 p-8 rounded-3xl border border-primary/10 space-y-6">
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Sparkles size={20} className="text-primary" />
              AI Smart Analysis
            </h3>

            {loading ? (
              <div className="space-y-4">
                <div className="h-8 bg-white animate-pulse rounded-lg" />
                <div className="h-24 bg-white animate-pulse rounded-lg" />
              </div>
            ) : aiData ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-white rounded-2xl shadow-sm">
                  <span className="text-slate-500 text-sm">Detected Type</span>
                  <span className="font-bold text-primary capitalize">{aiData.type}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-white rounded-2xl shadow-sm">
                  <span className="text-slate-500 text-sm">Category</span>
                  <span className="font-bold text-slate-900 capitalize">{aiData.category}</span>
                </div>
                <div className="p-4 bg-white rounded-2xl shadow-sm space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 text-sm">Priority Score</span>
                    <span className={cn(
                      "font-bold",
                      aiData.priorityLevel === 'High' ? "text-red-500" :
                      aiData.priorityLevel === 'Medium' ? "text-orange-500" : "text-green-500"
                    )}>
                      {aiData.priorityLevel} ({aiData.priorityScore})
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${aiData.priorityScore}%` }}
                      className={cn(
                        "h-full",
                        aiData.priorityLevel === 'High' ? "bg-red-500" :
                        aiData.priorityLevel === 'Medium' ? "bg-orange-500" : "bg-green-500"
                      )}
                    />
                  </div>
                </div>
                <div className="flex gap-2 text-xs text-slate-400 italic">
                  <Info size={14} />
                  AI automatically prioritizes food items with near expiry.
                </div>
              </motion.div>
            ) : (
              <div className="text-center py-12 text-slate-400">
                <Package size={48} className="mx-auto mb-4 opacity-20" />
                <p>Upload image or fill description for AI analysis</p>
              </div>
            )}
          </div>

          <div className="bg-slate-900 p-8 rounded-3xl text-white space-y-4">
            <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
              <QrCode size={24} />
            </div>
            <h4 className="text-xl font-bold">Secure Redistribution</h4>
            <p className="text-slate-400 text-sm leading-relaxed">
              Every donation gets a unique QR code. Drivers and NGOs scan this to update status and ensure secure delivery.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

import { cn } from '../lib/utils';
