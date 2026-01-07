import React, { useState, useEffect, useRef } from 'react';
import { TabNavigation } from './components/TabNavigation';
import { PlayTab } from './components/PlayTab';
import { BetSetTab } from './components/BetSetTab';
import { StatTab } from './components/StatTab';
import { AccountTab } from './components/AccountTab';
import { Tab, Coin, BetSettings, StrategyType, Stats, BetResult, CoinSettings } from './types';
import { INITIAL_BALANCES, INITIAL_DEMO_BALANCES } from './constants';
import { BotEngine } from './services/botEngine';
import { CryptoApi } from './services/cryptoApi';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.PLAY);
  
  // App State
  const [apiKey, setApiKey] = useState<string>('');
  const [selectedCoin, setSelectedCoin] = useState<Coin>(Coin.DOGE);
  
  // Dual Balance State
  const [balances, setBalances] = useState<Record<Coin, number>>(INITIAL_BALANCES);
  const [demoBalances, setDemoBalances] = useState<Record<Coin, number>>(INITIAL_DEMO_BALANCES);
  const [isDemoMode, setIsDemoMode] = useState(false);

  const [isRunning, setIsRunning] = useState(false);
  const [lastResult, setLastResult] = useState<BetResult | null>(null);
  const [history, setHistory] = useState<BetResult[]>([]);
  const [apiConnected, setApiConnected] = useState(false);
  const [coinSettings, setCoinSettings] = useState<CoinSettings | null>(null);

  // Settings & Strategy
  const [settings, setSettings] = useState<BetSettings>({
    baseBet: 0.00000001,
    payout: 2.0,
    chance: 49.5,
    stopOnWin: false,
    stopOnLoss: false,
    stopLossAmount: 0,
    stopLossPercentage: 0,
    takeProfitAmount: 0,
    takeProfitPercentage: 0,
    maxBet: 0,
    betInterval: 500
  });
  const [strategy, setStrategy] = useState<StrategyType>(StrategyType.MANUAL);

  // Statistics
  const [stats, setStats] = useState<Stats>({
    wins: 0,
    losses: 0,
    profit: 0,
    wagered: 0,
    currentStreak: 0
  });

  // Refs
  const botRef = useRef(new BotEngine());
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const balancePollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionStartBalanceRef = useRef<number>(0);
  
  // State refs for loop access
  const settingsRef = useRef(settings);
  const strategyRef = useRef(strategy);
  const balancesRef = useRef(balances);
  const demoBalancesRef = useRef(demoBalances);
  const selectedCoinRef = useRef(selectedCoin);
  const lastResultRef = useRef(lastResult);
  const isRunningRef = useRef(isRunning);
  const apiKeyRef = useRef(apiKey);
  const coinSettingsRef = useRef(coinSettings);
  const isDemoModeRef = useRef(isDemoMode);

  // Sync refs
  useEffect(() => {
    settingsRef.current = settings;
    strategyRef.current = strategy;
    balancesRef.current = balances;
    demoBalancesRef.current = demoBalances;
    selectedCoinRef.current = selectedCoin;
    lastResultRef.current = lastResult;
    isRunningRef.current = isRunning;
    apiKeyRef.current = apiKey;
    coinSettingsRef.current = coinSettings;
    isDemoModeRef.current = isDemoMode;
  }, [settings, strategy, balances, demoBalances, selectedCoin, lastResult, isRunning, apiKey, coinSettings, isDemoMode]);

  // Helper to fetch balance & settings
  const fetchCoinData = async (key: string, coin: Coin) => {
      // 1. Fetch Settings to determine MinBet (Always fetch real settings if possible, or fallback)
      if (coin !== Coin.PLAY && !isDemoMode) {
        const cSettings = await CryptoApi.getSettings(coin);
        if (cSettings) {
            setCoinSettings(cSettings);
            // Auto-adjust base bet if it's too low
            setSettings(prev => {
                if (prev.baseBet < cSettings.MinBet) {
                    return { ...prev, baseBet: cSettings.MinBet };
                }
                return prev;
            });
        }
      } else {
        // In Demo mode, we relax the settings or use defaults
        setCoinSettings(null); 
      }

      // 2. Fetch Balance (Only if REAL mode)
      if (isDemoMode) {
          // Demo mode uses local state, no fetch needed
          return;
      }

      if (!key || coin === Coin.PLAY) {
          setApiConnected(false);
          return;
      }
      
      const realBalance = await CryptoApi.getBalance(key, coin);
      if (realBalance !== null) {
          setBalances(prev => ({...prev, [coin]: realBalance}));
          setApiConnected(true);
      }
  };

  // 1. Fetch Immediately on Key, Coin or Mode Change
  useEffect(() => {
      fetchCoinData(apiKey, selectedCoin);
  }, [apiKey, selectedCoin, isDemoMode]);

  // 2. Poll Balance every 10 seconds if connected AND NOT in demo mode
  useEffect(() => {
    if (apiKey && selectedCoin !== Coin.PLAY && !isDemoMode) {
        balancePollingRef.current = setInterval(() => {
            CryptoApi.getBalance(apiKey, selectedCoin).then(bal => {
                if (bal !== null) {
                    setBalances(prev => ({...prev, [selectedCoin]: bal}));
                    setApiConnected(true);
                }
            });
        }, 10000);
    }
    return () => {
        if (balancePollingRef.current) clearInterval(balancePollingRef.current);
    };
  }, [apiKey, selectedCoin, isDemoMode]);

  // Validation function passed to AccountTab
  const validateAndSetApiKey = async (key: string): Promise<boolean> => {
      const testCoin = selectedCoin === Coin.PLAY ? Coin.DOGE : selectedCoin;
      try {
          const balance = await CryptoApi.getBalance(key, testCoin);
          if (balance !== null) {
              setApiKey(key);
              setApiConnected(true);
              setBalances(prev => ({...prev, [testCoin]: balance}));
              return true;
          }
      } catch (e) {
          console.error("Validation failed", e);
      }
      return false;
  };

  const startBot = () => {
    if (isRunning) return;
    
    // Validation before start
    // If Demo Mode, we can ignore minBet slightly, but good to keep realistic
    const minBet = coinSettingsRef.current?.MinBet || 0.00000001;
    if (settings.baseBet < minBet && selectedCoin !== Coin.PLAY && !isDemoMode) {
        alert(`Minimum bet for ${selectedCoin} is ${minBet.toFixed(8)}`);
        return;
    }

    // Set Session Start Balance based on Mode
    sessionStartBalanceRef.current = isDemoMode 
        ? demoBalances[selectedCoin] 
        : balances[selectedCoin];

    setIsRunning(true);
    isRunningRef.current = true; 
    
    botRef.current.resetSequence();
    
    const runLoop = async () => {
      if (!isRunningRef.current) return;

      const currentBalance = isDemoModeRef.current 
            ? demoBalancesRef.current[selectedCoinRef.current] 
            : balancesRef.current[selectedCoinRef.current];

      const sessionProfit = currentBalance - sessionStartBalanceRef.current;

      // --- TARGET / STOP LOGIC ---
      // 1. Calculate effective Target Profit
      let takeProfitTarget = settingsRef.current.takeProfitAmount;
      if (settingsRef.current.takeProfitPercentage > 0) {
          takeProfitTarget = sessionStartBalanceRef.current * (settingsRef.current.takeProfitPercentage / 100);
      }

      // 2. Calculate effective Stop Loss
      let stopLossLimit = settingsRef.current.stopLossAmount;
      if (settingsRef.current.stopLossPercentage > 0) {
          stopLossLimit = sessionStartBalanceRef.current * (settingsRef.current.stopLossPercentage / 100);
      }

      // 3. Check Conditions
      if (takeProfitTarget > 0 && sessionProfit >= takeProfitTarget) {
         stopBot();
         const msg = settingsRef.current.takeProfitPercentage > 0 
            ? `Target Reached! (+${settingsRef.current.takeProfitPercentage}%)` 
            : `Target Reached! (+${sessionProfit.toFixed(8)})`;
         alert(msg);
         return;
      }

      if (stopLossLimit > 0 && sessionProfit <= -stopLossLimit) {
         stopBot();
         const msg = settingsRef.current.stopLossPercentage > 0 
            ? `Stop Loss Triggered! (-${settingsRef.current.stopLossPercentage}%)` 
            : `Stop Loss Triggered! (${sessionProfit.toFixed(8)})`;
         alert(msg);
         return;
      }
      
      const { 
        amount: betAmount, 
        payout: nextPayout, 
        chance: nextChance 
      } = botRef.current.calculateNextBet(
        lastResultRef.current,
        settingsRef.current,
        strategyRef.current,
        currentBalance
      );

      // Final Safety Check
      const currentMinBet = (!isDemoMode && coinSettingsRef.current) ? coinSettingsRef.current.MinBet : 0.00000001;
      
      if (currentBalance < currentMinBet) {
          stopBot();
          alert("Insufficient balance for minimum bet.");
          return;
      }

      if (betAmount <= 0 || betAmount > currentBalance) {
        stopBot();
        alert("Insufficient balance or safe limit reached.");
        return;
      }
      
      const finalBetAmount = Math.max(betAmount, currentMinBet);

      // Place Bet
      let result: BetResult;
      let newServerBalance: number | null = null;
      
      // LOGIC BRANCH: REAL vs DEMO
      if (isDemoModeRef.current) {
         // --- DEMO MODE ---
         // Pure simulation for ANY coin
         result = await botRef.current.placeBet(
            selectedCoinRef.current,
            finalBetAmount,
            nextChance,
            nextPayout
         );
         // Balance update handled locally below
      } else {
         // --- REAL MODE ---
         if(apiKeyRef.current && selectedCoinRef.current !== Coin.PLAY) {
             const apiResult = await CryptoApi.placeBet(
                apiKeyRef.current,
                selectedCoinRef.current,
                finalBetAmount,
                nextChance,
                nextPayout
             );

             if (apiResult && typeof apiResult.BetId !== 'undefined') {
                 result = {
                     id: apiResult.BetId,
                     betAmount: finalBetAmount, 
                     payout: parseFloat(apiResult.Payout || nextPayout),
                     won: apiResult.Profit > 0,
                     profit: parseFloat(apiResult.Profit),
                     coin: selectedCoinRef.current,
                     timestamp: Date.now()
                 };
                 if (typeof apiResult.Balance === 'number') {
                     newServerBalance = parseFloat(apiResult.Balance);
                 }
             } else {
                 console.warn("API Bet failed.");
                 stopBot();
                 alert("API Error: Bet rejected.");
                 return;
             }
         } else {
             // Fallback for PLAY coin in Real Mode interface
             result = await botRef.current.placeBet(
                selectedCoinRef.current,
                finalBetAmount,
                nextChance,
                nextPayout
            );
         }
      }

      // Update State
      setLastResult(result);
      setHistory(prev => [result, ...prev].slice(0, 100));
      
      // UPDATE BALANCE LOGIC
      if (isDemoModeRef.current) {
          setDemoBalances(prev => ({
              ...prev,
              [selectedCoinRef.current]: prev[selectedCoinRef.current] + result.profit
          }));
      } else {
          // Real Mode
          if (newServerBalance !== null) {
              setBalances(prev => ({
                ...prev,
                [selectedCoinRef.current]: newServerBalance as number
              }));
          } else {
              setBalances(prev => ({
                ...prev,
                [selectedCoinRef.current]: prev[selectedCoinRef.current] + result.profit
              }));
          }
      }

      setStats(prev => ({
        wins: prev.wins + (result.won ? 1 : 0),
        losses: prev.losses + (result.won ? 0 : 1),
        profit: prev.profit + result.profit,
        wagered: prev.wagered + result.betAmount,
        currentStreak: result.won 
            ? (prev.currentStreak > 0 ? prev.currentStreak + 1 : 1) 
            : (prev.currentStreak < 0 ? prev.currentStreak - 1 : -1)
      }));

      if (isRunningRef.current) {
         timerRef.current = setTimeout(runLoop, settingsRef.current.betInterval);
      }
    };

    runLoop();
  };

  const stopBot = () => {
    setIsRunning(false);
    isRunningRef.current = false;
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  const resetStats = () => {
    setStats({
      wins: 0,
      losses: 0,
      profit: 0,
      wagered: 0,
      currentStreak: 0
    });
    setHistory([]);
    setLastResult(null);
  };

  const resetDemoBalance = () => {
      setDemoBalances(INITIAL_DEMO_BALANCES);
      alert("Demo balances reset to default.");
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div className="w-full md:max-w-6xl md:mx-auto h-screen bg-gray-900 text-gray-200 flex flex-col font-sans md:shadow-2xl overflow-hidden md:border-x border-gray-800">
      
      <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />
      
      <div className="flex-1 overflow-hidden relative w-full">
        {activeTab === Tab.PLAY && (
          <PlayTab 
            balance={isDemoMode ? demoBalances[selectedCoin] : balances[selectedCoin]}
            selectedCoin={selectedCoin}
            onCoinChange={setSelectedCoin}
            settings={settings}
            onSettingsChange={setSettings}
            isRunning={isRunning}
            onStart={startBot}
            onStop={stopBot}
            lastResult={lastResult}
            stats={stats}
            strategy={strategy}
            history={history}
            isDemoMode={isDemoMode}
          />
        )}
        {activeTab === Tab.BETSET && (
          <BetSetTab 
             settings={settings}
             onSettingsChange={setSettings}
             strategy={strategy}
             onStrategyChange={setStrategy}
          />
        )}
        {activeTab === Tab.STAT && (
          <StatTab stats={stats} coin={selectedCoin} onReset={resetStats} history={history} />
        )}
        {activeTab === Tab.ACCOUNT && (
          <AccountTab 
            apiKey={apiKey}
            onValidate={validateAndSetApiKey}
            onDisconnect={() => { setApiKey(''); setApiConnected(false); }}
            isDemoMode={isDemoMode}
            onToggleDemo={() => {
                if(isRunning) stopBot();
                setIsDemoMode(!isDemoMode);
            }}
            onResetDemo={resetDemoBalance}
          />
        )}
        {activeTab === Tab.INFO && (
          <div className="p-8 text-center text-gray-400 mt-10 h-full overflow-y-auto custom-scrollbar flex flex-col items-center">
              <h3 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 mb-4 tracking-tight">CryptoBot AI Pro</h3>
              <p className="text-2xl text-gray-300 mt-2 font-medium">Version 3.7.0 (Demo Ready)</p>
              
              {isDemoMode && (
                  <span className="inline-block bg-yellow-500 text-black px-4 py-1.5 rounded-full text-sm font-bold mt-4 shadow-lg shadow-yellow-500/20">DEMO MODE ACTIVE</span>
              )}

              <p className="mt-8 text-lg text-gray-400 leading-relaxed max-w-2xl mx-auto border-t border-gray-800 pt-8">
                  <span className="font-bold text-gray-300 block mb-2 text-xl">Supported Protocols</span>
                  {Object.values(Coin).join(', ')}
              </p>
              
              {coinSettings && (
                  <div className="mt-12 bg-gray-800 p-6 rounded-2xl text-base text-left mx-auto w-full max-w-sm shadow-xl border border-gray-700">
                      <div className="text-center font-bold text-blue-400 mb-4 text-lg border-b border-gray-700 pb-3">Real Coin Settings</div>
                      <div className="flex justify-between py-2 border-b border-gray-700/50">
                        <span className="text-gray-400 font-medium">Min Bet:</span> 
                        <span className="text-white font-mono font-bold">{coinSettings.MinBet.toFixed(8)}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-gray-700/50">
                        <span className="text-gray-400 font-medium">Max Win:</span> 
                        <span className="text-white font-mono font-bold">{coinSettings.MaxWin}</span>
                      </div>
                      <div className="flex justify-between py-2">
                        <span className="text-gray-400 font-medium">House Edge:</span> 
                        <span className="text-green-400 font-mono font-bold">{coinSettings.Edge}%</span>
                      </div>
                  </div>
              )}
              
              <div className="mt-auto pt-10 pb-4 text-sm text-gray-600">
                  Advanced AI Strategy Simulation Engine
              </div>
          </div>
        )}
      </div>
    </div>
  );
};