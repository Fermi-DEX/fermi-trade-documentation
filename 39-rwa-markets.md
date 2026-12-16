# RWA markets

Fermi plans six real-world asset (RWA) perpetuals. Each contract gives long or short exposure to the USD price of a reference share, with profit and loss settled in USDC.
These are synthetic contracts, not shares. They confer no ownership or voting rights and are not issued or endorsed by the companies named below.

## Planned listings

Each market requires a separate launch announcement. Before trading, confirm availability, fees and margin settings in the trading interface or on-chain [market data](07-market-specs.md).

| Index | Contract | Reference equity | Calendar |
|---|---|---|---|
| 3 | `NVDA-PERP` | NVIDIA (Nasdaq NVDA) | US |
| 4 | `ANT-PERP` | Anthropic (Nasdaq ANT) | US |
| 5 | `SKHYNIX-PERP` | SK hynix common share (KRX 000660) | Korea |
| 6 | `SPCX-PERP` | SpaceX (Nasdaq SPCX) | US |
| 7 | `GOOGL-PERP` | Alphabet Class A (Nasdaq GOOGL) | US |
| 8 | `AAPL-PERP` | Apple (Nasdaq AAPL) | US |

SK hynix tracks the Korean common share in USD, not the US depositary receipt (ADR).
Alphabet tracks Class A (GOOGL), not Class C (GOOG).

## Order size and fees

All six markets share the following planned terms:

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
