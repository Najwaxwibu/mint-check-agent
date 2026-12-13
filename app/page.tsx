"use client";
import { useEffect, useState } from "react";
import type { CheckResult } from "@/lib/types";

const usd = (n: number | null) =>
  n === null ? "—" : "$" + n.toLocaleString("en-US", { maximumFractionDigits: n < 0.01 ? 8 : n < 1 ? 4 : 0 });

interface Watch { mint: string; symbol: string; score: number; verdict: string; at: string }

export default function Home() {
  const [mint, setMint] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [watch, setWatch] = useState<Watch[]>([]);

  useEffect(() => {
    try { setWatch(JSON.parse(localStorage.getItem("mint-check-watch") || "[]")); } catch { /* kosong */ }
  }, []);

  async function check(address: string) {
    setLoading(true); setError(null);
    try {
      const res = await fetch("/api/check", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ mint: address }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal cek token.");
      setResult(data as CheckResult);
      const item: Watch = { mint: address, symbol: data.facts.symbol, score: data.score, verdict: data.verdict, at: data.checkedAt };
      setWatch((prev) => {
        const next = [item, ...prev.filter((w) => w.mint !== address)].slice(0, 8);
        localStorage.setItem("mint-check-watch", JSON.stringify(next));
        return next;
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal cek token.");
    } finally { setLoading(false); }
  }

  const f = result?.facts;
  const vClass = result?.verdict === "hindari" ? "v-hindari" : result?.verdict === "waspada" ? "v-waspada" : "v-aman";
  const scoreColor = !result ? "#e8eef7" : result.score >= 55 ? "#fb7185" : result.score >= 30 ? "#facc15" : "#2dd4a8";

  return (
    <main className="wrap">
      <span className="badge">AGEN DUE-DILIGENCE SOLANA</span>
      <h1>Token ini aman,<br /><span className="grad">atau jebakan?</span></h1>
      <p className="sub">
        Tempel mint address token Solana. Mint Check Agent membaca data pasar CoinGecko
        dan mint account onchain, lalu menulis memo risiko Bahasa Indonesia — setiap angka
        dikutip dari datanya, setiap poin skor ada alasannya.
      </p>

      <form className="form" onSubmit={(e) => { e.preventDefault(); check(mint.trim()); }}>
        <input value={mint} onChange={(e) => setMint(e.target.value)}
          placeholder="Mint address, contoh: EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"
          aria-label="Mint address Solana" />
        <button type="submit" disabled={loading || !mint.trim()}>{loading ? "Mengecek…" : "Cek risiko"}</button>
      </form>
      <p className="hint">Tanpa connect wallet. Tanpa trading. Read-only. Bukan nasihat keuangan.</p>

      {error && <div className="err">{error}</div>}

      {result && f && (
        <>
          {result.mode === "demo" && (
            <div className="demo-banner">⚠ DEMO DATA — contoh ilustratif, BUKAN data pasar asli. Isi COINGECKO_API_KEY untuk data live.</div>
          )}
          <section className="card">
            <div className="head">
              <div>
                <div className="score" style={{ color: scoreColor }}>{result.score}<small>/100</small></div>
                <div className="hint" style={{ marginTop: 6 }}>SKOR RISIKO — makin tinggi makin bahaya</div>
              </div>
              <div>
                <span className={`verdict ${vClass}`}>{result.verdict.toUpperCase()}</span>
                <div className="token">{f.name} ({f.symbol})</div>
                <div className="mint">{f.mint}</div>
              </div>
            </div>
            <p className="memo">{result.memo}</p>

            <div className="stats">
              <div className="stat"><div className="k">HARGA</div><div className="v">{usd(f.priceUsd)}</div></div>
              <div className="stat"><div className="k">24 JAM</div><div className="v">{f.priceChange24h === null ? "—" : f.priceChange24h.toFixed(1) + "%"}</div></div>
              <div className="stat"><div className="k">LIKUIDITAS POOL</div><div className="v">{usd(f.topPoolLiquidityUsd ?? f.totalReserveUsd)}</div></div>
              <div className="stat"><div className="k">VOLUME 24J</div><div className="v">{usd(f.volume24hUsd)}</div></div>
              <div className="stat"><div className="k">FDV</div><div className="v">{usd(f.fdvUsd)}</div></div>
              <div className="stat"><div className="k">HOLDER</div><div className="v">{f.holdersCount === null ? "—" : f.holdersCount.toLocaleString("id-ID")}</div></div>
            </div>

            <div className="points">
              {result.points.map((p) => (
                <div className="point" key={p.label}>
                  <div className="point-top"><span>{p.label}</span><span>{p.points}/{p.max} poin risiko</span></div>
                  <div className="bar"><i style={{ width: `${(p.points / p.max) * 100}%` }} /></div>
                  <p>{p.detail}</p>
                  <p className="src">Sumber: {p.source}</p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {watch.length > 0 && (
        <section className="watch">
          <h2>Watchlist — cek ulang kapan saja</h2>
          {watch.map((w) => (
            <div className="watch-item" key={w.mint}>
              <div><strong>{w.symbol}</strong> · skor {w.score}/100 · {w.verdict}<br /><code>{w.mint}</code></div>
              <button className="ghost" disabled={loading} onClick={() => { setMint(w.mint); check(w.mint); }}>Cek ulang</button>
            </div>
          ))}
        </section>
      )}

      <footer>
        Data by <a href="https://www.coingecko.com" target="_blank" rel="noreferrer">CoinGecko</a> ·
        Solana RPC publik (read-only) · Skor adalah ringkasan enam cek transparan, bukan jaminan keamanan
        dan bukan nasihat keuangan. Selalu verifikasi sendiri sebelum membeli token apa pun.
      </footer>
    </main>
  );
}
