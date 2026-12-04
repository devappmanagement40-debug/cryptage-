import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Award,
  BadgeDollarSign,
  Building2,
  ChartNoAxesCombined,
  CircleArrowDown,
  CircleArrowUp,
  ChevronRight,
  ContactRound,
  Gift,
  Headset,
  House,
  KeyRound,
  ListChecks,
  LoaderCircle,
  LogOut,
  Network,
  Package,
  ReceiptText,
  Send,
  ScrollText,
  ShieldCheck,
  UserRound,
  UsersRound,
  Menu,
  type LucideIcon,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useI18n, type Lang } from "@/lib/i18n";
import { withAdditionalLocales } from "@/lib/additional-locales";
import { useAuth } from "@/lib/auth";
import { useTelegramChannelAction, useTelegramSupportLink } from "@/lib/telegram-support";
import bitCapitalIcon from "@/assets/bit-capital-landing-icon.png";
import "./side-navigation-menu.css";

type MenuCopy = {
  openMenu: string;
  mainTitle: string;
  accountTitle: string;
  description: string;
  back: string;
  dashboard: string;
  products: string;
  vip: string;
  tasks: string;
  team: string;
  account: string;
  overview: string;
  deposit: string;
  withdrawal: string;
  financialRecords: string;
  deposits: string;
  withdrawals: string;
  earnings: string;
  leaderSalary: string;
  coupons: string;
  password: string;
  withdrawalPin: string;
  rules: string;
  companyDetails: string;
  teamMembers: string;
};

const CLOSE_LABELS: Record<Lang, string> = {
  fr: "Fermer le menu",
  en: "Close menu",
  ar: "إغلاق القائمة",
  zh: "关闭菜单",
  es: "Cerrar menú",
  pt: "Fechar menu",
  de: "Menü schließen",
  sw: "Funga menyu",
};

const COPY: Record<Lang, MenuCopy> = withAdditionalLocales({
  fr: {
    openMenu: "Ouvrir le menu",
    mainTitle: "Menu",
    accountTitle: "Mon compte",
    description: "Accédez aux pages existantes de la plateforme.",
    back: "Retour au menu principal",
    dashboard: "Accueil",
    products: "Mes produits",
    vip: "VIP",
    tasks: "Mes investissements",
    team: "Équipe",
    account: "Mon compte",
    overview: "Profil et soldes",
    deposit: "Recharger",
    withdrawal: "Retirer",
    financialRecords: "Dossiers financiers",
    deposits: "Historique des recharges",
    withdrawals: "Historique des retraits",
    earnings: "Gains",
    leaderSalary: "Salaire de chef",
    coupons: "Coupons",
    password: "Mot de passe",
    withdrawalPin: "PIN de retrait",
    rules: "Règles",
    companyDetails: "Détails de l’entreprise",
    teamMembers: "Membres de l’équipe",
  },
  en: {
    openMenu: "Open menu",
    mainTitle: "Menu",
    accountTitle: "My account",
    description: "Open existing pages in the platform.",
    back: "Back to main menu",
    dashboard: "Home",
    products: "My products",
    vip: "VIP",
    tasks: "My investments",
    team: "Team",
    account: "My account",
    overview: "Profile and balances",
    deposit: "Deposit",
    withdrawal: "Withdraw",
    financialRecords: "Financial records",
    deposits: "Deposit history",
    withdrawals: "Withdrawal history",
    earnings: "Earnings",
    leaderSalary: "Team leader salary",
    coupons: "Coupons",
    password: "Password",
    withdrawalPin: "Withdrawal PIN",
    rules: "Rules",
    companyDetails: "Company details",
    teamMembers: "Team members",
  },
  ar: {
    openMenu: "فتح القائمة",
    mainTitle: "القائمة",
    accountTitle: "حسابي",
    description: "افتح الصفحات الموجودة في المنصة.",
    back: "العودة إلى القائمة الرئيسية",
    dashboard: "الرئيسية",
    products: "منتجاتي",
    vip: "VIP",
    tasks: "استثماراتي",
    team: "الفريق",
    account: "حسابي",
    overview: "الملف الشخصي والأرصدة",
    deposit: "إيداع",
    withdrawal: "سحب",
    financialRecords: "السجلات المالية",
    deposits: "سجل الإيداعات",
    withdrawals: "سجل السحوبات",
    earnings: "الأرباح",
    leaderSalary: "راتب قائد الفريق",
    coupons: "القسائم",
    password: "كلمة المرور",
    withdrawalPin: "رمز PIN للسحب",
    rules: "القواعد",
    companyDetails: "تفاصيل الشركة",
    teamMembers: "أعضاء الفريق",
  },
  zh: {
    openMenu: "打开菜单",
    mainTitle: "菜单",
    accountTitle: "我的账户",
    description: "打开平台中已有的页面。",
    back: "返回主菜单",
    dashboard: "首页",
    products: "我的产品",
    vip: "VIP",
    tasks: "我的投资",
    team: "团队",
    account: "我的账户",
    overview: "个人资料和余额",
    deposit: "充值",
    withdrawal: "提现",
    financialRecords: "财务记录",
    deposits: "充值记录",
    withdrawals: "提现记录",
    earnings: "收益",
    leaderSalary: "团队负责人薪酬",
    coupons: "优惠券",
    password: "密码",
    withdrawalPin: "提现 PIN",
    rules: "规则",
    companyDetails: "公司详情",
    teamMembers: "团队成员",
  },
});

