import React, { useState, useEffect } from 'react';
import { Plus, LayoutGrid, Github } from 'lucide-react';
import PollCard from './components/PollCard';
import CreatePollModal from './components/CreatePollModal';
import { Poll, CreatePollData } from './types';

// Mock Data for initial state
const INITIAL_POLLS: Poll[] = [
  {
    id: '1',
    question: 'Which frontend framework will dominate in 2025?',
    createdAt: Date.now(),
    totalVotes: 142,
    options: [
      { id: 'opt1', text: 'React', votes: 65 },
      { id: 'opt2', text: 'Vue', votes: 30 },
      { id: 'opt3', text: 'Svelte', votes: 35 },
      { id: 'opt4', text: 'Angular', votes: 12 },
    ]
  },
  {
    id: '2',
    question: 'Best sci-fi movie of the last decade?',
    createdAt: Date.now() - 100000,
    totalVotes: 89,
    options: [
      { id: 'optA', text: 'Interstellar', votes: 40 },
      { id: 'optB', text: 'Dune', votes: 35 },
      { id: 'optC', text: 'Arrival', votes: 10 },
      { id: 'optD', text: 'Blade Runner 2049', votes: 4 },
    ]
  }
];

const App: React.FC = () => {
  const [polls, setPolls] = useState<Poll[]>(INITIAL_POLLS);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Handle creating a new poll
  const handleCreatePoll = (data: CreatePollData) => {
    const newPoll: Poll = {
      id: Date.now().toString(),
      question: data.question,
      createdAt: Date.now(),
      totalVotes: 0,
      options: data.options.map((text, index) => ({
        id: `opt-${Date.now()}-${index}`,
        text,
        votes: 0
      }))
    };
    setPolls([newPoll, ...polls]);
  };

  // Handle voting on a poll
  const handleVote = (pollId: string, optionId: string) => {
    setPolls(currentPolls => 
      currentPolls.map(poll => {
        if (poll.id !== pollId) return poll;
        
        return {
          ...poll,
          totalVotes: poll.totalVotes + 1,
          options: poll.options.map(opt => {
            if (opt.id !== optionId) return opt;
            return { ...opt, votes: opt.votes + 1 };
          })
        };
      })
    );
  };

  // Handle updating AI analysis
  const handleAnalyzeUpdate = (pollId: string, analysis: string) => {
    setPolls(currentPolls =>
      currentPolls.map(poll => 
        poll.id === pollId ? { ...poll, aiAnalysis: analysis } : poll
      )
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm backdrop-blur-lg bg-opacity-80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg shadow-lg shadow-indigo-200">
               <LayoutGrid className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
              VoxPopuli
            </h1>
          </div>
          <div className="flex items-center gap-4">
             <a 
               href="#" 
               className="hidden sm:flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors text-sm font-medium"
             >
               <Github className="w-4 h-4" />
               <span>Source</span>
             </a>
             <button 
               onClick={() => setIsModalOpen(true)}
               className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all transform active:scale-95 shadow-md shadow-indigo-200 flex items-center gap-2"
             >
               <Plus className="w-4 h-4" />
               New Poll
             </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header / Intro */}
        <div className="mb-10 text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-800 tracking-tight mb-3">
            Make your opinion count.
          </h2>
          <p className="text-slate-500 text-lg max-w-2xl mx-auto">
            Create polls instantly with AI, vote in real-time, and get smart insights on the results.
          </p>
        </div>

        {/* Poll Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          {polls.map(poll => (
            <PollCard 
              key={poll.id} 
              poll={poll} 
              onVote={handleVote}
              onAnalyzeUpdate={handleAnalyzeUpdate}
            />
          ))}
        </div>

        {polls.length === 0 && (
          <div className="text-center py-20 text-slate-400">
            <p>No polls yet. Create one to get started!</p>
          </div>
        )}
      </main>

      {/* Floating Action Button for Mobile */}
      <button 
        onClick={() => setIsModalOpen(true)}
        className="fixed bottom-6 right-6 md:hidden bg-indigo-600 text-white p-4 rounded-full shadow-xl shadow-indigo-300 z-40 active:scale-90 transition-transform"
      >
        <Plus className="w-6 h-6" />
      </button>

      <CreatePollModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSubmit={handleCreatePoll}
      />
    </div>
  );
};

export default App;
