# RWA markets

Five real-world asset (RWA) perpetuals are live on Fermi mainnet: **NVDA, ANT, SPCX, GOOGL and AAPL**. SK hynix is listed on-chain but is not yet trading.

One unit of a position tracks the USD price of one reference share. Profit and loss settle in USDC.
These are synthetic contracts, not shares. They confer no ownership or voting rights and are not issued or endorsed by the companies named below.

## Mainnet listings

Status as of 16 December 2026. A live listing can be temporarily restricted. Check [order permissions](41-rwa-trading.md) before trading.

| Index | Contract | Reference equity | Calendar | Status |
|---|---|---|---|---|
| 3 | `NVDA-PERP` | NVIDIA (Nasdaq NVDA) | US | Live |
| 4 | `ANT-PERP` | Anthropic (Nasdaq ANT) | US | Live |
| 5 | `SKHYNIX-PERP` | SK hynix common share (KRX 000660) | Korea | Not yet trading |
| 6 | `SPCX-PERP` | SpaceX (Nasdaq SPCX) | US | Live |
| 7 | `GOOGL-PERP` | Alphabet Class A (Nasdaq GOOGL) | US | Live |
| 8 | `AAPL-PERP` | Apple (Nasdaq AAPL) | US | Live |

SK hynix tracks the Korean common share in USD, not the US depositary receipt (ADR).
Alphabet tracks Class A (GOOGL), not Class C (GOOG).

## Order size and fees

All six markets have the same size increments and fee settings:

- **Minimum size and size increment:** 0.0001 share equivalent. One base lot is 100 native units at six decimals.
- **Price tick:** $0.01 per share. One quote lot is one native quote unit.
- **Maker:** a 0.05% rebate (5 basis points) on the filled notional.
- **Taker:** a 0.10% fee (10 basis points) on the filled notional.

For example, on a $1,000 fill, the maker earns a 0.50 USDC rebate and the taker pays 1 USDC.
See [fees](14-fees.md) for how trading fees differ from relayer fee credits.

## Margin and liquidation

| Check | Margin | Long base weight | Short base weight |
|---|---|---|---|
| Initial | 10% (up to 10x to open) | 0.90 | 1.10 |
| Maintenance | 5% (20x equivalent) | 0.95 | 1.05 |

Both checks count 20% of a positive perp health contribution after accounting for positions and orders.
The 20x figure describes maintenance only. You cannot open at 20x.
At 10x, an adverse move of about 5% can trigger liquidation. The actual threshold depends on [account health](15-margin-and-health.md).

Liquidation fees are 2% on base position transfers and 2.5% on positive PnL transfers, with no additional platform liquidation fee.
Group insurance coverage remains disabled for these markets. Losses left after liquidation can be [socialized](18-bankruptcy-insurance.md).

See [RWA pricing and funding](40-rwa-pricing.md) and [Trading RWA perpetuals](41-rwa-trading.md).
