
import { getNerkharaRates } from "./sources/nerkhara/index.js";
import { getWallexRates } from "./sources/wallex/index.js";
import { getGateRates } from "./sources/gate-io/index.js";


const MAX_USDT_DIFFERENCE_PERCENT = 1;
const MAX_GRAM_DIFFERENCE_USDT = 0.04;

type NerkharaData = Awaited<
  ReturnType<typeof getNerkharaRates>
>;

type WallexData = Awaited<
  ReturnType<typeof getWallexRates>
>;

type GateData = Awaited<
  ReturnType<typeof getGateRates>
>;

type SourceResult<T> =
  | {
      status: "success";
      data: T;
    }
  | {
      status: "error";
      error: string;
    };

type UsdtSelection =
  | {
      status: "selected";
      value: number;
      unit: "TMN";
      selectedSource: "nerkhara" | "wallex";
      differencePercent: number | null;
      reason: string;
    }
  | {
      status: "conflict";
      nerkharaValue: number;
      wallexValue: number;
      differencePercent: number;
      maximumAllowedPercent: number;
      reason: string;
    }
  | {
      status: "unavailable";
      reason: string;
    };

type GramSelection =
  | {
      status: "selected";
      buyCostUsdt: number;
      sellValueUsdt: number;
      unit: "USDT";
      buySource: "wallex" | "gate-io";
      sellSource: "wallex" | "gate-io";
      bidDifferenceUsdt: number | null;
      askDifferenceUsdt: number | null;
      reason: string;
    }
  | {
      status: "conflict";
      wallexBid: number;
      gateBid: number;
      wallexAsk: number;
      gateAsk: number;
      bidDifferenceUsdt: number;
      askDifferenceUsdt: number;
      maximumAllowedDifferenceUsdt: number;
      reason: string;
    }
  | {
      status: "unavailable";
      reason: string;
    };

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Unknown pricing source error";
}

async function collectSource<T>(
  fetcher: () => Promise<T>
): Promise<SourceResult<T>> {
  try {
    return {
      status: "success",
      data: await fetcher(),
    };
  } catch (error) {
    return {
      status: "error",
      error: getErrorMessage(error),
    };
  }
}

function calculateDifferencePercent(
  first: number,
  second: number
): number {
  const average = (first + second) / 2;

  return (Math.abs(first - second) / average) * 100;
}

function calculateAbsoluteDifference(
  first: number,
  second: number
): number {
  return Math.abs(first - second);
}

function selectUsdtRate(
  nerkhara: SourceResult<NerkharaData>,
  wallex: SourceResult<WallexData>
): UsdtSelection {
  const nerkharaIsUsable =
    nerkhara.status === "success" &&
    !nerkhara.data.stale;

  const wallexIsUsable =
    wallex.status === "success";

  if (nerkharaIsUsable && wallexIsUsable) {
    const nerkharaValue =
      nerkhara.data.rates.usdtTmn.value;

    const wallexValue =
      wallex.data.rates.usdtTmn.last;

    const differencePercent =
      calculateDifferencePercent(
        nerkharaValue,
        wallexValue
      );

    if (
      differencePercent >
      MAX_USDT_DIFFERENCE_PERCENT
    ) {
      return {
        status: "conflict",
        nerkharaValue,
        wallexValue,
        differencePercent,
        maximumAllowedPercent:
          MAX_USDT_DIFFERENCE_PERCENT,
        reason:
          "USDT rates differ by more than the allowed threshold",
      };
    }

    return {
      status: "selected",
      value: nerkharaValue,
      unit: "TMN",
      selectedSource: "nerkhara",
      differencePercent,
      reason:
        "Both sources agree within the allowed difference",
    };
  }

  if (nerkharaIsUsable) {
    return {
      status: "selected",
      value: nerkhara.data.rates.usdtTmn.value,
      unit: "TMN",
      selectedSource: "nerkhara",
      differencePercent: null,
      reason:
        "Wallex is unavailable; using NerkhAra as the primary source",
    };
  }

  if (wallexIsUsable) {
    return {
      status: "selected",
      value: wallex.data.rates.usdtTmn.last,
      unit: "TMN",
      selectedSource: "wallex",
      differencePercent: null,
      reason:
        "NerkhAra is unavailable or stale; using Wallex",
    };
  }

  return {
    status: "unavailable",
    reason:
      "No valid USDT rate is currently available",
  };
}

