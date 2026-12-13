import type { TokenFacts, RiskPoint, CheckResult } from "./types";

const fmtUsd = (n: number | null) =>
  n === null ? "tidak ada data" : "$" + n.toLocaleString("en-US", { maximumFractionDigits: n < 1 ? 6 : 0 });

/** Skor risiko transparan 0-100. Setiap poin ada alasan + sumber angkanya. */
export function scoreToken(f: TokenFacts): { score: number; verdict: CheckResult["verdict"]; points: RiskPoint[]; memo: string } {
  const points: RiskPoint[] = [];

  // 1. Likuiditas pool teratas (maks 25)
  const liq = f.topPoolLiquidityUsd ?? f.totalReserveUsd;
  let p = 25;
  if (liq !== null) p = liq >= 500_000 ? 0 : liq >= 100_000 ? 6 : liq >= 25_000 ? 13 : liq >= 5_000 ? 19 : 25;
  points.push({
    label: "Likuiditas pool",
    points: p, max: 25,
    detail: liq === null ? "Likuiditas tidak terbaca — anggap paling berisiko." :
      `Likuiditas pool teratas ${fmtUsd(liq)}${f.topPoolDex ? ` di ${f.topPoolDex}` : ""}. Di bawah $25rb, jual dalam jumlah kecil saja bisa menggerakkan harga keras.`,
    source: "CoinGecko onchain pools",
  });

  // 2. Konsentrasi holder top-10 (maks 20)
  const conc = f.top10HolderPct;
  p = conc === null ? 14 : conc >= 70 ? 20 : conc >= 50 ? 15 : conc >= 35 ? 9 : conc >= 20 ? 4 : 0;
  points.push({
    label: "Konsentrasi holder top-10",
    points: p, max: 20,
    detail: conc === null ? "Distribusi holder tidak tersedia dari API." :
      `10 wallet teratas memegang ${conc.toFixed(1)}% supply${f.holdersCount ? ` dari ${f.holdersCount.toLocaleString("id-ID")} holder` : ""}. Makin terkonsentrasi, makin gampang harga dibanting satu wallet.`,
    source: "CoinGecko token info (holders distribution)",
  });

  // 3. Mint authority (maks 15)
  p = f.mintAuthorityActive === null ? 8 : f.mintAuthorityActive ? 15 : 0;
  points.push({
    label: "Mint authority",
    points: p, max: 15,
    detail: f.mintAuthorityActive === null ? "Status mint authority tidak terbaca dari RPC." :
      f.mintAuthorityActive ? "Mint authority MASIH AKTIF — supply bisa dicetak lagi kapan saja, nilai holder bisa diencerkan." :
      "Mint authority sudah dicabut — supply tidak bisa ditambah.",
    source: "Solana RPC getAccountInfo (mint account)",
  });

  // 4. Freeze authority (maks 15)
  p = f.freezeAuthorityActive === null ? 8 : f.freezeAuthorityActive ? 15 : 0;
  points.push({
    label: "Freeze authority",
    points: p, max: 15,
    detail: f.freezeAuthorityActive === null ? "Status freeze authority tidak terbaca dari RPC." :
      f.freezeAuthorityActive ? "Freeze authority MASIH AKTIF — wallet holder bisa dibekukan, token tidak bisa dijual." :
      "Freeze authority sudah dicabut — wallet tidak bisa dibekukan sepihak.",
    source: "Solana RPC getAccountInfo (mint account)",
  });

  // 5. Umur pool (maks 10)
  const age = f.topPoolAgeDays;
  p = age === null ? 7 : age < 1 ? 10 : age < 7 ? 7 : age < 30 ? 4 : 0;
  points.push({
    label: "Umur pool teratas",
    points: p, max: 10,
    detail: age === null ? "Umur pool tidak tersedia." :
      `Pool teratas berumur ${age < 1 ? "kurang dari 1 hari" : Math.floor(age) + " hari"}. Pool baru = belum teruji, pola rug paling sering di hari-hari pertama.`,
    source: "CoinGecko onchain pools (pool_created_at)",
  });

  // 6. Volume vs FDV (maks 15)
  let ratio: number | null = null;
  if (f.volume24hUsd !== null && f.fdvUsd) ratio = f.volume24hUsd / f.fdvUsd;
  p = ratio === null ? 9 : ratio > 3 ? 15 : ratio > 1 ? 10 : ratio < 0.005 ? 10 : ratio < 0.02 ? 5 : 0;
  points.push({
    label: "Volume 24j vs FDV",
    points: p, max: 15,
    detail: ratio === null ? "Volume/FDV tidak lengkap." :
      `Volume 24 jam ${fmtUsd(f.volume24hUsd)} vs FDV ${fmtUsd(f.fdvUsd)} (rasio ${ratio.toFixed(2)}x). Rasio sangat tinggi bisa berarti wash trading; sangat rendah berarti hampir tidak ada pasar nyata.`,
    source: "CoinGecko token data",
  });

  const score = Math.min(100, points.reduce((a, b) => a + b.points, 0));
  const verdict: CheckResult["verdict"] = score >= 55 ? "hindari" : score >= 30 ? "waspada" : "relatif aman";
  const worst = [...points].sort((a, b) => b.points / b.max - a.points / a.max).filter((x) => x.points > 0).slice(0, 2);
  const memo =
    verdict === "hindari"
      ? `${f.symbol} skor risiko ${score}/100 — HINDARI. Alasan terberat: ${worst.map((w) => w.label.toLowerCase()).join(" dan ")}. Ini bukan nasihat keuangan; angka di bawah semua dikutip dari data, cek sendiri sebelum apa pun.`
      : verdict === "waspada"
      ? `${f.symbol} skor risiko ${score}/100 — WASPADA. Masih ada bendera merah: ${worst.map((w) => w.label.toLowerCase()).join(" dan ")}. Kalau tetap masuk, pakai uang yang siap hilang.`
      : `${f.symbol} skor risiko ${score}/100 — RELATIF AMAN menurut enam cek ini. Tetap bukan jaminan: token Solana bisa rug dengan cara di luar cek ini.`;
  return { score, verdict, points, memo };
}
