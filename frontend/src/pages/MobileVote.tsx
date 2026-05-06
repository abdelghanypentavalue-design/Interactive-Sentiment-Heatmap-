import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSocket } from '../context/SocketContext';
import type { Question, Vote } from '../types';
import { User, Send, CheckCircle2, RefreshCcw, Wifi, WifiOff } from 'lucide-react';
import { soundService } from '../services/SoundService';

const AVATAR_COLORS = ['#a855f7', '#ec4899', '#22d3ee', '#f59e0b', '#10b981'];

const MobileVote: React.FC = () => {
  const { socket, isConnected } = useSocket();
  const [name, setName] = useState(localStorage.getItem('ss_name') || '');
  const [avatar, setAvatar] = useState(localStorage.getItem('ss_avatar') || AVATAR_COLORS[0]);
  const [isRegistered, setIsRegistered] = useState(!!name);
  const [activeQuestion, setActiveQuestion] = useState<Question | null>(null);
  const [myVote, setMyVote] = useState<string | null>(null);
  const [userId] = useState(() => {
    let id = localStorage.getItem('ss_userId');
    if (!id) {
      id = Math.random().toString(36).substr(2, 9);
      localStorage.setItem('ss_userId', id);
    }
    return id;
  });

  useEffect(() => {
    if (!socket) return;

    // Explicitly request initial state
    socket.emit('init');

    socket.on('init', (data: { activeQuestion: Question | null }) => {
      setActiveQuestion(data.activeQuestion);
    });

    socket.on('questionStarted', (question: Question) => {
      setActiveQuestion(question);
      setMyVote(null);
    });

    socket.on('voteConfirmed', ({ answerId }) => {
      console.log('[MOBILE] Vote confirmed by server for:', answerId);
      setMyVote(answerId);
      setShowFeedback(true);
      setTimeout(() => setShowFeedback(false), 3000);
    });

    socket.on('questionEnded', () => {
      setActiveQuestion(null);
    });

    return () => {
      socket.off('init');
      socket.off('questionStarted');
      socket.off('voteConfirmed');
      socket.off('questionEnded');
    };
  }, [socket]);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      localStorage.setItem('ss_name', name);
      localStorage.setItem('ss_avatar', avatar);
      setIsRegistered(true);
    }
  };

  const [showFeedback, setShowFeedback] = useState(false);

  const handleVote = (answerId: string) => {
    console.log('[MOBILE] handleVote triggered for:', answerId);
    
    if (!socket) console.error('[MOBILE] Socket missing');
    if (!activeQuestion) console.error('[MOBILE] ActiveQuestion missing');
    if (activeQuestion?.status !== 'active') console.error('[MOBILE] Status not active:', activeQuestion?.status);

    if (!socket || !activeQuestion || activeQuestion.status !== 'active') return;

    // Provide immediate local feedback
    setMyVote(answerId);
    soundService.playClick();

    const vote: Vote = {
      userId,
      userName: name,
      avatar,
      answerId,
      timestamp: Date.now()
    };

    console.log('[MOBILE] Emitting vote:', vote);
    socket.emit('vote', vote);
  };



  if (!isRegistered) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 selection:bg-primary/20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card w-full max-w-sm p-10 text-center"
        >
          <div className="relative inline-block mb-8">
            <div 
              className="w-24 h-24 mx-auto rounded-3xl flex items-center justify-center shadow-2xl transition-all duration-500 transform hover:rotate-6" 
              style={{ backgroundColor: avatar }}
            >
              <User className="text-white w-12 h-12" />
            </div>
            <div className="absolute -bottom-2 -right-2 bg-primary p-2 rounded-xl border-4 border-secondary shadow-lg">
              <RefreshCcw className="w-4 h-4 text-white" />
            </div>
          </div>

          <h2 className="text-3xl font-outfit font-bold mb-2">Identify Yourself</h2>
          <p className="text-muted-foreground text-sm mb-8">Join the live interactive session anonymously.</p>

          <form onSubmit={handleRegister} className="space-y-6">
            <div className="relative">
              <input
                type="text"
                placeholder="Your display name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 pl-12 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all text-lg"
                maxLength={15}
              />
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            </div>

            <div className="flex justify-center gap-4 py-2">
              {AVATAR_COLORS.map(color => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setAvatar(color)}
                  className={`w-10 h-10 rounded-2xl border-2 transition-all duration-300 ${avatar === color ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-50 hover:opacity-100'}`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>

            <button type="submit" className="w-full btn-gradient py-5 rounded-2xl font-bold text-lg shadow-xl shadow-primary/10">
              Start Voting
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-5 pb-20">
      <header className="flex justify-between items-center mb-10 px-2 pt-2">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transform -rotate-3" style={{ backgroundColor: avatar }}>
            <User className="text-white w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg leading-none mb-1">{name}</h3>
            <div className="flex items-center gap-1.5">
              {isConnected ? <Wifi className="w-3 h-3 text-emerald-400" /> : <WifiOff className="w-3 h-3 text-rose-400" />}
              <span className={`text-[10px] font-bold uppercase tracking-wider ${isConnected ? 'text-emerald-400' : 'text-rose-400'}`}>
                {isConnected ? 'Live' : 'Offline'}
              </span>
            </div>
          </div>
        </div>
        <button 
          onClick={() => setIsRegistered(false)} 
          className="p-3 rounded-2xl bg-white/5 border border-white/5 text-muted-foreground hover:text-white transition-colors"
        >
          <RefreshCcw className="w-5 h-5" />
        </button>
      </header>

      <AnimatePresence mode="wait">
        {activeQuestion && activeQuestion.status === 'active' ? (
          <motion.div
            key={activeQuestion.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="glass-card p-8 bg-gradient-to-br from-primary/10 to-transparent relative">
              <span className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] mb-2 block">Ongoing Session</span>
              <h1 className="text-3xl font-outfit font-bold leading-tight">{activeQuestion.text}</h1>
            </div>

            <AnimatePresence>
              {showFeedback && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none"
                >
                  <div className="bg-emerald-500/90 backdrop-blur-md text-white font-bold p-10 rounded-[3rem] shadow-2xl flex flex-col items-center gap-4 border border-white/20">
                    <CheckCircle2 className="w-16 h-16" />
                    <span className="text-2xl tracking-tighter">VOTE RECEIVED!</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="grid gap-4">
              {activeQuestion.answers.map((answer) => (
                <button
                  key={answer.id}
                  onClick={() => handleVote(answer.id)}
                  className={`w-full relative overflow-hidden bg-white/5 border border-white/10 p-6 rounded-2xl flex justify-between items-center transition-all duration-300 active:scale-95 cursor-pointer z-30 ${myVote === answer.id ? 'ring-2 ring-primary bg-primary/20 border-primary/30' : 'hover:bg-white/10'}`}
                >
                  <div className="flex items-center gap-5 pointer-events-none">
                    <div className="w-4 h-4 rounded-full shadow-lg" style={{ backgroundColor: answer.color }} />
                    <span className="text-xl font-semibold tracking-tight text-white">{answer.text}</span>
                  </div>
                  
                  {myVote === answer.id && (
                    <div className="bg-primary p-1.5 rounded-full shadow-lg pointer-events-none">
                      <CheckCircle2 className="text-white w-4 h-4" />
                    </div>
                  )}

                  {/* Subtle Background Glow for Selected */}
                  {myVote === answer.id && (
                    <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-transparent pointer-events-none" />
                  )}
                </button>
              ))}
            </div>
            
            <p className="text-center text-muted-foreground text-xs font-medium pt-4 opacity-50 uppercase tracking-widest">
              Tap an option to change your vote
            </p>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center mt-24 text-center px-10"
          >
            <div className="relative mb-10">
               <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full" />
               <div className="relative w-24 h-24 bg-white/5 border border-white/10 rounded-[2.5rem] flex items-center justify-center animate-bounce duration-[3s]">
                <Send className="text-primary w-10 h-10" />
              </div>
            </div>
            <h2 className="text-3xl font-outfit font-bold mb-3">Ready & Waiting</h2>
            <p className="text-muted-foreground leading-relaxed">
              Stay tuned. The next question will appear here as soon as the host pushes it live.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MobileVote;
