import { Coin, CoinSettings } from '../types';

// Base URL for Crypto.games API v1
const API_BASE_URL = 'https://api.crypto.games/v1';

// Public CORS Proxy to simulate VPN Tunneling (Bypasses IP checks)
const PROXY_GATEWAY = 'https://corsproxy.io/?'; 

// Internal state for Proxy Mode
let proxyEnabled = false;

export const CryptoApi = {
  
  /**
   * Enable or Disable the VPN Tunnel
   */
  setProxyMode(enabled: boolean) {
      proxyEnabled = enabled;
  },

  /**
   * Helper to construct URL based on Proxy State
   */
  getUrl(endpoint: string): string {
      const target = `${API_BASE_URL}${endpoint}`;
      if (proxyEnabled) {
          // Encodes the target URL to pass through the proxy
          return `${PROXY_GATEWAY}${encodeURIComponent(target)}`;
      }
      return target;
  },

  /**
   * Fetches the user's balance for a specific coin.
   * Documentation: GET /v1/balance/:coin/:key
   */
  async getBalance(apiKey: string, coin: Coin): Promise<number | null> {
    if (coin === Coin.PLAY) return null; 
    if (!apiKey || apiKey.length < 10) return null;

    try {
      const url = this.getUrl(`/balance/${coin}/${apiKey}`);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        return null;
      }

      const data = await response.json();
      
      // Response: {"Balance": 0.16944007}
      if (typeof data.Balance !== 'undefined') {
        return parseFloat(data.Balance);
      }
      
      return null;
    } catch (error) {
      console.warn("API Error:", error);
      return null; 
    }
  },

  /**
   * Fetches coin settings (MinBet, MaxWin, etc)
   * Documentation: GET /v1/settings/:coin
   */
  async getSettings(coin: Coin): Promise<CoinSettings | null> {
      if (coin === Coin.PLAY) return null;
      try {
          const url = this.getUrl(`/settings/${coin}`);
          const response = await fetch(url, {
              method: 'GET',
              headers: { 'Accept': 'application/json' }
          });
          if (!response.ok) return null;
          return await response.json();
      } catch (e) {
          console.warn("Failed to fetch settings:", e);
          return null;
      }
  },

  /**
   * Places a real bet via API
   * Documentation: POST /v1/placebet/:coin/:key
   * Body: { "Bet": 0.0..., "Payout": 2.0, "UnderOver": true, "ClientSeed": "..." }
   */
  async placeBet(apiKey: string, coin: Coin, amount: number, chance: number, payout: number): Promise<any> {
     if (coin === Coin.PLAY) return null;
     
     const url = this.getUrl(`/placebet/${coin}/${apiKey}`);

     try {
      // Generate a sufficiently long random client seed (min 5 chars required)
      const clientSeed = Math.random().toString(36).substring(2) + Math.random().toString(36).substring(2);

      // Manually construct JSON to avoid scientific notation (e.g. 1e-8) for small bets
      // which can cause 422 Invalid Bet Amount errors on some strict APIs.
      const rawJson = JSON.stringify({
            Bet: "REPLACE_ME", 
            Payout: payout,
            UnderOver: true,
            ClientSeed: clientSeed
      }).replace('"REPLACE_ME"', amount.toFixed(8));

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: rawJson
      });

      if (!response.ok) {
         const errText = await response.text();
         console.error(`API Bet Failed: ${response.status}`, errText);
         return null;
      }
      
      return await response.json();

    } catch (error) {
      console.error("API Connection Error:", error);
      return null;
    }
  }
};