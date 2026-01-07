import { Coin, StrategyType } from './types';

export const COINS = [
  Coin.BTC, Coin.ETH, Coin.USDT, Coin.XRP, 
  Coin.BNB, Coin.SOL, Coin.USDC, Coin.DOGE, 
  Coin.SHIB, Coin.LTC, Coin.BCH, Coin.PEPE, 
  Coin.ETC, Coin.POL, Coin.TRX, Coin.PLAY
];

// Metadata for UI (Colors and Names)
export const COIN_META: Record<Coin, { name: string; color: string; ticker: string }> = {
  [Coin.BTC]: { name: 'Bitcoin', ticker: 'BTC', color: '#f7931a' },
  [Coin.ETH]: { name: 'Ethereum', ticker: 'ETH', color: '#627eea' },
  [Coin.USDT]: { name: 'Tether', ticker: 'USDT', color: '#26a17b' },
  [Coin.XRP]: { name: 'Ripple', ticker: 'XRP', color: '#23292f' }, // Dark/White usually
  [Coin.BNB]: { name: 'BinanceCoin', ticker: 'BNB', color: '#f3ba2f' },
  [Coin.SOL]: { name: 'Solana', ticker: 'SOL', color: '#14b8a6' },
  [Coin.USDC]: { name: 'USD Coin', ticker: 'USDC', color: '#2775ca' },
  [Coin.DOGE]: { name: 'DogeCoin', ticker: 'DOGE', color: '#fbbf24' },
  [Coin.SHIB]: { name: 'ShibaInu', ticker: 'SHIB', color: '#ff0000' },
  [Coin.LTC]: { name: 'LiteCoin', ticker: 'LTC', color: '#345d9d' },
  [Coin.BCH]: { name: 'BitcoinCash', ticker: 'BCH', color: '#8dc351' },
  [Coin.PEPE]: { name: 'Pepe', ticker: 'PEPE', color: '#4c9540' },
  [Coin.ETC]: { name: 'EthereumClassic', ticker: 'ETC', color: '#328332' },
  [Coin.POL]: { name: 'Polygon', ticker: 'POL', color: '#8247e5' },
  [Coin.TRX]: { name: 'Tron', ticker: 'TRX', color: '#ef4444' },
  [Coin.PLAY]: { name: 'PlayMoney', ticker: 'PLAY', color: '#fca5a5' }, // Custom color for play
};

