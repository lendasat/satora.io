/**
 * Tokens & Quotes: list available tokens and get quotes for
 * USDT ↔ Lightning BTC in both directions.
 */

import { Client, InMemorySwapStorage, InMemoryWalletStorage } from "../src";

// #region setup
const client = await Client.builder()
  .withSignerStorage(new InMemoryWalletStorage())
  .withSwapStorage(new InMemorySwapStorage())
  .withOrgCode(process.env.ORG_CODE || "")
  .build();
// #endregion setup

// #region get-tokens
const tokens = await client.getTokens();

console.log("=== BTC tokens ===");
for (const t of tokens.btc_tokens) {
  console.log(`  ${t.symbol} on ${t.chain} (${t.decimals} decimals)`);
}
// ... BTC on Lightning (8 decimals)
// ... BTC on Arkade (8 decimals)
// ... BTC on Bitcoin (8 decimals)

console.log("\n=== EVM tokens ===");
for (const t of tokens.evm_tokens) {
  console.log(
    `  ${t.symbol} on chain ${t.chain} - ${t.token_id} (${t.decimals} decimals)`,
  );
}
// ... USDC on chain 42161 - 0xaf88d065... (6 decimals)
// ... USDT0 on chain 42161 - 0xfd086bc7... (6 decimals)
// ... tBTC on chain 42161 - 0x6c84a8f1... (18 decimals)
// ... tBTC on chain 1   - 0x18084fba... (18 decimals)
// ... etc.
// #endregion get-tokens

// #region find-pair
const usdtArbitrum = tokens.evm_tokens.find(
  (t) =>
    t.chain === "42161"
    && t.token_id.toLowerCase() === "0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9", // USDT0
);
if (!usdtArbitrum) throw new Error("USDT on Arbitrum not found");

const btcLightning = tokens.btc_tokens.find((t) => t.chain === "Lightning");
if (!btcLightning) throw new Error("BTC on Lightning not found");
// #endregion find-pair

// #region quote-sell-btc
// Quote: sell 100,000 sats (0.001 BTC) for USDT on Arbitrum
const sellBtcQuote = await client.getQuote({
  sourceChain: btcLightning.chain,
  sourceToken: btcLightning.token_id,
  targetChain: usdtArbitrum.chain,
  targetToken: usdtArbitrum.token_id,
  sourceAmount: 100_000, // 100,000 sats
});

console.log("\n=== Lightning BTC → USDT (Arbitrum) ===");
console.log(`  Selling:      100,000 sats (0.001 BTC)`);
console.log(
  `  You receive:  ${sellBtcQuote.target_amount} USDT smallest units`,
);
console.log(`  Exchange rate: ${sellBtcQuote.exchange_rate}`);
console.log(`  Network fee:  ${sellBtcQuote.network_fee} sats`);
console.log(
  `  Protocol fee: ${sellBtcQuote.protocol_fee} sats (${sellBtcQuote.protocol_fee_rate * 100}%)`,
);
console.log(
  `  Limits:       ${sellBtcQuote.min_amount}-${sellBtcQuote.max_amount} sats`,
);
// #endregion quote-sell-btc

// #region quote-buy-btc
// Quote: sell 50 USDT (50,000,000 smallest units) for Lightning BTC
const buyBtcQuote = await client.getQuote({
  sourceChain: usdtArbitrum.chain,
  sourceToken: usdtArbitrum.token_id,
  targetChain: btcLightning.chain,
  targetToken: btcLightning.token_id,
  sourceAmount: 50_000_000, // 50 USDT (6 decimals)
});

console.log("\n=== USDT (Arbitrum) → Lightning BTC ===");
console.log(`  Selling:      50 USDT`);
console.log(`  You receive:  ${buyBtcQuote.target_amount} sats`);
console.log(`  Exchange rate: ${buyBtcQuote.exchange_rate}`);
console.log(`  Network fee:  ${buyBtcQuote.network_fee} sats`);
console.log(
  `  Protocol fee: ${buyBtcQuote.protocol_fee} sats (${buyBtcQuote.protocol_fee_rate * 100}%)`,
);
console.log(
  `  Limits:       ${buyBtcQuote.min_amount}-${buyBtcQuote.max_amount} sats`,
);
// #endregion quote-buy-btc
