# Teks submission Superteam — siap paste (Inggris)

Isi placeholder [ ] sebelum submit. Submit human-only oleh der.

---

**Project name:** Mint Check Agent

**One-liner:** Paste a Solana mint address, get a rug-risk memo in Bahasa Indonesia — every number cited from CoinGecko, every score point explained.

**Live demo:** [LINK VERCEL]
**GitHub repo:** [LINK REPO PUBLIK]
**Demo video (under 3 min):** [LINK VIDEO]

**What it does**
Indonesian retail traders lose money to Solana rug pulls because due-diligence tools are in English, scattered across tabs, and never explain *why* a token is dangerous. Mint Check Agent is a single-purpose agent: paste a mint address and it reads CoinGecko onchain market data plus the token's mint account on Solana, scores six transparent risk checks (pool liquidity, top-10 holder concentration, mint authority, freeze authority, pool age, volume-vs-FDV sanity), and writes a plain-Indonesian memo — relatively safe, caution, or avoid — naming the two heaviest red flags with the exact figures behind them. A local watchlist keeps checked tokens for one-tap re-checks. No wallet connect, no trading, read-only, and clearly not financial advice.

**How CoinGecko API is used**
CoinGecko is the market-data core, called server-side with a Demo plan key from an environment variable (never exposed to the browser or repo):
- `GET /onchain/networks/solana/tokens/{mint}` — price, 24h change/volume, FDV, market cap, total reserve
- `GET /onchain/networks/solana/tokens/{mint}/info` — holder count and top-10 distribution percentage
- `GET /onchain/networks/solana/tokens/{mint}/pools` — top pool liquidity, DEX, and pool creation date
These power four of the six risk checks. The UI carries "Data by CoinGecko" attribution.

**How Solana is used**
The agent reads the mint account directly via public Solana RPC (`getAccountInfo`, jsonParsed): mint authority, freeze authority, supply, decimals. Active mint/freeze authorities are classic rug levers invisible to market data alone, so they are two of the six checks. Read-only — nothing is signed or sent.

**Why it is different**
Not a dashboard and not a template reskin: a localised, explainable risk agent. The scoring thresholds are fixed and published in the repo, missing data scores as risk (never as safety), and every point shows its figure and source — built for the long tail of Indonesian users that English tools ignore.

**Stack:** Next.js 15 + TypeScript, one repo, deployed on Vercel. Built during the hackathon window.
