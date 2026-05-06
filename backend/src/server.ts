import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { saveVote, saveQuestion } from './firebase';
import os from 'os';

const getLocalIp = () => {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] || []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
};

const localIp = getLocalIp();

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Firebase Placeholder - User will need to provide service account or use emulator
// try {
//   admin.initializeApp({
//     credential: admin.credential.applicationDefault(),
//     databaseURL: process.env.FIREBASE_DATABASE_URL
//   });
// } catch (e) {
//   console.error("Firebase Admin Initialization Error", e);
// }

// In-memory state for fast real-time updates
interface Vote {
  userId: string;
  userName: string;
  avatar: string;
  answerId: string;
  timestamp: number;
}

interface Question {
  id: string;
  text: string;
  answers: { id: string; text: string; color: string }[];
  duration: number; // in seconds
  status: 'pending' | 'active' | 'ended';
  startTime?: number;
}

let activeQuestion: Question | null = null;
let currentVotes: Map<string, Vote> = new Map(); // Store votes by userId for uniqueness
let connectedUsers = 0;

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id} (Total: ${io.engine.clientsCount})`);

  // Send current state to new client immediately
  socket.emit('init', {
    activeQuestion,
    votes: Array.from(currentVotes.values()),
    connectedUsers: io.engine.clientsCount,
    localIp
  });

  // Notify all clients about the updated user count
  io.emit('userCountUpdate', io.engine.clientsCount);

  socket.on('vote', (vote: Vote) => {
    // Only accept votes for an active question
    if (!activeQuestion || activeQuestion.status !== 'active') {
      console.log(`[VOTE] Ignored vote from ${socket.id} - No active session`);
      return;
    }

    console.log(`[VOTE] Vote received: User ${vote.userId} -> Answer ${vote.answerId}`);

    // Create a new vote entry or update existing for this user
    const newVote = {
      ...vote,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now()
    };
    
    // Set/Overwrite the user's vote
    currentVotes.set(vote.userId, newVote);

    // Confirm to the voter
    socket.emit('voteConfirmed', { answerId: vote.answerId });

    // Broadcast the full list of unique votes
    const votesArray = Array.from(currentVotes.values());
    io.emit('voteUpdate', votesArray);
    console.log(`[VOTE] Broadcasted ${votesArray.length} total votes`);

    if (activeQuestion) {
      console.log(`[FIREBASE] Attempting to save vote to Firestore for question ${activeQuestion.id}...`);
      saveVote(activeQuestion.id, newVote)
        .then(() => console.log(`[FIREBASE] Vote saved successfully`))
        .catch(err => console.error(`[FIREBASE] Error saving vote:`, err));
    }
  });

  socket.on('admin:startQuestion', (question: Question) => {
    console.log(`[ADMIN] Starting question: ${question.text}`);
    activeQuestion = {
      ...question,
      status: 'active',
      startTime: Date.now()
    };
    
    currentVotes.clear(); 
    io.emit('questionStarted', activeQuestion);
    io.emit('voteUpdate', []);
    
    console.log(`[FIREBASE] Attempting to save question ${activeQuestion.id} to Firestore...`);
    saveQuestion(activeQuestion)
      .then(() => console.log(`[FIREBASE] Question saved successfully`))
      .catch(err => console.error(`[FIREBASE] Error saving question:`, err));
  });

  socket.on('admin:stopQuestion', () => {
    if (activeQuestion) {
      activeQuestion.status = 'ended';
      io.emit('questionEnded', activeQuestion);
    }
  });

  socket.on('disconnect', () => {
    io.emit('userCountUpdate', io.engine.clientsCount);
  });
});

const PORT = process.env.PORT || 3001;

httpServer.listen(PORT, () => {
  console.log(`[SERVER] Success: Running on port ${PORT}`);
}).on('error', (err: any) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`[SERVER] Error: Port ${PORT} is already in use. Please kill the process or use a different port.`);
  } else {
    console.error(`[SERVER] Critical Error:`, err);
  }
  process.exit(1);
});

