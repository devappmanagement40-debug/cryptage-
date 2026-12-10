import { useState } from "react";
import { Link } from "wouter";
import { ArrowUpRight, Check, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useI18n, type Lang } from "@/lib/i18n";
import { LanguagePicker } from "@/components/language-picker";
import { FloatingSupport } from "@/components/floating-support";
import bitCapitalIcon from "@/assets/bit-capital-landing-icon.png";
import "./products.css";

type OfferId = "starter" | "advanced" | "elite";
type Offer = { id: OfferId; name: string; minAmountCents: number; maxAmountCents: number; currency: "USDT" };

const OFFERS: Offer[] = [
  { id: "starter", name: "BIT CAPITAL STARTER", minAmountCents: 5_000, maxAmountCents: 99_900, currency: "USDT" },
  { id: "advanced", name: "BIT CAPITAL ADVANCED", minAmountCents: 100_000, maxAmountCents: 999_900, currency: "USDT" },
  { id: "elite", name: "BIT CAPITAL ELITE", minAmountCents: 1_000_000, maxAmountCents: 5_000_000, currency: "USDT" },
];

const COPY: Record<Lang, {
  eyebrow: string; title: string; intro: string; range: string; choose: string; preview: string;
  amount: string; amountHelp: string; cancel: string; confirm: string; close: string;
  formatError: string; rangeError: string; confirmed: string; noDebit: string; previewBadge: string;
  access: string; dialogIntro: string; amountLabel: string;
}> = {
  fr: {
    eyebrow: "BIT CAPITAL / OFFRES MEMBRES", title: "Choisissez votre offre",
    intro: "Sélectionnez une fourchette pour découvrir le parcours. Cette page est un aperçu de test.",
    range: "Fourchette de montant", choose: "Choisir cette offre", preview: "Aperçu uniquement",
    amount: "Montant à tester", amountHelp: "Saisissez un montant en USDT, avec deux décimales maximum.",
    cancel: "Annuler", confirm: "Confirmer l’aperçu", close: "Terminer", formatError: "Entrez un montant valide avec au maximum deux décimales.",
    rangeError: "Le montant doit être compris entre {min} et {max} USDT pour cette offre.",
    confirmed: "Aperçu confirmé", noDebit: "Ceci est un aperçu uniquement. Aucun achat n’a été effectué et aucun solde n’a été débité.",
    previewBadge: "TEST — SANS TRANSACTION", access: "Espace membre sécurisé", dialogIntro: "Choisissez un montant dans la fourchette de cette offre.",
    amountLabel: "USDT",
  },
  en: {
    eyebrow: "BIT CAPITAL / MEMBER OFFERS", title: "Choose your offer",
    intro: "Select a range to explore the flow. This page is a test preview.",
    range: "Amount range", choose: "Choose this offer", preview: "Preview only",
    amount: "Amount to test", amountHelp: "Enter an amount in USDT, up to two decimal places.",
    cancel: "Cancel", confirm: "Confirm preview", close: "Done", formatError: "Enter a valid amount with no more than two decimal places.",
    rangeError: "The amount must be between {min} and {max} USDT for this offer.",
    confirmed: "Preview confirmed", noDebit: "This is a preview only. No purchase was made and no balance was debited.",
    previewBadge: "TEST — NO TRANSACTION", access: "Secure member area", dialogIntro: "Choose an amount within this offer’s range.",
    amountLabel: "USDT",
  },
  ar: {
    eyebrow: "BIT CAPITAL / عروض الأعضاء", title: "اختر العرض المناسب",
    intro: "اختر نطاقًا لاستكشاف الخطوات. هذه الصفحة معاينة للاختبار فقط.",
    range: "نطاق المبلغ", choose: "اختر هذا العرض", preview: "معاينة فقط",
    amount: "المبلغ للاختبار", amountHelp: "أدخل المبلغ بعملة USDT، بحد أقصى منزلتين عشريتين.",
    cancel: "إلغاء", confirm: "تأكيد المعاينة", close: "تم", formatError: "أدخل مبلغًا صالحًا بحد أقصى منزلتين عشريتين.",
    rangeError: "يجب أن يكون المبلغ بين {min} و{max} USDT لهذا العرض.",
    confirmed: "تم تأكيد المعاينة", noDebit: "هذه معاينة فقط. لم يتم أي شراء ولم يتم خصم أي رصيد.",
    previewBadge: "اختبار — بلا معاملة", access: "منطقة أعضاء آمنة", dialogIntro: "اختر مبلغًا ضمن نطاق هذا العرض.",
    amountLabel: "USDT",
  },
  zh: {
    eyebrow: "BIT CAPITAL / 会员方案", title: "选择您的方案",
    intro: "选择金额范围以体验流程。本页面仅用于测试预览。",
    range: "金额范围", choose: "选择此方案", preview: "仅供预览",
    amount: "测试金额", amountHelp: "输入 USDT 金额，最多保留两位小数。",
    cancel: "取消", confirm: "确认预览", close: "完成", formatError: "请输入有效金额，最多保留两位小数。",
    rangeError: "此方案金额须介于 {min} 至 {max} USDT 之间。",
    confirmed: "预览已确认", noDebit: "这仅是预览。未进行购买，也未扣除任何余额。",
    previewBadge: "测试 — 不产生交易", access: "安全会员专区", dialogIntro: "请选择此方案范围内的金额。",
    amountLabel: "USDT",
  },
  es: {
    eyebrow: "BIT CAPITAL / OFERTAS PARA MIEMBROS", title: "Elige tu oferta",
    intro: "Selecciona un rango para explorar el proceso. Esta página es una vista previa de prueba.",
    range: "Rango del importe", choose: "Elegir esta oferta", preview: "Solo vista previa",
    amount: "Importe de prueba", amountHelp: "Introduce un importe en USDT, con un máximo de dos decimales.",
    cancel: "Cancelar", confirm: "Confirmar vista previa", close: "Listo", formatError: "Introduce un importe válido con un máximo de dos decimales.",
    rangeError: "El importe debe estar entre {min} y {max} USDT para esta oferta.",
    confirmed: "Vista previa confirmada", noDebit: "Esto es solo una vista previa. No se realizó ninguna compra ni se debitó saldo.",
    previewBadge: "PRUEBA — SIN TRANSACCIÓN", access: "Área segura para miembros", dialogIntro: "Elige un importe dentro del rango de esta oferta.",
    amountLabel: "USDT",
  },
  pt: {
    eyebrow: "BIT CAPITAL / OFERTAS PARA MEMBROS", title: "Escolha sua oferta",
    intro: "Selecione uma faixa para explorar o fluxo. Esta página é uma prévia de teste.",
    range: "Faixa de valor", choose: "Escolher esta oferta", preview: "Somente prévia",
    amount: "Valor para testar", amountHelp: "Insira um valor em USDT, com até duas casas decimais.",
    cancel: "Cancelar", confirm: "Confirmar prévia", close: "Concluir", formatError: "Insira um valor válido com no máximo duas casas decimais.",
    rangeError: "O valor deve estar entre {min} e {max} USDT para esta oferta.",
    confirmed: "Prévia confirmada", noDebit: "Esta é apenas uma prévia. Nenhuma compra foi feita e nenhum saldo foi debitado.",
    previewBadge: "TESTE — SEM TRANSAÇÃO", access: "Área segura para membros", dialogIntro: "Escolha um valor dentro da faixa desta oferta.",
    amountLabel: "USDT",
  },
  de: {
    eyebrow: "BIT CAPITAL / MITGLIEDERANGEBOTE", title: "Angebot auswählen",
    intro: "Wähle einen Betragsspielraum, um den Ablauf kennenzulernen. Diese Seite ist eine Testvorschau.",
    range: "Betragsspanne", choose: "Dieses Angebot wählen", preview: "Nur Vorschau",
    amount: "Testbetrag", amountHelp: "Betrag in USDT eingeben, mit höchstens zwei Nachkommastellen.",
    cancel: "Abbrechen", confirm: "Vorschau bestätigen", close: "Fertig", formatError: "Gib einen gültigen Betrag mit höchstens zwei Nachkommastellen ein.",
    rangeError: "Der Betrag muss für dieses Angebot zwischen {min} und {max} USDT liegen.",
    confirmed: "Vorschau bestätigt", noDebit: "Dies ist nur eine Vorschau. Es wurde kein Kauf getätigt und kein Guthaben abgebucht.",
    previewBadge: "TEST — KEINE TRANSAKTION", access: "Sicherer Mitgliederbereich", dialogIntro: "Wähle einen Betrag innerhalb der Spanne dieses Angebots.",
    amountLabel: "USDT",
  },
  sw: {
    eyebrow: "BIT CAPITAL / OFA ZA WANACHAMA", title: "Chagua ofa yako",
    intro: "Chagua kiwango ili kuona mtiririko. Ukurasa huu ni onyesho la majaribio.",
    range: "Kiwango cha kiasi", choose: "Chagua ofa hii", preview: "Onyesho pekee",
    amount: "Kiasi cha kujaribu", amountHelp: "Weka kiasi cha USDT, hadi nafasi mbili za desimali.",
    cancel: "Ghairi", confirm: "Thibitisha onyesho", close: "Maliza", formatError: "Weka kiasi halali chenye nafasi zisizozidi mbili za desimali.",
    rangeError: "Kiasi lazima kiwe kati ya {min} na {max} USDT kwa ofa hii.",
    confirmed: "Onyesho limethibitishwa", noDebit: "Hili ni onyesho pekee. Hakuna ununuzi uliofanyika wala salio lililokatwa.",
    previewBadge: "JARIBIO — HAKUNA MUAMALA", access: "Eneo salama la wanachama", dialogIntro: "Chagua kiasi ndani ya kiwango cha ofa hii.",
    amountLabel: "USDT",
  },
};

