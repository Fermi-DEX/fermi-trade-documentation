# RWA pricing and funding

The [live RWA perpetuals](39-rwa-markets.md) trade **24/7**.
Trading continues overnight, on weekends and holidays, and during exchange breaks.
The US or Korean calendar changes pricing and funding, not order permissions. There are no scheduled reduce-only periods or time-based leverage tiers.

## Price sessions

Fermi uses the oracle price to value positions and check maintenance margin. Orders fill against the book, which can trade away from the oracle.
The two references are the Binance TradFi index (`indexPrice`) and the trade.xyz oracle on Hyperliquid (`oraclePx`). The target update interval is 45 seconds.
Check the live session for each market. The pricing window can differ from regular stock exchange hours.

- **OPEN:** The oracle normally averages the two references when they agree within 1% and are no more than 30 seconds old.
- **CLOSED:** The oracle follows the same references with a 2% agreement threshold and a maximum source age of 120 seconds. It moves at most 1% per minute and stays within 5% above or below the last OPEN oracle price.

When data degrades, the oracle can use a single reference or hold its previous price. A recent on-chain update does not prove that both sources are fresh.
A held price during CLOSED does not automatically halt trading.

## Reading the oracle

For the venue price in USD per reference share, use `metrics.oracle_price_ui` from
[`GET /state/markets/{market_index}?view=confirmed`](25-api-http.md). For example,
[AAPL is market 8](https://v1.fermi.trade/prod/state/markets/8?view=confirmed).
Do not multiply that price by the $0.01 tick. The tick converts order and trade
prices from book lots, not oracle prices. An oracle update alone does not mean
the market is accepting orders.

## Funding

During OPEN, [funding](09-funding.md) depends on the order book's impact price relative to the oracle. The rate ranges from -5% to +5% per day.
At positive rates, longs pay shorts. At negative rates, shorts pay longs.

During CLOSED, funding is zero. OPEN bounds return when the pricing session reopens, with no catch-up charge for the closed period.

## Reopen example

Suppose the last OPEN oracle price is $100. During CLOSED, the oracle can move between $95 and $105.
If both references fall to $88, the oracle can move down to $95 but no lower.

At reopen, a move of more than 3% from the last published price requires three consecutive updates with agreeing sources. If they confirm $88, the oracle can jump from $95 to $88, a further decline of about 7.4%.
Trading does not pause for this confirmation.

**The band limits the CLOSED oracle price, not fill prices or losses.** A gap can trigger [liquidation](17-liquidation.md) before you can exit.
See [order permissions and emergency halts](41-rwa-trading.md).
