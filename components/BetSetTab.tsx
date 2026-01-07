import React, { useState } from 'react';
import { BetSettings, StrategyType } from '../types';
import { STRATEGIES } from '../constants';
import { Brain, Settings, Target, ShieldAlert, CheckCircle, ArrowRight, ChevronDown, ChevronRight, Percent, Coins, Zap } from 'lucide-react';

interface BetSetTabProps {
  settings: BetSettings;
  onSettingsChange: (s: BetSettings) => void;
  strategy: StrategyType;
  onStrategyChange: (s: StrategyType) => void;
}

export const BetSetTab: React.FC<BetSetTabProps> = ({
  settings,
  onSettingsChange,
  strategy,
  onStrategyChange
}) => {

  const applyRecommendation = (recPayout: number) => {
      // Calculate chance based on 99% RTP standard
      const newChance = parseFloat((99 / recPayout).toFixed(3));
      onSettingsChange({
          ...settings,
          payout: recPayout,
          chance: newChance
      });
  };

  const categories = ['Essentials', 'Pro Strategies', 'AI Models'];
  
  // Initialize with the category containing the active strategy open
  const [expandedCategories, setExpandedCategories] = useState<string[]>(() => {
    const activeStrat = STRATEGIES.find(s => s.id === strategy);
    return activeStrat ? [activeStrat.category] : ['Essentials'];
  });

  const toggleCategory = (category: string) => {
      setExpandedCategories(prev => 
        prev.includes(category) 
            ? prev.filter(c => c !== category)
            : [...prev, category]
      );
  };

  return (
    <div className="p-4 md:p-6 bg-gray-900 text-gray-200 h-full overflow-y-auto custom-scrollbar">
      
      <div className="md:grid md:grid-cols-2 md:gap-8 h-full">
        {/* Left Column: Strategies */}
        <div className="mb-8 md:mb-0">
            <h3 className="text-blue-400 font-bold mb-4 flex items-center gap-2 text-lg">
                <Brain size={24} /> AI Strategy Model
            </h3>
            
            <div className="space-y-4">
                {categories.map((category) => {
                    const isExpanded = expandedCategories.includes(category);
                    const categoryStrategies = STRATEGIES.filter(s => s.category === category);
                    const hasActive = categoryStrategies.some(s => s.id === strategy);

                    return (
                        <div key={category} className="border border-gray-700 rounded-xl overflow-hidden bg-gray-800/30">
                            {/* Accordion Header */}
                            <button 
                                onClick={() => toggleCategory(category)}
                                className={`w-full flex items-center justify-between p-4 transition-all duration-200
                                    ${isExpanded ? 'bg-gray-800 border-b border-gray-700' : 'hover:bg-gray-800/50'}
                                `}
                            >
                                <div className="flex items-center gap-3">
                                     <div className={`transition-transform duration-200 ${isExpanded ? 'rotate-0' : '-rotate-90'}`}>
                                        <ChevronDown size={18} className="text-gray-400" />
                                     </div>
                                     <span className={`text-sm font-bold uppercase tracking-wider ${hasActive ? 'text-blue-400' : 'text-gray-300'}`}>
                                        {category}
                                     </span>
                                     {hasActive && !isExpanded && (
                                         <span className="bg-blue-500/20 text-blue-400 text-[10px] px-2 py-0.5 rounded-full font-bold ml-2 animate-pulse">
                                             Active
                                         </span>
                                     )}
                                </div>
                                <span className="text-xs text-gray-500 font-mono bg-black/20 px-2 py-1 rounded">
                                    {categoryStrategies.length}
                                </span>
                            </button>

                            {/* Accordion Content */}
                            {isExpanded && (
                                <div className="p-3 space-y-3 bg-gray-900/20 animate-in slide-in-from-top-2 fade-in duration-200">
                                    {categoryStrategies.map((strat) => {
                                        const isSelected = strategy === strat.id;
                                        const isPayoutMatch = settings.payout === strat.recPayout;

                                        return (
                                            <div 
                                                key={strat.id}
                                                onClick={() => onStrategyChange(strat.id)}
                                                className={`p-4 rounded-xl border cursor-pointer transition-all duration-200
                                                    ${isSelected 
                                                        ? 'bg-blue-900/20 border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.15)]' 
                                                        : 'bg-gray-800 border-gray-700 text-gray-400 hover:bg-gray-700 hover:border-gray-600'
                                                    }`}
                                            >
                                                <div className="flex justify-between items-center mb-1">
                                                    <span className={`text-sm md:text-base font-bold transition-colors ${isSelected ? 'text-white' : 'text-gray-300'}`}>
                                                        {strat.name}
                                                    </span>
                                                    {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-blue-400 animate-pulse shadow-lg shadow-blue-400/50"></div>}
                                                </div>
                                                
                                                {isSelected && (
                                                    <div className="mt-3 text-sm animate-in fade-in zoom-in-95 duration-200 origin-top">
                                                        <p className="text-gray-300 text-xs md:text-sm mb-3 border-b border-gray-700/50 pb-3 leading-relaxed opacity-90">
                                                            {strat.desc}
                                                        </p>
                                                        <div className="flex items-center justify-between bg-black/30 p-2.5 rounded-lg border border-white/5">
                                                            <div className="flex flex-col">
                                                                <span className="text-gray-500 uppercase text-[10px] font-bold tracking-wider">Rec. Payout</span>
                                                                <span className="text-yellow-400 font-mono font-bold text-sm">x{strat.recPayout.toFixed(2)}</span>
                                                            </div>
                                                            
                                                            {!isPayoutMatch ? (
                                                                <button 
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        applyRecommendation(strat.recPayout);
                                                                    }}
                                                                    className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-md text-xs font-bold transition-colors shadow-lg shadow-blue-900/20 active:scale-95"
                                                                >
                                                                    Apply <ArrowRight size={12} />
                                                                </button>
                                                            ) : (
                                                                <div className="flex items-center gap-1.5 text-green-400 text-xs font-bold bg-green-400/10 px-2 py-1 rounded">
                                                                    <CheckCircle size={14} /> Applied
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>

        {/* Right Column: Limits */}
        <div>
            <h3 className="text-gray-300 font-bold mb-4 flex items-center gap-2 text-lg">
                <Settings size={24} /> Limits & Safety
            </h3>
            
            <div className="flex flex-col gap-5 sticky top-6">
                
                {/* Speed Control */}
                <div className="bg-gray-800 p-4 rounded-xl border border-gray-700 shadow-sm hover:border-gray-600 transition-colors">
                    <label className="text-sm text-blue-400 mb-2 flex items-center gap-2 font-bold uppercase">
                        <Zap size={16} /> Speed (Interval)
                    </label>
                    <div className="flex items-center gap-4">
                        <input
                            type="range"
                            min="10"
                            max="1000"
                            step="10"
                            value={settings.betInterval}
                            onChange={(e) => onSettingsChange({...settings, betInterval: parseInt(e.target.value)})}
                            className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500 hover:accent-blue-400"
                        />
                        <div className="bg-black/40 px-3 py-2 rounded-lg border border-gray-600 font-mono text-white w-20 text-center text-sm font-bold shadow-inner">
                            {settings.betInterval}<span className="text-[10px] text-gray-500 ml-0.5">ms</span>
                        </div>
                    </div>
                    <div className="flex justify-between text-[10px] text-gray-500 mt-2 font-bold uppercase tracking-wide">
                        <span className="text-orange-400">Turbo (10ms)</span>
                        <span className="text-gray-400">Normal (500ms)</span>
                        <span className="text-gray-400">Safe (1s)</span>
                    </div>
                </div>

                {/* Take Profit */}
                <div className="bg-gray-800 p-4 rounded-xl border border-gray-700 shadow-sm hover:border-gray-600 transition-colors">
                    <label className="text-sm text-green-400 mb-2 flex items-center gap-2 font-bold uppercase">
                        <Target size={16} /> Take Profit (Target)
                    </label>
                    <div className="flex gap-2">
                        <div className="flex-1">
                             <span className="text-[10px] text-gray-500 font-bold mb-1 uppercase flex items-center gap-1"><Coins size={10}/> Amount</span>
                             <input 
                                type="number"
                                placeholder="0.00"
                                value={settings.takeProfitAmount || ''}
                                onChange={(e) => onSettingsChange({...settings, takeProfitAmount: parseFloat(e.target.value), takeProfitPercentage: 0})}
                                className="w-full bg-black/50 border border-gray-600 rounded-lg p-3 text-white font-mono focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500/20 transition-all placeholder-gray-700"
                            />
                        </div>
                        <div className="w-[35%]">
                             <span className="text-[10px] text-gray-500 font-bold mb-1 uppercase flex items-center gap-1"><Percent size={10}/> Balance</span>
                             <div className="relative">
                                <input 
                                    type="number"
                                    placeholder="%"
                                    value={settings.takeProfitPercentage || ''}
                                    onChange={(e) => onSettingsChange({...settings, takeProfitPercentage: parseFloat(e.target.value), takeProfitAmount: 0})}
                                    className="w-full bg-black/50 border border-gray-600 rounded-lg p-3 pr-8 text-white font-mono focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500/20 transition-all placeholder-gray-700"
                                />
                                <span className="absolute right-3 top-3 text-gray-500 font-bold">%</span>
                             </div>
                        </div>
                    </div>
                    <p className="text-[11px] text-gray-500 mt-2 font-medium">Stops when profit hits Amount OR % of start balance.</p>
                </div>

                {/* Stop Loss */}
                <div className="bg-gray-800 p-4 rounded-xl border border-gray-700 shadow-sm hover:border-gray-600 transition-colors">
                    <label className="text-sm text-red-400 mb-2 flex items-center gap-2 font-bold uppercase">
                        <ShieldAlert size={16} /> Stop Loss (Limit)
                    </label>
                    <div className="flex gap-2">
                        <div className="flex-1">
                             <span className="text-[10px] text-gray-500 font-bold mb-1 uppercase flex items-center gap-1"><Coins size={10}/> Amount</span>
                             <input 
                                type="number"
                                placeholder="0.00"
                                value={settings.stopLossAmount || ''}
                                onChange={(e) => onSettingsChange({...settings, stopLossAmount: parseFloat(e.target.value), stopLossPercentage: 0})}
                                className="w-full bg-black/50 border border-gray-600 rounded-lg p-3 text-white font-mono focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500/20 transition-all placeholder-gray-700"
                            />
                        </div>
                        <div className="w-[35%]">
                             <span className="text-[10px] text-gray-500 font-bold mb-1 uppercase flex items-center gap-1"><Percent size={10}/> Balance</span>
                             <div className="relative">
                                <input 
                                    type="number"
                                    placeholder="%"
                                    value={settings.stopLossPercentage || ''}
                                    onChange={(e) => onSettingsChange({...settings, stopLossPercentage: parseFloat(e.target.value), stopLossAmount: 0})}
                                    className="w-full bg-black/50 border border-gray-600 rounded-lg p-3 pr-8 text-white font-mono focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500/20 transition-all placeholder-gray-700"
                                />
                                <span className="absolute right-3 top-3 text-gray-500 font-bold">%</span>
                             </div>
                        </div>
                    </div>
                    <p className="text-[11px] text-gray-500 mt-2 font-medium">Stops when loss hits Amount OR % of start balance.</p>
                </div>

                 {/* Max Bet */}
                 <div className="bg-gray-800 p-4 rounded-xl border border-gray-700 shadow-sm hover:border-gray-600 transition-colors">
                    <label className="text-sm text-orange-400 mb-2 flex items-center gap-2 font-bold uppercase">
                        <ShieldAlert size={16} /> Max Bet Safety
                    </label>
                    <div className="flex gap-2">
                        <input 
                            type="number"
                            placeholder="0.00000000"
                            value={settings.maxBet || ''}
                            onChange={(e) => onSettingsChange({...settings, maxBet: parseFloat(e.target.value)})}
                            className="w-full bg-black/50 border border-gray-600 rounded-lg p-3 text-white font-mono focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500/20 transition-all placeholder-gray-700"
                        />
                    </div>
                    <p className="text-[11px] text-gray-500 mt-2 font-medium">Prevent Martingale from going too high.</p>
                </div>

                <div className="bg-blue-900/10 border border-blue-500/20 p-4 rounded-xl mt-2 backdrop-blur-sm">
                    <h4 className="text-blue-400 font-bold text-sm mb-2 flex items-center gap-2">
                        <CheckCircle size={14} /> Pro Tip
                    </h4>
                    <p className="text-xs text-gray-400 leading-relaxed">
                        Use <strong>Percentage Stops</strong> to automatically scale your safety limits as your balance grows.
                        Set <strong>Stop Loss</strong> to 10-20% for aggressive strategies.
                    </p>
                </div>

            </div>
        </div>
      </div>
    </div>
  );
};