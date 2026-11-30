import type { Express } from "express";
import {
  marketQuotesResponseSchema,
  type MarketQuote,
  type MarketQuotesResponse,
} from "@shared/market-quotes";

const cacheDurationMs = 60_000;
const requestTimeoutMs = 10_000;

const cryptoAssets = [
  { id: "bitcoin", symbol: "BTC", name: "Bitcoin" },
  { id: "ethereum", symbol: "ETH", name: "Ethereum" },
  { id: "binancecoin", symbol: "BNB", name: "BNB" },
  { id: "solana", symbol: "SOL", name: "Solana" },
] as const;

const stocks = [
  { symbol: "AAPL", name: "Apple" },
  { symbol: "MSFT", name: "Microsoft" },
  { symbol: "NVDA", name: "NVIDIA" },
  { symbol: "TSLA", name: "Tesla" },
] as const;

type CoinGeckoPrice = {
  usd?: unknown;
  usd_24h_change?: unknown;
  last_updated_at?: unknown;
};

type YahooChartMeta = {
  currency?: unknown;
  regularMarketPrice?: unknown;
  regularMarketChangePercent?: unknown;
  chartPreviousClose?: unknown;
  previousClose?: unknown;
  regularMarketTime?: unknown;
};

type YahooChartResponse = {
  chart?: {
    result?: Array<{ meta?: YahooChartMeta } | null> | null;
    error?: unknown;
  };
};

let cachedQuotes: { value: MarketQuotesResponse; expiresAt: number } | undefined;
let pendingRequest: Promise<MarketQuotesResponse> | undefined;

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

async function fetchJson(url: string, source: string): Promise<unknown> {
  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "Mozilla/5.0",
    },
    signal: AbortSignal.timeout(requestTimeoutMs),
  });

  if (!response.ok) {
    throw new Error(`${source} returned HTTP ${response.status}`);
  }

  return response.json();
}

async function fetchCryptoQuotes(): Promise<MarketQuote[]> {
  const url = new URL("https://api.coingecko.com/api/v3/simple/price");
  url.searchParams.set("ids", cryptoAssets.map((asset) => asset.id).join(","));
  url.searchParams.set("vs_currencies", "usd");
  url.searchParams.set("include_24hr_change", "true");
  url.searchParams.set("include_last_updated_at", "true");

  const data = await fetchJson(url.toString(), "CoinGecko") as Record<string, CoinGeckoPrice>;
  const fetchedAt = new Date().toISOString();

  const quotes = cryptoAssets.flatMap((asset) => {
    const quote = data[asset.id];
    if (!quote || !isFiniteNumber(quote.usd) || quote.usd <= 0) return [];

    const updatedAt = isFiniteNumber(quote.last_updated_at)
      ? new Date(quote.last_updated_at * 1000).toISOString()
      : fetchedAt;

    return [{
      assetClass: "crypto" as const,
      symbol: asset.symbol,
      name: asset.name,
      price: quote.usd,
      currency: "USD",
      changePercent: isFiniteNumber(quote.usd_24h_change) ? quote.usd_24h_change : null,
      updatedAt,
    }];
  });
  if (quotes.length === 0) throw new Error("CoinGecko returned no crypto quotes");
  return quotes;
}

async function fetchStockQuote(stock: (typeof stocks)[number]): Promise<MarketQuote | null> {
  const url = new URL(`https://query1.finance.yahoo.com/v8/finance/chart/${stock.symbol}`);
  url.searchParams.set("range", "1d");
  url.searchParams.set("interval", "1m");

  const data = await fetchJson(url.toString(), "Yahoo Finance") as YahooChartResponse;
  const meta = data.chart?.result?.[0]?.meta;
  const price = meta?.regularMarketPrice;
  if (!meta || !isFiniteNumber(price) || price <= 0) return null;

  const previousClose = isFiniteNumber(meta.chartPreviousClose)
    ? meta.chartPreviousClose
    : meta.previousClose;
  const changePercent = isFiniteNumber(meta.regularMarketChangePercent)
    ? meta.regularMarketChangePercent
    : isFiniteNumber(previousClose) && previousClose > 0
      ? ((price / previousClose) - 1) * 100
      : null;
  const timestamp = isFiniteNumber(meta.regularMarketTime)
    ? new Date(meta.regularMarketTime * 1000).toISOString()
    : new Date().toISOString();
  const currency = typeof meta.currency === "string" && meta.currency.length === 3
    ? meta.currency.toUpperCase()
    : "USD";

  return {
    assetClass: "stock",
    symbol: stock.symbol,
    name: stock.name,
    price,
    currency,
    changePercent,
    updatedAt: timestamp,
  };
}

async function fetchStockQuotes(): Promise<MarketQuote[]> {
  const results = await Promise.allSettled(stocks.map(fetchStockQuote));
  const quotes = results.flatMap((result) =>
    result.status === "fulfilled" && result.value ? [result.value] : [],
  );
  if (quotes.length === 0) throw new Error("Yahoo Finance returned no stock quotes");
  return quotes;
}

async function fetchMarketQuotes(): Promise<MarketQuotesResponse> {
  const [cryptoResult, stockResult] = await Promise.allSettled([
    fetchCryptoQuotes(),
    fetchStockQuotes(),
  ]);
  const cryptoQuotes = cryptoResult.status === "fulfilled" ? cryptoResult.value : [];
  const stockQuotes = stockResult.status === "fulfilled" ? stockResult.value : [];
  const quotes = [...cryptoQuotes, ...stockQuotes];

  if (quotes.length === 0) {
    throw new Error("Market quote providers returned no quotes");
  }

  const payload = {
    quotes,
    fetchedAt: new Date().toISOString(),
    unavailableSources: [
      ...(cryptoResult.status === "rejected" ? ["crypto" as const] : []),
      ...(stockResult.status === "rejected" ? ["stocks" as const] : []),
    ],
    partial: quotes.length < cryptoAssets.length + stocks.length,
  };

  return marketQuotesResponseSchema.parse(payload);
}

async function getMarketQuotes(): Promise<MarketQuotesResponse> {
  const now = Date.now();
  if (cachedQuotes && now < cachedQuotes.expiresAt) return cachedQuotes.value;
  if (pendingRequest) return pendingRequest;

  pendingRequest = fetchMarketQuotes()
    .then((value) => {
      cachedQuotes = { value, expiresAt: Date.now() + cacheDurationMs };
      return value;
    })
    .finally(() => {
      pendingRequest = undefined;
    });

  return pendingRequest;
}

export function registerMarketQuoteRoute(app: Express): void {
  app.get("/api/market-quotes", async (_request, response) => {
    response.setHeader("Cache-Control", "public, max-age=30, stale-while-revalidate=30");
    try {
      response.json(await getMarketQuotes());
    } catch {
      response.setHeader("Retry-After", "30");
      response.status(503).json({ error: "Market quotes are temporarily unavailable." });
    }
  });
}
