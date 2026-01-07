export enum Tab {
  PLAY = 'Play',
  BETSET = 'BetSet',
  STAT = 'Stat',
  ACCOUNT = 'Account',
  INFO = 'Info'
}

export enum Coin {
  BTC = 'BTC',
  ETH = 'ETH',
  USDT = 'USDT',
  XRP = 'XRP',
  BNB = 'BNB',
  SOL = 'SOL',
  USDC = 'USDC',
  DOGE = 'DOGE',
  SHIB = 'SHIB',
  LTC = 'LTC',
  BCH = 'BCH',
  PEPE = 'PEPE',
  ETC = 'ETC',
  POL = 'POL', // Polygon
  TRX = 'TRX',
  PLAY = 'PLAY' // Play Money
}

export enum StrategyType {
  MANUAL = 'Manual',
  MARTINGALE = 'Martingale',
  FIBONACCI = 'Fibonacci',
  FIBONACCI_GHOST = 'Fibonacci Ghost Mining',
  TSUNAMI_10X = 'Tsunami 10x (Aggressive)',
  AI_SMART_TREND = 'AI Smart Trend',
  MANIPULATION = 'System Manipulation',
  NEURAL_ADAPTIVE = 'Neural Adaptive AI',
  DEEP_RL = 'Deep Reinforcement Learning',
  MINING_STABLE = 'Mining (Stable Income)',
  ADAPTIVE_MOMENTUM_SCALPER = 'Adaptive Momentum Scalper',
  PREROLL_SAFE_MINING = 'Preroll Hybrid Switch (No Cliff)',
  PREROLL_AGGRESSIVE_V2 = 'Preroll V2 (Profit Hunter)',
  GHOST_PATTERN = 'Ghost Pattern (System Hack)',
  QUANTUM_ENTROPY = 'Quantum Entropy (Pattern Breaker)',
  STEALTH_MINER = 'Stealth Miner (24h Stable)',
  STEALTH_MINER_V2 = 'Stealth Miner V2 (Low Risk)',
  AI_COLLABORATIVE_MINING = 'AI Collaborative Mining (Auto-Rotate)',
  NEURAL_FLOW = 'Neural Flow (Perpetual Mining)',
  DEEP_SLEEP_SENTINEL = 'Deep Sleep Sentinel (24/7 Safe)',
  APEX_PREDATOR_ELITE = 'Apex Predator V2 (Smart Hybrid)',
  APEX_PREDATOR_V3 = 'Apex Predator V3 (Quantum Stealth)'
}

export interface BetSettings {
  baseBet: number;
  payout: number;
  chance: number;
  stopOnWin: boolean;
  stopOnLoss: boolean; // Boolean toggle
  stopLossAmount: number; // Value trigger
  stopLossPercentage: number; // % of session start balance
  takeProfitAmount: number; // Value trigger
  takeProfitPercentage: number; // % of session start balance
  maxBet: number;
  betInterval: number; // ms
}

export interface Stats {
  wins: number;
  losses: number;
  profit: number;
  wagered: number;
  currentStreak: number; // positive for win, negative for loss
}

export interface BetResult {
  id: number;
  betAmount: number;
  payout: number;
  won: boolean;
  profit: number;
  coin: Coin;
  timestamp: number;
}

export interface CoinSettings {
  Coin: string;
  MinBet: number;
  MaxWin: number;
  MinPayout: number;
  MaxPayout: number;
  Edge: number;
}