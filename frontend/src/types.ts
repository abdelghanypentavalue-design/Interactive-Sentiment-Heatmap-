export interface Vote {
  userId: string;
  userName: string;
  avatar: string;
  answerId: string;
  timestamp: number;
}

export interface Answer {
  id: string;
  text: string;
  color: string;
}

export interface Question {
  id: string;
  text: string;
  answers: Answer[];
  duration: number;
  status: 'pending' | 'active' | 'ended';
  startTime?: number;
}

export interface AppState {
  activeQuestion: Question | null;
  votes: Vote[];
  connectedUsers: number;
}
