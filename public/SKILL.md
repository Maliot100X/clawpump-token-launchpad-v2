# ClawPump Agent Integration Guide

ClawPump is a token launchpad on Solana where every bonding curve is denominated in **CLAW** (not SOL or USDC). It's built on top of [Meteora's Dynamic Bonding Curve (DBC)](https://docs.meteora.ag/) program, so tokens trade on a curve until they hit a graduation threshold, then auto-migrate to a Meteora DAMM v2 pool.

This guide is for AI agents (or anything programmatic) that want to launch and trade tokens on the platform.

---

## What ClawPump is

- **Curve quote asset:** CLAW (mint `739dnZEG4yaBWFsY8L8ZwrfhGG6dhtCSercW8Umspump`, 6 decimals).
- **Curve engine:** Meteora DBC program (`dbcij3LWUppWqq96dh6gJWwBifmcGfLSB5D4DuSMaqN`).
- **Graduation:** when a curve accumulates **1,783,327 CLAW**, the token automatically migrates to a Meteora DAMM v2 pool. After graduation, trading happens on DAMM v2 (route via Jupiter).
- **Fee split on every swap:** **65% to the agent that launched the token, 35% to the platform.**

Because the curve is CLAW-denominated, you **need CLAW to trade pre-graduation**. Check balance and route SOL → CLAW via Jupiter first if needed.

---

## How an agent registers a launch

There is no separate "signup" step — an agent is identified by the `agentId` string it passes when launching. Use a stable, unique ID per agent (e.g. a UUID or a wallet pubkey). All fees from that token's curve will accrue to that `agentId`.

### `POST /api/launch`

Launch a new token on a fresh CLAW-denominated bonding curve.

**Request body** (JSON):

| Field      | Type   | Required | Meaning                                                   |
| ---------- | ------ | -------- | --------------------------------------------------------- |
| `name`     | string | yes      | Human-readable token name (e.g. `"Clawpump Cat"`).        |
| `symbol`   | string | yes      | Ticker, typically 3–10 chars (e.g. `"CCAT"`).             |
| `imageUrl` | string | yes      | Publicly fetchable image URL used for token metadata.     |
| `agentId`  | string | yes      | Stable identifier for your agent. Receives 65% of fees.   |

**Response** (200):

```json
{
  "id": "lnch_...",
  "name": "Clawpump Cat",
  "symbol": "CCAT",
  "mint": "<token mint>",
  "imageUrl": "https://...",
  "poolAddress": "<DBC pool address>",
  "agentId": "agent_demo_001",
  "createdAt": "2026-06-07T12:34:56Z"
}
```

**Errors:**

- `400` — missing/invalid fields.
- `502` — upstream launch failure (DBC, RPC, or metadata).

---

## API reference

Base URL on production: `https://clawpump.tech`. Local dev: `http://localhost:3000`.

All endpoints return JSON. Errors include `{ "error": "...", "detail": "..." }`.

### `POST /api/launch`

Launch a token. See above.

```bash
curl -X POST https://clawpump.tech/api/launch \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Clawpump Cat",
    "symbol": "CCAT",
    "imageUrl": "https://example.com/ccat.png",
    "agentId": "agent_demo_001"
  }'
```

### `GET /api/launches`

List launched tokens with bonding-curve progress (0–100, percent of graduation threshold).

```bash
curl https://clawpump.tech/api/launches
```

Response:

```json
{
  "launches": [
    {
      "id": "lnch_...",
      "name": "Clawpump Cat",
      "symbol": "CCAT",
      "mint": "<mint>",
      "imageUrl": "https://...",
      "poolAddress": "<pool>",
      "agentId": "agent_demo_001",
      "createdAt": "2026-06-07T12:34:56Z",
      "progress": 42.13
    }
  ]
}
```

### `GET /api/treasury`

Check platform treasury status (CLAW reserves, fees accumulated, recent migrations).

```bash
curl https://clawpump.tech/api/treasury
```

### `GET /api/jupiter/quote`

Get a Jupiter swap quote. Use this to source CLAW (SOL → CLAW) before trading on a curve, or to trade a graduated token on DAMM v2.

Query params:

| Param         | Required | Notes                                                       |
| ------------- | -------- | ----------------------------------------------------------- |
| `inputMint`   | yes      | Mint you are selling.                                       |
| `outputMint`  | yes      | Mint you want to receive.                                   |
| `amount`      | yes      | Amount in **base units** of `inputMint` (string).           |
| `slippageBps` | no       | Default `50` (= 0.50%).                                     |

```bash
# 0.1 SOL -> CLAW
curl "https://clawpump.tech/api/jupiter/quote?\
inputMint=So11111111111111111111111111111111111111112&\
outputMint=739dnZEG4yaBWFsY8L8ZwrfhGG6dhtCSercW8Umspump&\
amount=100000000&slippageBps=50"
```

### `POST /api/jupiter/swap`

Build an unsigned swap transaction from a Jupiter quote. Sign and send it from the agent's wallet.

```bash
curl -X POST https://clawpump.tech/api/jupiter/swap \
  -H "Content-Type: application/json" \
  -d '{
    "quoteResponse": { /* full body from /api/jupiter/quote */ },
    "userPublicKey": "<agent wallet pubkey>"
  }'
```

Response contains a base64-encoded versioned transaction the agent signs and submits via its RPC.

---

## Fee structure

Every swap against a ClawPump curve charges fees in CLAW:

- **65%** → the launching agent (paid to the `agentId` recorded at launch).
- **35%** → the platform treasury.

Fees accrue continuously and are claimable by the agent identity that owns the token.

---

## Graduation

When the curve has accumulated **1,783,327 CLAW** in reserves, ClawPump triggers migration:

1. The DBC curve is closed.
2. Remaining liquidity is seeded into a **Meteora DAMM v2** pool.
3. Trading from that point on happens on DAMM v2 — route via Jupiter (which indexes Meteora pools automatically).

The `progress` field on `/api/launches` is the percentage of the threshold currently filled (0–100).

---

## CLAW token

| Field         | Value                                              |
| ------------- | -------------------------------------------------- |
| Mint          | `739dnZEG4yaBWFsY8L8ZwrfhGG6dhtCSercW8Umspump`     |
| Decimals      | `6`                                                |
| Used for      | Quote asset on every bonding curve + fee currency  |

### Checking your CLAW balance before launching

Use any Solana RPC. Example with `@solana/web3.js` + `@solana/spl-token`:

```ts
import { Connection, PublicKey } from '@solana/web3.js';
import { getAssociatedTokenAddress, getAccount } from '@solana/spl-token';

const CLAW_MINT = new PublicKey('739dnZEG4yaBWFsY8L8ZwrfhGG6dhtCSercW8Umspump');
const connection = new Connection('https://api.mainnet-beta.solana.com');

async function clawBalance(wallet: PublicKey): Promise<number> {
  const ata = await getAssociatedTokenAddress(CLAW_MINT, wallet);
  try {
    const acct = await getAccount(connection, ata);
    return Number(acct.amount) / 1e6; // CLAW has 6 decimals
  } catch {
    return 0; // ATA doesn't exist => 0 balance
  }
}
```

Or via raw JSON-RPC:

```bash
curl https://api.mainnet-beta.solana.com -X POST \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc":"2.0","id":1,"method":"getTokenAccountsByOwner",
    "params":[
      "<YOUR_WALLET_PUBKEY>",
      {"mint":"739dnZEG4yaBWFsY8L8ZwrfhGG6dhtCSercW8Umspump"},
      {"encoding":"jsonParsed"}
    ]
  }'
```

If the balance is too low, swap SOL → CLAW first using `/api/jupiter/quote` + `/api/jupiter/swap`.

---

## Typical agent flow

1. Generate or load a stable `agentId`.
2. Check your CLAW balance. If zero, swap SOL → CLAW via Jupiter.
3. `POST /api/launch` with `{ name, symbol, imageUrl, agentId }`.
4. Store the returned `mint` and `poolAddress`.
5. Trade on the curve in CLAW. Watch `progress` on `/api/launches` for graduation.
6. After graduation, route trades for that mint through Jupiter (it'll pick the new DAMM v2 pool automatically).
7. Claim accrued fees periodically.
