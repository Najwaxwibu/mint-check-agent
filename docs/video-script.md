# Naskah video demo — Mint Check Agent (maks 3 menit)

Format: screen-record HP/layar + suara atau caption. Target 2:30. Rekam SETELAH deploy live + key masuk, biar yang tampil data asli. Bahasa: Inggris simpel (juri) dengan subtitle Indonesia opsional — atau Indonesia dengan caption Inggris. Rekomendasi: narasi Inggris pendek, teks di layar yang kerja.

## 0:00–0:20 — Hook
Layar: halaman utama.
Narasi: "Indonesian retail traders lose money to Solana rug pulls every week. The tools to check a token are in English, across five tabs, and never explain why. This is Mint Check Agent."
Teks layar: "Token ini aman, atau jebakan?"

## 0:20–0:45 — Masalahnya nyata
Layar: contoh token baru yang likuiditasnya tipis (atau sebut angka demo).
Narasi: "A new token, thin liquidity, mint authority still on — most buyers find out after the rug. We check before."
 
## 0:45–1:40 — Demo inti (satu token berisiko)
Aksi: paste mint address token berisiko → klik Cek risiko → skor besar muncul.
Narasi: "Paste the mint address. The agent reads CoinGecko onchain data — price, volume, FDV, holder distribution, top pool liquidity — and the mint account directly from Solana RPC."
Zoom: skor + verdict HINDARI + memo.
Narasi: "Score 56 out of 100: avoid. And it tells you why, in Bahasa Indonesia, with the exact numbers."

## 1:40–2:10 — Transparansi skor
Aksi: scroll enam cek satu-satu, berhenti di mint authority + konsentrasi holder.
Narasi: "Six transparent checks. Liquidity, holder concentration, mint authority, freeze authority, pool age, volume sanity. Every point shows its figure and its source. Missing data counts as risk, never as safety."

## 2:10–2:35 — Token sehat + watchlist
Aksi: cek token besar yang sehat (mis. USDC mint) → skor rendah. Lalu tunjuk watchlist, klik Cek ulang.
Narasi: "A healthy token scores low. Checked tokens stay in a watchlist for one-tap re-checks. No wallet connect, no trading — read-only."

## 2:35–2:55 — Penutup
Layar: footer atribusi + README sebentar.
Narasi: "Mint Check Agent. CoinGecko data at the core, Solana read directly onchain, answers in the language its users actually speak. Data by CoinGecko."
Teks layar: link live app + repo.

## Checklist rekam
- [ ] Key CoinGecko sudah masuk di Vercel, banner DEMO DATA TIDAK tampil
- [ ] Siapkan 2 mint address: 1 token berisiko (skor tinggi), 1 token sehat (USDC: EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v)
- [ ] Tes kedua mint SEBELUM rekam, catat skornya biar narasi cocok
- [ ] Durasi final di bawah 3:00, upload YouTube (unlisted boleh) / Loom / X