export const STRATEGIES = [
  { 
    id: StrategyType.PREROLL_SAFE_MINING, 
    name: 'Preroll V3: Elastic Mining (Best)', 
    recPayout: 1.11, 
    desc: 'MINING MODE: Saldo bertambah terus. Mining di 1.11x. Saat kalah, Payout DITURUNKAN (2.0x -> 1.5x -> 1.2x) tapi Bet dibesarkan. Semakin besar bet, semakin besar peluang menang.',
    category: 'Pro Strategies'
  },
  { 
    id: StrategyType.PREROLL_AGGRESSIVE_V2, 
    name: 'Preroll Sniper (Profit Hunter)', 
    recPayout: 1.20, 
    desc: 'SNIPER MODE: Mining santai di 1.2x. Saat kalah, mencoba menembak balik modal instan dengan Payout 5.0x (High Risk, High Reward).',
    category: 'Pro Strategies'
  },
  { 
    id: StrategyType.TSUNAMI_10X, 
    name: 'Tsunami V6: Morning Glory ☀️', 
    recPayout: 1.15, 
    desc: 'LOGIKA PAGI (SAFETY FIRST): Tidak ada Martingale Brutal. Saat kalah, bet TETAP (Flat), tapi Payout naik (Fishing Mode 5x-3x). Aman untuk saldo kritis (0.3).',
    category: 'Pro Strategies'
  },
  { 
    id: StrategyType.STEALTH_MINER_V2, 
    name: 'Stealth Miner V2 (Low Risk)', 
    recPayout: 1.10, 
    desc: 'Low Risk Variant: Increases bet by 1.5x on loss (instead of 2.0x). Survives longer streaks while maintaining steady profit.',
    category: 'Pro Strategies'
  },
  { 
    id: StrategyType.MINING_STABLE, 
    name: 'Mining V2 (Smart Recovery)', 
    recPayout: 3.00, 
    desc: 'Upgraded: Uses 3.0x payout with a gentle 1.5x loss multiplier. Handles long loss streaks much better than standard strategies. Ideal for balance growth.',
    category: 'Pro Strategies'
  },
  { 
    id: StrategyType.APEX_PREDATOR_V3, 
    name: 'Apex Predator V3 (Quantum Stealth)', 
    recPayout: 1.30, 
    desc: 'THE FINALLY STRATEGY: 24/7 Safe. Uses "Void Protocol" to ghost loss streaks (bets 0.00000001). Uses "Quantum Jitter" to randomize amounts. Logic beyond human emotion.',
    category: 'AI Models'
  },
  { 
    id: StrategyType.APEX_PREDATOR_ELITE, 
    name: 'Apex Predator V2 (Smart Hybrid)', 
    recPayout: 1.25, 
    desc: 'UPGRADED V2: Long-Term Stable. Base Play (1.25x). Auto-Switch to 2.0x Payout on loss for cheap recovery. Includes 15% Circuit Breaker and Profit Sniper Mode.',
    category: 'AI Models'
  },
  { 
    id: StrategyType.DEEP_SLEEP_SENTINEL, 
    name: 'Deep Sleep Sentinel (24/7 Safe)', 
    recPayout: 1.15, 
    desc: 'SUPER PREMIUM: Dirancang khusus untuk modal 50-100. Target Profit 90%. Menggunakan "Circuit Breaker" untuk mencegah saldo 0. Tidur nyenyak, bot bekerja.',
    category: 'AI Models'
  },
  { 
    id: StrategyType.NEURAL_FLOW, 
    name: 'Neural Flow (Perpetual Mining)', 
    recPayout: 1.15, 
    desc: '24/7 MODE: Uses "Hibernation Protocol" (min bet) during bad seeds to avoid drain. Uses "Debt Pool" to recover losses gradually over 100+ bets instead of doubling. Highest consistency.',
    category: 'AI Models'
  },
  { 
    id: StrategyType.FIBONACCI_GHOST, 
    name: 'Fibonacci Ghost Mining (Smart Recovery)', 
    recPayout: 1.20, 
    desc: 'SMART RECOVERY: Uses Fibonacci. On deep streaks (>5), switches to "Ghost Mode" (Dust bets). Once luck returns, executes a **Sniper Recovery Bet** to reclaim previous losses.',
    category: 'Pro Strategies'
  },
  { 
    id: StrategyType.AI_SMART_TREND, 
    name: 'AI Smart Trend (Safe)', 
    recPayout: 1.98, 
    desc: 'High win rate focus. Uses lower payout for safer, consistent gains.',
    category: 'AI Models'
  },
  { 
    id: StrategyType.NEURAL_ADAPTIVE, 
    name: 'Neural Adaptive (Pattern Watcher)', 
    recPayout: 2.00, 
    desc: 'AI Logic: Bets tiny to observe patterns, then strikes hard on streaks. Adapts instantly.',
    category: 'AI Models'
  },
  { 
    id: StrategyType.DEEP_RL, 
    name: 'Deep Reinforcement Learning', 
    recPayout: 2.00, 
    desc: 'Policy Gradient Agent: Observes 5 rounds to train weights, then dynamically scales bets based on confidence.',
    category: 'AI Models'
  },
  { 
    id: StrategyType.STEALTH_MINER, 
    name: 'Stealth Miner (24h Stable)', 
    recPayout: 1.10, 
    desc: 'Designed for 24/7 operation. Mines small profits with randomized low payouts (1.05-1.15x). Uses a capped 2.0x recovery sequence to prevent draining small balances.',
    category: 'Pro Strategies'
  },
  { 
    id: StrategyType.AI_COLLABORATIVE_MINING, 
    name: 'AI Collaborative Mining (Auto-Rotate)', 
    recPayout: 1.10, 
    desc: 'MASTER MODE: Automatically rotates between 5 Low-Risk strategies every 10 seconds (Stealth V2, Mining V2, Preroll Safe, Smart Trend, Stealth 24h). Keeps the algorithm guessing.',
    category: 'Pro Strategies'
  },
  { 
    id: StrategyType.MANIPULATION, 
    name: 'System Manipulation (Smart Bait)', 
    recPayout: 3.00, 
    desc: 'Bait & Switch: Baits with small 2.0x bets, then switches to 3.0x Payout for a high-value "Sniper" shot.',
    category: 'Pro Strategies'
  },
  { 
    id: StrategyType.GHOST_PATTERN, 
    name: 'Ghost Pattern (System Hack)', 
    recPayout: 1.20, 
    desc: 'HACK MODE: Feeds the seed with safe bets (1.2x), then suddenly strikes with High Payout (3.5x). Adds random jitter to bet amounts to avoid pattern detection.',
    category: 'Pro Strategies'
  },
  { 
    id: StrategyType.QUANTUM_ENTROPY, 
    name: 'Quantum Entropy (Pattern Breaker)', 
    recPayout: 2.00, 
    desc: 'Uses randomization logic to break predictable patterns. Switches between Harvest Mode (Safe) and Quantum Leap (High Risk) based on streak entropy.',
    category: 'Pro Strategies'
  },
  { 
    id: StrategyType.ADAPTIVE_MOMENTUM_SCALPER, 
    name: 'Adaptive Momentum Scalper', 
    recPayout: 2.50, 
    desc: 'Advanced: Dynamic strategy that scales bet size and payout targets during momentum (win streaks) and turns defensive during volatility.',
    category: 'Pro Strategies'
  },
  { 
    id: StrategyType.MANUAL, 
    name: 'Manual / Flat', 
    recPayout: 2.00, 
    desc: 'Standard flat betting. Total control is yours.',
    category: 'Essentials'
  },
  { 
    id: StrategyType.MARTINGALE, 
    name: 'Martingale (Double on Loss)', 
    recPayout: 2.00, 
    desc: 'Doubles bet after every loss. Requires 2.0x payout (50/50 chance).',
    category: 'Essentials'
  },
  { 
    id: StrategyType.FIBONACCI, 
    name: 'Fibonacci Sequence', 
    recPayout: 2.00, 
    desc: 'Follows nature\'s sequence on loss. Moderate recovery.',
    category: 'Essentials'
  },
];

