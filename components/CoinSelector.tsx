import React, { useState } from 'react';
import { Search, X, Gamepad2 } from 'lucide-react'; 
import { Coin } from '../types';
import { COIN_META } from '../constants';

interface CoinSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (coin: Coin) => void;
  currentCoin: Coin;
}

// Sub-component for rendering the Coin Logo
const CoinLogo = ({ coin, color, ticker }: { coin: Coin; color: string; ticker: string }) => {
    const [imgError, setImgError] = useState(false);

    if (coin === Coin.PLAY) {
        return (
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white shadow-lg ring-2 ring-white/10 bg-gradient-to-br from-pink-500 to-rose-600">
                <Gamepad2 size={20} />
            </div>
        );
    }

    // Handle rebrands or missing icons in standard repo
    let iconKey = ticker.toLowerCase();
    if (iconKey === 'pol') iconKey = 'matic'; // Polygon rebranding
    
    // Using a reliable CDN for crypto icons
    const iconUrl = `https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@1a63530be6e374711a8554f31b17e4cb92c25fa5/svg/color/${iconKey}.svg`;

    if (imgError) {
        return (
            <div 
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-[10px] shadow-lg ring-1 ring-white/10 uppercase tracking-tighter" 
                style={{ backgroundColor: color }}
            >
                {ticker.substring(0, 4)}
            </div>
        );
    }

    return (
        <img
            src={iconUrl}
            alt={ticker}
            className="w-10 h-10 rounded-full shadow-md hover:scale-105 transition-transform duration-200"
            onError={() => setImgError(true)}
        />
    );
};

export const CoinSelector: React.FC<CoinSelectorProps> = ({ isOpen, onClose, onSelect, currentCoin }) => {
  const [searchTerm, setSearchTerm] = useState('');

  if (!isOpen) return null;

  const filteredCoins = Object.values(Coin).filter(c => 
    c.toLowerCase().includes(searchTerm.toLowerCase()) || 
    COIN_META[c].name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      {/* Backdrop Blur */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative bg-[#111827] w-full max-w-lg rounded-2xl shadow-2xl border border-gray-700 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-5 border-b border-gray-800 flex justify-between items-start bg-gray-900/50">
            <div>
                <h3 className="text-white font-bold text-xl">Select Coin</h3>
                <p className="text-xs text-gray-400 mt-1">Choose a cryptocurrency protocol</p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors bg-gray-800 hover:bg-gray-700 p-2 rounded-full">
                <X size={20} />
            </button>
        </div>

        {/* Search */}
        <div className="px-5 py-4 bg-gray-900/30">
            <div className="relative group">
                <Search className="absolute left-3 top-3 text-gray-500 group-focus-within:text-blue-400 transition-colors" size={18} />
                <input 
                    type="text"
                    placeholder="Search coin name or ticker..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-[#0b111e] border border-gray-700 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 placeholder-gray-600 transition-all"
                />
            </div>
        </div>

        {/* Grid */}
        <div className="p-4 max-h-[60vh] overflow-y-auto custom-scrollbar">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredCoins.map((coin) => {
                    const meta = COIN_META[coin];
                    const isSelected = currentCoin === coin;
                    return (
                        <button
                            key={coin}
                            onClick={() => {
                                onSelect(coin);
                                onClose();
                            }}
                            className={`flex items-center gap-4 p-3 rounded-xl border transition-all duration-200 group relative overflow-hidden
                                ${isSelected 
                                    ? 'bg-blue-900/20 border-blue-500/50 shadow-inner' 
                                    : 'bg-[#1f2937]/50 border-gray-700/50 hover:bg-[#1f2937] hover:border-gray-600'
                                }`}
                        >
                            {isSelected && <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500"></div>}
                            
                            <CoinLogo coin={coin} color={meta.color} ticker={meta.ticker} />
                            
                            <div className="text-left flex-1 min-w-0">
                                <div className="flex justify-between items-center">
                                    <div className={`font-bold text-sm truncate pr-2 ${isSelected ? 'text-blue-400' : 'text-gray-200 group-hover:text-white'}`}>
                                        {meta.name}
                                    </div>
                                    {isSelected && <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]"></div>}
                                </div>
                                <div className="text-[11px] text-gray-500 font-mono flex items-center gap-1">
                                    <span className="bg-black/30 px-1.5 py-0.5 rounded text-gray-400">{meta.ticker}</span>
                                    <span className="truncate opacity-70">Protocol</span>
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>
            {filteredCoins.length === 0 && (
                <div className="text-center py-12 flex flex-col items-center gap-3">
                    <Search size={48} className="text-gray-700" />
                    <span className="text-gray-500 text-sm">No coins found matching "{searchTerm}"</span>
                </div>
            )}
        </div>

      </div>
    </div>
  );
};