import { BetSettings, StrategyType, Coin, BetResult } from '../types';
import { FIB_SEQUENCE } from '../constants';

// Helper to simulate a server-side bet roll
const rollDice = (chance: number): boolean => {
  const roll = Math.random() * 100;
  return roll < chance;
};

interface NextBetConfig {
    amount: number;
    payout: number;
    chance: number;
}

export class BotEngine {
  private currentFibIndex = 0;
  private lossStreak = 0;
  private winStreak = 0;
  private isFirstBet = true; // Track if we just started/reset
  
  // Collaborative AI State
  private lastRotationTime = 0;
  private rotationIndex = 0;
  private currentSubStrategy: StrategyType = StrategyType.STEALTH_MINER_V2;
  // The 5 Low Risk Strategies to rotate
  private collaborativeStrategies: StrategyType[] = [
      StrategyType.STEALTH_MINER_V2,
      StrategyType.MINING_STABLE,
      StrategyType.PREROLL_SAFE_MINING,
      StrategyType.AI_SMART_TREND,
      StrategyType.STEALTH_MINER
  ];
  
  // Neural Flow (Perpetual Mining) State
  private neuralFlowScore = 0; // -5 (Cold) to +5 (Hot)
  private neuralDebtPool = 0; // Accumulated losses we haven't recovered yet
  private hibernationCounter = 0; // Rounds remaining in hibernation

  // Deep Sleep Sentinel State
  private deepSleepLossBank = 0; // Stores accumulated loss to recover

  // Apex Predator V2 State
  private apexMode: 'STALK' | 'HUNT' | 'SURVIVAL' = 'STALK';
  private apexCompoundingBase = 0;
  private apexSessionStartBalance = 0;

  // Apex Predator V3 (Quantum Stealth) State
  private quantumVoidMode = false;
  private quantumRecoveryPending = 0; // Amount to recover
  private quantumMinBet = 0.00000001; // The "Dust" bet
  private quantumSafetyTriggered = false; // Long term hibernation

  // Fibonacci Ghost State
  private fibGhostActive = false;
  private fibGhostWins = 0;
  private fibAccumulatedLoss = 0; // Tracks loss to recover
  private fibRecoveryPhase = false; // Trigger for the sniper shot

  // Manipulation State
  private baitCounter = 0;
  private baitTarget = 4; // Randomized between 3-7 usually

  // Ghost Pattern State
  private ghostMode: 'FEED' | 'STRIKE' | 'RECOVER' = 'FEED';
  private ghostCounter = 0;
  private ghostTarget = 3;

  // Quantum Entropy State
  private quantumHistory: boolean[] = [];

  // Neural Adaptive State
  private neuralObservationCount = 0;
  private neuralHistory: boolean[] = [];

  // Deep RL State
  // 5 Weights corresponding to the last 5 outcomes (1 or -1)
  private drlWeights: number[] = [];
  private drlHistory: number[] = []; // Stores 1 for win, -1 for loss
  private drlLearningRate = 0.1;
  
  resetSequence() {
    this.isFirstBet = true;
    this.currentFibIndex = 0;
    this.lossStreak = 0;
    this.winStreak = 0;
    this.baitCounter = 0;
    this.baitTarget = 3 + Math.floor(Math.random() * 4); // 3 to 6
    this.ghostMode = 'FEED';
    this.ghostCounter = 0;
    this.ghostTarget = 2 + Math.floor(Math.random() * 3); // Random 2-4
    this.quantumHistory = [];
    this.neuralObservationCount = 0;
    this.neuralHistory = [];
    
    // Reset Neural Flow
    this.neuralFlowScore = 0;
    this.neuralDebtPool = 0;
    this.hibernationCounter = 0;

    // Reset Deep Sleep
    this.deepSleepLossBank = 0;
    
    // Reset Apex Predator V2
    this.apexMode = 'STALK';
    this.apexCompoundingBase = 0;
    this.apexSessionStartBalance = 0;

    // Reset Apex Predator V3
    this.quantumVoidMode = false;
    this.quantumRecoveryPending = 0;
    this.quantumSafetyTriggered = false;
    
    // Reset Fib Ghost
    this.fibGhostActive = false;
    this.fibGhostWins = 0;
    this.fibAccumulatedLoss = 0;
    this.fibRecoveryPhase = false;

    // Reset AI Collaboration timers
    this.lastRotationTime = Date.now();
    this.rotationIndex = 0;
    this.currentSubStrategy = this.collaborativeStrategies[0];

    // Initialize random weights for RL agent
    this.drlWeights = Array(5).fill(0).map(() => Math.random() * 2 - 1); // Random between -1 and 1
    this.drlHistory = [];
  }