export const FIB_SEQUENCE = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377];

// INITIAL BALANCES - Set to 0 to properly reflect API state. 
// Only PLAY has balance by default.
export const INITIAL_BALANCES: Record<Coin, number> = {
  [Coin.BTC]: 0,
  [Coin.ETH]: 0,
  [Coin.USDT]: 0,
  [Coin.XRP]: 0,
  [Coin.BNB]: 0,
  [Coin.SOL]: 0,
  [Coin.USDC]: 0,
  [Coin.DOGE]: 0, // Will be updated by API
  [Coin.SHIB]: 0,
  [Coin.LTC]: 0,
  [Coin.BCH]: 0,
  [Coin.PEPE]: 0,
  [Coin.ETC]: 0,
  [Coin.POL]: 0,
  [Coin.TRX]: 0,
  [Coin.PLAY]: 10000.00000000 // Fallback play money
};

// Generous demo balances for simulation mode
export const INITIAL_DEMO_BALANCES: Record<Coin, number> = {
  [Coin.BTC]: 1.50000000,
  [Coin.ETH]: 25.00000000,
  [Coin.USDT]: 50000.00000000,
  [Coin.XRP]: 100000.00000000,
  [Coin.BNB]: 100.00000000,
  [Coin.SOL]: 500.00000000,
  [Coin.USDC]: 50000.00000000,
  [Coin.DOGE]: 100000.00000000,
  [Coin.SHIB]: 100000000.00000000,
  [Coin.LTC]: 500.00000000,
  [Coin.BCH]: 100.00000000,
  [Coin.PEPE]: 500000000.00000000,
  [Coin.ETC]: 1000.00000000,
  [Coin.POL]: 50000.00000000,
  [Coin.TRX]: 200000.00000000,
  [Coin.PLAY]: 10000.00000000
};