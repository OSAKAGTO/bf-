
import React from 'react';

interface LottoBallProps {
  number: number;
  isSpecial?: boolean;
  isRevealing?: boolean;
  size?: 'md' | 'lg';
}

// Fix: Implement component logic to resolve "not a module" error
const LottoBall: React.FC<LottoBallProps> = ({ 
  number, 
  isSpecial = false, 
  isRevealing = false, 
  size = 'md' 
}) => {
  const sizeClasses = size === 'lg' ? 'w-14 h-14 text-xl md:w-16 md:h-16 md:text-2xl' : 'w-10 h-10 text-sm';
  const colorClasses = isSpecial 
    ? 'bg-gradient-to-br from-rose-500 to-red-700 text-white shadow-[0_0_15px_rgba(225,29,72,0.4)]' 
    : 'bg-gradient-to-br from-amber-300 to-amber-500 text-slate-900 shadow-[0_0_15px_rgba(245,158,11,0.4)]';

  return (
    <div className={`
      ${sizeClasses} ${colorClasses}
      rounded-full flex items-center justify-center font-black shadow-lg
      ${isRevealing ? 'animate-bounce' : ''}
      transition-all duration-300 transform hover:scale-110
    `}>
      {number}
    </div>
  );
};

export default LottoBall;
