import assert from "node:assert/strict";
import test from "node:test";
import {
  formatSettingPlaceholders,
  getContent,
  hasObsoletePaymentCopy,
  rebrandText,
} from "./content";

test("legacy brand names are replaced by BIT CAPITAL at display time", () => {
  assert.equal(rebrandText("Bienvenue sur DIAMANT"), "Bienvenue sur BIT CAPITAL");
  assert.equal(rebrandText("Axiom Group finance la plateforme"), "BIT CAPITAL finance la plateforme");
  assert.equal(rebrandText("d’Axiom"), "de BIT CAPITAL");
  assert.equal(rebrandText("أكسيوم جروب"), "BIT CAPITAL");
});

test("legacy company copy falls back instead of being presented as BIT CAPITAL", () => {
  assert.equal(
    getContent(
      { content_rulespage_pageTitle: "DIAMANT, entreprise minière fondée en 2000." },
      "content_rulespage_pageTitle",
      "Bienvenue sur la plateforme.",
    ),
    "Bienvenue sur la plateforme.",
  );
});

test("replaces withdrawal schedule placeholders with current settings", () => {
  assert.equal(
    formatSettingPlaceholders(
      "{{withdrawalStartHour}}:00–{{withdrawalEndHour}}:00; maximum {{maxWithdrawalsPerDay}}",
      { withdrawalStartHour: "8", withdrawalEndHour: "19", maxWithdrawalsPerDay: "3" },
    ),
    "8:00–19:00; maximum 3",
  );
});

test("financial CMS copy falls back when old payment methods are still saved", () => {
  assert.equal(
    getContent(
      { content_deposit_infoText: "Paiement via Wave ou Mobile Money." },
      "content_deposit_infoText",
      "Dépôts crypto USDT uniquement.",
    ),
    "Dépôts crypto USDT uniquement.",
  );
  assert.equal(
    getContent(
      { content_withdrawal_instruction5: "Choisissez un compte Mobile Money." },
      "content_withdrawal_instruction5",
      "Adresse USDT BEP20 uniquement.",
    ),
    "Adresse USDT BEP20 uniquement.",
  );
});

test("formats the configured withdrawal minimum to two decimal places", () => {
  assert.equal(
    formatSettingPlaceholders("Retrait minimum : {{minWithdrawal}} USDT.", {
      minWithdrawalUsdt: "0.5",
    }),
    "Retrait minimum : 0,50 USDT.",
  );
  assert.equal(
    formatSettingPlaceholders("Retrait minimum : {{minWithdrawal}} USDT.", undefined),
    "Retrait minimum : 0,50 USDT.",
  );
});

test("obsolete payment copy detection is case-insensitive and leaves USDT BEP20 copy alone", () => {
  assert.equal(hasObsoletePaymentCopy("Retrait FCFA"), true);
  assert.equal(hasObsoletePaymentCopy("Dépôt USDT BEP20"), false);
});
