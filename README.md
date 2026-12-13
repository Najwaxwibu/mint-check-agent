# Mint Check Agent

**Paste a Solana mint address. Get a risk memo in Bahasa Indonesia — every number cited, every score point explained.**

Built for the Superteam Earn *Long Tail: AI Agents with CoinGecko Data* hackathon (AI Agents track).

Retail traders in Indonesia lose money to Solana rug pulls because due diligence tools are in English, scattered across five tabs, and never explain *why* a token is dangerous. Mint Check Agent is a single-purpose agent: it reads CoinGecko onchain market data plus the token's mint account on Solana, scores six transparent risk checks, and writes a plain-Indonesian memo — *relatif aman* (relatively safe), *waspada* (caution), or *hindari* (avoid) — with the exact figures behind every point. No wallet connect, no trading, read-only.

![Mint Check Agent demo](docs/screenshot-demo.png)

## How CoinGecko API is used

CoinGecko is the market-data core of the agent. All calls happen server-side in `app/api/check/route.ts` via `lib/coingecko.ts`, using a **Demo plan** API key (`x-cg-demo-api-key` header) read from the `COINGECKO_API_KEY` environment variable — the key never reaches the browser or the repo.

Endpoints used (onchain / GeckoTerminal API, all available on the Demo plan):

| Endpoint | What the agent reads |
|---|---|
| `GET /onchain/networks/solana/tokens/{mint}` | Price, 24h change, 24h volume, FDV, market cap, total reserve |
| `GET /onchain/networks/solana/tokens/{mint}/info` | Holder count and top-10 holder distribution percentage |
| `GET /onchain/networks/solana/tokens/{mint}/pools` | Top pool by reserve: liquidity (USD), DEX, pool creation date |

These feed four of the six risk checks: pool liquidity, holder concentration, pool age, and volume-vs-FDV sanity. The UI carries the required attribution: **Data by CoinGecko**.

## How Solana is used

Solana is read directly, read-only, via a public RPC (`lib/solana.ts`, default `https://api.mainnet-beta.solana.com`, overridable with `SOLANA_RPC_URL`):

- `getAccountInfo` with `jsonParsed` encoding on the **mint account** returns `mintAuthority`, `freezeAuthority`, `supply`, and `decimals`.
- A non-null mint authority means supply can still be inflated; a non-null freeze authority means holder wallets can be frozen. Both are classic rug levers that market data alone cannot see — they are two of the six risk checks (15 points each).
- The mint address itself is validated as base58 before any call. No wallet is connected, nothing is signed, no transaction is ever sent.

## The risk score (transparent by design)

Six checks, 100 points, implemented in `lib/score.ts` with fixed published thresholds:

1. **Pool liquidity** (25) — top-pool reserve in USD
2. **Top-10 holder concentration** (20) — % of supply in 10 wallets
3. **Mint authority** (15) — still active = supply can be inflated
4. **Freeze authority** (15) — still active = wallets can be frozen
5. **Pool age** (10) — brand-new pools are untested
6. **Volume 24h vs FDV** (15) — wash-trading / dead-market sanity

Missing data scores as risk, never as safety. The memo names the two heaviest red flags, and every check shows its figure and its source. This is a summary of six checks, **not financial advice and not a safety guarantee**.

Extra: a local watchlist (browser `localStorage`) remembers checked tokens with their last score and offers one-tap re-check.

## Demo mode

If `COINGECKO_API_KEY` is not set, the app still runs with clearly labelled illustrative data: a large **"DEMO DATA — contoh ilustratif, BUKAN data pasar asli"** banner is shown and the token is named "Contoh Token (Demo)". The moment a real key is set, the same flow serves live CoinGecko + Solana data. No fake results are ever presented as real.

## Run locally

```bash
npm install
cp .env.example .env.local   # then paste your CoinGecko Demo key into .env.local
npm run dev                  # http://localhost:3000
```

Get a free Demo key (no credit card): sign up at coingecko.com → Developer Dashboard → create a Demo API key.

## Deploy (Vercel)

1. Push this repo to GitHub (public).
2. Import it in Vercel (framework preset: Next.js, defaults are fine).
3. In Vercel → Settings → Environment Variables, add `COINGECKO_API_KEY` with your Demo key.
4. Deploy. The key stays server-side; it is never committed.

## Stack

Next.js 15 (App Router) + TypeScript, one repo, no database. API route proxies CoinGecko + Solana RPC server-side; the client only ever sees the scored memo.

## Screenshots

- `docs/screenshot-demo.png` — result view (demo mode, labelled)
- `docs/screenshot-demo-full.png` — full page with all six checks

Data by [CoinGecko](https://www.coingecko.com). Built during the hackathon window; not a template reskin.
