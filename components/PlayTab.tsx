import React, { useEffect, useRef, useState } from 'react';
import { Play, Square, Activity, ChevronDown, BrainCircuit, Sparkles, Gamepad2, TrendingUp } from 'lucide-react';
import { BetSettings, Coin, Stats, StrategyType, BetResult } from '../types';
import { CoinSelector } from './CoinSelector';
import { COIN_META } from '../constants';

interface PlayTabProps {
  balance: number;
  selectedCoin: Coin;
  onCoinChange: (coin: Coin) => void;
  settings: BetSettings;
  onSettingsChange: (newSettings: BetSettings) => void;
  isRunning: boolean;
  onStart: () => void;
  onStop: () => void;
  lastResult: BetResult | null;
  stats: Stats;
  strategy: StrategyType;
  history: BetResult[];
  isDemoMode?: boolean;
}

export const PlayTab: React.FC<PlayTabProps> = ({
  balance,
  selectedCoin,
  onCoinChange,
  settings,
  onSettingsChange,
  isRunning,
  onStart,
  onStop,
  lastResult,
  stats,
  strategy,
  history,
  isDemoMode = false
}) => {
  
  const [isCoinSelectorOpen, setIsCoinSelectorOpen] = useState(false);

  // Handlers for input changes keeping Math intact
  const handlePayoutChange = (val: string) => {
    const p = parseFloat(val);
    if (!isNaN(p) && p > 0) {
      const c = 99 / p;
      onSettingsChange({ ...settings, payout: p, chance: parseFloat(c.toFixed(3)) });
    }
  };

  const handleChanceChange = (val: string) => {
    const c = parseFloat(val);
    if (!isNaN(c) && c > 0 && c < 100) {
      const p = 99 / c;
      onSettingsChange({ ...settings, chance: c, payout: parseFloat(p.toFixed(4)) });
    }
  };

  const handleBetChange = (val: string) => {
      const b = parseFloat(val);
      if(!isNaN(b)) {
          onSettingsChange({...settings, baseBet: b});
      }
  }

  // Real-time Balance Animation Logic
  const prevBalanceRef = useRef(balance);
  const [balanceFlash, setBalanceFlash] = useState<'win' | 'loss' | null>(null);

  useEffect(() => {
    if (balance !== prevBalanceRef.current) {
        if (balance > prevBalanceRef.current) {
            setBalanceFlash('win');
        } else if (balance < prevBalanceRef.current) {
            setBalanceFlash('loss');
        }
        prevBalanceRef.current = balance;

        const timer = setTimeout(() => {
            setBalanceFlash(null);
        }, 200); 
        return () => clearTimeout(timer);
    }
  }, [balance]);

  const potentialProfit = (settings.baseBet * settings.payout) - settings.baseBet;
  const currentCoinMeta = COIN_META[selectedCoin];

  // Helper for small icon display
  const getSmallIcon = () => {
    if (selectedCoin === Coin.PLAY) {
        return <Gamepad2 size={16} className="text-white" />;
    }
    
    let iconKey = currentCoinMeta.ticker.toLowerCase();
    if (iconKey === 'pol') iconKey = 'matic';
    const iconUrl = `https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@1a63530be6e374711a8554f31b17e4cb92c25fa5/svg/color/${iconKey}.svg`;

    return (
        <img 
            src={iconUrl} 
            alt={currentCoinMeta.ticker} 
            className="w-full h-full object-contain"
            onError={(e) => {
                e.currentTarget.style.display = 'none';
                // Fallback handled by container bg color in return JSX
            }} 
        />
    );
  };

  // --- AI ANALYSIS LOGIC ---
  const recentHistory = history.slice(0, 10);
  const recentWins = recentHistory.filter(h => h.won).length;
  const winRate = recentHistory.length > 0 ? (recentWins / recentHistory.length) * 100 : 50;
  
  let aiConfidence = 50;
  let aiPrediction = "WAITING";
  let aiColor = "text-gray-400";

  if (stats.currentStreak >= 2) {
      aiConfidence = 85;
      aiPrediction = "WIN STREAK";
      aiColor = "text-green-400";
  } else if (stats.currentStreak <= -3) {
      aiConfidence = 70;
      aiPrediction = "REVERSAL"; // Gambler's Fallacy logic often used in bots
      aiColor = "text-yellow-400";
  } else if (winRate < 30) {
      aiConfidence = 20;
      aiPrediction = "COLD";
      aiColor = "text-blue-400";
  } else {
      aiPrediction = "VOLATILE";
      aiConfidence = 45;
  }

  return (
    <div className="flex flex-col h-full bg-gray-900 text-gray-200 p-3 md:p-6 overflow-y-auto custom-scrollbar">
      
      <CoinSelector 
        isOpen={isCoinSelectorOpen}
        onClose={() => setIsCoinSelectorOpen(false)}
        onSelect={onCoinChange}
        currentCoin={selectedCoin}
      />

      {/* Main Grid: Single col on Mobile, 12 cols on Desktop */}
      <div className="flex-1 flex flex-col md:grid md:grid-cols-12 md:gap-8 min-h-0">
        
        {/* LEFT PANEL: Controls */}
        <div className="md:col-span-7 lg:col-span-8 flex flex-col gap-4">
            
            {/* Balance Section */}
            <div className={`bg-gray-800 p-4 md:p-6 rounded-xl border relative transition-colors duration-300 shadow-xl mt-2 ${isDemoMode ? 'border-yellow-500/50' : 'border-gray-700'}`}>
                <label className="text-sm text-gray-400 absolute -top-3 left-4 bg-gray-800 px-2 flex items-center gap-2 font-bold uppercase tracking-wider">
                    {isDemoMode ? <span className="text-yellow-400">DEMO Balance</span> : 'Current Balance'}
                    {isRunning && <span className="flex h-3 w-3 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                    </span>}
                </label>
                
                <div className="flex justify-between items-center mt-1">
                    <div className="flex flex-col">
                        <span className={`text-3xl md:text-5xl font-mono font-bold transition-all duration-200 transform origin-left
                            ${balanceFlash === 'win' ? 'text-green-400 scale-105 shadow-green-500/50 drop-shadow-lg' : ''}
                            ${balanceFlash === 'loss' ? 'text-red-500 scale-95' : ''}
                            ${!balanceFlash && (balance < settings.baseBet ? 'text-red-500' : 'text-white')}
                        `}>
                            {balance.toFixed(8)}
                        </span>
                        {/* Real-time Profit Indicator */}
                        {stats.profit !== 0 && (
                            <div className={`text-sm md:text-base font-mono mt-1 font-bold ${stats.profit >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                {stats.profit > 0 ? '+' : ''}{stats.profit.toFixed(8)} <span className="text-xs text-gray-500">PROFIT</span>
                            </div>
                        )}
                    </div>

                    {/* Custom Coin Trigger Button */}
                    <button 
                        onClick={() => !isRunning && setIsCoinSelectorOpen(true)}
                        disabled={isRunning}
                        className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-3 rounded-xl border border-gray-600 transition-all shadow-md active:scale-95"
                    >
                        <div className="w-8 h-8 rounded-full flex items-center justify-center shadow-sm overflow-hidden" style={{ backgroundColor: currentCoinMeta.color }}>
                            {getSmallIcon()}
                        </div>
                        <span className="font-bold text-base hidden sm:inline">{selectedCoin}</span>
                        <ChevronDown size={18} className="text-gray-400" />
                    </button>
                </div>
            </div>

            {/* AI INSIGHT PANEL */}
            <div className="bg-gray-800/60 border border-blue-500/30 rounded-xl p-3 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-2 opacity-20">
                    <BrainCircuit size={48} className="text-blue-400" />
                </div>
                <div className="flex items-center gap-2 mb-3 px-1">
                    <Sparkles size={16} className="text-blue-400" />
                    <span className="text-xs uppercase font-bold text-blue-300 tracking-wider">Neural Engine Analysis</span>
                </div>
                
                <div className="grid grid-cols-3 gap-3">
                    <div className="bg-black/40 rounded-lg p-2 flex flex-col items-center">
                        <span className="text-[10px] md:text-xs text-gray-500 uppercase font-bold">Win Prob</span>
                        <span className="text-sm md:text-base font-mono font-bold text-white">{winRate.toFixed(0)}%</span>
                    </div>
                    <div className="bg-black/40 rounded-lg p-2 flex flex-col items-center">
                        <span className="text-[10px] md:text-xs text-gray-500 uppercase font-bold">Prediction</span>
                        <span className={`text-sm md:text-base font-bold ${aiColor} animate-pulse`}>{aiPrediction}</span>
                    </div>
                    <div className="bg-black/40 rounded-lg p-2 flex flex-col items-center">
                        <span className="text-[10px] md:text-xs text-gray-500 uppercase font-bold">Confidence</span>
                        <div className="w-full bg-gray-700 h-2 mt-2 rounded-full overflow-hidden">
                            <div 
                                className="h-full bg-blue-500 transition-all duration-500"
                                style={{ width: `${aiConfidence}%` }}
                            ></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bet Input */}
            <div className="bg-gray-800 p-4 rounded-xl border border-gray-700">
                <div className="flex justify-between text-sm text-gray-400 mb-2 font-bold uppercase">
                    <span>Bet Amount</span>
                </div>
                <div className="relative">
                    <input
                        type="number"
                        step="0.00000001"
                        value={settings.baseBet.toFixed(8)}
                        onChange={(e) => handleBetChange(e.target.value)}
                        disabled={isRunning}
                        className="w-full bg-black border border-gray-600 rounded-lg p-4 text-center font-mono text-white text-2xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all disabled:opacity-50"
                    />
                </div>
                {/* Quick Bet Buttons */}
                <div className="flex gap-2 mt-3">
                    <button disabled={isRunning} onClick={() => handleBetChange((settings.baseBet * 0.1).toString())} className="flex-1 bg-gray-700 hover:bg-gray-600 active:bg-gray-500 disabled:opacity-50 text-xs md:text-sm font-bold py-3 rounded-lg border border-gray-600 transition-colors">10%</button>
                    <button disabled={isRunning} onClick={() => handleBetChange(balance.toString())} className="flex-1 bg-gray-700 hover:bg-gray-600 active:bg-gray-500 disabled:opacity-50 text-xs md:text-sm font-bold py-3 rounded-lg border border-gray-600 transition-colors">MAX</button>
                    <button disabled={isRunning} onClick={() => handleBetChange((settings.baseBet / 2).toString())} className="flex-1 bg-gray-700 hover:bg-gray-600 active:bg-gray-500 disabled:opacity-50 text-xs md:text-sm font-bold py-3 rounded-lg border border-gray-600 transition-colors">1/2</button>
                    <button disabled={isRunning} onClick={() => handleBetChange((settings.baseBet * 2).toString())} className="flex-1 bg-gray-700 hover:bg-gray-600 active:bg-gray-500 disabled:opacity-50 text-xs md:text-sm font-bold py-3 rounded-lg border border-gray-600 transition-colors">x2</button>
                    <button disabled={isRunning} onClick={() => handleBetChange("0.00000001")} className="flex-1 bg-gray-700 hover:bg-gray-600 active:bg-gray-500 disabled:opacity-50 text-xs md:text-sm font-bold py-3 rounded-lg border border-gray-600 transition-colors">MIN</button>
                </div>
            </div>

            {/* Chance & Payout */}
            <div className="grid grid-cols-2 gap-4 bg-gray-800 p-4 rounded-xl border border-gray-700">
                <div>
                    <label className="text-xs uppercase text-gray-500 font-bold block mb-2">Payout (X)</label>
                    <input 
                        type="number" 
                        value={settings.payout}
                        onChange={(e) => handlePayoutChange(e.target.value)}
                        disabled={isRunning}
                        className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-center font-mono text-lg font-bold disabled:opacity-50 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                </div>
                <div>
                    <label className="text-xs uppercase text-gray-500 font-bold block mb-2">Chance (%)</label>
                    <input 
                        type="number" 
                        value={settings.chance}
                        onChange={(e) => handleChanceChange(e.target.value)}
                        disabled={isRunning}
                        className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-center font-mono text-lg font-bold disabled:opacity-50 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                </div>
            </div>

            {/* Controls */}
            <div className="flex gap-4 mt-2 mb-4 md:mb-0">
                {!isRunning ? (
                    <button 
                        onClick={onStart}
                        className="flex-1 bg-gradient-to-b from-green-600 to-green-700 hover:from-green-500 hover:to-green-600 text-white font-bold py-5 rounded-xl shadow-lg border-t border-green-400 active:scale-95 transition-all flex items-center justify-center gap-3 group text-lg"
                    >
                        <div className="bg-green-800 p-1.5 rounded-full group-hover:bg-green-700 transition-colors shadow-inner">
                            <Play size={20} fill="currentColor" />
                        </div>
                        START BOT
                    </button>
                ) : (
                    <button 
                        onClick={onStop}
                        className="flex-1 bg-gradient-to-b from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold py-5 rounded-xl shadow-lg border-t border-red-400 active:scale-95 transition-all flex items-center justify-center gap-3 group text-lg"
                    >
                        <div className="bg-red-800 p-1.5 rounded-full group-hover:bg-red-700 transition-colors shadow-inner">
                            <Square size={20} fill="currentColor" />
                        </div>
                        STOP BOT
                    </button>
                )}
            </div>

        </div>

        {/* RIGHT PANEL: History & Stats */}
        <div className="md:col-span-5 lg:col-span-4 flex flex-col gap-4 min-h-0 h-full pb-4 md:pb-0">
            
             {/* Info Stats */}
            <div className="grid grid-cols-3 gap-3 text-center text-sm font-mono">
                <div className="bg-gray-800 p-3 rounded-lg border border-gray-700">
                    <div className="text-gray-500 text-[10px] md:text-xs uppercase font-bold mb-1">Profit/Win</div>
                    <div className="text-green-400 font-bold truncate">{potentialProfit.toFixed(8)}</div>
                </div>
                <div className="bg-gray-800 p-3 rounded-lg border border-gray-700">
                    <div className="text-gray-500 text-[10px] md:text-xs uppercase font-bold mb-1">Strategy</div>
                    <div className="text-blue-400 truncate px-1 font-bold">{strategy.split(' ')[0]}</div>
                </div>
                <div className="bg-gray-800 p-3 rounded-lg border border-gray-700">
                    <div className="text-gray-500 text-[10px] md:text-xs uppercase font-bold mb-1">Total Bets</div>
                    <div className="text-white font-bold">{stats.wins + stats.losses}</div>
                </div>
            </div>

            {/* Last Result Log */}
            <div className="flex-1 bg-gray-800 rounded-xl border border-gray-700 p-3 overflow-hidden flex flex-col min-h-[250px] shadow-inner">
                <div className="text-sm text-gray-400 border-b border-gray-600 pb-3 mb-2 flex justify-between items-center px-2 font-bold">
                    <span className="flex items-center gap-2"><Activity size={16} className="text-blue-500" /> Live Feed</span>
                    <span className="bg-black/40 px-3 py-1 rounded text-xs">Streak: <span className={`font-bold ${stats.currentStreak > 0 ? 'text-green-400' : stats.currentStreak < 0 ? 'text-red-400' : 'text-gray-400'}`}>{stats.currentStreak}</span></span>
                </div>
                <div className="flex-1 overflow-y-auto font-mono text-xs md:text-sm space-y-1.5 pr-1 custom-scrollbar">
                    {history.filter(h => h.coin === selectedCoin).map((bet) => (
                        <div key={bet.id} className={`px-3 py-2 rounded flex justify-between items-center animate-in slide-in-from-top-1 fade-in duration-200 ${bet.won ? 'bg-green-500/10 text-green-400 border-l-4 border-green-500' : 'bg-red-500/10 text-red-400 border-l-4 border-red-500'}`}>
                            <span className="w-10 font-bold">{bet.won ? 'WIN' : 'LOSS'}</span>
                            <span className="flex-1 text-center text-gray-300 opacity-75">{bet.betAmount.toFixed(8)}</span>
                            <span className="w-24 text-right font-bold">{bet.profit > 0 ? '+' : ''}{bet.profit.toFixed(8)}</span>
                        </div>
                    ))}
                    
                    {history.length === 0 && (
                        <div className="h-full flex flex-col items-center justify-center text-gray-600 gap-3 opacity-30">
                            <TrendingUp size={48} />
                            <span className="text-sm">Waiting for bets...</span>
                        </div>
                    )}
                </div>
            </div>
        </div>

      </div>
    </div>
  );
};