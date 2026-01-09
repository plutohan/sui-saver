// Navi Protocol supported tokens
export const SUPPORTED_TOKENS = {
  SUI: {
    symbol: 'SUI',
    name: 'Sui',
    coinType: '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI',
    decimals: 9,
    icon: 'https://assets.coingecko.com/coins/images/26375/small/sui_asset.jpeg',
  },
  USDC: {
    symbol: 'USDC',
    name: 'USD Coin',
    coinType: '0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC',
    decimals: 6,
    icon: 'https://assets.coingecko.com/coins/images/6319/small/USD_Coin_icon.png',
  },
  USDT: {
    symbol: 'USDT',
    name: 'Tether USD',
    coinType: '0xc060006111016b8a020ad5b33834984a437aaa7d3c74c18e09a95d48aceab08c::coin::COIN',
    decimals: 6,
    icon: 'https://assets.coingecko.com/coins/images/325/small/Tether.png',
  },
  WETH: {
    symbol: 'WETH',
    name: 'Wrapped Ether',
    coinType: '0xaf8cd5edc19c4512f4259f0bee101a40d41ebed738ade5874359610ef8eeced5::coin::COIN',
    decimals: 8,
    icon: 'https://assets.coingecko.com/coins/images/2518/small/weth.png',
  },
  CETUS: {
    symbol: 'CETUS',
    name: 'Cetus',
    coinType: '0x06864a6f921804860930db6ddbe2e16acdf8504495ea7481637a1c8b9a8fe54b::cetus::CETUS',
    decimals: 9,
    icon: '',
  },
  NAVX: {
    symbol: 'NAVX',
    name: 'NAVI Token',
    coinType: '0xa99b8952d4f7d947ea77fe0ecdcc9e5fc0bcab2841d6e2a5aa00c3044e5544b5::navx::NAVX',
    decimals: 9,
    icon: '',
  },
} as const;

export type TokenSymbol = keyof typeof SUPPORTED_TOKENS;
export type TokenConfig = (typeof SUPPORTED_TOKENS)[TokenSymbol];

export function getTokenBySymbol(symbol: string): TokenConfig | undefined {
  const upperSymbol = symbol.toUpperCase() as TokenSymbol;
  return SUPPORTED_TOKENS[upperSymbol];
}

export function getTokenByCoinType(coinType: string): TokenConfig | undefined {
  return Object.values(SUPPORTED_TOKENS).find(t => t.coinType === coinType);
}

export function formatAmount(amount: bigint, decimals: number): string {
  const divisor = BigInt(10 ** decimals);
  const integerPart = amount / divisor;
  const fractionalPart = amount % divisor;
  const fractionalStr = fractionalPart.toString().padStart(decimals, '0');
  // Trim trailing zeros
  const trimmed = fractionalStr.replace(/0+$/, '') || '0';
  if (trimmed === '0' && integerPart === BigInt(0)) {
    return '0';
  }
  return trimmed === '0' ? integerPart.toString() : `${integerPart}.${trimmed}`;
}

export function parseAmount(amount: string, decimals: number): bigint {
  const [integer, fraction = ''] = amount.split('.');
  const paddedFraction = fraction.padEnd(decimals, '0').slice(0, decimals);
  return BigInt(integer + paddedFraction);
}

export function formatUSD(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPercent(value: number): string {
  return `${(value * 100).toFixed(2)}%`;
}
