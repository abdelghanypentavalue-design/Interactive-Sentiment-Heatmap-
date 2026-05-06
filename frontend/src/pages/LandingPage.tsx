import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Play, Monitor, Settings, Sparkles, ArrowRight } from 'lucide-react';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-background text-foreground selection:bg-primary/30">
      {/* Dynamic Background Elements */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-primary/20 blur-[120px] rounded-full animate-pulse-slow" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-accent/10 blur-[100px] rounded-full animate-pulse-slow" style={{ animationDelay: '2s' }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative z-10 w-full max-w-4xl px-6 text-center"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 mb-8 text-sm font-medium text-primary"
        >
          <Sparkles className="w-4 h-4" />
          <span>New: AI-Powered Heatmaps</span>
        </motion.div>

        <h1 className="text-6xl md:text-8xl font-outfit font-bold tracking-tight mb-6">
          <span className="inline-block neon-text">SHUTTER</span>
          <br />
          <span className="text-white">STUDIO</span>
        </h1>

        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-12 leading-relaxed font-light">
          Experience the future of live audience engagement. Real-time sentiment visualization 
          with cinematic heatmap grids and dynamic particle physics.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={() => navigate('/vote')}
            className="w-full sm:w-auto btn-gradient px-8 py-4 rounded-2xl flex items-center justify-center gap-3 font-semibold group"
          >
            <Play className="w-5 h-5 group-hover:scale-110 transition-transform fill-current" />
            <span>Launch Voting App</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
          
          <div className="flex gap-4 w-full sm:w-auto">
            <button
              onClick={() => navigate('/screen')}
              className="flex-1 sm:flex-none px-6 py-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors flex items-center justify-center gap-3 font-medium"
            >
              <Monitor className="w-5 h-5 text-primary" />
              <span>Display</span>
            </button>
            <button
              onClick={() => navigate('/admin')}
              className="px-4 py-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors flex items-center justify-center"
            >
              <Settings className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Decorative Elements */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex items-center gap-8 opacity-20 grayscale">
        <span className="text-sm font-mono tracking-widest">REAL-TIME SYNC</span>
        <div className="w-1.5 h-1.5 rounded-full bg-primary" />
        <span className="text-sm font-mono tracking-widest">60FPS RENDER</span>
        <div className="w-1.5 h-1.5 rounded-full bg-primary" />
        <span className="text-sm font-mono tracking-widest">LOW LATENCY</span>
      </div>
    </div>
  );
};

export default LandingPage;
