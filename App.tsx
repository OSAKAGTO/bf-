
import React, { useState, useEffect, useRef } from 'react';
import { WeaponType, GameStats, Vector2, Bullet, OtherPlayer } from './types';
import DrawSection from './components/DrawSection';
import FortuneTeller from './components/FortuneTeller';
import HistoryPanel from './components/HistoryPanel';
import { 
  User, Sword, MessageSquare, ShoppingCart, 
  Coins, Trophy, Gamepad2, Box, BrainCircuit, 
  LayoutDashboard, Heart, Zap, Crown, Target, Crosshair,
  ShieldCheck, AlertTriangle, Move, Sparkles, UserPlus,
  Radio, Cpu, Layers, Terminal
} from 'lucide-react';

const WORLD_SIZE = 10000;
const CLIENT_ID = "C_" + Math.random().toString(36).substring(7).toUpperCase();

interface Enemy {
  id: number;
  pos: Vector2;
  hp: number;
  maxHp: number;
  speed: number;
  type: 'NORMAL' | 'FAST' | 'TANK';
  attackCooldown: number;
  size: number;
  color: string;
}

interface DamageText {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
}

const App: React.FC = () => {
  // 核心狀態
  const [gameState, setGameState] = useState<'IDLE' | 'PLAYING' | 'GAMEOVER'>('IDLE');
  const [currentMode, setCurrentMode] = useState<'DASHBOARD' | 'ADVENTURE' | 'LOTTO' | 'FORTUNE'>('DASHBOARD');
  const [stats, setStats] = useState<GameStats>({ level: 1, xp: 0, coins: 500, atk: 1, spd: 1, score: 0, kills: 0, wave: 1, timeElapsed: 0 });
  const [lottoFragments, setLottoFragments] = useState(0); // 戰鬥中收集的樂透碎片
  const [playerHP, setPlayerHP] = useState(100);
  const [playerName, setPlayerName] = useState("");
  const [isLevelUp, setIsLevelUp] = useState(false);
  
  // 物理與渲染
  const posRef = useRef<Vector2>({ x: WORLD_SIZE / 2, y: WORLD_SIZE / 2 });
  const velRef = useRef<Vector2>({ x: 0, y: 0 });
  const [renderPos, setRenderPos] = useState<Vector2>({ x: WORLD_SIZE / 2, y: WORLD_SIZE / 2 });
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [bullets, setBullets] = useState<Bullet[]>([]);
  const [otherPlayers, setOtherPlayers] = useState<Record<string, OtherPlayer>>({});
  const [damageTexts, setDamageTexts] = useState<DamageText[]>([]);
  
  // 操作
  const [joystick, setJoystick] = useState<{ active: boolean, base: Vector2, current: Vector2 }>({ active: false, base: { x: 0, y: 0 }, current: { x: 0, y: 0 } });
  const keysPressed = useRef<Record<string, boolean>>({});
  const channel = useRef<BroadcastChannel | null>(null);
  const [screenShake, setScreenShake] = useState(0);

  // 初始化廣播
  useEffect(() => {
    channel.current = new BroadcastChannel('neon_core_v9');
    channel.current.onmessage = (e) => {
      const { type, data } = e.data;
      if (type === 'SYNC' && data.id !== CLIENT_ID) {
        setOtherPlayers(prev => ({ ...prev, [data.id]: { ...data, lastSeen: Date.now() } }));
      } else if (type === 'SHOOT' && data.ownerId !== CLIENT_ID) {
        setBullets(prev => [...prev, data]);
      }
    };
    return () => channel.current?.close();
  }, []);

  const addDamageText = (x: number, y: number, text: string, color = "#ff4757") => {
    const id = Date.now() + Math.random();
    setDamageTexts(prev => [...prev, { id, x, y, text, color }]);
    setTimeout(() => setDamageTexts(prev => prev.filter(t => t.id !== id)), 800);
  };

  const takeDamage = (dmg: number) => {
    setPlayerHP(h => {
      const newH = Math.max(0, h - dmg);
      if (newH === 0 && h > 0) {
        setGameState('GAMEOVER');
        setCurrentMode('DASHBOARD');
      }
      return newH;
    });
    setScreenShake(15);
    setTimeout(() => setScreenShake(0), 150);
    addDamageText(posRef.current.x, posRef.current.y, `-${dmg}`, "#ff4757");
  };

  const shoot = (clientX: number, clientY: number) => {
    if (gameState !== 'PLAYING' || currentMode !== 'ADVENTURE') return;
    const target = document.elementFromPoint(clientX, clientY);
    if (target?.closest('button') || target?.closest('.pointer-events-auto')) return;

    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const dist = Math.sqrt(dx*dx + dy*dy);
    if (dist < 10) return;

    const bullet: Bullet = {
      id: CLIENT_ID + "_" + Date.now(),
      ownerId: CLIENT_ID,
      pos: { x: posRef.current.x, y: posRef.current.y },
      vel: { x: (dx / dist) * 28, y: (dy / dist) * 28 },
      color: '#00f2ff',
      life: 55,
      damage: 30 * stats.atk
    };
    setBullets(prev => [...prev, bullet]);
    channel.current?.postMessage({ type: 'SHOOT', data: bullet });
  };

  // 生成敵人邏輯
  useEffect(() => {
    if (gameState !== 'PLAYING' || currentMode !== 'ADVENTURE') return;
    const spawnTimer = setInterval(() => {
      if (enemies.length < 15 + stats.level * 3) {
        const angle = Math.random() * Math.PI * 2;
        const dist = 900;
        const typeRoll = Math.random();
        let e: Enemy;
        if (typeRoll > 0.9) e = { id: Math.random(), pos: { x: posRef.current.x + Math.cos(angle)*dist, y: posRef.current.y + Math.sin(angle)*dist }, hp: 800, maxHp: 800, speed: 1.2, type: 'TANK', attackCooldown: 40, size: 90, color: '#bc13fe' };
        else if (typeRoll > 0.7) e = { id: Math.random(), pos: { x: posRef.current.x + Math.cos(angle)*dist, y: posRef.current.y + Math.sin(angle)*dist }, hp: 100, maxHp: 100, speed: 7, type: 'FAST', attackCooldown: 150, size: 40, color: '#f97316' };
        else e = { id: Math.random(), pos: { x: posRef.current.x + Math.cos(angle)*dist, y: posRef.current.y + Math.sin(angle)*dist }, hp: 200, maxHp: 200, speed: 3.5, type: 'NORMAL', attackCooldown: 90, size: 60, color: '#00f2ff' };
        setEnemies(prev => [...prev, e]);
      }
    }, 1500);
    return () => clearInterval(spawnTimer);
  }, [gameState, currentMode, enemies.length, stats.level]);

  // 物理循環
  useEffect(() => {
    if (gameState !== 'PLAYING' || currentMode !== 'ADVENTURE') return;
    const frame = () => {
      const acc = 1.4;
      const fric = 0.85;
      if (keysPressed.current['w']) velRef.current.y -= acc;
      if (keysPressed.current['s']) velRef.current.y += acc;
      if (keysPressed.current['a']) velRef.current.x -= acc;
      if (keysPressed.current['d']) velRef.current.x += acc;

      if (joystick.active) {
        const dx = joystick.current.x - joystick.base.x;
        const dy = joystick.current.y - joystick.base.y;
        const d = Math.sqrt(dx*dx + dy*dy);
        if (d > 5) {
          velRef.current.x += (dx / d) * acc;
          velRef.current.y += (dy / d) * acc;
        }
      }

      velRef.current.x *= fric; velRef.current.y *= fric;
      posRef.current.x += velRef.current.x; posRef.current.y += velRef.current.y;
      setRenderPos({ ...posRef.current });

      setBullets(prev => prev.map(b => ({ ...b, pos: { x: b.pos.x + b.vel.x, y: b.pos.y + b.vel.y }, life: b.life - 1 })).filter(b => b.life > 0));

      setEnemies(prev => prev.map(e => {
        const dx = posRef.current.x - e.pos.x;
        const dy = posRef.current.y - e.pos.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 500 && e.attackCooldown <= 0) {
          setBullets(b => [...b, { id: "E_"+Math.random(), ownerId: "ENEMY", isEnemy: true, pos: { x: e.pos.x, y: e.pos.y }, vel: { x: (dx/dist)*12, y: (dy/dist)*12 }, color: e.color, life: 80, damage: 10 }]);
          e.attackCooldown = 100;
        }
        return { ...e, pos: { x: e.pos.x + (dx/dist)*e.speed, y: e.pos.y + (dy/dist)*e.speed }, attackCooldown: e.attackCooldown - 1 };
      }));

      setBullets(prev => prev.filter(b => {
        if (b.ownerId === CLIENT_ID) {
          let hit = false;
          setEnemies(curr => curr.map(e => {
            if (Math.sqrt((b.pos.x - e.pos.x)**2 + (b.pos.y - e.pos.y)**2) < e.size/2) {
              hit = true;
              if (e.hp - b.damage <= 0) {
                setStats(s => ({ ...s, score: s.score + 100, kills: s.kills + 1, xp: s.xp + 50, coins: s.coins + 20 }));
                setLottoFragments(f => f + 1); // 擊敗敵人獲得樂透碎片
                return null;
              }
              return { ...e, hp: e.hp - b.damage };
            }
            return e;
          }).filter(Boolean) as Enemy[]);
          return !hit;
        } else {
          if (Math.sqrt((b.pos.x - posRef.current.x)**2 + (b.pos.y - posRef.current.y)**2) < 40) {
            takeDamage(b.damage);
            return false;
          }
          return true;
        }
      }));

      requestAnimationFrame(frame);
    };
    const req = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(req);
  }, [gameState, currentMode, joystick.active]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => keysPressed.current[e.key.toLowerCase()] = true;
    const up = (e: KeyboardEvent) => keysPressed.current[e.key.toLowerCase()] = false;
    window.addEventListener('keydown', down); window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, []);

  const handleStartGame = () => {
    if (!playerName.trim()) return;
    setGameState('PLAYING');
    setCurrentMode('ADVENTURE');
    setPlayerHP(100);
    setEnemies([]);
    setBullets([]);
    posRef.current = { x: WORLD_SIZE / 2, y: WORLD_SIZE / 2 };
  };

  return (
    <div className="h-screen w-full flex flex-col bg-[#010208] text-white overflow-hidden select-none font-['Noto_Sans_TC']">
      {/* 頂部導航/狀態欄 */}
      <nav className="h-16 bg-black/80 backdrop-blur-xl border-b border-cyan-500/20 px-8 flex items-center justify-between z-[100] relative">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-transparent to-purple-500/5 pointer-events-none"></div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
             <div className="bg-cyan-500 p-2 rounded-lg shadow-[0_0_15px_#00f2ff]"><Terminal className="w-5 h-5 text-black" /></div>
             <h1 className="orbitron font-black text-xl italic tracking-tighter">NEON ORACLE <span className="text-cyan-400 text-[10px] not-italic ml-2 uppercase opacity-50">v2.1.0</span></h1>
          </div>
          <div className="hidden md:flex gap-4">
             <div className="bg-white/5 px-4 py-1.5 rounded-full border border-white/10 flex items-center gap-2">
                <Radio className="w-3 h-3 text-green-400 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Sync Active</span>
             </div>
          </div>
        </div>

        <div className="flex items-center gap-8">
           <div className="flex items-center gap-4 bg-white/5 px-5 py-2 rounded-2xl border border-white/5">
              <div className="flex flex-col items-end">
                 <span className="text-[9px] font-black text-cyan-400 uppercase leading-none mb-1 tracking-tighter">Lotto Fragments</span>
                 <span className="orbitron font-black text-lg text-white leading-none">{lottoFragments} / 10</span>
              </div>
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
                 <Box className={`w-5 h-5 text-cyan-400 ${lottoFragments >= 10 ? 'animate-bounce' : ''}`} />
              </div>
           </div>
           <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                 <p className="orbitron font-black text-xs">{playerName || "GUEST_USER"}</p>
                 <p className="text-cyan-400 text-[9px] font-bold">PROTOCOL LEVEL {stats.level}</p>
              </div>
              <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-xl border border-white/20 shadow-lg flex items-center justify-center">
                 <User className="w-6 h-6" />
              </div>
           </div>
        </div>
      </nav>

      {/* 主工作區 */}
      <main className="flex-1 relative overflow-hidden">
        {currentMode === 'DASHBOARD' ? (
          <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_center,_#0a0b1e_0%,_#010208_100%)]">
            <div className="max-w-6xl w-full p-12 grid grid-cols-1 lg:grid-cols-2 gap-12 animate-in fade-in zoom-in duration-700">
               {/* 左側：身份驗證 */}
               <div className="flex flex-col justify-center">
                  <h2 className="text-7xl font-black orbitron italic mb-6 tracking-tighter leading-tight">
                    AUTHENTICATE <br /> <span className="text-cyan-500">SYSTEM CORE</span>
                  </h2>
                  <p className="text-slate-500 text-lg font-medium mb-12 leading-relaxed max-w-md">
                    歡迎進入霓虹指揮中心。收集戰場碎片以啟動樂透核心，獲得來自 Gemini 的戰略加持。
                  </p>
                  
                  {gameState === 'IDLE' ? (
                    <div className="space-y-6">
                       <div className="bg-white/5 p-1 rounded-3xl border border-white/10 focus-within:border-cyan-500 transition-all shadow-2xl">
                          <input 
                            type="text" 
                            placeholder="輸入您的操作員代碼..." 
                            value={playerName}
                            onChange={(e) => setPlayerName(e.target.value)}
                            className="w-full bg-transparent border-none outline-none px-8 py-6 text-2xl font-black orbitron uppercase text-white placeholder:text-white/10"
                            maxLength={15}
                          />
                       </div>
                       <button 
                         onClick={handleStartGame}
                         disabled={!playerName.trim()}
                         className="w-full bg-cyan-500 hover:bg-cyan-400 text-black font-black py-8 rounded-3xl text-3xl shadow-[0_15px_0_#008ba3] active:translate-y-2 active:shadow-none transition-all flex items-center justify-center gap-4 disabled:opacity-30"
                       >
                         啟動冒險協議 <Zap className="w-8 h-8 fill-black" />
                       </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-6">
                       <button onClick={() => setCurrentMode('ADVENTURE')} className="bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 p-8 rounded-[2.5rem] font-black text-2xl hover:bg-cyan-500 hover:text-black transition-all group">
                          <Sword className="w-10 h-10 mb-4 group-hover:scale-125 transition-transform" /> 繼續冒險
                       </button>
                       <button onClick={() => setCurrentMode('LOTTO')} className="bg-purple-500/10 border border-purple-500/30 text-purple-400 p-8 rounded-[2.5rem] font-black text-2xl hover:bg-purple-500 hover:text-black transition-all group">
                          <Box className="w-10 h-10 mb-4 group-hover:scale-125 transition-transform" /> 樂透核心
                       </button>
                    </div>
                  )}
               </div>
               
               {/* 右側：即時數據監控 */}
               <div className="bg-white/[0.02] border border-white/5 rounded-[4rem] p-12 backdrop-blur-3xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-10 opacity-5"><Cpu className="w-64 h-64" /></div>
                  <div className="flex items-center gap-4 mb-10">
                     <Layers className="w-6 h-6 text-cyan-500" />
                     <h3 className="orbitron font-black text-xl tracking-widest text-white/80">CORE MONITOR</h3>
                  </div>
                  
                  <div className="space-y-8">
                     <div className="flex justify-between items-end border-b border-white/5 pb-6">
                        <div>
                           <p className="text-[10px] text-white/30 font-black uppercase mb-2">累計殲滅</p>
                           <p className="orbitron text-4xl font-black">{stats.kills}</p>
                        </div>
                        <div className="text-right">
                           <p className="text-[10px] text-white/30 font-black uppercase mb-2">生存評價</p>
                           <p className="orbitron text-2xl font-black text-cyan-400">RANK S</p>
                        </div>
                     </div>
                     <div className="flex justify-between items-end">
                        <div>
                           <p className="text-[10px] text-white/30 font-black uppercase mb-2">樂透碎片收集</p>
                           <div className="flex gap-1 mt-2">
                              {[...Array(10)].map((_, i) => (
                                <div key={i} className={`h-2 w-6 rounded-full ${i < lottoFragments ? 'bg-cyan-500 shadow-[0_0_10px_#00f2ff]' : 'bg-white/10'}`}></div>
                              ))}
                           </div>
                        </div>
                        <p className="orbitron text-lg font-black text-white/40">{Math.floor((lottoFragments/10)*100)}%</p>
                     </div>
                  </div>
                  
                  <div className="mt-16 bg-cyan-500/5 p-6 rounded-3xl border border-cyan-500/10 flex items-center gap-6">
                     <Radio className="w-8 h-8 text-cyan-500 animate-ping" />
                     <p className="text-sm font-medium text-cyan-400/80 leading-relaxed">
                        「戰士，收集 10 個核心碎片即可啟動超能樂透，獲得神秘加成代碼。」
                     </p>
                  </div>
               </div>
            </div>
          </div>
        ) : currentMode === 'ADVENTURE' ? (
          <div className="absolute inset-0 bg-[#05060f]">
            {/* 遊戲渲染層 */}
            <div className="absolute inset-0 pointer-events-none opacity-20" style={{ backgroundImage: 'radial-gradient(#22d3ee 1px, transparent 0)', backgroundSize: '60px 60px', transform: `translate(${-renderPos.x % 60}px, ${-renderPos.y % 60}px)` }}></div>
            
            <div className="absolute inset-0 flex items-center justify-center" style={{ transform: `translate(${(Math.random()-0.5)*screenShake}px, ${(Math.random()-0.5)*screenShake}px)` }}>
               <div className="relative">
                  {/* 敵人 */}
                  {enemies.map(e => (
                    <div key={e.id} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: e.pos.x - renderPos.x, top: e.pos.y - renderPos.y }}>
                       <div className="rounded-2xl border-b-8 border-black/40 shadow-2xl flex items-center justify-center animate-pulse" style={{ width: e.size, height: e.size, backgroundColor: e.color }}>
                          <div className="flex gap-2"><div className="w-2 h-2 bg-white rounded-full"></div><div className="w-2 h-2 bg-white rounded-full"></div></div>
                       </div>
                    </div>
                  ))}
                  {/* 子彈 */}
                  {bullets.map(b => (
                    <div key={b.id} className="absolute rounded-full shadow-[0_0_15px_white]" style={{ width: b.isEnemy ? 12 : 8, height: b.isEnemy ? 12 : 8, left: b.pos.x - renderPos.x, top: b.pos.y - renderPos.y, backgroundColor: b.color }} />
                  ))}
                  {/* 玩家 */}
                  <div className="relative z-50">
                     <div className="absolute -inset-16 bg-cyan-400/10 blur-3xl rounded-full animate-pulse"></div>
                     <div className={`w-20 h-20 bg-cyan-500 rounded-[2rem] border-b-[10px] border-cyan-800 shadow-2xl flex flex-col items-center justify-center transform ${velRef.current.x > 1 ? 'rotate-6' : velRef.current.x < -1 ? '-rotate-6' : ''}`}>
                        <div className="flex gap-4 mb-2"><div className="w-4 h-4 bg-white rounded-lg"></div><div className="w-4 h-4 bg-white rounded-lg"></div></div>
                        <div className="w-10 h-1 bg-black/20 rounded-full"></div>
                     </div>
                  </div>
               </div>
            </div>

            {/* 戰鬥 HUD */}
            <div className="absolute bottom-10 left-10 w-72 pointer-events-none z-[100]">
               <div className="bg-black/60 backdrop-blur-2xl p-6 rounded-[2.5rem] border border-white/10 shadow-2xl pointer-events-auto">
                  <div className="flex justify-between items-center mb-3">
                     <span className="text-[10px] font-black orbitron text-white/40 tracking-widest uppercase">Integrity</span>
                     <span className="orbitron font-black text-sm">{playerHP}%</span>
                  </div>
                  <div className="h-3 bg-white/5 rounded-full overflow-hidden mb-6">
                     <div className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 rounded-full transition-all" style={{ width: `${playerHP}%` }}></div>
                  </div>
                  <div className="flex justify-between items-center mb-1">
                     <span className="text-[10px] font-black orbitron text-white/40 tracking-widest uppercase">Fragments</span>
                     <span className="orbitron font-black text-sm text-cyan-400">{lottoFragments}/10</span>
                  </div>
                  <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                     <div className="h-full bg-cyan-500 shadow-[0_0_10px_#00f2ff]" style={{ width: `${(lottoFragments/10)*100}%` }}></div>
                  </div>
               </div>
            </div>

            {/* 搖桿控制區 */}
            {joystick.active && (
              <div className="absolute pointer-events-none z-[200]" style={{ left: joystick.base.x, top: joystick.base.y }}>
                <div className="w-32 h-32 bg-white/5 rounded-full border border-white/10 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
                  <div className="w-14 h-14 bg-cyan-500 rounded-full shadow-[0_0_30px_#00f2ff]" style={{ transform: `translate(${Math.min(50, Math.max(-50, joystick.current.x - joystick.base.x))}px, ${Math.min(50, Math.max(-50, joystick.current.y - joystick.base.y))}px)` }}></div>
                </div>
              </div>
            )}
            
            <div 
               className="absolute inset-0 cursor-crosshair" 
               onMouseDown={(e) => shoot(e.clientX, e.clientY)}
               onTouchStart={(e) => {
                  const cx = e.touches[0].clientX;
                  const cy = e.touches[0].clientY;
                  if (cx < window.innerWidth / 2) {
                    setJoystick({ active: true, base: { x: cx, y: cy }, current: { x: cx, y: cy } });
                  } else { shoot(cx, cy); }
               }}
               onTouchMove={(e) => {
                  if (joystick.active) setJoystick(prev => ({ ...prev, current: { x: e.touches[0].clientX, y: e.touches[0].clientY } }));
               }}
               onTouchEnd={() => setJoystick({ active: false, base: { x: 0, y: 0 }, current: { x: 0, y: 0 } })}
            ></div>
          </div>
        ) : currentMode === 'LOTTO' ? (
          <div className="absolute inset-0 overflow-y-auto custom-scrollbar p-12 bg-[#02030d]">
             <div className="max-w-4xl mx-auto">
                {lottoFragments >= 10 ? (
                  <DrawSection onSaveResult={() => setLottoFragments(f => f - 10)} />
                ) : (
                  <div className="h-[600px] flex flex-col items-center justify-center text-center">
                     <div className="w-48 h-48 bg-white/5 rounded-full border-4 border-dashed border-white/10 flex items-center justify-center mb-10">
                        <Box className="w-24 h-24 text-white/10" />
                     </div>
                     <h3 className="text-5xl font-black orbitron mb-6">CORE LOCKED</h3>
                     <p className="text-white/40 text-xl font-medium mb-12 max-w-md">收集至少 10 個樂透碎片以啟動開獎機。目前進度：{lottoFragments}/10</p>
                     <button onClick={() => setCurrentMode('ADVENTURE')} className="bg-cyan-500 text-black px-12 py-5 rounded-2xl font-black text-xl orbitron hover:scale-105 active:scale-95 transition-all">前往收集碎片</button>
                  </div>
                )}
             </div>
          </div>
        ) : (
          <div className="absolute inset-0 overflow-y-auto custom-scrollbar p-12 bg-[#02030d]">
             <div className="max-w-4xl mx-auto"><FortuneTeller /></div>
          </div>
        )}

        {/* 死亡畫面 */}
        {gameState === 'GAMEOVER' && (
          <div className="absolute inset-0 bg-black/95 z-[500] flex items-center justify-center p-12 backdrop-blur-3xl animate-in fade-in duration-500">
             <div className="max-w-2xl w-full text-center">
                <div className="w-32 h-32 bg-red-500/10 border border-red-500 rounded-full flex items-center justify-center mx-auto mb-10 animate-pulse">
                   <AlertTriangle className="w-16 h-16 text-red-500" />
                </div>
                <h2 className="text-7xl font-black orbitron italic mb-4">CRITICAL FAILURE</h2>
                <p className="text-white/40 font-bold mb-16 uppercase tracking-[0.4em]">操作員代碼 {playerName}：通訊已中斷</p>
                <div className="grid grid-cols-2 gap-6 mb-16">
                   <div className="bg-white/5 p-8 rounded-3xl border border-white/10">
                      <p className="text-[10px] text-white/30 font-black uppercase mb-1">任務總積分</p>
                      <p className="orbitron text-4xl font-black">{stats.score.toLocaleString()}</p>
                   </div>
                   <div className="bg-white/5 p-8 rounded-3xl border border-white/10">
                      <p className="text-[10px] text-white/30 font-black uppercase mb-1">獲取碎片</p>
                      <p className="orbitron text-4xl font-black text-cyan-400">{lottoFragments}</p>
                   </div>
                </div>
                <button onClick={() => setGameState('IDLE')} className="w-full bg-white text-black font-black py-8 rounded-3xl text-3xl orbitron shadow-[0_15px_0_#cbd5e1] active:translate-y-2 active:shadow-none transition-all">返回指揮中心</button>
             </div>
          </div>
        )}
      </main>

      {/* 底部功能切換器 */}
      <footer className="h-24 bg-black border-t border-white/5 flex items-center justify-center z-[100]">
        <div className="flex bg-white/5 p-2 rounded-[2.5rem] border border-white/5 gap-2">
           {[
             { id: 'DASHBOARD', icon: LayoutDashboard, label: '指揮中心' },
             { id: 'ADVENTURE', icon: Sword, label: '冒險協議' },
             { id: 'LOTTO', icon: Box, label: '樂透核心' },
             { id: 'FORTUNE', icon: BrainCircuit, label: 'AI 占卜' }
           ].map(m => (
             <button
               key={m.id}
               onClick={() => setCurrentMode(m.id as any)}
               className={`w-32 h-16 rounded-2xl flex flex-col items-center justify-center transition-all group ${currentMode === m.id ? 'bg-cyan-500 text-black scale-105 shadow-[0_0_30px_rgba(6,182,212,0.4)]' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
             >
                <m.icon className={`w-5 h-5 mb-1 ${currentMode === m.id ? 'fill-black' : ''}`} />
                <span className="text-[9px] font-black orbitron uppercase tracking-tighter">{m.label}</span>
             </button>
           ))}
        </div>
      </footer>
    </div>
  );
};

export default App;
