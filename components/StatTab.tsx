import React from 'react';
import { Stats, Coin, BetResult } from '../types';
import { 
  BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, 
  LineChart, Line, YAxis, CartesianGrid, ReferenceLine, Area, AreaChart, Cell 
} from 'recharts';
import { TrendingUp, Activity, BarChart2 } from 'lucide-react';

interface StatTabProps {
    stats: Stats;
    coin: Coin;
    onReset: () => void;
    history: BetResult[];
}

// Custom Shape for Candlestick
const CandleStickShape = (props: any) => {
    const { x, y, width, height, payload } = props;
    const { open, close, high, low } = payload;
    
    // Determine Color
    const isRising = close > open;
    const color = isRising ? '#4ade80' : '#f87171'; // Green : Red
    
    // If Range is 0 (High == Low), draw a line
    if (high === low) {
        return <line x1={x} x2={x + width} y1={y + height/2} y2={y + height/2} stroke={color} strokeWidth={2} />;
    }

    // Calculate Ratio: pixels per unit value
    // Recharts Bar with dataKey=[low, high] renders from 'y' (High value pixel) to 'y+height' (Low value pixel)
    const ratio = height / (high - low);
    
    // Calculate Body Positions relative to High (y)
    // High value is at y (top pixel). Open value is (high - open) units away.
    const yOpen = y + (high - open) * ratio;
    const yClose = y + (high - close) * ratio;
    
    const bodyTop = Math.min(yOpen, yClose);
    const bodyHeight = Math.max(2, Math.abs(yOpen - yClose)); // Ensure min height for visibility

    return (
        <g>
            {/* Wick (High to Low) */}
            <line 
                x1={x + width / 2} 
                y1={y} 
                x2={x + width / 2} 
                y2={y + height} 
                stroke={color} 
                strokeWidth={1} 
            />
            {/* Body (Open to Close) */}
            <rect 
                x={x} 
                y={bodyTop} 
                width={width} 
                height={bodyHeight} 
                fill={color} 
            />
        </g>
    );
};

