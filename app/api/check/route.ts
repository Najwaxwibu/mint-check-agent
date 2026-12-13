import { NextResponse } from "next/server";
import { fetchCoinGeckoFacts } from "@/lib/coingecko";
import { fetchMintAccount, isValidMint } from "@/lib/solana";
import { scoreToken } from "@/lib/score";
import { DEMO_FACTS } from "@/lib/demo";
import type { CheckResult, TokenFacts } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const { mint } = await req.json().catch(() => ({ mint: "" }));
  const address = typeof mint === "string" ? mint.trim() : "";
  if (!isValidMint(address)) {
    return NextResponse.json({ error: "Alamat mint tidak valid. Tempel mint address Solana (32-44 karakter base58)." }, { status: 400 });
  }

  const key = process.env.COINGECKO_API_KEY;
  let facts: TokenFacts;
  let mode: CheckResult["mode"];
  let sources: string[];

  if (!key) {
    // Demo mode: contoh berlabel jelas, bukan data asli.
    mode = "demo";
    facts = { ...DEMO_FACTS, mint: address };
    sources = ["DEMO DATA (contoh ilustratif) — isi COINGECKO_API_KEY untuk data live"];
  } else {
    try {
      const [cg, chain] = await Promise.all([fetchCoinGeckoFacts(address, key), fetchMintAccount(address)]);
      mode = "live";
      facts = {
        mint: address,
        name: cg.name ?? "Token tidak dikenal",
        symbol: cg.symbol ?? "?",
        priceUsd: cg.priceUsd ?? null,
        priceChange24h: cg.priceChange24h ?? null,
        volume24hUsd: cg.volume24hUsd ?? null,
        fdvUsd: cg.fdvUsd ?? null,
        marketCapUsd: cg.marketCapUsd ?? null,
        totalReserveUsd: cg.totalReserveUsd ?? null,
        holdersCount: cg.holdersCount ?? null,
        top10HolderPct: cg.top10HolderPct ?? null,
        topPoolLiquidityUsd: cg.topPoolLiquidityUsd ?? null,
        topPoolAgeDays: cg.topPoolAgeDays ?? null,
        topPoolDex: cg.topPoolDex ?? null,
        ...chain,
      };
      sources = ["CoinGecko onchain API (token, info, pools)", "Solana RPC getAccountInfo"];
    } catch (e) {
      return NextResponse.json(
        { error: `Gagal ambil data live: ${e instanceof Error ? e.message : "error tidak dikenal"}. Cek mint address-nya, atau token belum terindeks CoinGecko.` },
        { status: 502 }
      );
    }
  }

  const { score, verdict, points, memo } = scoreToken(facts);
  const result: CheckResult = { mode, facts, score, verdict, memo, points, checkedAt: new Date().toISOString(), sources };
  return NextResponse.json(result);
}
