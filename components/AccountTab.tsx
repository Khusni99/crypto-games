import React, { useState } from 'react';
import { Key, Lock, LogIn, Bell, RefreshCw, AlertCircle, ToggleLeft, ToggleRight, RotateCcw, Eye, EyeOff, Clipboard } from 'lucide-react';

interface AccountTabProps {
  apiKey: string;
  onValidate: (key: string) => Promise<boolean>;
  onDisconnect: () => void;
  isDemoMode?: boolean;
  onToggleDemo?: () => void;
  onResetDemo?: () => void;
}

export const AccountTab: React.FC<AccountTabProps> = ({ 
    apiKey, 
    onValidate, 
    onDisconnect,
    isDemoMode = false,
    onToggleDemo,
    onResetDemo
}) => {
  const [inputKey, setInputKey] = useState(apiKey);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showApiKey, setShowApiKey] = useState(false);

  const handleSave = async () => {
      setError(null);
      setIsLoading(true);
      
      const isValid = await onValidate(inputKey);
      
      setIsLoading(false);
      
      if (!isValid) {
          setError("Invalid API Key or Connection Failed. Please check your key.");
      }
  }

  const handlePaste = async () => {
      try {
          const text = await navigator.clipboard.readText();
          if (text) {
              setInputKey(text);
              if (error) setError(null);
          }
      } catch (err) {
          console.warn("Clipboard read failed", err);
          setError("Could not read clipboard. Please paste manually (Ctrl+V).");
      }
  };

  const handleLogout = () => {
      setInputKey('');
      onDisconnect();
      setError(null);
  }

  const isLoggedIn = apiKey.length > 5;

  return (
    <div className="p-6 bg-gray-900 h-full text-gray-200 overflow-y-auto flex flex-col items-center custom-scrollbar">
      
      <div className="w-full max-w-md">
        
        <h2 className="text-3xl font-bold text-center mb-8 flex items-center justify-center gap-3 mt-6 text-white tracking-tight">
            <Lock size={28} className="text-blue-400"/> Account & Connection
        </h2>

        {/* MODE TOGGLE */}
        {onToggleDemo && (
            <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 mb-8 flex items-center justify-between shadow-lg">
                <div>
                    <h4 className="font-bold text-lg text-white mb-1">Simulation Mode</h4>
                    <p className="text-sm text-gray-400 font-medium">Test strategies without real funds</p>
                </div>
                <button 
                    onClick={onToggleDemo}
                    className={`transition-colors duration-300 transform active:scale-95 ${isDemoMode ? 'text-yellow-400' : 'text-gray-500 hover:text-gray-300'}`}
                >
                    {isDemoMode ? <ToggleRight size={48} fill="currentColor" /> : <ToggleLeft size={48} />}
                </button>
            </div>
        )}

        {isDemoMode ? (
            /* DEMO MODE UI */
            <div className="bg-yellow-900/10 border border-yellow-500/30 p-8 rounded-xl text-center w-full animate-in fade-in zoom-in-95 shadow-2xl">
                <div className="w-20 h-20 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-yellow-500/30">
                    <RefreshCw size={40} className="text-yellow-400" />
                </div>
                <h3 className="text-2xl font-bold text-yellow-400 mb-2">Demo Active</h3>
                <p className="text-base text-gray-300 mb-8 font-medium">Real API disabled. Using simulated simulation balances.</p>
                
                <button 
                    onClick={onResetDemo}
                    className="w-full bg-yellow-600 hover:bg-yellow-500 text-black font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-colors mb-6 text-lg shadow-lg active:scale-95"
                >
                    <RotateCcw size={20} /> Reset Demo Balances
                </button>
                
                <p className="text-xs text-gray-500 font-bold uppercase tracking-wide">Switch off Simulation Mode to use API.</p>
            </div>
        ) : (
            /* REAL API MODE UI */
            <>
                {!isLoggedIn ? (
                    <div className="bg-gray-800 p-8 rounded-xl border border-gray-700 shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-500 to-purple-500"></div>
                        <div className="mb-6 text-center">
                            <span className="text-base text-gray-300 font-bold">Connect to Crypto.Games API</span>
                        </div>
                        
                        <div className="mb-6">
                            <label className="block text-sm font-bold mb-3 text-gray-400 uppercase tracking-wider">API KEY</label>
                            <div className="relative group">
                                <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-blue-400 transition-colors" size={20} />
                                <input 
                                    type={showApiKey ? "text" : "password"} 
                                    className={`w-full bg-black border rounded-xl py-3.5 pl-12 pr-24 text-lg text-white focus:outline-none transition-all placeholder-gray-600 font-mono
                                        ${error ? 'border-red-500 focus:ring-2 focus:ring-red-500' : 'border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500'}
                                    `}
                                    placeholder="Paste your API Key here"
                                    value={inputKey}
                                    onChange={(e) => {
                                        setInputKey(e.target.value);
                                        if (error) setError(null);
                                    }}
                                    onKeyDown={(e) => e.key === 'Enter' && inputKey.length >= 5 && handleSave()}
                                />
                                
                                {/* Helper Buttons inside Input */}
                                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                                    <button 
                                        onClick={handlePaste}
                                        className="p-2 text-gray-500 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
                                        title="Paste from Clipboard"
                                    >
                                        <Clipboard size={18} />
                                    </button>
                                    <button 
                                        onClick={() => setShowApiKey(!showApiKey)}
                                        className="p-2 text-gray-500 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
                                        title={showApiKey ? "Hide Key" : "Show Key"}
                                    >
                                        {showApiKey ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>
                            
                            {error ? (
                                <div className="flex items-start gap-2 mt-3 text-red-400 animate-in fade-in slide-in-from-top-1 bg-red-900/20 p-2 rounded-lg">
                                    <AlertCircle size={16} className="mt-0.5 shrink-0" />
                                    <p className="text-sm font-bold leading-tight">{error}</p>
                                </div>
                            ) : (
                                <p className="text-xs text-gray-500 mt-3 font-medium ml-1">
                                    Your key is encrypted locally in your browser.
                                </p>
                            )}
                        </div>

                        <button 
                            onClick={handleSave}
                            disabled={inputKey.length < 5 || isLoading}
                            className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-bold py-4 px-6 rounded-xl shadow-lg flex items-center justify-center gap-3 transition-all active:scale-95 text-lg"
                        >
                            {isLoading ? <RefreshCw size={20} className="animate-spin" /> : <LogIn size={20} />} 
                            {isLoading ? 'Verifying...' : 'Connect API'}
                        </button>
                    </div>
                ) : (
                    <div className="bg-green-900/10 border border-green-500/30 p-8 rounded-xl text-center w-full animate-in fade-in zoom-in-95 shadow-2xl">
                        <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-500/30 shadow-[0_0_20px_rgba(34,197,94,0.2)]">
                            <LogIn size={40} className="text-green-400" />
                        </div>
                        <h3 className="text-2xl font-bold text-green-400 mb-2">Connected Successfully</h3>
                        <p className="text-base text-gray-300 mb-8 font-medium">Real-time API Stream Active</p>
                        
                        <div className="bg-black/40 p-4 rounded-xl mb-6 text-left border border-gray-700/50">
                            <div className="text-xs text-gray-500 uppercase font-bold mb-2 tracking-wider">Active Key</div>
                            <div className="flex items-center gap-2 bg-gray-900/80 p-3 rounded-lg border border-gray-700">
                                <span className="text-sm text-blue-200 font-mono truncate flex-1 select-all">
                                    {showApiKey ? apiKey : `${apiKey.substring(0, 8)}...${apiKey.substring(apiKey.length - 8)}`}
                                </span>
                                <button 
                                    onClick={() => setShowApiKey(!showApiKey)}
                                    className="text-gray-500 hover:text-white"
                                >
                                    {showApiKey ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <button onClick={handleLogout} className="text-sm text-red-400 hover:text-red-300 hover:bg-red-900/20 px-4 py-2 rounded-lg transition-colors font-bold flex items-center justify-center gap-2 mx-auto border border-transparent hover:border-red-900/50">
                            Disconnect Wallet
                        </button>
                    </div>
                )}
            </>
        )}

        <div className="mt-10 border-t border-gray-800 pt-8">
            <h4 className="text-lg font-bold text-gray-300 mb-6 flex items-center gap-2">
                <Bell size={20} className="text-blue-400" /> Notifications
            </h4>
            <div className="space-y-4">
                <label className="flex items-center space-x-4 cursor-pointer group bg-gray-800/50 p-4 rounded-xl border border-gray-800 hover:border-gray-700 transition-colors">
                    <div className="relative">
                        <input type="checkbox" className="peer sr-only" defaultChecked />
                        <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </div>
                    <span className="text-base text-gray-300 group-hover:text-white font-medium transition-colors">Restore bets on connection lost</span>
                </label>
                 <label className="flex items-center space-x-4 cursor-pointer group bg-gray-800/50 p-4 rounded-xl border border-gray-800 hover:border-gray-700 transition-colors">
                    <div className="relative">
                        <input type="checkbox" className="peer sr-only" defaultChecked />
                        <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </div>
                    <span className="text-base text-gray-300 group-hover:text-white font-medium transition-colors">Sound notification on stop</span>
                </label>
            </div>
        </div>

      </div>
    </div>
  );
};