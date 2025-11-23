export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface Poll {
  id: string;
  question: string;
  options: PollOption[];
  createdAt: number;
  totalVotes: number;
  aiAnalysis?: string; // Cache for AI analysis
  category?: string;
}

export interface CreatePollData {
  question: string;
  options: string[];
}
