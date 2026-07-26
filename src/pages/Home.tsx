import { motion } from 'motion/react';
import { Leaf, Recycle, Heart, ShieldCheck, ArrowRight, LogIn } from 'lucide-react';
import { auth, googleProvider, signInWithPopup } from '../firebase';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      navigate('/dashboard');
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  return (
    <div className="min-h-screen bg-white overflow-hidden">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <Leaf size={24} />
          </div>
          <span className="text-2xl font-display font-bold text-slate-900">Eco<span className="text-primary">Redistribute</span></span>
        </div>
        <button 
          onClick={handleLogin}
          className="btn-primary flex items-center gap-2"
        >
          <LogIn size={18} />
          Get Started
        </button>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 px-8 max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-semibold mb-6">
            <Recycle size={16} />
            Intelligent Waste Reduction
          </div>
          <h1 className="text-6xl lg:text-7xl font-display font-bold text-slate-900 leading-tight mb-6">
            Redistribute Resources, <span className="text-primary">Reduce Waste.</span>
          </h1>
          <p className="text-xl text-slate-600 mb-10 leading-relaxed">
            EcoRedistribute uses AI to intelligently match household surplus with those in need. 
            From food to furniture, we ensure nothing goes to waste.
          </p>
          <div className="flex flex-wrap gap-4">
            <button onClick={handleLogin} className="btn-primary text-lg px-8 py-4 flex items-center gap-2">
              Start Donating <ArrowRight size={20} />
            </button>
            <button className="btn-secondary text-lg px-8 py-4">
              Learn More
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative"
        >
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-secondary/10 rounded-full blur-3xl" />
          <img 
            src="https://picsum.photos/seed/eco-waste/800/600" 
            alt="Eco Friendly" 
            className="rounded-3xl shadow-2xl relative z-10"
            referrerPolicy="no-referrer"
          />
          <div className="absolute -bottom-6 -right-6 glass p-6 rounded-2xl z-20 flex items-center gap-4">
            <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white">
              <Heart size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Waste Saved</p>
              <p className="text-2xl font-bold text-slate-900">12,450 kg</p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="bg-slate-50 py-32 px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-display font-bold text-slate-900 mb-4">How It Works</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">Our intelligent platform connects donors, NGOs, and drivers to create a seamless redistribution network.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Leaf, title: "Smart Donation", desc: "AI-powered categorization and priority scoring for your items." },
              { icon: ShieldCheck, title: "Verified NGOs", desc: "All partner organizations are vetted for transparency and impact." },
              { icon: Recycle, title: "Real-time Tracking", desc: "Track your donation from pickup to delivery with live updates." }
            ].map((feature, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -10 }}
                className="bg-white p-10 rounded-3xl shadow-sm border border-slate-100"
              >
                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-6">
                  <feature.icon size={28} />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-4">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-8 border-t border-slate-100">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <Leaf className="text-primary" size={24} />
            <span className="text-xl font-display font-bold text-slate-900">EcoRedistribute</span>
          </div>
          <p className="text-slate-500 text-sm">© 2026 EcoRedistribute. Intelligent Waste Management.</p>
          <div className="flex gap-6 text-slate-400">
            <a href="#" className="hover:text-primary transition-colors">Privacy</a>
            <a href="#" className="hover:text-primary transition-colors">Terms</a>
            <a href="#" className="hover:text-primary transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