function formatAmount(cents: number) {
  return (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function ProductsPage() {
  const { user } = useAuth();
  const { lang } = useI18n();
  const copy = COPY[lang];
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
  const [amount, setAmount] = useState("");
  const [attempted, setAttempted] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const isRtl = lang === "ar";

  if (!user) return null;

  const parsedCents = /^\d+(?:\.\d{1,2})?$/.test(amount.trim()) ? Math.round(Number(amount) * 100) : null;
  const isInRange = !!selectedOffer && parsedCents !== null &&
    parsedCents >= selectedOffer.minAmountCents && parsedCents <= selectedOffer.maxAmountCents;
  const validation = attempted && !confirmed
    ? parsedCents === null
      ? copy.formatError
      : selectedOffer && !isInRange
        ? copy.rangeError.replace("{min}", formatAmount(selectedOffer.minAmountCents)).replace("{max}", formatAmount(selectedOffer.maxAmountCents))
        : ""
    : "";

  const openOffer = (offer: Offer) => {
    setSelectedOffer(offer);
    setAmount("");
    setAttempted(false);
    setConfirmed(false);
  };
  const closeDialog = () => {
    setSelectedOffer(null);
    setAmount("");
    setAttempted(false);
    setConfirmed(false);
  };
  const confirmPreview = () => {
    setAttempted(true);
    if (isInRange) setConfirmed(true);
  };

  return (
    <main className="ielp-home-page diamant-invest-page bc-offers-page" lang={lang} dir={isRtl ? "rtl" : "ltr"}>
      <div className="ielp-home-shell diamant-invest-shell bc-offers-shell">
        <header className="ielp-home-header diamant-invest-header bc-offers-header">
          <Link className="diamant-invest-brand" href="/" aria-label="BIT CAPITAL">
            <img src={bitCapitalIcon} alt="BIT CAPITAL" />
          </Link>
          <div className="bc-member-note"><ShieldCheck size={15} aria-hidden="true" />{copy.access}</div>
          <div className="ielp-home-header__actions"><LanguagePicker variant="home" /></div>
        </header>

        <section className="bc-offers-content" aria-label={copy.title}>
          <div className="bc-offers-intro">
            <div className="bc-offers-eyebrow"><span />{copy.eyebrow}</div>
            <div className="bc-offers-title-row">
              <div><h1>{copy.title}</h1><p>{copy.intro}</p></div>
              <span className="bc-preview-stamp">{copy.previewBadge}</span>
            </div>
          </div>

          <div className="bc-offers-grid">
            {OFFERS.map((offer, index) => (
              <article
                className={`bc-offer-card bc-offer-card--${offer.id}`}
                key={offer.id}
                role="button"
                tabIndex={0}
                aria-label={`${copy.choose}: ${offer.name}`}
                aria-haspopup="dialog"
                onClick={() => openOffer(offer)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openOffer(offer);
                  }
                }}
                data-testid={`offer-card-${offer.id}`}
              >
                <div className="bc-offer-card__topline"><span>0{index + 1}</span><span className="bc-offer-card__rule" /></div>
                <div className="bc-offer-card__monogram" aria-hidden="true">{offer.id === "starter" ? "S" : offer.id === "advanced" ? "A" : "E"}</div>
                <h2>{offer.name}</h2>
                <div className="bc-offer-card__range-label">{copy.range}</div>
                <div className="bc-offer-card__range">
                  <strong>{formatAmount(offer.minAmountCents)}<small> USDT</small></strong>
                  <span aria-hidden="true">—</span>
                  <strong>{formatAmount(offer.maxAmountCents)}<small> USDT</small></strong>
                </div>
                <div className="bc-offer-card__footer">
                  <span>{copy.preview}</span>
                  <span className="bc-offer-card__action">{copy.choose}<ArrowUpRight size={16} aria-hidden="true" /></span>
                </div>
              </article>
            ))}
          </div>
          <div className="bc-offers-footnote"><ShieldCheck size={16} aria-hidden="true" /><span>{copy.previewBadge}</span><i /></div>
        </section>

        <FloatingSupport placement="home" />
        <Dialog open={!!selectedOffer} onOpenChange={(open) => { if (!open) closeDialog(); }}>
          {selectedOffer && (
            <DialogContent className="bc-offer-dialog">
              <div className={`bc-dialog-mark bc-dialog-mark--${selectedOffer.id}`} aria-hidden="true">{selectedOffer.id === "starter" ? "S" : selectedOffer.id === "advanced" ? "A" : "E"}</div>
              <div className="bc-dialog-heading">
                <span>{copy.previewBadge}</span>
                <DialogTitle>{selectedOffer.name}</DialogTitle>
                <p>{copy.dialogIntro}</p>
              </div>
              {confirmed ? (
                <div className="bc-confirmation" role="status" data-testid="preview-confirmation">
                  <span className="bc-confirmation__check"><Check size={20} aria-hidden="true" /></span>
                  <strong>{copy.confirmed}</strong>
                  <p>{copy.noDebit}</p>
                  <div className="bc-confirmation__amount">{formatAmount(parsedCents ?? 0)} <small>USDT</small></div>
                </div>
              ) : (
                <div className="bc-amount-field">
                  <label htmlFor="offer-amount">{copy.amount}</label>
                  <div className="bc-amount-input-wrap">
                    <input
                      id="offer-amount"
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      value={amount}
                      onChange={(event) => { setAmount(event.target.value); setAttempted(false); }}
                      onBlur={() => { if (amount) setAttempted(true); }}
                      aria-invalid={!!validation}
                      aria-describedby={validation ? "offer-amount-error" : "offer-amount-help"}
                      placeholder={`${formatAmount(selectedOffer.minAmountCents)} – ${formatAmount(selectedOffer.maxAmountCents)}`}
                      data-testid="input-offer-amount"
                    />
                    <span>{copy.amountLabel}</span>
                  </div>
                  <p id={validation ? "offer-amount-error" : "offer-amount-help"} className={validation ? "bc-field-error" : "bc-field-help"} role={validation ? "alert" : undefined}>
                    {validation || copy.amountHelp}
                  </p>
                </div>
              )}
              <div className="bc-dialog-range"><span>{copy.range}</span><strong>{formatAmount(selectedOffer.minAmountCents)} – {formatAmount(selectedOffer.maxAmountCents)} USDT</strong></div>
              <div className="bc-dialog-actions">
                <button type="button" className="bc-dialog-cancel" onClick={closeDialog}>{confirmed ? copy.close : copy.cancel}</button>
                {!confirmed && <button type="button" className="bc-dialog-confirm" onClick={confirmPreview} data-testid="button-confirm-preview">{copy.confirm}</button>}
              </div>
            </DialogContent>
          )}
        </Dialog>
      </div>
    </main>
  );
}
