import type { TokenFacts } from "./types";

/**
 * DEMO DATA — contoh ilustratif, BUKAN data pasar asli.
 * Dipakai hanya saat COINGECKO_API_KEY belum diisi, dan UI wajib
 * menampilkan label "DEMO DATA" besar-besar. Begitu key masuk,
 * jalur live di lib/coingecko.ts yang dipakai.
 */
export const DEMO_FACTS: TokenFacts = {
  mint: "DeMoMint1111111111111111111111111111111111",
  name: "Contoh Token (Demo)",
  symbol: "DEMO",
  priceUsd: 0.00042,
  priceChange24h: -18.4,
  volume24hUsd: 84_000,
  fdvUsd: 420_000,
  marketCapUsd: 310_000,
  totalReserveUsd: 21_500,
  holdersCount: 1_284,
  top10HolderPct: 58.2,
  topPoolLiquidityUsd: 21_500,
  topPoolAgeDays: 3,
  topPoolDex: "raydium",
  mintAuthorityActive: true,
  freezeAuthorityActive: false,
  supply: 1_000_000_000,
  decimals: 6,
};
