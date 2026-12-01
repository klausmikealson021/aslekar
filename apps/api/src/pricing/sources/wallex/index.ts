
const WALLEX_API_URL = "https://api.wallex.ir/v1/markets";

type WallexMarket = {
  symbol: string;
  baseAsset: string;
  quoteAsset: string;
  stats: {
    bidPrice: string | number;
    askPrice: string | number;
    lastPrice: string | number;
  };
};

type WallexResponse = {
  success: boolean;
  result: {
    symbols: Record<string, WallexMarket>;
  };
};

export type WallexRates = {
  source: "wallex";
  fetchedAt: string;
  rates: {
    usdtTmn: {
      bid: number;
      ask: number;
      last: number;
      unit: "TMN";
    };
    gramUsdt: {
      bid: number;
      ask: number;
      last: number;
      unit: "USDT";
    };
    gramTmn: {
      bid: number;
      ask: number;
      last: number;
      unit: "TMN";
    };
  };
};

function isRecord(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function readPositiveNumber(
  value: unknown,
  fieldName: string
): number {
  const number =
    typeof value === "number"
      ? value
      : typeof value === "string"
        ? Number(value)
        : NaN;

  if (!Number.isFinite(number) || number <= 0) {
    throw new Error(
      `Invalid Wallex market value: ${fieldName}`
    );
  }

  return number;
}

function readMarket(
  symbols: Record<string, unknown>,
  symbol: string,
  expectedBase: string,
  expectedQuote: string
) {
  const market = symbols[symbol];

  if (!isRecord(market) || !isRecord(market.stats)) {
    throw new Error(`Wallex market not found: ${symbol}`);
  }

  if (
    market.symbol !== symbol ||
    market.baseAsset !== expectedBase ||
    market.quoteAsset !== expectedQuote
  ) {
    throw new Error(`Unexpected Wallex market: ${symbol}`);
  }

  return {
    bid: readPositiveNumber(
      market.stats.bidPrice,
      `${symbol}.bidPrice`
    ),
    ask: readPositiveNumber(
      market.stats.askPrice,
      `${symbol}.askPrice`
    ),
    last: readPositiveNumber(
      market.stats.lastPrice,
      `${symbol}.lastPrice`
    ),
  };
}

export async function getWallexRates(): Promise<WallexRates> {
  const response = await fetch(WALLEX_API_URL, {
    headers: {
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `Wallex API request failed: ${response.status}`
    );
  }

  const payload: unknown = await response.json();

  if (
    !isRecord(payload) ||
    payload.success !== true ||
    !isRecord(payload.result) ||
    !isRecord(payload.result.symbols)
  ) {
    throw new Error("Invalid Wallex API response");
  }

  const symbols = payload.result.symbols;

  const gramUsdt = readMarket(
    symbols,
    "GRAMUSDT",
    "GRAM",
    "USDT"
  );

  const gramTmn = readMarket(
    symbols,
    "GRAMTMN",
    "GRAM",
    "TMN"
  );

  const usdtTmn = readMarket(
    symbols,
    "USDTTMN",
    "USDT",
    "TMN"
  );

  return {
    source: "wallex",
    fetchedAt: new Date().toISOString(),
    rates: {
      usdtTmn: {
        ...usdtTmn,
        unit: "TMN",
      },
      gramUsdt: {
        ...gramUsdt,
        unit: "USDT",
      },
      gramTmn: {
        ...gramTmn,
        unit: "TMN",
      },
    },
  };
}