function selectGramRate(
  wallex: SourceResult<WallexData>,
  gate: SourceResult<GateData>
): GramSelection {
  const wallexIsUsable = wallex.status === "success";
  const gateIsUsable = gate.status === "success";

  if (wallexIsUsable && gateIsUsable) {
    const wallexGram = wallex.data.rates.gramUsdt;
    const gateGram = gate.data.rates.gramUsdt;

    const bidDifferenceUsdt =
      calculateAbsoluteDifference(
        wallexGram.bid,
        gateGram.bid
      );

    const askDifferenceUsdt =
      calculateAbsoluteDifference(
        wallexGram.ask,
        gateGram.ask
      );

    if (
      bidDifferenceUsdt > MAX_GRAM_DIFFERENCE_USDT ||
      askDifferenceUsdt > MAX_GRAM_DIFFERENCE_USDT
    ) {
      return {
        status: "conflict",
        wallexBid: wallexGram.bid,
        gateBid: gateGram.bid,
        wallexAsk: wallexGram.ask,
        gateAsk: gateGram.ask,
        bidDifferenceUsdt,
        askDifferenceUsdt,
        maximumAllowedDifferenceUsdt:
          MAX_GRAM_DIFFERENCE_USDT,
        reason:
          "GRAM price difference exceeds 0.04 USDT; manual rate entry is required",
      };
    }

    const buyFromWallex =
      wallexGram.ask >= gateGram.ask;

    const sellFromWallex =
      wallexGram.bid <= gateGram.bid;

    return {
      status: "selected",

      buyCostUsdt: buyFromWallex
        ? wallexGram.ask
        : gateGram.ask,

      sellValueUsdt: sellFromWallex
        ? wallexGram.bid
        : gateGram.bid,

      unit: "USDT",

      buySource: buyFromWallex
        ? "wallex"
        : "gate-io",

      sellSource: sellFromWallex
        ? "wallex"
        : "gate-io",

      bidDifferenceUsdt,
      askDifferenceUsdt,

      reason:
        "Conservative GRAM rates selected from both available sources",
    };
  }

  if (wallexIsUsable) {
    const gram = wallex.data.rates.gramUsdt;

    return {
      status: "selected",
      buyCostUsdt: gram.ask,
      sellValueUsdt: gram.bid,
      unit: "USDT",
      buySource: "wallex",
      sellSource: "wallex",
      bidDifferenceUsdt: null,
      askDifferenceUsdt: null,
      reason:
        "Gate.io is unavailable; using Wallex rates",
    };
  }

  if (gateIsUsable) {
    const gram = gate.data.rates.gramUsdt;

    return {
      status: "selected",
      buyCostUsdt: gram.ask,
      sellValueUsdt: gram.bid,
      unit: "USDT",
      buySource: "gate-io",
      sellSource: "gate-io",
      bidDifferenceUsdt: null,
      askDifferenceUsdt: null,
      reason:
        "Wallex is unavailable; using Gate.io rates",
    };
  }

  return {
    status: "unavailable",
    reason:
      "No valid GRAM rate is currently available",
  };
}

export async function collectPricingRates() {
  const [nerkhara, wallex, gate] = await Promise.all([
    collectSource(getNerkharaRates),
    collectSource(getWallexRates),
    collectSource(getGateRates),
  ]);

  const usdtSelection = selectUsdtRate(
    nerkhara,
    wallex
  );

  const gramSelection = selectGramRate(
    wallex,
    gate
  );

  return {
    fetchedAt: new Date().toISOString(),

    configuration: {
      maximumUsdtDifferencePercent:
        MAX_USDT_DIFFERENCE_PERCENT,

      maximumGramDifferenceUsdt:
        MAX_GRAM_DIFFERENCE_USDT,
    },

    selection: {
      usdtTmn: usdtSelection,
      gramUsdt: gramSelection,
    },

    sources: {
      nerkhara,
      wallex,
      gate,
    },
  };
}
