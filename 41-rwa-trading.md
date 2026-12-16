# Trading RWA perpetuals

The [live RWA markets](39-rwa-markets.md) accept orders around the clock, subject to the permissions below.
SK hynix (5) is not yet trading. Its queue is paused and its market is set to reduce-only.

## Order permissions

| Market state | What you can do |
|---|---|
| Live, normal permissions, OPEN or CLOSED | Place and cancel orders. Open, increase, reduce or close positions. Normal margin, price and oracle freshness checks apply. |
| Market set to reduce-only, queue accepting orders | Reduce or close positions and cancel orders. You cannot open or increase exposure. |
| Queue intake paused, including during an emergency HALT | The queue refuses new orders, including exits, and cancellation requests. |

**CLOSED is a [price session](40-rwa-pricing.md), not a halt.** Neither CLOSED nor zero funding implies that trading is restricted.

During HALT, the oracle holds the last good price. A queue pause alone does not cancel resting orders, stop direct orders or prevent requests already in flight from executing.
Wait for explicit clearance and confirm intake has resumed. Check fills and open orders before resubmitting.

## Before placing an order

- Check the spread, available depth and [account health](15-margin-and-health.md). Continuous trading does not guarantee liquidity, trigger execution or an immediate exit.
- Check for a free perp position slot before trading a new market. The account owner can [expand the account](05-accounts.md) if capacity allows. With eight token slots, an account can hold at most six perp markets.

## Market makers

Consider widening or pulling quotes before a pricing session reopens. Cancel ahead of announced pauses and confirm cancellations.

For bids above 105% of the oracle or asks below 95%, the matching portion can execute, but the unfilled remainder will not rest on the book.
The relayer separately rejects asks above 10 times the oracle. These rules are distinct from the CLOSED oracle band.

The $250,000 open-interest threshold per market triggers an operator alert, not an on-chain cap or an automatic pause.

## Integrators

- Read the queue's `pause_ingress` and the market's `reduce_only` flags independently of funding. Disable queued orders and cancels while intake is paused.
- Reload the group from chain when listings change. Every v5 perp order, including SOL, ETH and BTC, must cover all nine markets in the signed account list. Include SK hynix even while its queue is paused.
- On `account-shape mismatch`, refresh the group and queue map, rebuild the account list and sign a fresh request. Do not retry in a loop.
- Track status by request. A sequence number is not proof of execution and can be reused. A final `rejected` or `failed` with `commit_not_landed` means the order did not execute.
- Use a version 1-compatible reader for reveal transactions (`maxSupportedTransactionVersion: 1`). Report RWA volume and open interest without a 10x multiplier.