  calculateNextBet(
    previousResult: BetResult | null,
    settings: BetSettings,
    strategy: StrategyType,
    currentBalance: number
  ): NextBetConfig {
    
    // Default config based on user settings
    let nextPayout = settings.payout;
    let nextChance = settings.chance;
    let nextBet = settings.baseBet;

    // Safety check
    if (currentBalance < settings.baseBet) {
        return { amount: 0, payout: nextPayout, chance: nextChance };
    }

    // First bet (or Reset)
    // IMPORTANT: If isFirstBet is true, we IGNORE previousResult to avoid
    // carrying over high bets from previous sessions.
    if (!previousResult || this.isFirstBet) {
      if (this.isFirstBet) this.isFirstBet = false;
      this.winStreak = 0;
      this.lossStreak = 0;
      
      // For Apex Predator V2, capture start balance
      if (strategy === StrategyType.APEX_PREDATOR_ELITE || strategy === StrategyType.APEX_PREDATOR_V3) {
           this.apexSessionStartBalance = currentBalance;
           this.apexCompoundingBase = Math.max(settings.baseBet, currentBalance * 0.0004); 
           
           if (strategy === StrategyType.APEX_PREDATOR_V3) {
               // V3 starts slightly safe
               return { amount: this.apexCompoundingBase, payout: 1.30, chance: 76.0 };
           }
           return { amount: this.apexCompoundingBase, payout: 1.25, chance: 79.2 };
      }
      
      // For Tsunami V6 Morning Glory
      if (strategy === StrategyType.TSUNAMI_10X) {
           // Start SAFE: 1.15x
           return { amount: settings.baseBet, payout: 1.15, chance: 86.08 };
      }

      // For Preroll V3 (Elastic Mining)
      if (strategy === StrategyType.PREROLL_SAFE_MINING) {
           return { amount: settings.baseBet, payout: 1.11, chance: 89.18 };
      }

      return { amount: settings.baseBet, payout: nextPayout, chance: nextChance };
    }

    // Update internal state based on last result
    if (previousResult.won) {
      this.winStreak++;
      this.lossStreak = 0;
    } else {
      this.lossStreak++;
      this.winStreak = 0;
    }
    
    // Track History for Neural
    this.neuralHistory.push(previousResult.won);
    if (this.neuralHistory.length > 10) this.neuralHistory.shift();

    // --- AI COLLABORATIVE LOGIC START ---
    // If we are in Collaborative Mode, we decide which sub-strategy to use
    let activeStrategy = strategy;

    if (strategy === StrategyType.AI_COLLABORATIVE_MINING) {
        const now = Date.now();
        // Check if 10 seconds (10000ms) has passed since last rotation
        if (now - this.lastRotationTime > 10000) {
            // Rotate to next strategy
            this.rotationIndex = (this.rotationIndex + 1) % this.collaborativeStrategies.length;
            this.currentSubStrategy = this.collaborativeStrategies[this.rotationIndex];
            this.lastRotationTime = now;
        }
        activeStrategy = this.currentSubStrategy;
    }
    // --- AI COLLABORATIVE LOGIC END ---

    switch (activeStrategy) {
      case StrategyType.MANUAL:
        nextBet = settings.baseBet;
        break;

      case StrategyType.PREROLL_SAFE_MINING:
        // PREROLL V3: ELASTIC MINING (Elastic Recovery)
        // Philosophy: "Bigger Bet = Safer Payout"
        
        if (previousResult.won) {
            // Mining Phase: High Speed, Low Risk
            nextBet = settings.baseBet;
            nextPayout = 1.11;
            nextChance = 89.18;
        } else {
            // Recovery Sequence
            // Logic: As loss depth increases, Payout decreases (safer), Bet increases (coverage).

            if (this.lossStreak === 1) {
                // Stage 1: Standard Recovery
                // Bet x4, Payout 2.0x (Classic)
                nextBet = settings.baseBet * 4.0;
                nextPayout = 2.00;
                nextChance = 49.50;
            }
            else if (this.lossStreak === 2) {
                // Stage 2: Safe Recovery
                // Lost Mining(1) + Stage1(4) = 5 units.
                // Bet 12 units at 1.5x Payout (66% Chance).
                // Profit = 12 * 0.5 = 6. Net = +1.
                nextBet = settings.baseBet * 12.0;
                nextPayout = 1.50;
                nextChance = 66.00;
            }
            else if (this.lossStreak === 3) {
                // Stage 3: The Anchor (Super Safe)
                // Lost 1 + 4 + 12 = 17 units.
                // Bet 100 units at 1.2x Payout (82.5% Chance).
                // Profit = 100 * 0.2 = 20. Net = +3.
                nextBet = settings.baseBet * 100.0;
                nextPayout = 1.20;
                nextChance = 82.50;
            }
            else {
                // Stage 4: Reset
                // If we lose the Anchor, we stop chasing to preserve remaining balance.
                nextBet = settings.baseBet;
                nextPayout = 1.11;
                nextChance = 89.18;
            }
        }
        break;

      case StrategyType.PREROLL_AGGRESSIVE_V2:
        // PREROLL SNIPER (V2)
        // Philosophy: Mine small, Snipe Big on Loss
        
        if (previousResult.won) {
            // Mining
            nextBet = settings.baseBet;
            nextPayout = 1.20;
            nextChance = 82.50;
        } else {
             // Sniper Shot
             if (this.lossStreak === 1) {
                 // Try to catch a 5x multiplier immediately after a loss
                 nextBet = settings.baseBet * 2.0;
                 nextPayout = 5.00;
                 nextChance = 19.80;
             } 
             else if (this.lossStreak === 2) {
                 // If Sniper misses, try a quick Martingale recovery
                 nextBet = settings.baseBet * 4.0;
                 nextPayout = 2.00;
                 nextChance = 49.50;
             }
             else {
                 // Reset
                 nextBet = settings.baseBet;
                 nextPayout = 1.20;
                 nextChance = 82.50;
             }
        }
        break;

      case StrategyType.TSUNAMI_10X:
        // TSUNAMI V6: MORNING GLORY
        if (previousResult.won) {
            if (this.winStreak === 1) {
                nextBet = settings.baseBet * 1.1; 
            } else {
                nextBet = settings.baseBet;
            }
            nextPayout = 1.15;
            nextChance = 86.08;
        } else {
            if (this.lossStreak === 1) {
                nextBet = settings.baseBet;
                nextPayout = 5.00;
                nextChance = 19.8;
            }
            else if (this.lossStreak === 2) {
                nextBet = settings.baseBet;
                nextPayout = 4.00;
                nextChance = 24.75;
            }
            else if (this.lossStreak === 3) {
                nextBet = settings.baseBet;
                nextPayout = 3.00;
                nextChance = 33.00;
            }
            else if (this.lossStreak === 4) {
                nextBet = settings.baseBet * 2.0;
                nextPayout = 2.00;
                nextChance = 49.50;
            }
            else {
                nextBet = settings.baseBet;
                nextPayout = 1.15;
                nextChance = 86.08;
            }
        }
        if (nextBet > currentBalance * 0.3) {
             nextBet = settings.baseBet;
             nextPayout = 1.15;
             nextChance = 86.08;
        }
        break;

      case StrategyType.STEALTH_MINER_V2:
        if (previousResult.won) {
            nextPayout = 1.05 + (Math.random() * 0.15); 
            nextChance = parseFloat((99 / nextPayout).toFixed(2));
            nextBet = settings.baseBet;
        } else {
            if (this.lossStreak <= 15) { 
                 if (previousResult.payout < 1.5) {
                     nextBet = settings.baseBet * 2.0;
                 } else {
                     nextBet = previousResult.betAmount * 1.5;
                 }
                 nextPayout = 2.0;
                 nextChance = 49.5;
            } else {
                 nextBet = settings.baseBet;
                 nextPayout = 1.10;
                 nextChance = 90.0;
            }
        }
        break;
        
      case StrategyType.GHOST_PATTERN:
        if (this.ghostMode === 'FEED') {
            if (previousResult.won) {
                this.ghostCounter++;
                if (this.ghostCounter >= this.ghostTarget) {
                    this.ghostMode = 'STRIKE';
                    nextPayout = 3.50;
                    nextChance = 28.00;
                    nextBet = settings.baseBet * 2.5; 
                    this.ghostCounter = 0;
                    this.ghostTarget = 2 + Math.floor(Math.random() * 3); 
                } else {
                    nextPayout = 1.20;
                    nextChance = 82.5;
                    nextBet = settings.baseBet;
                }
            } else {
                nextPayout = 2.0;
                nextChance = 49.5;
                nextBet = settings.baseBet * 3;
            }
        } 
        else if (this.ghostMode === 'STRIKE') {
            if (previousResult.won) {
                this.ghostMode = 'FEED';
                nextPayout = 1.20;
                nextChance = 82.5;
                nextBet = settings.baseBet;
            } else {
                this.ghostMode = 'RECOVER';
                nextPayout = 1.80;
                nextChance = 55.00;
                nextBet = settings.baseBet * 4.0;
            }
        }
        else if (this.ghostMode === 'RECOVER') {
            this.ghostMode = 'FEED';
            nextPayout = 1.20;
            nextChance = 82.5;
            nextBet = settings.baseBet;
        }
        const ghostJitter = Math.floor(Math.random() * 9) + 1;
        nextBet = nextBet + (ghostJitter * 0.00000001);
        break;

      case StrategyType.QUANTUM_ENTROPY:
        this.quantumHistory.push(previousResult.won);
        if (this.quantumHistory.length > 5) this.quantumHistory.shift();
        
        let entropy = 0;
        if (this.quantumHistory.length > 1) {
            for(let i=1; i<this.quantumHistory.length; i++) {
                if (this.quantumHistory[i] !== this.quantumHistory[i-1]) entropy++;
            }
        }

        if (this.lossStreak >= 3) {
            nextPayout = 1.10;
            nextChance = 90.00;
            nextBet = settings.baseBet * 3.5; 
        } 
        else if (entropy < 2 && this.quantumHistory.length >= 4) {
             const randomFactor = Math.random();
             if (randomFactor > 0.5) {
                 nextPayout = 4.0 + (Math.random() * 2); 
                 nextChance = parseFloat((99/nextPayout).toFixed(2));
                 nextBet = settings.baseBet * 0.5; 
             } else {
                 nextPayout = 2.0;
                 nextChance = 49.5;
                 nextBet = settings.baseBet * 2.0;
             }
        } else {
             nextPayout = 1.50;
             nextChance = 66.00;
             if (previousResult.won) {
                 nextBet = settings.baseBet;
             } else {
                 nextBet = previousResult.betAmount * 1.8;
             }
        }
        
        nextBet = nextBet + (Math.floor(Math.random() * 100) * 0.00000001);
        break;

      case StrategyType.MARTINGALE:
        if (!previousResult.won) {
          nextBet = previousResult.betAmount * 2;
        } else {
          nextBet = settings.baseBet; 
        }
        break;
      
      case StrategyType.ADAPTIVE_MOMENTUM_SCALPER:
        if (this.winStreak > 0) {
             const payoutIncrease = Math.min(this.winStreak * 0.5, 1.5);
             nextPayout = 2.5 + payoutIncrease;
             nextChance = 99.0 / nextPayout;
             const betMultiplier = Math.min(5, Math.pow(1.3, this.winStreak));
             nextBet = settings.baseBet * betMultiplier;
        } else {
             nextPayout = 2.0;
             nextChance = 49.5;
             nextBet = settings.baseBet;
             if (this.lossStreak > 3) {
                 nextBet = settings.baseBet * 0.5;
                 if (nextBet < 0.00000001) nextBet = 0.00000001; 
             }
        }
        break;

      case StrategyType.FIBONACCI:
        if (!previousResult.won) {
          this.currentFibIndex = Math.min(this.currentFibIndex + 1, FIB_SEQUENCE.length - 1);
        } else {
          this.currentFibIndex = Math.max(0, this.currentFibIndex - 2); 
        }
        nextBet = settings.baseBet * FIB_SEQUENCE[this.currentFibIndex];
        break;

      case StrategyType.AI_SMART_TREND:
        if (this.winStreak >= 2) {
            nextBet = previousResult.betAmount * 1.5;
        } else if (this.lossStreak > 3) {
            nextBet = settings.baseBet;
        } else if (!previousResult.won) {
            nextBet = previousResult.betAmount * 1.2; 
        } else {
            nextBet = settings.baseBet;
        }
        break;

      case StrategyType.MANIPULATION:
        if (previousResult.won && previousResult.payout > 2.5) {
            this.baitCounter = 0;
            this.baitTarget = 3 + Math.floor(Math.random() * 5); 
            nextBet = settings.baseBet;
            nextPayout = 2.0; 
            nextChance = 49.5;
        } else {
            this.baitCounter++;
            if (this.baitCounter >= this.baitTarget) {
                nextPayout = 3.0;
                nextChance = 33.0; 
                nextBet = settings.baseBet * 4.0;
                this.baitCounter = 0;
                this.baitTarget = 3 + Math.floor(Math.random() * 5);
            } else {
                nextPayout = 2.0;
                nextChance = 49.5;
                nextBet = settings.baseBet;
                if (Math.random() > 0.7) {
                    nextBet = settings.baseBet * 1.1;
                }
            }
        }
        break;
        
      case StrategyType.NEURAL_ADAPTIVE:
        let mode = 'OBSERVE';
        if (this.lossStreak >= 2) mode = 'DEFEND';
        if (this.winStreak >= 2) mode = 'ATTACK';

        if (mode === 'OBSERVE') {
            nextBet = settings.baseBet * 0.1;
            if (nextBet < settings.baseBet) nextBet = settings.baseBet; 
        } 
        else if (mode === 'ATTACK') {
            if (this.winStreak < 4) {
                nextBet = previousResult.betAmount * 1.8;
            } else {
                nextBet = settings.baseBet;
            }
        } 
        else if (mode === 'DEFEND') {
            if (this.lossStreak < 5) {
                nextBet = previousResult.betAmount * 1.4;
            } else {
                nextBet = settings.baseBet;
            }
        }
        break;

      case StrategyType.DEEP_RL:
        const outcome = previousResult.won ? 1 : -1;
        this.drlHistory.push(outcome);
        if (this.drlHistory.length > 5) this.drlHistory.shift();

        if (this.drlHistory.length === 5) {
            const reward = previousResult.won ? 1 : -1.5;
            for(let i=0; i < 5; i++) {
                this.drlWeights[i] += this.drlLearningRate * reward * this.drlHistory[i];
                if (this.drlWeights[i] > 2) this.drlWeights[i] = 2;
                if (this.drlWeights[i] < -2) this.drlWeights[i] = -2;
            }
        }

        if (this.drlHistory.length < 5) {
            nextBet = settings.baseBet;
        } else {
            let policyValue = 0;
            for(let i=0; i<5; i++) {
                policyValue += this.drlHistory[i] * this.drlWeights[i];
            }
            const confidence = 1 / (1 + Math.exp(-policyValue));

            if (confidence > 0.65) {
                const scaleFactor = 1 + ((confidence - 0.5) * 4); 
                nextBet = settings.baseBet * scaleFactor;
            } else if (confidence < 0.35) {
                nextBet = settings.baseBet;
            } else {
                nextBet = settings.baseBet * 1.2;
            }
        }
        break;
        
      case StrategyType.FIBONACCI_GHOST:
        // FIBONACCI GHOST MINING V2 (Smart Recovery)
        // Fixed: Now recovers losses instead of resetting to 0.
        
        // 1. Track Losses for Real Bets
        if (!this.fibGhostActive && !this.fibRecoveryPhase && previousResult) {
             if (!previousResult.won) {
                 this.fibAccumulatedLoss += previousResult.betAmount;
             } else {
                 this.fibAccumulatedLoss = Math.max(0, this.fibAccumulatedLoss - previousResult.profit);
             }
        }

        if (this.fibRecoveryPhase) {
            // --- RECOVERY PHASE (SNIPER SHOT) ---
            const neededProfit = this.fibAccumulatedLoss * 1.05; 
            const recoveryBet = neededProfit; 

            // CIRCUIT BREAKER
            if (recoveryBet > currentBalance * 0.20) {
                console.warn("FibGhost: Recovery bet too high. Resetting safely.");
                nextBet = settings.baseBet;
                nextPayout = 1.20;
                nextChance = 82.5;
                this.fibAccumulatedLoss = 0;
            } else {
                nextBet = recoveryBet;
                nextPayout = 2.0;
                nextChance = 49.5;
            }
            
            this.fibRecoveryPhase = false;
            this.fibGhostActive = false;
            this.currentFibIndex = 0;
            this.fibAccumulatedLoss = 0; 
            
        } else if (this.fibGhostActive) {
            // --- GHOST MODE ACTIVE ---
            nextBet = 0.00000001;
            nextPayout = 1.10; 
            nextChance = 90.0;
            
            if (previousResult.won) {
                this.fibGhostWins++;
                if (this.fibGhostWins >= 3) {
                    this.fibGhostActive = false;
                    this.fibRecoveryPhase = true; 
                }
            } else {
                this.fibGhostWins = 0; 
            }
        } else {
            // --- STANDARD FIBONACCI MODE ---
            nextPayout = 1.20; 
            nextChance = 82.5;

            if (previousResult.won) {
                this.currentFibIndex = Math.max(0, this.currentFibIndex - 2);
                nextBet = settings.baseBet * FIB_SEQUENCE[this.currentFibIndex];
            } else {
                this.currentFibIndex = this.currentFibIndex + 1;
                
                if (this.currentFibIndex > 5) {
                    this.fibGhostActive = true;
                    this.fibGhostWins = 0;
                    nextBet = 0.00000001;
                    nextPayout = 1.10;
                    nextChance = 90.0;
                } else {
                    const safeIndex = Math.min(this.currentFibIndex, FIB_SEQUENCE.length - 1);
                    nextBet = settings.baseBet * FIB_SEQUENCE[safeIndex];
                }
            }
            
            if (nextBet > 0.00000001) {
                 nextBet = nextBet * (1 + (Math.random() * 0.02)); 
            }
        }
        break;

      case StrategyType.APEX_PREDATOR_V3:
        // APEX PREDATOR V3: QUANTUM STEALTH (Void Protocol)
        if (currentBalance < this.apexSessionStartBalance * 0.90) {
            this.quantumSafetyTriggered = true;
        }

        if (this.quantumSafetyTriggered) {
             nextBet = settings.baseBet;
             nextPayout = 1.05;
             nextChance = 94.0;
             if (currentBalance > this.apexSessionStartBalance * 0.95) this.quantumSafetyTriggered = false;
             break;
        }

        // Logic
        if (previousResult.won) {
            if (this.quantumVoidMode) {
                this.quantumVoidMode = false;
                nextPayout = 1.50;
                nextChance = 66.0;
                
                const recoveryBet = (this.quantumRecoveryPending / 0.5) * 1.05; 
                nextBet = Math.min(recoveryBet, currentBalance * 0.10); 
                this.quantumRecoveryPending = 0; 
            } else {
                nextPayout = 1.30;
                nextChance = 76.0;
                nextBet = this.apexCompoundingBase;
                if (this.winStreak > 3) {
                    nextPayout = 2.0;
                    nextChance = 49.5;
                }
            }
        } else {
            if (this.quantumVoidMode) {
                nextBet = this.quantumMinBet;
                nextPayout = 1.10; 
                nextChance = 90.0;
            } else {
                this.quantumRecoveryPending += previousResult.betAmount;
                this.quantumVoidMode = true;
                nextBet = this.quantumMinBet;
                nextPayout = 2.0; 
                nextChance = 49.5;
            }
        }
        
        if (nextBet > this.quantumMinBet) {
             const jitter = Math.random() * (nextBet * 0.01); 
             nextBet += jitter;
        }
        break;
      
      case StrategyType.APEX_PREDATOR_ELITE:
        const safeBase = Math.max(this.apexCompoundingBase, settings.baseBet);
        const sessionProfit = currentBalance - this.apexSessionStartBalance;

        if (previousResult.won) {
            if (this.winStreak >= 4 && sessionProfit > safeBase * 5) {
                this.apexMode = 'HUNT';
                nextPayout = 3.00;
                nextChance = 33.00;
                nextBet = safeBase * 1.5; 
            } else {
                this.apexMode = 'STALK';
                nextPayout = 1.25;
                nextChance = 79.2;
                nextBet = safeBase;
                if (sessionProfit > safeBase * 50) {
                     nextBet = safeBase * 1.1; 
                }
            }
        } else {
            this.apexMode = 'SURVIVAL';
            nextPayout = 2.00;
            nextChance = 49.5;
            
            if (previousResult.payout < 1.5) {
                nextBet = previousResult.betAmount * 1.5; 
            } else {
                nextBet = previousResult.betAmount * 2.1;
            }

            if (nextBet > currentBalance * 0.15) {
                console.warn("Apex V2: Circuit Breaker. Resetting.");
                nextBet = safeBase;
                nextPayout = 1.25;
                nextChance = 79.2;
            }
        }
        break;

      case StrategyType.DEEP_SLEEP_SENTINEL:
        const safetyLimitDS = currentBalance * 0.15;
        if (previousResult.won) {
            this.deepSleepLossBank = 0;
            nextBet = settings.baseBet;
            nextPayout = 1.15; 
            nextChance = 86.0;
        } else {
            this.deepSleepLossBank += previousResult.betAmount;
            if (this.lossStreak <= 2) {
                nextPayout = 1.45;
                nextChance = 68.0; 
                nextBet = (this.deepSleepLossBank / 0.45) * 1.1; 
            } else {
                nextPayout = 2.0;
                nextChance = 49.5;
                nextBet = previousResult.betAmount * 2.1;
            }

            if (nextBet > safetyLimitDS) {
                console.log("Deep Sleep Sentinel: Circuit Breaker Triggered. Resetting to Base.");
                nextBet = settings.baseBet;
                nextPayout = 1.15;
                nextChance = 86.0;
                this.deepSleepLossBank = 0; 
            }
        }
        break;
        
      case StrategyType.NEURAL_FLOW:
        if (previousResult.won) {
            if (this.neuralDebtPool > 0) {
                const debtPayment = previousResult.profit * 0.5;
                this.neuralDebtPool = Math.max(0, this.neuralDebtPool - debtPayment);
            }
            this.neuralFlowScore = Math.min(5, this.neuralFlowScore + 1);
        } else {
            if (this.hibernationCounter === 0) {
                 this.neuralDebtPool += previousResult.betAmount;
            }
            this.neuralFlowScore = Math.max(-5, this.neuralFlowScore - 1);
        }

        if (this.hibernationCounter > 0) {
            this.hibernationCounter--;
            nextBet = 0.00000001; 
            nextPayout = 1.01; 
            nextChance = 98.0;
            if (previousResult.won && this.hibernationCounter < 3) {
                this.hibernationCounter = 0;
            }
            break; 
        }

        if (this.lossStreak >= 4 && previousResult.payout < 2.0) {
            this.hibernationCounter = 8; 
            nextBet = 0.00000001;
            nextPayout = 1.01;
            nextChance = 98.0;
            break;
        }
        
        nextPayout = 1.15; 
        nextChance = 86.0; 
        nextBet = settings.baseBet;

        if (this.neuralFlowScore >= 2) {
            nextPayout = 1.30;
            nextChance = 76.0;
            nextBet = settings.baseBet; 
        } else if (this.neuralFlowScore <= -2) {
            nextPayout = 1.10; 
            nextChance = 90.0;
            nextBet = settings.baseBet * 1.5; 
        }

        if (this.neuralDebtPool > 0) {
            const recoveryAmount = this.neuralDebtPool * 0.05; 
            const safeRecovery = Math.min(recoveryAmount, settings.baseBet * 2.0);
            nextBet += safeRecovery;
            if (this.neuralDebtPool > settings.baseBet * 10) {
                nextPayout = Math.max(nextPayout, 1.50);
                nextChance = parseFloat((99/nextPayout).toFixed(2));
            }
        }
        
        const variance = (Math.random() * 0.1) - 0.05; 
        nextBet = nextBet * (1 + variance);
        break;

      case StrategyType.MINING_STABLE:
        nextPayout = 3.00;
        nextChance = 33.00;
        if (previousResult.won) {
            nextBet = settings.baseBet;
        } else {
            nextBet = previousResult.betAmount * 1.5;
        }
        if (nextBet > (currentBalance * 0.15)) {
            nextBet = settings.baseBet;
        }
        break;

      case StrategyType.STEALTH_MINER:
        if (previousResult.won) {
            nextPayout = 1.05 + (Math.random() * 0.10); 
            nextChance = parseFloat((99 / nextPayout).toFixed(2));
            nextBet = settings.baseBet;
        } else {
            if (this.lossStreak <= 5) {
                nextPayout = 2.0;
                nextChance = 49.5;
                if (previousResult.payout < 1.5) {
                     nextBet = previousResult.betAmount * 2.5; 
                } else {
                     nextBet = previousResult.betAmount * 2.1; 
                }
            } else {
                nextBet = settings.baseBet;
                nextPayout = 1.10; 
                nextChance = 90.0;
            }
        }
        break;
    }

    if (settings.maxBet > 0 && nextBet > settings.maxBet) {
      nextBet = settings.maxBet;
    }
    if (nextBet > currentBalance) {
      nextBet = currentBalance;
    }
    if (nextBet <= 0 && currentBalance > 0) nextBet = settings.baseBet;

    return { 
        amount: parseFloat(nextBet.toFixed(8)),
        payout: nextPayout,
        chance: nextChance
    };
  }

  async placeBet(coin: Coin, amount: number, chance: number, payout: number): Promise<BetResult> {
    await new Promise(resolve => setTimeout(resolve, 100)); 

    const won = rollDice(chance);
    let profit = 0;

    if (won) {
      profit = (amount * payout) - amount;
    } else {
      profit = -amount;
    }

    return {
      id: Date.now(),
      betAmount: amount,
      payout,
      won,
      profit,
      coin,
      timestamp: Date.now()
    };
  }
}