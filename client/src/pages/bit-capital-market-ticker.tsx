import { useEffect, useState } from "react";
import { marketQuotesResponseSchema, type MarketQuote, type MarketQuotesResponse } from "@shared/market-quotes";
import type { Lang } from "@/lib/i18n";
import bitcoinLogo from "@/assets/market-logos/bitcoin.svg";
import ethereumLogo from "@/assets/market-logos/ethereum.svg";
import bnbLogo from "@/assets/market-logos/bnb.svg";
import solanaLogo from "@/assets/market-logos/solana.svg";
import appleLogo from "@/assets/market-logos/apple.svg";
import microsoftLogo from "@/assets/market-logos/microsoft.svg";
import nvidiaLogo from "@/assets/market-logos/nvidia.svg";
import teslaLogo from "@/assets/market-logos/tesla.svg";

type MarketTickerState = "loading" | "ready" | "unavailable";

const marketTickerCopy: Record<Lang, {
  title: string;
  loading: string;
  unavailable: string;
  partial: string;
  dataNote: string;
  cryptoLabel: string;
  stockLabel: string;
  updatedLabel: string;
  cryptoChangeLabel: string;
  stockChangeLabel: string;
}> = {
  fr: {
    title: "Crypto-actifs & actions",
    loading: "Chargement des cotations du marché…",
    unavailable: "Les cotations sont momentanément indisponibles.",
    partial: "Certaines cotations ne sont pas disponibles actuellement.",
    dataNote: "Prix issus de CoinGecko (crypto-actifs) et Yahoo Finance (actions). Actualisation automatique; certains marchés peuvent afficher des données différées.",
    cryptoLabel: "CRYPTO",
    stockLabel: "ACTION",
    updatedLabel: "Consulté",
    cryptoChangeLabel: "24 h",
    stockChangeLabel: "Séance",
  },
  en: {
    title: "Crypto assets & stocks",
    loading: "Loading market quotes…",
    unavailable: "Market quotes are temporarily unavailable.",
    partial: "Some quotes are currently unavailable.",
    dataNote: "Prices from CoinGecko (crypto assets) and Yahoo Finance (stocks). Updated automatically; some markets may show delayed data.",
    cryptoLabel: "CRYPTO",
    stockLabel: "STOCK",
    updatedLabel: "Fetched",
    cryptoChangeLabel: "24h",
    stockChangeLabel: "Day",
  },
  ar: {
    title: "الأصول المشفرة والأسهم",
    loading: "جارٍ تحميل أسعار السوق…",
    unavailable: "أسعار السوق غير متاحة مؤقتًا.",
    partial: "بعض الأسعار غير متاحة حاليًا.",
    dataNote: "الأسعار من CoinGecko للأصول المشفرة وYahoo Finance للأسهم. يتم التحديث تلقائيًا وقد تتأخر بيانات بعض الأسواق.",
    cryptoLabel: "أصول مشفرة",
    stockLabel: "سهم",
    updatedLabel: "وقت الاستعلام",
    cryptoChangeLabel: "24 ساعة",
    stockChangeLabel: "اليوم",
  },
  zh: {
    title: "加密资产与股票",
    loading: "正在加载市场报价…",
    unavailable: "市场报价暂时不可用。",
    partial: "部分报价目前不可用。",
    dataNote: "加密资产价格来自 CoinGecko，股票价格来自 Yahoo Finance。报价自动更新，部分市场数据可能有所延迟。",
    cryptoLabel: "加密资产",
    stockLabel: "股票",
    updatedLabel: "查询于",
    cryptoChangeLabel: "24小时",
    stockChangeLabel: "当日",
  },
};

const numberLocales: Record<Lang, string> = {
  fr: "fr-FR",
  en: "en-US",
  ar: "ar",
  zh: "zh-CN",
};

const marketLogoBySymbol: Record<string, string> = {
  BTC: bitcoinLogo,
  ETH: ethereumLogo,
  BNB: bnbLogo,
  SOL: solanaLogo,
  AAPL: appleLogo,
  MSFT: microsoftLogo,
  NVDA: nvidiaLogo,
  TSLA: teslaLogo,
};

function formatPrice(quote: MarketQuote, lang: Lang): string {
  return new Intl.NumberFormat(numberLocales[lang], {
    style: "currency",
    currency: quote.currency,
    maximumSignificantDigits: 7,
  }).format(quote.price);
}

