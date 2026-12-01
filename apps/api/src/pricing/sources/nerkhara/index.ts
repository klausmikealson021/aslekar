
const NERKHARA_API_URL =
  "https://nerkhara.com/api/v1/latest.json";

type ApiItem = Record<string, unknown>;

export type NerkharaRates = {
  source: "nerkhara";
  fetchedAt: string;
  generatedAt: string;
  stale: boolean;
  rates: {
    usdtTmn: {
      value: number;
      unit: "TMN";
      updatedAt: string;
      sources: number;
    };
  };
};

function isRecord(value: unknown): value is ApiItem {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function normalizeUtcTimestamp(
  value: unknown
): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const timestamp =
    /(?:Z|[+-]\d{2}:\d{2})$/i.test(value)
      ? value
      : `${value}Z`;

  return Number.isNaN(Date.parse(timestamp))
    ? null
    : timestamp;
}

function readUsdtRate(
  item: ApiItem
): {
  value: number;
  updatedAt: string;
  sources: number;
  stale: boolean;
} {
  if (
    typeof item.price !== "number" ||
    !Number.isFinite(item.price) ||
    item.price <= 0
  ) {
    throw new Error("Invalid USDT rate from NerkhAra");
  }

  if (item.unit !== "IRT") {
    throw new Error("Unexpected USDT rate unit from NerkhAra");
  }

  const updatedAt = normalizeUtcTimestamp(
    item.updated_utc
  );

  if (!updatedAt) {
    throw new Error("Invalid USDT rate timestamp from NerkhAra");
  }

  if (
    typeof item.stale !== "boolean" ||
    typeof item.sources !== "number"
  ) {
    throw new Error("Invalid USDT rate metadata from NerkhAra");
  }

  return {
    value: item.price,
    updatedAt,
    sources: item.sources,
    stale: item.stale,
  };
}

export async function getNerkharaRates(): Promise<NerkharaRates> {
  const response = await fetch(NERKHARA_API_URL, {
    headers: {
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `NerkhAra API request failed: ${response.status}`
    );
  }

  const payload: unknown = await response.json();

  if (!isRecord(payload)) {
    throw new Error("Invalid NerkhAra API response");
  }

  if (
    typeof payload.stale !== "boolean" ||
    !Array.isArray(payload.items)
  ) {
    throw new Error("Invalid NerkhAra API structure");
  }

  const generatedAt = normalizeUtcTimestamp(
    payload.generated_utc
  );

  if (!generatedAt) {
    throw new Error("Invalid NerkhAra generation timestamp");
  }

  const usdtItem = payload.items.find(
    (item) => isRecord(item) && item.id === "usdt"
  );

  if (!isRecord(usdtItem)) {
    throw new Error("USDT rate not found in NerkhAra response");
  }

  const usdt = readUsdtRate(usdtItem);

  return {
    source: "nerkhara",
    fetchedAt: new Date().toISOString(),
    generatedAt,
    stale: payload.stale || usdt.stale,
    rates: {
      usdtTmn: {
        value: usdt.value,
        unit: "TMN",
        updatedAt: usdt.updatedAt,
        sources: usdt.sources,
      },
    },
  };
}
