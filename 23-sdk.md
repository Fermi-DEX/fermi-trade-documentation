# 22 · SDK

Fermi ships first-class clients in **TypeScript** and **Rust**, plus
a thin **Python** client. All three speak to the same on-chain
program and the same relayer / harness services.

## Relayer orders and cancellations

**Mainnet v5 requires `intent_version: 2` for ordinary orders, batches and
cancels.** Omitted, `0` and `1` are legacy intents. The relayer rejects
them with `legacy_intent_unsupported` before allocating a sequence or
charging an order fee. This is the API intent version, not the Solana
transaction version. Solana v1 transactions are still supported.

If you see that error, upgrade your signing code and **rebuild and re-sign**.
Changing the version on a signed request is not sufficient. For an older
request that already received a sequence, check its outcome before replacing
it to avoid placing the same order twice.

### TypeScript: place and cancel

Use the Continuum SDK helpers below with an initialized `relayer` and
`context` for the current deployment. Refresh the group and user account
before building the canonical account list. Get each market's queue from
[mainnet config](https://v1.fermi.trade/prod/config). Include all listed
perps in health accounts, even when a market is paused.

```ts
import { randomBytes } from 'node:crypto';
import {
  submitPerpOrderViaRelayer, cancelPerpOrderByClientIdViaRelayer,
  PerpOrderSide, PerpOrderType,
} from '@fermilabs/continuum-sdk';

// marketIndex, price and quantity come from the selected market and order.
// Persist the order ID before sending. Use bigint, not a JS number.
const clientOrderId = randomBytes(8).readBigUInt64LE();
const placed = await submitPerpOrderViaRelayer(relayer, context, {
  marketIndex, side: PerpOrderSide.bid, price, quantity,
  orderType: PerpOrderType.limit, clientOrderId,
  minExecuteSlot: 0n, expiresAtSlot,
});
console.log(placed.sequence, placed.tx_signature);
```

To cancel that resting order later, reference the **original** order ID.
The helper generates a **fresh** envelope nonce for the cancel. Use a new
expiry slot, not the original order's expiry.

```ts
const cancelled = await cancelPerpOrderByClientIdViaRelayer(relayer, context, {
  marketIndex, clientOrderId, expiresAtSlot: cancelExpiresAtSlot,
});
console.log(cancelled.sequence);
```

Use `cancelAllPerpOrdersViaRelayer` for a market-wide cancel of your orders.
The response acknowledges submission, not execution. Reconcile by market
and sequence; a preconfirmation is not proof of a fill.

### Custom clients and wallet signers

1. Build the serialized payload and canonical remaining accounts for the
   selected market and signer. Use `hashExecutionQueueAccountsForCtmEnqueue`
   with the group and that market's execution queue.
2. Build the digest with `buildPerpUserIntentMessageV3` in the Continuum SDK
   or `buildExecutionQueueV5CtmIntentMessage` in `ts/client/src/executionQueue.ts`.
   The helper name does not set the wire version. The signing domain is
   `mango-v5-user-intent-v2`. Sign the 32-byte digest using Ed25519.
3. Submit the same payload, accounts, slot bounds and envelope ID.
   Set `intent_version: 2`, `target_kind: 0` and `target_index` to the
   numeric market index. Serialize 64-bit values as decimal strings in JSON.
   Do not sign a legacy or direct-enqueue digest.

Stop-loss and take-profit registrations use `intent_version: 3` **with**
`trigger_order` and the trigger commitment as the ID. They still use the
v5 signing domain. Do not convert a trigger registration to a plain order.
Direct on-chain submissions have a separate signing domain and are not
affected by this relayer rule.

See [SubmitIntent](26-api-grpc.md) for the exact wire fields and error handling.

## Account and harness clients

The following reference describes higher-level wrappers. Method names vary
by client; for relayed writes use the signing requirements above.

### High-level API surface

| Method | Purpose |
|---|---|
| `connect(connection, programId)` | Build a client. |
| `getGroup(pubkey)` | Load + decode a Group. |
| `getFermiAccountForOwner(group, owner, num)` | Load a Fermi account by `(group, owner, num)`. |
| `createFermiAccount(...)` | Create. |
| `accountExpand(...)` | Grow the account slot arrays. |
| `tokenDeposit(group, acct, bank, amount)` | Deposit. |
| `tokenWithdraw(group, acct, bank, amount, allowBorrow)` | Withdraw, optionally with borrow. |
| `submitPerpOrderViaRelayer` | Build and submit a v2 order intent. |
| `cancelPerpOrderByClientIdViaRelayer` | Sign a distinct cancel referencing the order ID. |
| `cancelAllPerpOrdersViaRelayer` | Submit a market cancel-all intent. |
| `perpSettlePnl(group, a, b, perp)` | Settle PnL. |
| `perpSettleFees(group, perp, account)` | Settle accrued protocol fees. |
| `perpDeactivatePosition(group, acct, perp)` | Free a perp slot. |
| `computeAccountHealth(group, acct, kind)` | `init` / `maint`. |
| `useOptimisticHarness(url)` | Point reads at the harness. |

### Optimistic harness helpers

```ts
const harness = client.useOptimisticHarness(HARNESS_URL);

await harness.getBook('SOL-PERP');
await harness.getUserState(owner.publicKey);
await harness.getTrace('SOL-PERP', sequence);

for await (const ev of harness.subscribeFills('SOL-PERP')) {
  console.log(ev);
}
```

The harness client wraps SSE for streaming and HTTP for one-shots.
It supports both an **optimistic** view (relayer-accepted, not yet
confirmed, but deterministically pre-played through the on-chain queue
and matcher) and a **confirmed** view (chain-finalized) via a `?view=`
query param.

## Rust (`fermi-client` / `fermi-v1-client`)

The Rust client lives in `lib/` and is what the relayer + executor +
liquidator services use internally.

### Add to Cargo.toml

```toml
[dependencies]
fermi-v1-client = { path = "../../lib/client" }    # or git/version
solana-sdk      = "1.16"
anchor-client   = "0.28"
```

### Example

```rust
use fermi_v1_client::{Client, FermiClientConfig};
use solana_sdk::signer::keypair::read_keypair_file;

let owner   = read_keypair_file("owner.json")?;
let cluster = anchor_client::Cluster::Custom(
    "https://api.mainnet-beta.solana.com".into(),
    "ws://api.mainnet-beta.solana.com/".into(),
);

let cfg     = FermiClientConfig::mainnet(&owner);
let client  = Client::builder()
    .cluster(cluster)
    .keypair(owner)
    .program_id(FERMI_V1_ID)
    .build()?;

let group   = client.group(GROUP_PUBKEY).await?;
let account = client.fermi_account_for_owner(GROUP_PUBKEY, owner.pubkey(), 0).await?;

let perp    = group.perp_market_by_name("SOL-PERP")?;
let intent  = client.build_perp_place_order_intent(&account, &perp, order)?;
let signed  = intent.sign_with(&owner)?;
let result  = client.submit_intent(signed).await?;
```

The Rust client exposes the same operations as TypeScript plus a few
extras the keeper services rely on:

- `liquidator::find_candidates()` — scans for liquidatable accounts.
- `settler::find_pairs()` — finds settlement counterparties.
- `harness::subscribe_*` — typed SSE streams.

## Python (`fermi-client`)

The Python client (`py/`) is currently a skeleton. It depends on
`anchorpy`, `solana`, and `requests`. It will cover read-only state
queries first and order submission after the gRPC bindings land.
For production trading on Python today, use the TypeScript client
through a small Node bridge.

## ids.json

Treat `ts/client/src/ids.json` as a bundled snapshot. An SDK that lists only
SOL, ETH and BTC does not have the full r9 group. Use [mainnet configuration](https://v1.fermi.trade/prod/config)
to check the program and group, and read `markets[].execution_queue.address`
for each market index. See [market specs](07-market-specs.md) for all nine queues.

Build the signed account list from the whole group, including markets not
accepting orders. Do not filter by [trading status](41-rwa-trading.md).
Refresh the group and rebuild the account list whenever listings change.

## gRPC proto

The relayer's `SubmitIntent` API is defined by
`ts/client/scripts/execution-queue/ctm_sequencer.proto`. Both
TypeScript and Rust clients build against the same proto. If you
want to integrate from another language, generate stubs from that
file — do not copy the wire format manually, the canonical message
construction is subtle.

See [26 - gRPC API](26-api-grpc.md) for the full message reference.
