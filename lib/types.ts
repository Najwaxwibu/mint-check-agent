export interface TokenFacts {
  mint: string;
  name: string;
  symbol: string;
  priceUsd: number | null;
  priceChange24h: number | null;
  volume24hUsd: number | null;
  fdvUsd: number | null;
  marketCapUsd: number | null;
  totalReserveUsd: number | null;
  holdersCount: number | null;
  top10HolderPct: number | null;
  topPoolLiquidityUsd: number | null;
  topPoolAgeDays: number | null;
  topPoolDex: string | null;
  mintAuthorityActive: boolean | null;
  freezeAuthorityActive: boolean | null;
  supply: number | null;
  decimals: number | null;
}

export interface RiskPoint {
  label: string;
  points: number;
  max: number;
  detail: string;
  source: string;
}

export interface CheckResult {
  mode: "live" | "demo";
  facts: TokenFacts;
  score: number; // 0 aman - 100 sangat berisiko
  verdict: "relatif aman" | "waspada" | "hindari";
  memo: string;
  points: RiskPoint[];
  checkedAt: string;
  sources: string[];
}
