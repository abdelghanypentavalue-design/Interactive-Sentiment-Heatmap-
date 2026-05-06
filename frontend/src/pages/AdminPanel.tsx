import React, { useState } from 'react';
import { useSocket } from '../context/SocketContext';
import type { Question, Answer, Vote } from '../types';
import { Plus, Trash2, Play, Square, Users, BarChart3, Clock, LayoutDashboard, Settings, Activity, Send, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PRESET_COLORS = ['#a855f7', '#ec4899', '#22d3ee', '#f59e0b', '#10b981', '#f87171'];

const AdminPanel: React.FC = () => {
  const { socket, isConnected } = useSocket();
  const [questionText, setQuestionText] = useState('');
  const [duration, setDuration] = useState(15);
  const [answers, setAnswers] = useState<Partial<Answer>[]>([
    { id: '1', text: 'Yes', color: PRESET_COLORS[0] },
    { id: '2', text: 'No', color: PRESET_COLORS[1] }
  ]);

  const [activeSession, setActiveSession] = useState<Question | null>(null);
  const [votes, setVotes] = useState<Vote[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  React.useEffect(() => {
    if (!socket) return;

    socket.on('init', (data: { activeQuestion: Question | null, votes: Vote[] }) => {
      setActiveSession(data.activeQuestion);
      setVotes(data.votes);
    });

    socket.on('voteUpdate', (updatedVotes: Vote[]) => {
      setVotes(updatedVotes);
    });

    socket.on('questionStarted', (question: Question) => {
      setActiveSession(question);
      setVotes([]);
    });

    socket.on('questionEnded', () => {
      setActiveSession(null);
    });

    return () => {
      socket.off('init');
      socket.off('voteUpdate');
      socket.off('questionStarted');
      socket.off('questionEnded');
    };
  }, [socket]);

  const showStatus = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const addAnswer = () => {
    if (answers.length >= 6) return;
    const nextIndex = answers.length + 1;
    setAnswers([...answers, { 
      id: Math.random().toString(36).substr(2, 9), 
      text: `Option ${answers.length + 1}`, 
      color: PRESET_COLORS[answers.length] 
    }]);
  };

  const removeAnswer = (index: number) => {
    setAnswers(answers.filter((_, i) => i !== index));
  };

  const updateAnswer = (index: number, text: string) => {
    const newAnswers = [...answers];
    newAnswers[index].text = text;
    setAnswers(newAnswers);
  };

  const handleStart = () => {
    if (!socket || !questionText || answers.some(a => !a.text)) return;

    const question: Question = {
      id: Math.random().toString(36).substr(2, 9),
      text: questionText,
      answers: answers as Answer[],
      duration,
      status: 'active'
    };

    socket.emit('admin:startQuestion', question);
    setActiveSession(question);
  };

  const handleStop = () => {
    if (!socket) return;
    socket.emit('admin:stopQuestion');
    setActiveSession(null);
    showStatus('Session terminated successfully.');
  };


  return (
    <div className="min-h-screen bg-[#0f071d] text-foreground flex">
      {/* Sidebar Navigation */}
      <aside className="w-72 border-r border-white/5 bg-[#0a0514] p-8 hidden lg:flex flex-col gap-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
            <LayoutDashboard className="text-white w-6 h-6" />
          </div>
          <span className="text-xl font-outfit font-bold tracking-tight">ADMIN <span className="text-primary">CORE</span></span>
        </div>

        <nav className="space-y-2">
          <div 
            onClick={() => setActiveSession(null)}
            className={`p-3 rounded-xl flex items-center gap-3 font-semibold transition-colors cursor-pointer ${!activeSession ? 'bg-primary/10 text-primary' : 'hover:bg-white/5 text-muted-foreground'}`}
          >
            <Plus className="w-5 h-5" />
            <span>Create New</span>
          </div>
          <div 
            onClick={() => alert('History feature coming soon!')}
            className="p-3 rounded-xl hover:bg-white/5 text-muted-foreground flex items-center gap-3 font-medium transition-colors cursor-pointer"
          >
            <BarChart3 className="w-5 h-5" />
            <span>History</span>
          </div>
          <div 
            onClick={() => alert('Settings feature coming soon!')}
            className="p-3 rounded-xl hover:bg-white/5 text-muted-foreground flex items-center gap-3 font-medium transition-colors cursor-pointer"
          >
            <Settings className="w-5 h-5" />
            <span>Settings</span>
          </div>
        </nav>

        <div className="mt-auto p-4 glass rounded-2xl">
          <p className="text-[10px] font-bold text-muted-foreground uppercase mb-2">System Status</p>
          <div className="flex items-center gap-2 text-emerald-400 text-xs">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>All nodes operational</span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-10 lg:p-16 relative">
        <AnimatePresence>
          {statusMessage && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="fixed bottom-10 right-10 z-50 glass-card px-6 py-4 bg-emerald-500/20 border-emerald-500/30 text-emerald-400 font-bold flex items-center gap-3"
            >
              <CheckCircle2 className="w-5 h-5" />
              {statusMessage}
            </motion.div>
          )}
        </AnimatePresence>
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-16">
          <div>
            <h1 className="text-5xl font-outfit font-bold tracking-tight mb-2">Control <span className="text-primary">Panel</span></h1>
            <p className="text-muted-foreground font-medium">Create and manage real-time voting experiences.</p>
          </div>
          <div className="flex gap-4">
            <div className="glass px-6 py-3 flex items-center gap-3 shadow-sm border-white/5">
              <Users className="w-5 h-5 text-primary" />
              <span className="text-lg font-bold font-outfit">124 <span className="text-muted-foreground text-xs font-medium ml-1">LIVE USERS</span></span>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
          {/* Editor Card */}
          <div className="xl:col-span-2 space-y-8">
            <div className="glass-card p-10 border-white/5">
              <div className="flex items-center justify-between mb-10">
                <h2 className="text-2xl font-bold flex items-center gap-3">
                  <Plus className="w-6 h-6 text-primary" />
                  Configuration
                </h2>
              </div>

              <div className="space-y-10">
                <div className="space-y-4">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                    Question Content
                  </label>
                  <input
                    type="text"
                    placeholder="E.g., How would you rate the keynote?"
                    value={questionText}
                    onChange={(e) => setQuestionText(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl p-6 text-xl text-white focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all placeholder:text-muted-foreground/30 font-medium"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="space-y-4">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                      <Clock className="w-4 h-4" /> Timer (Seconds)
                    </label>
                    <input
                      type="number"
                      value={duration}
                      onChange={(e) => setDuration(parseInt(e.target.value))}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 text-white focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all font-bold"
                    />
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Options</label>
                    <button 
                      onClick={addAnswer}
                      className="text-xs font-bold text-primary hover:text-white transition-colors bg-primary/5 px-4 py-2 rounded-lg border border-primary/10"
                    >
                      + ADD CHOICE
                    </button>
                  </div>
                  
                  <div className="grid gap-4">
                    {answers.map((answer, index) => (
                      <motion.div 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        key={index} 
                        className="flex gap-4 group"
                      >
                        <div className="w-16 h-16 rounded-2xl flex-shrink-0 shadow-lg border-4 border-white/5" style={{ backgroundColor: answer.color }} />
                        <div className="flex-1 relative">
                          <input
                            type="text"
                            placeholder={`Option ${index + 1}`}
                            value={answer.text}
                            onChange={(e) => updateAnswer(index, e.target.value)}
                            className="w-full h-full bg-white/5 border border-white/10 rounded-2xl px-6 text-white focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all font-semibold"
                          />
                        </div>
                        <button 
                          onClick={() => removeAnswer(index)}
                          className="p-4 rounded-2xl bg-rose-500/5 text-rose-500/40 hover:text-rose-500 hover:bg-rose-500/10 transition-all border border-transparent hover:border-rose-500/20"
                        >
                          <Trash2 className="w-6 h-6" />
                        </button>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Monitoring Column */}
          <div className="space-y-8">
            <div className={`glass-card p-10 border-white/5 overflow-hidden relative ${activeSession ? 'ring-2 ring-primary/30' : ''}`}>
              <h2 className="text-2xl font-bold mb-8 flex items-center gap-3">
                <Activity className="w-6 h-6 text-accent" />
                Live Feed
              </h2>

              {activeSession ? (
                <div className="space-y-10 relative z-10">
                  <div className="p-6 rounded-2xl bg-primary/10 border border-primary/20 backdrop-blur-sm">
                    <p className="text-[10px] text-primary uppercase font-black tracking-widest mb-3">PUSHED CONTENT</p>
                    <p className="text-xl font-bold font-outfit leading-snug">{activeSession.text}</p>
                  </div>

                  <div className="space-y-4">
                     <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Live Results ({votes.length} Total Votes)</p>
                     <div className="grid gap-3">
                       {activeSession.answers.map(a => {
                         const voteCount = votes.filter(v => v.answerId === a.id).length;
                         const percentage = votes.length > 0 ? Math.round((voteCount / votes.length) * 100) : 0;
                         
                         return (
                           <div key={a.id} className="flex flex-col p-4 rounded-xl bg-white/5 border border-white/5 group hover:bg-white/10 transition-colors">
                              <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-3">
                                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: a.color }} />
                                  <span className="text-sm font-semibold">{a.text}</span>
                                </div>
                                <span className="text-xs font-bold text-primary">{voteCount} Votes ({percentage}%)</span>
                              </div>
                              <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${percentage}%` }}
                                  className="h-full bg-primary"
                                  style={{ backgroundColor: a.color }}
                                />
                              </div>
                           </div>
                         );
                       })}
                     </div>
                  </div>

                  <button
                    onClick={handleStop}
                    className="w-full py-5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 font-bold hover:bg-rose-500 hover:text-white transition-all shadow-lg shadow-rose-500/10 flex items-center justify-center gap-3"
                  >
                    <Square className="w-5 h-5 fill-current" />
                    TERMINATE SESSION
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center space-y-6">
                  <div className="w-24 h-24 bg-white/5 rounded-3xl flex items-center justify-center border border-white/5 animate-pulse">
                    <Play className="w-10 h-10 text-muted-foreground/30" />
                  </div>
                  <div>
                    <p className="text-xl font-bold text-white/40">Broadcasting Idle</p>
                    <p className="text-sm text-muted-foreground/40 max-w-[200px] mx-auto mt-2">Ready to launch your next interactive segment.</p>
                  </div>
                </div>
              )}

              {/* Background Accent for Active Session */}
              {activeSession && (
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-[80px] -mr-16 -mt-16 pointer-events-none" />
              )}
            </div>

            {!activeSession && (
               <button
                onClick={handleStart}
                disabled={!isConnected || !questionText || answers.some(a => !a.text)}
                className={`w-full py-6 rounded-2xl font-bold text-xl flex items-center justify-center gap-4 group transition-all duration-300 ${(!isConnected || !questionText || answers.some(a => !a.text)) ? 'bg-white/5 text-white/20 cursor-not-allowed border border-white/5' : 'btn-gradient text-white cursor-pointer hover:scale-[1.02] active:scale-95 shadow-xl shadow-primary/20'}`}
              >
                <Send className={`w-6 h-6 transition-transform ${(!isConnected || !questionText || answers.some(a => !a.text)) ? '' : 'group-hover:translate-x-1 group-hover:-translate-y-1'}`} />
                {!isConnected ? 'CONNECTING...' : (!questionText ? 'ENTER QUESTION' : (answers.some(a => !a.text) ? 'FILL ALL OPTIONS' : 'LAUNCH LIVE'))}
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

// Internal missing icons for the redesign
export default AdminPanel;
