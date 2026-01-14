
import React, { useState, useRef } from 'react';
import { LottoType, LOTTO_CONFIGS, DrawResult } from '../types';
import LottoBall from './LottoBall';
import { Sparkles, RotateCcw, Copy, Check, Cpu, Zap, Radio } from 'lucide-react';

interface DrawSectionProps {
  onSaveResult: (result: DrawResult) => void;
}

const DrawSection: React.FC<DrawSectionProps> = ({ onSaveResult }) => {
  const [selectedType, setSelectedType] = useState<LottoType>(LottoType.BIG_LOTTO);
  const [revealedNumbers, setRevealedNumbers] = useState<number[]>([]);
  const [revealedSpecial, setRevealedSpecial] = useState<number | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [copied, setCopied] = useState(false);

  const startDraw = async () => {
    if (isDrawing) return;
    setIsDrawing(true);
    setRevealedNumbers([]);
    setRevealedSpecial(null);
    setCopied(false);

    const config = LOTTO_CONFIGS[selectedType];
    const finalNumbers: number[] = [];
    while (finalNumbers.length < config.count) {
      const r = Math.floor(Math.random() * config.maxNumber) + 1;
      if (!finalNumbers.includes(r)) finalNumbers.push(r);
    }
    finalNumbers.sort((a, b) => a - b);
    
    let finalSpecial: number | undefined;
    if (config.hasSpecial && config.specialMax) {
      finalSpecial = Math.floor(Math.random() * config.specialMax) + 1;
    }

    for (let i = 0; i < finalNumbers.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 800));
      setRevealedNumbers(prev => [...prev, finalNumbers[i]]);
    }

    if (finalSpecial) {
      await new Promise(resolve => setTimeout(resolve, 1200));
      setRevealedSpecial(finalSpecial);
    }

    setIsDrawing(false);
    onSaveResult({
      id: Math.random().toString(36).substr(2, 9),
      type: selectedType,
      numbers: finalNumbers,
      specialNumber: finalSpecial,
      timestamp: Date.now(),
    });
  };

  return (
    <div className="bg-white/[0.02] border border-white/10 rounded-[4rem] p-12 backdrop-blur-3xl relative overflow-hidden shadow-2xl animate-in zoom-in duration-500">
      <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none"><Zap className="w-48 h-48 text-cyan-500" /></div>
      
      <div className="flex flex-col md:flex-row justify-between items-center mb-16 gap-8">
        <div className="flex items-center gap-5">
          <div className="bg-cyan-500 p-3 rounded-2xl shadow-[0_0_20px_#00f2ff]"><Cpu className="w-8 h-8 text-black" /></div>
          <div>
            <h2 className="text-4xl font-black orbitron italic text-white tracking-tighter">CORE EXTRACTOR</h2>
            <div className="flex items-center gap-2 mt-1">
               <Radio className="w-3 h-3 text-cyan-400 animate-pulse" />
               <p className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">Awaiting Extraction Sequence</p>
            </div>
          </div>
        </div>
        
        <div className="flex bg-white/5 p-2 rounded-3xl border border-white/10">
          {(Object.values(LottoType) as string[]).map((type) => (
            <button
              key={type}
              disabled={isDrawing}
              onClick={() => { setSelectedType(type as LottoType); setRevealedNumbers([]); setRevealedSpecial(null); }}
              className={`px-6 py-3 rounded-2xl transition-all text-xs font-black orbitron ${selectedType === type ? 'bg-cyan-500 text-black shadow-lg' : 'text-white/40 hover:text-white'}`}
            >
              {type.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* 核心提取區 */}
      <div className="relative h-80 flex items-center justify-center bg-black/40 rounded-[3rem] border border-white/5 mb-16 overflow-hidden">
         <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(#22d3ee 1px, transparent 1px), linear-gradient(90deg, #22d3ee 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
         
         {revealedNumbers.length === 0 && !isDrawing ? (
           <div className="text-center group cursor-pointer" onClick={startDraw}>
              <div className="w-32 h-32 mx-auto mb-6 rounded-full border-4 border-dashed border-white/10 flex items-center justify-center group-hover:border-cyan-500/50 transition-all group-hover:rotate-90">
                 <RotateCcw className="w-12 h-12 text-white/10 group-hover:text-cyan-500/50" />
              </div>
              <p className="text-white/20 font-black orbitron text-sm uppercase tracking-[0.3em]">Initialize Core Extraction</p>
           </div>
         ) : (
           <div className="flex flex-wrap justify-center gap-6 px-10">
              {revealedNumbers.map((num, i) => (
                <div key={i} className="animate-in fade-in zoom-in slide-in-from-bottom-8 duration-500" style={{ animationDelay: `${i*0.1}s` }}>
                   <LottoBall number={num} size="lg" />
                </div>
              ))}
              {revealedSpecial !== null && (
                <div className="flex items-center gap-6 animate-in fade-in zoom-in duration-700">
                   <div className="w-1 h-12 bg-white/5 rounded-full"></div>
                   <LottoBall number={revealedSpecial} isSpecial size="lg" />
                </div>
              )}
           </div>
         )}
      </div>

      <div className="flex flex-col sm:flex-row justify-center items-center gap-6">
        <button
          onClick={startDraw}
          disabled={isDrawing}
          className={`relative group px-16 py-8 rounded-[2rem] text-3xl font-black orbitron italic transition-all overflow-hidden ${isDrawing ? 'bg-white/5 text-white/20 cursor-not-allowed' : 'bg-cyan-500 text-black hover:scale-105 shadow-[0_15px_0_#008ba3] active:translate-y-2 active:shadow-none'}`}
        >
          {isDrawing ? 'EXTRACTING...' : 'START EXTRACTION'}
          {!isDrawing && <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>}
        </button>

        {!isDrawing && revealedNumbers.length > 0 && (
          <button 
            onClick={() => { navigator.clipboard.writeText(revealedNumbers.join(', ')); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
            className="p-8 rounded-[2rem] bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all"
          >
            {copied ? <Check className="w-8 h-8 text-green-400" /> : <Copy className="w-8 h-8" />}
          </button>
        )}
      </div>
    </div>
  );
};

export default DrawSection;