const MAIN_LINKS: { key: "dashboard" | "products" | "vip" | "tasks" | "team"; path: string; Icon: LucideIcon }[] = [
  { key: "dashboard", path: "/", Icon: House },
  { key: "products", path: "/orders", Icon: Package },
  { key: "vip", path: "/invest", Icon: Award },
  { key: "tasks", path: "/tasks", Icon: ListChecks },
  { key: "team", path: "/team", Icon: Network },
];

const ACCOUNT_LINKS: { key: keyof MenuCopy; path: string; Icon: LucideIcon }[] = [
  { key: "overview", path: "/account", Icon: UserRound },
  { key: "deposit", path: "/deposit", Icon: ArrowDownToLine },
  { key: "withdrawal", path: "/withdrawal", Icon: ArrowUpFromLine },
  { key: "financialRecords", path: "/history", Icon: ReceiptText },
  { key: "deposits", path: "/deposits-history", Icon: CircleArrowDown },
  { key: "withdrawals", path: "/withdrawal-history", Icon: CircleArrowUp },
  { key: "earnings", path: "/earnings", Icon: ChartNoAxesCombined },
  { key: "leaderSalary", path: "/salary-bonus", Icon: BadgeDollarSign },
  { key: "coupons", path: "/gift-code", Icon: Gift },
  { key: "password", path: "/change-password", Icon: KeyRound },
  { key: "withdrawalPin", path: "/change-withdrawal-pin", Icon: ShieldCheck },
  { key: "rules", path: "/rules", Icon: ScrollText },
  { key: "companyDetails", path: "/about", Icon: Building2 },
  { key: "teamMembers", path: "/members", Icon: UsersRound },
];

function isCurrentPath(location: string, path: string) {
  const current = location.split("?")[0] || "/";
  return path === "/" ? current === "/" : current === path || current.startsWith(`${path}/`);
}

