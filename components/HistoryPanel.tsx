
import React from 'react';
import { GameStats } from '../types';
import { Activity, History } from 'lucide-react';

interface HistoryPanelProps {
  results: Array<GameStats & { id: string, date: string }>;
}

const HistoryPanel: React.FC<HistoryPanelProps> = ({ results }) => {
  const mockResults = [
    { id: '1', score: 12450, kills: 85, wave: 12, date: '2025.03.10', rank: 'S' },
    { id: '2', score: 8900, kills: 62, wave: 9, date: '2025.03.09', rank: 'A' },
    { id: '3', score: 4500, kills: 30, wave: 5, date: '2025.03.08', rank: 'C' },
  ];

  const displayResults = results.length > 0 ? results : mockResults;

  return (
    <div className="glass-ui rounded-[2.5rem] p-10 h-full border border-white/5">
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-4">
          <History className="w-6 h-6 text-cyan-400" />
          <h3 className="orbitron text-xl font-black text-white tracking-widest">作戰檔案</h3>
        </div>
        <Activity className="w-5 h-5 text-slate-700" />
      </div>
      
      <div className="space-y-6 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
        {displayResults.map((res) => (
          <div key={res.id} className="bg-slate-900/40 rounded-3xl p-6 border border-white/5 hover:border-cyan-500/30 transition-all group cursor-default">
            <div className="flex justify-between items-center mb-4">
              <span className="text-[10px] font-black text-cyan-500 px-3 py-1.5 bg-cyan-500/10 rounded-lg border border-cyan-500/20 orbitron">
                評價 {res.rank || 'S-'}
              </span>
              <span className="text-[10px] text-slate-600 orbitron tracking-wider">
                紀錄時間 {res.date}
              </span>
            </div>
            <div className="flex justify-between items-end">
              <div>
                <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">任務總積分</p>
                <p className="orbitron text-2xl text-white group-hover:text-cyan-400 transition-colors font-black">{res.score.toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">殲滅數</p>
                <p className="orbitron text-sm text-slate-400 font-bold">{res.kills} 單位</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HistoryPanel;
