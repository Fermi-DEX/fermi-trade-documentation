export const repository = 'Fermi-DEX/fermi-trade-documentation';
export const domain = process.env.DOCS_DOMAIN || 'docs.fermi.trade';

const group = (label, slugs) => ({ label, items: slugs.map((slug) => ({ slug })) });
export const navigation = [
  { label: 'Documentation', link: '/' },
  group('Start here', ['overview', 'architecture', 'getting-started', 'glossary']),
  group('Accounts & collateral', ['accounts', 'collateral']),
  group('Markets', ['market-specs', 'pricing-mark-price', 'funding']),
  group('RWA perps', ['rwa-markets', 'rwa-pricing', 'rwa-trading']),
  group('Trading', ['fifo-orderbook', 'matching-engine', 'order-types', 'self-trade-prevention', 'fees']),
  group('Risk & PnL', ['margin-and-health', 'entry-pnl', 'liquidation', 'bankruptcy-insurance', 'risk-warning']),
  group('Execution & sequencing', ['execution-queue', 'direct-fallback', 'posq-sequencing']),
  group('Integrate', ['trader-workflow', 'sdk', 'direct-cpi', 'api-http', 'api-grpc', 'streams']),
  group('FLP vaults', ['flp-vaults', 'flp-deposits', 'flp-pricing', 'flp-withdrawals', 'flp-recovery', 'flp-permissions-and-risks', 'flp-deployment', 'flp-integration']),
  group('Help', ['faq', 'support']),
  { label: 'Edit documentation', link: '/admin/' },
];

// Meta descriptions, shown by search and answer engines as the page summary.
// Each page uses its opening paragraph unless it is listed here; list a page
// when that paragraph is only a lead-in to a list or table.
export const descriptions = {
  'pricing-mark-price': 'How Fermi prices perps: the oracle price, the stable price and the book impact price, and which one each margin, PnL and funding calculation uses.',
  'order-types': 'Fermi order types: Limit, ImmediateOrCancel, Market, PostOnly, PostOnlySlide and OraclePegged, with time in force and reduce-only options.',
  'matching-engine': 'How the Fermi matching engine fills an incoming order against the on-chain book: the match loop, fill events, eviction and post-only handling.',
  glossary: 'Definitions of every term used in the Fermi Trade documentation, from AMQ and bankruptcy to POSq, stable price and unsettled PnL.',
  support: 'Where to get help with Fermi Trade: how to debug a lost order with the trace endpoint, and what to send when you report an issue.',
};