export default function SideNavigationMenu({ home = false }: { home?: boolean }) {
  const [location, navigate] = useLocation();
  const { lang, t } = useI18n();
  const { logout } = useAuth();
  const supportLink = useTelegramSupportLink();
  const channelAction = useTelegramChannelAction();
  const channelActionContent = (
    <>
      <span className="side-navigation-footer__icon" aria-hidden="true">
        <Send size={18} />
      </span>
      <span>{t.serviceOfficialChannelFallback}</span>
    </>
  );
  const copy = COPY[lang];
  const [open, setOpen] = useState(false);
  const [panel, setPanel] = useState<"main" | "account">("main");
  const [logoutPending, setLogoutPending] = useState(false);
  const [logoutFailed, setLogoutFailed] = useState(false);
  const accountButtonRef = useRef<HTMLButtonElement>(null);
  const accountFirstLinkRef = useRef<HTMLButtonElement>(null);

  // Also close when browser Back/Forward changes the route.
  useEffect(() => {
    setOpen(false);
    setPanel("main");
  }, [location]);

  useEffect(() => {
    if (panel === "account") accountFirstLinkRef.current?.focus();
  }, [panel]);

  const closeMenu = () => {
    setOpen(false);
    setPanel("main");
  };

  const goTo = (path: string) => {
    navigate(path);
    closeMenu();
  };

  const handleLogout = async () => {
    if (logoutPending) return;
    setLogoutPending(true);
    setLogoutFailed(false);
    try {
      await logout();
      closeMenu();
    } catch {
      setLogoutFailed(true);
    } finally {
      setLogoutPending(false);
    }
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) setPanel("main");
      }}
    >
      <SheetTrigger asChild>
        <button
          type="button"
          className={`side-navigation-trigger ${home ? "side-navigation-trigger--home" : "side-navigation-trigger--page"}`}
          aria-label={copy.openMenu}
          aria-expanded={open}
          data-testid="button-open-side-menu"
        >
          <Menu size={22} strokeWidth={2.3} aria-hidden="true" />
        </button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="side-navigation-sheet"
        overlayClassName="side-navigation-overlay"
        closeLabel={CLOSE_LABELS[lang]}
        dir={lang === "ar" ? "rtl" : "ltr"}
        data-testid="side-navigation-panel"
      >
        <div className="side-navigation-brand" aria-label="BIT CAPITAL">
          <img src={bitCapitalIcon} alt="" />
          <span data-no-static-translation>BIT <strong>CAPITAL</strong></span>
        </div>
        <SheetHeader className="side-navigation-header">
          <SheetTitle className="side-navigation-title">
            {panel === "account" ? copy.accountTitle : copy.mainTitle}
          </SheetTitle>
          <SheetDescription className="sr-only">{copy.description}</SheetDescription>
        </SheetHeader>

        <nav
          className="side-navigation-list"
          aria-label={panel === "account" ? copy.accountTitle : copy.mainTitle}
          key={panel}
        >
          {panel === "main" ? (
            <>
              {MAIN_LINKS.map(({ key, path, Icon }) => {
                const active = isCurrentPath(location, path);
                return (
                  <button
                    type="button"
                    className="side-navigation-item"
                    onClick={() => goTo(path)}
                    aria-current={active ? "page" : undefined}
                    key={key}
                    data-testid={`side-menu-${key}`}
                  >
                    <span className="side-navigation-item__icon" aria-hidden="true">
                      <Icon size={18} />
                    </span>
                    <span>{copy[key]}</span>
                    <ChevronRight size={18} className="side-navigation-item__chevron" aria-hidden="true" />
                  </button>
                );
              })}
              <button
                type="button"
                ref={accountButtonRef}
                className="side-navigation-item"
                onClick={() => setPanel("account")}
                data-active={ACCOUNT_LINKS.some(({ path }) => isCurrentPath(location, path)) || undefined}
                data-testid="side-menu-account"
              >
                <span className="side-navigation-item__icon" aria-hidden="true">
                  <ContactRound size={18} />
                </span>
                <span>{copy.account}</span>
                <ChevronRight size={18} className="side-navigation-item__chevron" aria-hidden="true" />
              </button>
            </>
          ) : (
            ACCOUNT_LINKS.map(({ key, path, Icon }, index) => {
              const active = isCurrentPath(location, path);
              return (
                <button
                  type="button"
                  ref={index === 0 ? accountFirstLinkRef : undefined}
                  className="side-navigation-item"
                  onClick={() => goTo(path)}
                  aria-current={active ? "page" : undefined}
                  key={key}
                  data-testid={`side-menu-${String(key)}`}
                >
                  <span className="side-navigation-item__icon" aria-hidden="true">
                    <Icon size={18} />
                  </span>
                  <span>{copy[key]}</span>
                  <ChevronRight size={18} className="side-navigation-item__chevron" aria-hidden="true" />
                </button>
              );
            })
          )}
        </nav>
        <div className="side-navigation-footer">
          {supportLink && (
            <a
              href={supportLink}
              target="_blank"
              rel="noopener noreferrer"
              className="side-navigation-footer__action side-navigation-footer__support"
              data-testid="side-menu-support"
            >
              <span className="side-navigation-footer__icon" aria-hidden="true">
                <Headset size={18} />
              </span>
              <span>{t.customerService}</span>
            </a>
          )}
          {channelAction.visible && (
            channelAction.url ? (
              <a
                href={channelAction.url}
                target="_blank"
                rel="noopener noreferrer"
                className="side-navigation-footer__action side-navigation-footer__channel"
                data-testid="side-menu-channel"
              >
                {channelActionContent}
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="side-navigation-footer__action side-navigation-footer__channel"
                data-testid="side-menu-channel"
              >
                {channelActionContent}
              </button>
            )
          )}
          {logoutFailed && (
            <p
              className="side-navigation-footer__error"
              role="alert"
              data-testid="side-menu-logout-error"
            >
              {t.errorOccurred}
            </p>
          )}
          <button
            type="button"
            className="side-navigation-footer__action side-navigation-footer__logout"
            onClick={() => void handleLogout()}
            disabled={logoutPending}
            aria-busy={logoutPending}
            data-testid="side-menu-logout"
          >
            <span className="side-navigation-footer__icon" aria-hidden="true">
              {logoutPending
                ? <LoaderCircle size={18} className="animate-spin" />
                : <LogOut size={18} />}
            </span>
            <span>{t.logout}</span>
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
