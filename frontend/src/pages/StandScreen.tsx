import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useSocket } from '../context/SocketContext';
import type { Question, Vote } from '../types';
import { QRCodeSVG } from 'qrcode.react';
import { Users, Timer, Activity, Globe } from 'lucide-react';
import { soundService } from '../services/SoundService';

const StandScreen: React.FC = () => {
  const { socket, isConnected } = useSocket();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeQuestion, setActiveQuestion] = useState<Question | null>(null);
  const [votes, setVotes] = useState<Vote[]>([]);
  const [connectedUsers, setConnectedUsers] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [serverIp, setServerIp] = useState<string | null>(null);

  const getJoinUrl = () => {
    const origin = window.location.origin;
    if (origin.includes('localhost') && serverIp) {
      return `http://${serverIp}:5173/vote`;
    }
    return `${origin}/vote`;
  };

  const joinUrl = getJoinUrl();

  useEffect(() => {
    if (!socket) return;

    socket.on('init', (data: { activeQuestion: Question | null, votes: Vote[], connectedUsers: number, localIp?: string }) => {
      setActiveQuestion(data.activeQuestion);
      setVotes(data.votes);
      setConnectedUsers(data.connectedUsers);
      if (data.localIp) setServerIp(data.localIp);
    });

    socket.on('voteUpdate', (updatedVotes: Vote[]) => {
      console.log('[SCREEN] Received vote update:', updatedVotes);
      setVotes(updatedVotes);
      soundService.playClick();
    });

    socket.on('questionStarted', (question: Question) => {
      setActiveQuestion(question);
      setVotes([]);
      setTimeLeft(question.duration);
      soundService.playPulse();
    });

    socket.on('questionEnded', () => {
      setActiveQuestion(null);
    });

    socket.on('userCountUpdate', (count: number) => {
      setConnectedUsers(count);
    });

    return () => {
      socket.off('init');
      socket.off('voteUpdate');
      socket.off('questionStarted');
      socket.off('questionEnded');
      socket.off('userCountUpdate');
    };
  }, [socket]);

  const handleVote = (answerId: string) => {
    if (!socket || !activeQuestion || activeQuestion.status !== 'active') return;

    // Generate a fresh ID for every screen tap so they accumulate (as requested for "real vote" feel)
    const tempUserId = 'screen_' + Math.random().toString(36).substr(2, 9);

    const vote: Vote = {
      userId: tempUserId,
      userName: 'Screen Participant',
      avatar: '#ffffff',
      answerId,
      timestamp: Date.now()
    };

    socket.emit('vote', vote);
    soundService.playClick();
  };

  useEffect(() => {
    if (!activeQuestion || timeLeft <= 0) return;
    const interval = setInterval(() => {
      setTimeLeft(prev => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [activeQuestion, timeLeft]);

  // Canvas Visualization logic remains same for performance
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    const particles: any[] = [];
    const gridSize = 40;
    const grid: any = {};

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    class Particle {
      x: number; y: number; vx: number; vy: number; color: string; size: number; life: number;
      constructor(x: number, y: number, color: string) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 2;
        this.vy = (Math.random() - 0.5) * 2;
        this.color = color;
        this.size = Math.random() * 4 + 2;
        this.life = 1;
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= 0.005;
        if (this.x < 0 || this.x > canvas!.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas!.height) this.vy *= -1;
      }
      draw() {
        ctx!.beginPath();
        ctx!.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx!.fillStyle = this.color + Math.floor(this.life * 255).toString(16).padStart(2, '0');
        ctx!.fill();
      }
    }

    const animate = () => {
      ctx.fillStyle = '#0f071d';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const rows = Math.ceil(canvas.height / gridSize);
      const cols = Math.ceil(canvas.width / gridSize);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          grid[`${r}-${c}`] = { density: 0, color: '#ffffff' };
        }
      }

      votes.forEach(vote => {
        // Use the unique vote.id to determine position so every tap is distinct
        const voteId = (vote as any).id || vote.userId;
        const hash = voteId.split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
        const r = (hash * 7) % rows;
        const c = (hash * 13) % cols;
        const answer = activeQuestion?.answers.find(a => a.id === vote.answerId);
        if (answer) {
          grid[`${r}-${c}`].density += 1;
          grid[`${r}-${c}`].color = answer.color;
        }
      });

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cell = grid[`${r}-${c}`];
          if (cell.density > 0) {
            ctx.beginPath();
            ctx.roundRect(c * gridSize + 2, r * gridSize + 2, gridSize - 4, gridSize - 4, 12);
            ctx.fillStyle = cell.color + '33';
            ctx.fill();
            
            const pulse = Math.sin(Date.now() / 600) * 0.15 + 0.85;
            ctx.fillStyle = cell.color + Math.floor(pulse * 120).toString(16).padStart(2, '0');
            ctx.fill();
          }
        }
      }

      if (Math.random() > 0.85 && activeQuestion) {
        const randomAnswer = activeQuestion.answers[Math.floor(Math.random() * activeQuestion.answers.length)];
        particles.push(new Particle(Math.random() * canvas.width, Math.random() * canvas.height, randomAnswer.color));
      }

      particles.forEach((p, i) => {
        p.update();
        p.draw();
        if (p.life <= 0) particles.splice(i, 1);
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, [votes, activeQuestion]);

  return (
    <div className="relative min-h-screen bg-background font-sans overflow-y-auto">
      <canvas ref={canvasRef} className="fixed inset-0 z-0" />

      {/* Modern UI Overlay */}
      <div className="relative z-10 p-8 md:p-16 flex flex-col min-h-screen w-full">
        
        {/* Top Navigation / Stats */}
        <div className="flex flex-col md:flex-row justify-between items-start gap-8 mb-12">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass p-8 max-w-xl shadow-2xl"
          >
            <div className="flex items-center gap-4 mb-4">
               <div className="p-3 bg-primary/20 rounded-2xl">
                <Globe className="w-8 h-8 text-primary animate-pulse" />
               </div>
               <div>
                  <h1 className="text-4xl md:text-5xl font-outfit font-bold tracking-tight text-white mb-1">
                    SHUTTER <span className="text-primary">STUDIO</span>
                  </h1>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full animate-pulse ${isConnected ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                    <span className={`text-[10px] font-mono font-bold uppercase tracking-widest ${isConnected ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {isConnected ? 'LIVE SESSION ACTIVE' : 'SYSTEM OFFLINE - CHECK BACKEND'}
                    </span>
                  </div>
               </div>
            </div>
          </motion.div>

          <div className="flex flex-wrap gap-4 w-full md:w-auto">
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass px-8 py-5 flex items-center gap-5 shadow-xl flex-1 md:flex-none"
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Users className="text-primary w-6 h-6" />
              </div>
              <div>
                <p className="text-3xl font-bold font-outfit text-white">{connectedUsers}</p>
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Users</p>
              </div>
            </motion.div>

            {activeQuestion && (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="glass px-8 py-5 flex items-center gap-5 shadow-xl border-accent/20 flex-1 md:flex-none"
              >
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                  <Timer className="text-accent w-6 h-6" />
                </div>
                <div>
                  <p className="text-3xl font-bold font-outfit text-white">{timeLeft}s</p>
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Time</p>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Center Content: Question & Results */}
        <div className="flex-1 flex flex-col items-center justify-center py-10">
          {activeQuestion ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass p-10 md:p-16 max-w-6xl w-full bg-[#1a0b2e]/80 border-white/5 shadow-[0_0_100px_rgba(168,85,247,0.15)]"
            >
              <div className="text-center mb-12 md:mb-16">
                 <span className="inline-block px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-bold text-muted-foreground mb-6 uppercase tracking-[0.3em]">SEGMENT {activeQuestion.id.slice(0,4)}</span>
                 <h2 className="text-4xl md:text-6xl font-outfit font-bold text-white leading-tight max-w-4xl mx-auto">{activeQuestion.text}</h2>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
                {activeQuestion.answers.map((answer, idx) => {
                  const voteCount = votes.filter(v => String(v.answerId) === String(answer.id)).length;
                  const percentage = votes.length > 0 ? Math.round((voteCount / votes.length) * 100) : 0;
                  
                  return (
                    <motion.button 
                      key={answer.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ 
                        opacity: 1, 
                        y: 0,
                        scale: voteCount > 0 ? [1, 1.05, 1] : 1 
                      }}
                      transition={{ 
                        delay: idx * 0.1,
                        scale: { duration: 0.3 }
                      }}
                      onClick={() => handleVote(answer.id)}
                      className="flex flex-col items-center group cursor-pointer active:scale-95 transition-transform"
                    >
                      <div className="relative w-36 h-36 md:w-44 md:h-44 flex items-center justify-center mb-6 md:mb-8 transition-transform duration-500 group-hover:scale-105">
                         <div 
                          className="absolute inset-0 rounded-full blur-[30px] opacity-20 transition-opacity group-hover:opacity-40" 
                          style={{ backgroundColor: answer.color }}
                        />
                        <div 
                          className="w-full h-full rounded-[2.5rem] border-2 flex flex-col items-center justify-center relative bg-background/50 backdrop-blur-sm shadow-2xl"
                          style={{ borderColor: answer.color + '44' }}
                        >
                          <span className="text-4xl md:text-5xl font-bold font-outfit" style={{ color: answer.color }}>{percentage}%</span>
                          <span className="text-[9px] font-bold text-muted-foreground uppercase mt-2">{voteCount} VOTES</span>
                        </div>
                      </div>
                      <h3 className="text-xl md:text-2xl font-bold text-white mb-2 tracking-tight">{answer.text}</h3>
                      <div className="w-8 h-0.5 bg-gradient-to-r from-transparent via-current to-transparent opacity-50" style={{ color: answer.color }} />
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center"
            >
              <div className="w-32 h-32 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-10 animate-pulse">
                <Activity className="text-primary w-16 h-16" />
              </div>
              <h2 className="text-5xl font-outfit font-bold text-white/20 tracking-tighter italic">SYNCHRONIZING SYSTEM...</h2>
            </motion.div>
          )}
        </div>

        {/* Footer: Joining Info */}
        <div className="flex justify-between items-end mt-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass p-10 flex items-center gap-12 bg-black/40 border-white/5 shadow-2xl"
          >
            <div className="bg-white p-3 rounded-3xl shadow-[0_0_40px_rgba(255,255,255,0.1)]">
              <QRCodeSVG 
                value={joinUrl} 
                size={160} 
                includeMargin={true}
                level="H"
              />
            </div>
            <div>
              <p className="text-xs font-bold text-primary uppercase tracking-[0.4em] mb-4">WANT TO JOIN?</p>
              <h4 className="text-4xl font-bold font-outfit text-white mb-2">SCAN TO VOTE</h4>
              <p className="text-xl text-muted-foreground font-medium mb-6">Point your camera to participate live</p>
              <div className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-white/5 border border-white/5">
                <span className="text-primary font-mono text-xl">{joinUrl.split('://')[1]}</span>
              </div>
            </div>
          </motion.div>

          <div className="text-right">
             <div className="glass px-6 py-4 border-emerald-500/10 bg-emerald-500/5">
                <p className="text-emerald-500 font-mono text-sm font-bold tracking-widest flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  SYSTEM STATUS: OPTIMAL // 60FPS
                </p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StandScreen;