export const StatTab: React.FC<StatTabProps> = ({ stats, coin, onReset, history }) => {
    
    // 1. Process History for Line Chart (Cumulative Profit)
    let cumulative = 0;
    // Add initial point {bet: 0, profit: 0} for better graph visualization
    const lineData = [
        { bet: 0, profit: 0, amount: 0, result: 'Start' },
        ...[...history].reverse().map((bet, index) => {
            cumulative += bet.profit;
            return {
                bet: index + 1,
                profit: cumulative,
                amount: bet.betAmount,
                result: bet.won ? 'Win' : 'Loss'
            };
        })
    ];

    // 2. Process Data for Candlestick Chart
    // Bucket size: Group every N bets into a candle
    const bucketSize = 5; 
    const candleData = [];
    
    if (lineData.length > 0) {
        for (let i = 0; i < lineData.length - 1; i += bucketSize) {
            // Get chunk of profit points. 
            // We need to look at lineData[i] (Start of candle) to lineData[min(i + bucketSize, length)]
            // Actually, a candle represents the movement FROM bet i TO bet i+bucketSize.
            
            const startIndex = i;
            const endIndex = Math.min(i + bucketSize, lineData.length - 1);
            
            if (startIndex >= endIndex) break;

            const slice = lineData.slice(startIndex, endIndex + 1);
            const profits = slice.map(d => d.profit);
            
            const open = profits[0]; // Start of interval
            const close = profits[profits.length - 1]; // End of interval
            const high = Math.max(...profits);
            const low = Math.min(...profits);
            
            candleData.push({
                index: Math.floor(i / bucketSize) + 1,
                open,
                close,
                high,
                low,
                range: [low, high] // For Recharts Bar sizing
            });
        }
    }

    // Determine graph color for main trend
    const isProfit = stats.profit >= 0;
    const graphColor = isProfit ? '#4ade80' : '#f87171'; // Green or Red

    // Existing Bar Chart Data (Ratio)
    const barData = [
      { name: 'Wins', value: stats.wins, fill: '#4ade80' },
      { name: 'Losses', value: stats.losses, fill: '#f87171' },
    ];

    return (
        <div className="p-4 md:p-6 bg-gray-900 h-full text-gray-200 overflow-y-auto custom-scrollbar">
            
            {/* Header / Big Profit Display */}
            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 mb-6 text-center shadow-lg relative overflow-hidden">
                 <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-500"></div>
                 <h2 className="text-sm text-gray-400 uppercase tracking-widest mb-2 font-bold flex justify-center items-center gap-2">
                    <TrendingUp size={16} /> Total Session Profit
                 </h2>
                 <p className={`text-4xl md:text-5xl font-mono font-bold ${stats.profit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                     {stats.profit > 0 ? '+' : ''}{stats.profit.toFixed(8)} <span className="text-lg text-white">{coin}</span>
                 </p>
            </div>

            {/* PROFIT TREND GRAPH */}
            <div className="bg-gray-800 rounded-xl border border-gray-700 p-4 shadow-lg mb-6">
                <div className="flex justify-between items-center mb-4 px-2">
                    <p className="text-xs text-gray-400 font-bold uppercase flex items-center gap-2">
                        <Activity size={14} className="text-blue-400" /> Profit Trend (Total)
                    </p>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded ${isProfit ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'}`}>
                        {lineData.length - 1} Bets
                    </span>
                </div>
                
                <div style={{ width: '100%', height: 250, minWidth: 0 }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={lineData}>
                            <defs>
                                <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={graphColor} stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor={graphColor} stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} vertical={false} />
                            <XAxis dataKey="bet" hide /> 
                            <YAxis 
                                stroke="#6b7280" 
                                fontSize={10} 
                                tickFormatter={(val) => val.toFixed(4)} 
                                width={50}
                                domain={['auto', 'auto']} 
                            />
                            <Tooltip 
                                contentStyle={{backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff', borderRadius: '8px', fontSize: '12px'}}
                                labelFormatter={(label) => `Bet #${label}`}
                                formatter={(value: number) => [value.toFixed(8), 'Net Profit']}
                            />
                            <ReferenceLine y={0} stroke="#4b5563" strokeDasharray="3 3" />
                            <Area 
                                type="monotone" 
                                dataKey="profit" 
                                stroke={graphColor} 
                                strokeWidth={2} 
                                fillOpacity={1} 
                                fill="url(#colorProfit)" 
                                animationDuration={500}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* CANDLESTICK CHART (Fluctuations) */}
            <div className="bg-gray-800 rounded-xl border border-gray-700 p-4 shadow-lg mb-6">
                <div className="flex justify-between items-center mb-4 px-2">
                    <p className="text-xs text-gray-400 font-bold uppercase flex items-center gap-2">
                        <BarChart2 size={14} className="text-orange-400" /> Market Volatility (Candles)
                    </p>
                    <span className="text-xs text-gray-500 font-bold bg-black/20 px-2 py-0.5 rounded">
                        5 Bets / Candle
                    </span>
                </div>
                
                <div style={{ width: '100%', height: 250, minWidth: 0 }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={candleData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} vertical={false} />
                            <XAxis dataKey="index" hide />
                            <YAxis 
                                stroke="#6b7280" 
                                fontSize={10} 
                                tickFormatter={(val) => val.toFixed(4)} 
                                width={50}
                                domain={['auto', 'auto']} 
                            />
                            <Tooltip 
                                contentStyle={{backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff', borderRadius: '8px', fontSize: '12px'}}
                                labelFormatter={(label) => `Period ${label}`}
                                formatter={(value: any, name: string, props: any) => {
                                    const { open, close, high, low } = props.payload;
                                    // Custom tooltip content display
                                    return [
                                        <div key="custom" className="space-y-1 mt-1 border-t border-gray-600 pt-1">
                                            <div className="flex justify-between w-32"><span className="text-gray-400">Open:</span> <span>{open.toFixed(8)}</span></div>
                                            <div className="flex justify-between"><span className="text-gray-400">Close:</span> <span className={close >= open ? 'text-green-400' : 'text-red-400'}>{close.toFixed(8)}</span></div>
                                            <div className="flex justify-between"><span className="text-gray-400">High:</span> <span>{high.toFixed(8)}</span></div>
                                            <div className="flex justify-between"><span className="text-gray-400">Low:</span> <span>{low.toFixed(8)}</span></div>
                                        </div>,
                                        ""
                                    ];
                                }}
                            />
                            <Bar 
                                dataKey="range" 
                                shape={<CandleStickShape />} 
                                animationDuration={500}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-6">
                 <div className="bg-gray-800 rounded-xl p-4 border border-gray-700 shadow hover:bg-gray-750 transition-colors">
                     <div className="text-xs text-gray-500 uppercase font-bold mb-1">Total Wins</div>
                     <div className="text-2xl text-green-400 font-bold">{stats.wins}</div>
                 </div>
                 <div className="bg-gray-800 rounded-xl p-4 border border-gray-700 shadow hover:bg-gray-750 transition-colors">
                     <div className="text-xs text-gray-500 uppercase font-bold mb-1">Total Losses</div>
                     <div className="text-2xl text-red-400 font-bold">{stats.losses}</div>
                 </div>
                 <div className="bg-gray-800 rounded-xl p-4 border border-gray-700 shadow hover:bg-gray-750 transition-colors">
                     <div className="text-xs text-gray-500 uppercase font-bold mb-1">Wagered</div>
                     <div className="text-lg text-white font-mono font-bold truncate">{stats.wagered.toFixed(6)}</div>
                 </div>
                 <div className="bg-gray-800 rounded-xl p-4 border border-gray-700 shadow hover:bg-gray-750 transition-colors">
                     <div className="text-xs text-gray-500 uppercase font-bold mb-1">Win Chance</div>
                     <div className="text-lg text-white font-mono font-bold">
                         {stats.wins + stats.losses > 0 
                            ? ((stats.wins / (stats.wins + stats.losses)) * 100).toFixed(2) 
                            : '0.00'}%
                     </div>
                 </div>
            </div>

            {/* Win/Loss Ratio Chart */}
            <div className="bg-gray-800 rounded-xl border border-gray-700 p-6 shadow-lg">
                <p className="text-xs text-center text-gray-500 mb-4 font-bold uppercase">Win / Loss Ratio</p>
                <div style={{ width: '100%', height: 200, minWidth: 0 }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={barData} layout="vertical" margin={{ top: 0, right: 30, left: 30, bottom: 0 }}>
                            <XAxis type="number" hide />
                            <YAxis dataKey="name" type="category" tick={{fill: '#9ca3af', fontSize: 12, fontWeight: 'bold'}} width={60} />
                            <Tooltip 
                                contentStyle={{backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff', borderRadius: '8px'}}
                                cursor={{fill: 'rgba(255,255,255,0.05)'}}
                            />
                            <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={30} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
            
            <div className="mt-8 text-center pb-4">
                <button 
                    className="text-sm text-red-500 hover:text-red-400 underline font-bold transition-colors"
                    onClick={onReset}
                >
                    Reset All Statistics
                </button>
            </div>
        </div>
    );
};