function formatChange(changePercent: number | null, lang: Lang): string {
  if (changePercent === null) return "—";
  return new Intl.NumberFormat(numberLocales[lang], {
    style: "percent",
    signDisplay: "always",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(changePercent / 100);
}

function formatUpdatedAt(value: string, lang: Lang): string {
  return new Intl.DateTimeFormat(numberLocales[lang], {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function BitCapitalMarketTicker({ lang }: { lang: Lang }) {
  const [quotes, setQuotes] = useState<MarketQuotesResponse | null>(null);
  const [state, setState] = useState<MarketTickerState>("loading");
  const copy = marketTickerCopy[lang];

  useEffect(() => {
    let active = true;
    let controller: AbortController | undefined;

    const loadQuotes = async () => {
      controller?.abort();
      controller = new AbortController();

      try {
        const response = await fetch("/api/market-quotes", {
          headers: { Accept: "application/json" },
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Market quotes unavailable");

        const parsed = marketQuotesResponseSchema.safeParse(await response.json());
        if (!parsed.success) throw new Error("Invalid market quote response");
        if (active) {
          setQuotes(parsed.data);
          setState("ready");
        }
      } catch (error) {
        if (!active || (error instanceof DOMException && error.name === "AbortError")) return;
        setQuotes(null);
        setState("unavailable");
      }
    };

    void loadQuotes();
    const intervalId = window.setInterval(() => void loadQuotes(), 60_000);

    return () => {
      active = false;
      controller?.abort();
      window.clearInterval(intervalId);
    };
  }, []);

  const items = quotes?.quotes ?? [];

  return (
    <section
      className="bit-capital-market-ticker"
      aria-label={copy.title}
      aria-busy={state === "loading"}
      data-state={state}
    >
      <div className="bit-capital-market-ticker__heading">
        <h3 className="bit-capital-market-ticker__title">{copy.title}</h3>
        {quotes && (
          <span className="bit-capital-market-ticker__updated">
            {copy.updatedLabel} {formatUpdatedAt(quotes.fetchedAt, lang)}
          </span>
        )}
      </div>
      <div className="bit-capital-market-ticker__frame">
        {items.length > 0 ? (
          <div className="bit-capital-market-ticker__viewport" role="list" dir="ltr">
            <div className="bit-capital-market-ticker__track">
              {[false, true].map((isDuplicate) => (
                <div
                  className="bit-capital-market-ticker__set"
                  key={isDuplicate ? "duplicate" : "original"}
                  aria-hidden={isDuplicate}
                >
                  {items.map((quote) => (
                    <article
                      className="bit-capital-market-ticker__item"
                      key={`${isDuplicate ? "copy-" : ""}${quote.symbol}`}
                      role="listitem"
                      title={`${quote.name} · ${new Date(quote.updatedAt).toLocaleString(numberLocales[lang])}`}
                    >
                      <div className="bit-capital-market-ticker__item-heading">
                        <img
                          className="bit-capital-market-ticker__logo"
                          src={marketLogoBySymbol[quote.symbol]}
                          alt=""
                          aria-hidden="true"
                        />
                        <span className={`bit-capital-market-ticker__asset bit-capital-market-ticker__asset--${quote.assetClass}`}>
                          {quote.assetClass === "crypto" ? copy.cryptoLabel : copy.stockLabel}
                        </span>
                        <strong>{quote.symbol}</strong>
                      </div>
                      <span className="bit-capital-market-ticker__name">{quote.name}</span>
                      <div className="bit-capital-market-ticker__values">
                        <strong>{formatPrice(quote, lang)}</strong>
                        <span className={`bit-capital-market-ticker__change ${quote.changePercent === null ? "is-neutral" : quote.changePercent >= 0 ? "is-positive" : "is-negative"}`}>
                          <small>{quote.assetClass === "crypto" ? copy.cryptoChangeLabel : copy.stockChangeLabel}</small>
                          {formatChange(quote.changePercent, lang)}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="bit-capital-market-ticker__status" role="status" aria-live="polite">
            {state === "loading" ? copy.loading : copy.unavailable}
          </p>
        )}
      </div>
      <p className="bit-capital-market-ticker__note">
        {quotes?.partial ? `${copy.partial} ` : ""}
        {copy.dataNote}
      </p>
    </section>
  );
}
