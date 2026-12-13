import type { TokenFacts } from "./types";

/**
 * CoinGecko onchain (GeckoTerminal) API — Demo plan.
 * Key dibaca dari env server-side saja, tidak pernah ke browser/repo.
 * Endpoint yang dipakai (tersedia di Demo):
 *  - GET /onchain/networks/solana/tokens/{mint}        -> harga, volume, FDV, reserve
 *  - GET /onchain/networks/solana/tokens/{mint}/info   -> holders + distribusi top-10
 *  - GET /onchain/networks/solana/tokens/{mint}/pools  -> pool teratas, likuiditas, umur pool
 */
const BASE = "https://api.coingecko.com/api/v3";

async function cg(path: string, key: string): Promise<any> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "x-cg-demo-api-key": key, accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`CoinGecko ${res.status} untuk ${path.split("/").slice(-2).join("/")}`);
  return res.json();
}

const num = (v: unknown): number | null => {
  const n = typeof v === "string" ? parseFloat(v) : (v as number);
  return typeof n === "number" && Number.isFinite(n) ? n : null;
};

export async function fetchCoinGeckoFacts(mint: string, key: string): Promise<Partial<TokenFacts>> {
  const [token, info, pools] = await Promise.allSettled([
    cg(`/onchain/networks/solana/tokens/${mint}`, key),
    cg(`/onchain/networks/solana/tokens/${mint}/info`, key),
    cg(`/onchain/networks/solana/tokens/${mint}/pools?page=1`, key),
  ]);
  if (token.status === "rejected") throw token.reason;

  const a = token.value?.data?.attributes ?? {};
  const ia = info.status === "fulfilled" ? info.value?.data?.attributes ?? {} : {};
  const poolList: any[] = pools.status === "fulfilled" ? pools.value?.data ?? [] : [];
  const top = [...poolList].sort(
    (x, y) => (num(y?.attributes?.reserve_in_usd) ?? 0) - (num(x?.attributes?.reserve_in_usd) ?? 0)
  )[0];
  const pa = top?.attributes ?? {};

  // Distribusi holder: info.holders.distribution_percentage { top_10: "58.2", ... }
  const dist = ia?.holders?.distribution_percentage ?? {};
  const top10 = num(dist.top_10 ?? dist["top_10"]);
  const created = pa.pool_created_at ? new Date(pa.pool_created_at).getTime() : null;

  return {
    name: a.name ?? ia.name ?? "Token tidak dikenal",
    symbol: a.symbol ?? ia.symbol ?? "?",
    priceUsd: num(a.price_usd),
    priceChange24h: num(a.price_change_percentage?.h24),
    volume24hUsd: num(a.volume_usd?.h24),
    fdvUsd: num(a.fdv_usd),
    marketCapUsd: num(a.market_cap_usd),
    totalReserveUsd: num(a.total_reserve_in_usd),
    holdersCount: num(ia?.holders?.count),
    top10HolderPct: top10,
    topPoolLiquidityUsd: num(pa.reserve_in_usd),
    topPoolAgeDays: created ? (Date.now() - created) / 86_400_000 : null,
    topPoolDex: top?.relationships?.dex?.data?.id ?? null,
  };
}
