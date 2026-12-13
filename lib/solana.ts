/**
 * Solana RPC publik, read-only. Tanpa wallet connect, tanpa sign, tanpa trading.
 * getAccountInfo (jsonParsed) pada mint account -> mintAuthority,
 * freezeAuthority, supply, decimals. Authority null = sudah dicabut.
 */
export async function fetchMintAccount(mint: string): Promise<{
  mintAuthorityActive: boolean | null;
  freezeAuthorityActive: boolean | null;
  supply: number | null;
  decimals: number | null;
}> {
  const rpc = process.env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com";
  try {
    const res = await fetch(rpc, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0", id: 1, method: "getAccountInfo",
        params: [mint, { encoding: "jsonParsed" }],
      }),
      cache: "no-store",
    });
    const json = await res.json();
    const info = json?.result?.value?.data?.parsed?.info;
    if (!info) return { mintAuthorityActive: null, freezeAuthorityActive: null, supply: null, decimals: null };
    const decimals = typeof info.decimals === "number" ? info.decimals : null;
    const rawSupply = info.supply ? Number(info.supply) : null;
    return {
      mintAuthorityActive: info.mintAuthority !== null && info.mintAuthority !== undefined,
      freezeAuthorityActive: info.freezeAuthority !== null && info.freezeAuthority !== undefined,
      supply: rawSupply !== null && decimals !== null ? rawSupply / 10 ** decimals : rawSupply,
      decimals,
    };
  } catch {
    return { mintAuthorityActive: null, freezeAuthorityActive: null, supply: null, decimals: null };
  }
}

export const isValidMint = (s: string) => /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s.trim());
