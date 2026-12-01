
const GATE_API_URL =
  "https://api.gateio.ws/api/v4/spot/tickers?currency_pair=GRAM_USDT";

type GateRates = {
  source: "gate-io";
  fetchedAt: string;
  rates: {
    gramUsdt: {
      bid: number;
      ask: number;
      last: number;
      baseVolume: number;
      quoteVolume: number;
      changePercentage: number;
      unit: "USDT";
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
    throw new Error(`Invalid Gate.io value: ${fieldName}`);
  }

  return number;
}

function readNonNegativeNumber(
  value: unknown,
  fieldName: string
): number {
  const number =
    typeof value === "number"
      ? value
      : typeof value === "string"
        ? Number(value)
        : NaN;

  if (!Number.isFinite(number) || number < 0) {
    throw new Error(`Invalid Gate.io value: ${fieldName}`);
  }

  return number;
}

export async function getGateRates(): Promise<GateRates> {
  const response = await fetch(GATE_API_URL, {
    headers: {
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `Gate.io API request failed: ${response.status}`
    );
  }

  const payload: unknown = await response.json();

  if (!Array.isArray(payload) || payload.length === 0) {
    throw new Error("Invalid or empty Gate.io ticker response");
  }

  const ticker = payload[0];

  if (
    !isRecord(ticker) ||
    ticker.currency_pair !== "GRAM_USDT"
  ) {
    throw new Error("GRAM_USDT market not found on Gate.io");
  }

  const bid = readPositiveNumber(
    ticker.highest_bid,
    "highest_bid"
  );

  const ask = readPositiveNumber(
    ticker.lowest_ask,
    "lowest_ask"
  );

  const last = readPositiveNumber(
    ticker.last,
    "last"
  );

  if (ask < bid) {
    throw new Error("Invalid Gate.io order book: ask is below bid");
  }

  return {
    source: "gate-io",
    fetchedAt: new Date().toISOString(),
    rates: {
      gramUsdt: {
        bid,
        ask,
        last,
        baseVolume: readNonNegativeNumber(
          ticker.base_volume,
          "base_volume"
        ),
        quoteVolume: readNonNegativeNumber(
          ticker.quote_volume,
          "quote_volume"
        ),
        changePercentage: Number(
          ticker.change_percentage
        ),
        unit: "USDT",
      },
    },
  };
}
