import { z } from "zod";

export const marketQuoteSchema = z.object({
  assetClass: z.enum(["crypto", "stock"]),
  symbol: z.string().min(1).max(16),
  name: z.string().min(1).max(40),
  price: z.number().positive(),
  currency: z.string().length(3),
  changePercent: z.number().finite().nullable(),
  updatedAt: z.string().datetime(),
});

export const marketQuotesResponseSchema = z.object({
  quotes: z.array(marketQuoteSchema).min(1),
  fetchedAt: z.string().datetime(),
  unavailableSources: z.array(z.enum(["crypto", "stocks"])),
  partial: z.boolean(),
});

export type MarketQuote = z.infer<typeof marketQuoteSchema>;
export type MarketQuotesResponse = z.infer<typeof marketQuotesResponseSchema>;
