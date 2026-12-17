# 25 · gRPC API (Relayer)

## Submitting to the v5 relayer

Use `ctmsequencer.CtmSequencerRelayer/SubmitIntent` for placements, batches
and cancellations. Generate bindings from the current
`ts/client/scripts/execution-queue/ctm_sequencer.proto`. There is no separate
`CancelIntent` RPC. For HTTP, use the [bridge mapping](25-api-http.md).
See the [SDK examples](23-sdk.md) for signing helpers.

| Field | Ordinary perp request |
|---|---|
| `intent_version` | Required: `2`. Proto3 omission decodes to legacy `0`. |
| `market` | Decimal market index as a string, e.g. `"1"` for ETH. |
| `target_kind`, `target_index` | Numeric `0` (perp), and the same numeric market index (e.g. `1`). |
| `group`, `execution_queue` | Base58 group and market-specific v5 queue from [config](https://v1.fermi.trade/prod/config). |
| `mango_account`, `user_owner` | Trading account and authorized signing public key, base58. |
| `payload`, `remaining_accounts` | Encoded instruction bytes and canonical ordered account metas. |
| `min_execute_slot`, `expires_at_slot` | Exact signed u64 slot bounds. Zero means no delay or no envelope expiry, respectively. |
| `client_order_id` | Fresh u64 envelope nonce. On a cancel, the original order ID belongs in the payload. |
| `user_signature` | 64-byte Ed25519 signature, not the signed digest. |
| `max_fee_lamports` | Optional relayer fee ceiling as a decimal string. |

Trigger registrations carry `intent_version: 3` plus `trigger_order`.
Their signed ID is the trigger commitment. A bare `3` is invalid.
The Solana transaction format is independent of `intent_version`.

## Constructing the canonical message

The v5 commitment and the digest the user signs are identical. SHA-256
the following concatenation. Public keys are their 32 raw bytes; all
multi-byte integers are little-endian. The domain is literal UTF-8 without
a length prefix. The CTM wrapper kind is 0 even for cancel payloads.

```text
SHA256("mango-v5-user-intent-v2"
  || group || mango_account || user_owner
  || u8(0) || u8(0) || u16(target_index)
  || SHA256(payload) || accounts_hash
  || u64(min_execute_slot) || u64(expires_at_slot) || u64(client_order_id))
```

Use `hashExecutionQueueAccountsForCtmEnqueue` for `accounts_hash`. It
merges effective signer/writable flags for duplicate keys, including the
outer group and queue, then hashes the ordered dispatch metas. Preserve
duplicates and the complete health suffix. Do not hash a JSON object or
filter the group to open markets. The queue address selects the queue;
it is not a separate field in the digest.

Prefer signing the raw digest. Wallets signing the 64 lowercase hex
characters as UTF-8 are also supported. No prefix, JSON serialization or
extra hash. Sequence is assigned by the relayer and is not signed.

## Responses and retries

- A normal acknowledgement includes `sequence` and `tx_signature`. A
  trigger registration returns a trigger order ID and status instead.
  Admission does not mean that reveal, execution or a fill has occurred.
- `INVALID_ARGUMENT` (code 3) with `legacy_intent_unsupported` means
  no sequence, commit or order fee. Do not retry the same bytes. Rebuild
  with the v5 signing helper and a fresh signature. Changing only the
  version cannot authorize a different digest.
- A signature mismatch on v2 means you should compare payload bytes,
  ordered account flags, queue, market, signer, nonce and both slot fields
  with the values used at signing.
- A timeout or connection loss does not prove rejection. Check the
  request outcome, orders and fills before sending a replacement.
  Do not blindly retry with a new nonce.
