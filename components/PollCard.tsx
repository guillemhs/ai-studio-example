import React, { useState } from 'react';
import { Poll, PollOption } from '../types';
import { analyzePollResults } from '../services/geminiService';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Sparkles, BarChart2, CheckCircle2, Share2, Loader2 } from 'lucide-react';

interface PollCardProps {
  poll: Poll;
  onVote: (pollId: string, optionId: string) => void;
  onAnalyzeUpdate: (pollId: string, analysis: string) => void;
}

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#14b8a6'];

const PollCard: React.FC<PollCardProps> = ({ poll, onVote, onAnalyzeUpdate }) => {
  const [hasVoted, setHasVoted] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  const handleVote = (optionId: string) => {
    if (hasVoted) return;
    setSelectedOption(optionId);
    onVote(poll.id, optionId);
    setHasVoted(true);
  };

  const handleAnalyze = async () => {
    if (poll.aiAnalysis) return; // Already analyzed
    setIsAnalyzing(true);
    try {
      const analysis = await analyzePollResults(poll);
      onAnalyzeUpdate(poll.id, analysis);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const chartData = poll.options.map(opt => ({
    name: opt.text.length > 15 ? opt.text.substring(0, 15) + '...' : opt.text,
    fullText: opt.text,
    votes: opt.votes
  }));

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow duration-300">
      <div className="p-6">
        <h3 className="text-xl font-bold text-slate-800 mb-4 leading-snug">
          {poll.question}
        </h3>

        {!hasVoted ? (
          <div className="space-y-3">
            {poll.options.map((option) => (
              <button
                key={option.id}
                onClick={() => handleVote(option.id)}
                className="w-full text-left px-4 py-3 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50 hover:text-indigo-700 transition-all duration-200 group flex items-center justify-between"
              >
                <span className="font-medium text-slate-700 group-hover:text-indigo-700">{option.text}</span>
                <div className="w-5 h-5 rounded-full border-2 border-slate-300 group-hover:border-indigo-500 transition-colors" />
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ left: 0, right: 30, top: 0, bottom: 0 }}>
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    width={100} 
                    tick={{ fontSize: 11, fill: '#64748b' }} 
                    interval={0}
                  />
                  <Tooltip 
                    cursor={{fill: '#f1f5f9'}}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="votes" radius={[0, 4, 4, 0]} barSize={20}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex items-center justify-between text-sm text-slate-500 border-t border-slate-100 pt-4">
               <div className="flex items-center gap-2">
                 <CheckCircle2 className="w-4 h-4 text-green-500" />
                 <span>Voted</span>
               </div>
               <span>{poll.totalVotes} votes total</span>
            </div>

            {/* AI Analysis Section */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 relative overflow-hidden">
               {poll.aiAnalysis ? (
                 <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                   <div className="flex items-center gap-2 mb-2 text-indigo-600 font-semibold">
                     <Sparkles className="w-4 h-4" />
                     <h3>Gemini Insight</h3>
                   </div>
                   <p className="text-slate-700 text-sm leading-relaxed italic">
                     "{poll.aiAnalysis}"
                   </p>
                 </div>
               ) : (
                 <div className="flex items-center justify-between">
                   <span className="text-slate-500 text-sm">Want deeper insights?</span>
                   <button 
                     onClick={handleAnalyze}
                     disabled={isAnalyzing}
                     className="flex items-center gap-2 px-3 py-1.5 bg-white border border-indigo-200 text-indigo-600 rounded-lg text-sm font-medium hover:bg-indigo-50 transition-colors shadow-sm disabled:opacity-50"
                   >
                     {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                     {isAnalyzing ? "Analyzing..." : "Ask AI"}
                   </button>
                 </div>
               )}
            </div>
          </div>
        )}
      </div>
      
      {/* Footer Actions */}
      <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
         <span className="text-xs text-slate-400 font-mono">ID: {poll.id.slice(0, 8)}</span>
         <button className="text-slate-400 hover:text-slate-600 transition-colors">
           <Share2 className="w-4 h-4" />
         </button>
      </div>
    </div>
  );
};

export default PollCard;
