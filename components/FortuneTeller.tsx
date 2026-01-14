
import React, { useState } from 'react';
import { getLuckyAnalysis } from '../services/geminiService';
import { BrainCircuit, Sparkles, Loader2, Star } from 'lucide-react';

const ZODIACS = [
  "牡羊座", "金牛座", "雙子座", "巨蟹座", 
  "獅子座", "處女座", "天秤座", "天蠍座", 
  "射手座", "摩羯座", "水瓶座", "雙魚座"
];

const FortuneTeller: React.FC = () => {
  const [analysis, setAnalysis] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [selectedZodiac, setSelectedZodiac] = useState("");

  const handleConsult = async () => {
    if (!selectedZodiac) {
      alert("請先選擇您的星座或生肖");
      return;
    }
    setLoading(true);
    const result = await getLuckyAnalysis("台灣熱門樂透", selectedZodiac);
    setAnalysis(result || "");
    setLoading(false);
  };

  return (
    <div className="glass-panel rounded-[2.5rem] p-10 mt-10 border border-purple-500/20 shadow-[0_0_50px_rgba(168,85,247,0.1)] relative overflow-hidden">
      {/* 裝飾元素 */}
      <div className="absolute top-0 right-0 p-8 opacity-10">
        <Star className="w-24 h-24 text-purple-400 rotate-12" />
      </div>

      <div className="flex flex-col md:flex-row items-start md:items-center gap-6 mb-10">
        <div className="p-5 bg-gradient-to-br from-purple-500 to-indigo-700 rounded-[1.5rem] shadow-lg">
          <BrainCircuit className="w-10 h-10 text-white" />
        </div>
        <div>
          <h3 className="text-3xl font-black text-white mb-1">AI 命理星盤</h3>
          <p className="text-purple-300/60 font-medium">結合 Gemini 超強算力，為您解讀今日財氣脈動</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="flex-1 relative">
          <select 
            value={selectedZodiac}
            onChange={(e) => setSelectedZodiac(e.target.value)}
            className="w-full bg-slate-900/60 border border-white/10 rounded-2xl px-5 py-4 text-white appearance-none focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-bold cursor-pointer"
          >
            <option value="">請選擇您的星座</option>
            {ZODIACS.map(z => <option key={z} value={z}>{z}</option>)}
          </select>
          <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
            ▼
          </div>
        </div>
        
        <button
          onClick={handleConsult}
          disabled={loading}
          className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black px-10 py-4 rounded-2xl flex items-center justify-center gap-3 hover:scale-105 active:scale-95 disabled:opacity-50 transition-all shadow-xl shadow-purple-900/20"
        >
          {loading ? <Loader2 className="animate-spin w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
          分析今日財運
        </button>
      </div>

      {analysis && (
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-[2rem] p-8 relative">
          <div className="absolute -top-3 left-8 px-4 py-1 bg-purple-600 rounded-full text-[10px] font-black uppercase tracking-widest">
            AI Insight
          </div>
          <div className="prose prose-invert max-w-none">
            <p className="text-slate-200 leading-relaxed text-lg whitespace-pre-wrap font-medium italic">
              「{analysis}」
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default FortuneTeller;
