import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Award,
  BadgeDollarSign,
  Building2,
  CircleArrowDown,
  CircleArrowUp,
  ChevronRight,
  Check,
  Copy,
  Gift,
  Headset,
  House,
  KeyRound,
  LoaderCircle,
  LogOut,
  Network,
  Package,
  ReceiptText,
  RotateCcw,
  Send,
  ScrollText,
  ShieldCheck,
  UsersRound,
  Menu,
  type LucideIcon,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useI18n, type Lang } from "@/lib/i18n";
import { withAdditionalLocales } from "@/lib/additional-locales";
import { getUserAvatar } from "@/lib/avatar";
import { useAuth } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useTelegramChannelAction, useTelegramSupportLink } from "@/lib/telegram-support";
import bitCapitalIcon from "@/assets/bit-capital-landing-icon.png";
import "./side-navigation-menu.css";

type MenuCopy = {
  openMenu: string;
  mainTitle: string;
  description: string;
  email: string;
  memberId: string;
  phone: string;
  country: string;
  dashboard: string;
  products: string;
  placements: string;
  vip: string;
  team: string;
  deposit: string;
  withdrawal: string;
  financialRecords: string;
  deposits: string;
  withdrawals: string;
  leaderSalary: string;
  coupons: string;
  password: string;
  withdrawalPin: string;
  rules: string;
  companyDetails: string;
  teamMembers: string;
};

type ProfileCopy = {
  fullName: string;
  copyAll: string;
  copyField: string;
  copied: string;
  copyFailed: string;
};

type ProfileField = { key: string; label: string; value: string };

const PROFILE_COPY: Record<Lang, ProfileCopy> = {
  fr: {
    fullName: "Nom complet",
    copyAll: "Copier toutes les informations du profil",
    copyField: "Copier {field}",
    copied: "Copié",
    copyFailed: "Copie impossible",
  },
  en: {
    fullName: "Full name",
    copyAll: "Copy all profile details",
    copyField: "Copy {field}",
    copied: "Copied",
    copyFailed: "Could not copy",
  },
  ar: {
    fullName: "الاسم الكامل",
    copyAll: "نسخ جميع بيانات الملف الشخصي",
    copyField: "نسخ {field}",
    copied: "تم النسخ",
    copyFailed: "تعذر النسخ",
  },
  zh: {
    fullName: "姓名",
    copyAll: "复制全部个人资料",
    copyField: "复制{field}",
    copied: "已复制",
    copyFailed: "无法复制",
  },
  es: {
    fullName: "Nombre completo",
    copyAll: "Copiar todos los datos del perfil",
    copyField: "Copiar {field}",
    copied: "Copiado",
    copyFailed: "No se pudo copiar",
  },
  pt: {
    fullName: "Nome completo",
    copyAll: "Copiar todos os dados do perfil",
    copyField: "Copiar {field}",
    copied: "Copiado",
    copyFailed: "Não foi possível copiar",
  },
  de: {
    fullName: "Vollständiger Name",
    copyAll: "Alle Profildaten kopieren",
    copyField: "{field} kopieren",
    copied: "Kopiert",
    copyFailed: "Kopieren nicht möglich",
  },
  sw: {
    fullName: "Jina kamili",
    copyAll: "Nakili maelezo yote ya wasifu",
    copyField: "Nakili {field}",
    copied: "Imenakiliwa",
    copyFailed: "Imeshindwa kunakili",
  },
};

async function copyText(value: string) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return;
    } catch {
      // Fall back to the legacy clipboard path if permission is unavailable.
    }
  }

  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  textarea.remove();
  if (!copied) throw new Error("Clipboard copy failed");
}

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
    description: "Accédez aux pages existantes de la plateforme.",
    email: "Adresse e-mail",
    memberId: "ID",
    phone: "Téléphone",
    country: "Pays",
    dashboard: "Dashboard",
    products: "Mes investissements",
    placements: "Placement",
    vip: "VIP",
    team: "Équipe",
    deposit: "Recharger",
    withdrawal: "Retirer",
    financialRecords: "Dossiers financiers",
    deposits: "Historique des recharges",
    withdrawals: "Historique des retraits",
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
    description: "Open existing pages in the platform.",
    email: "Email",
    memberId: "ID",
    phone: "Phone",
    country: "Country",
    dashboard: "Home",
    products: "My investments",
    placements: "Placements",
    vip: "VIP",
    team: "Team",
    deposit: "Deposit",
    withdrawal: "Withdraw",
    financialRecords: "Financial records",
    deposits: "Deposit history",
    withdrawals: "Withdrawal history",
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
    description: "افتح الصفحات الموجودة في المنصة.",
    email: "البريد الإلكتروني",
    memberId: "المعرّف",
    phone: "الهاتف",
    country: "البلد",
    dashboard: "الرئيسية",
    products: "استثماراتي",
    placements: "الاستحقاقات",
    vip: "VIP",
    team: "الفريق",
    deposit: "إيداع",
    withdrawal: "سحب",
    financialRecords: "السجلات المالية",
    deposits: "سجل الإيداعات",
    withdrawals: "سجل السحوبات",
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
    description: "打开平台中已有的页面。",
    email: "电子邮箱",
    memberId: "用户编号",
    phone: "电话",
    country: "国家/地区",
    dashboard: "首页",
    products: "我的投资",
    placements: "到期领取",
    vip: "VIP",
    team: "团队",
    deposit: "充值",
    withdrawal: "提现",
    financialRecords: "财务记录",
    deposits: "充值记录",
    withdrawals: "提现记录",
    leaderSalary: "团队负责人薪酬",
    coupons: "优惠券",
    password: "密码",
    withdrawalPin: "提现 PIN",
    rules: "规则",
    companyDetails: "公司详情",
    teamMembers: "团队成员",
  },
});

type MenuLink = { key: keyof MenuCopy; path: string; Icon: LucideIcon };

const MAIN_LINKS: MenuLink[] = [
  { key: "dashboard", path: "/", Icon: House },
  { key: "products", path: "/orders", Icon: Package },
  { key: "placements", path: "/placements", Icon: RotateCcw },
  { key: "vip", path: "/vip", Icon: Award },
  { key: "leaderSalary", path: "/salary-bonus", Icon: BadgeDollarSign },
  { key: "team", path: "/team", Icon: Network },
];

const ACCOUNT_LINKS: MenuLink[] = [
  { key: "deposit", path: "/deposit", Icon: ArrowDownToLine },
  { key: "withdrawal", path: "/withdrawal", Icon: ArrowUpFromLine },
  { key: "financialRecords", path: "/history", Icon: ReceiptText },
  { key: "deposits", path: "/deposits-history", Icon: CircleArrowDown },
  { key: "withdrawals", path: "/withdrawal-history", Icon: CircleArrowUp },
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
  const { user, logout } = useAuth();
  const { toast } = useToast();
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
  const profileCopy = PROFILE_COPY[lang];
  const [open, setOpen] = useState(false);
  const [logoutPending, setLogoutPending] = useState(false);
  const [logoutFailed, setLogoutFailed] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState<{ key: string; success: boolean } | null>(null);
  const [showAdminPin, setShowAdminPin] = useState(false);
  const [adminPin, setAdminPin] = useState("");
  const [adminPinPending, setAdminPinPending] = useState(false);
  const copyFeedbackTimer = useRef<number | undefined>(undefined);

  const memberCode = user ? String(user.referralCode || user.id) : "";
  const profileFields: ProfileField[] = user ? [
    { key: "fullName", label: profileCopy.fullName, value: user.fullName },
    ...(user.email ? [{ key: "email", label: copy.email, value: user.email }] : []),
    { key: "memberId", label: copy.memberId, value: memberCode },
    ...(user.phone ? [{ key: "phone", label: copy.phone, value: user.phone }] : []),
  ] : [];

  useEffect(() => () => {
    if (copyFeedbackTimer.current !== undefined) window.clearTimeout(copyFeedbackTimer.current);
  }, []);

  // Also close when browser Back/Forward changes the route.
  useEffect(() => {
    setOpen(false);
  }, [location]);

  const closeMenu = () => {
    setOpen(false);
  };

  const goTo = (path: string) => {
    navigate(path);
    closeMenu();
  };

  const openAdminAccess = () => {
    if (!user?.isAdmin) return;
    if (user.isAdminPasswordRequired === false) {
      goTo("/admin");
      return;
    }
    setAdminPin("");
    closeMenu();
    setShowAdminPin(true);
  };

  const verifyAdminPin = async () => {
    if (adminPin.length !== 4 || adminPinPending) return;
    setAdminPinPending(true);
    try {
      const response = await apiRequest("POST", "/api/admin/verify-pin", { pin: adminPin });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || t.incorrectPin);
      setShowAdminPin(false);
      setAdminPin("");
      navigate("/admin");
    } catch (error) {
      toast({
        title: error instanceof Error ? error.message : t.incorrectPin,
        variant: "destructive",
      });
    } finally {
      setAdminPinPending(false);
    }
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

  const handleProfileCopy = async (key: string, fields: ProfileField[] = profileFields) => {
    try {
      await copyText(fields.map(({ label, value }) => `${label}: ${value}`).join("\n"));
      setCopyFeedback({ key, success: true });
    } catch {
      setCopyFeedback({ key, success: false });
    }
    if (copyFeedbackTimer.current !== undefined) window.clearTimeout(copyFeedbackTimer.current);
    copyFeedbackTimer.current = window.setTimeout(() => setCopyFeedback(null), 2200);
  };

  return (
    <Sheet
      open={open}
      onOpenChange={setOpen}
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
        <SheetTitle className="sr-only" data-testid="side-navigation-accessible-title">
          {copy.mainTitle}
        </SheetTitle>
        <SheetDescription className="sr-only">{copy.description}</SheetDescription>
        <div className="side-navigation-brand" aria-label="BIT CAPITAL">
          <img src={bitCapitalIcon} alt="" />
          <span data-no-static-translation>BIT <strong>CAPITAL</strong></span>
        </div>
        {user && (
          <div className="side-navigation-profile" data-testid="side-menu-profile">
            <div className="side-navigation-profile__heading">
              <button
                type="button"
                className="side-navigation-profile__photo"
                onClick={openAdminAccess}
                disabled={!user.isAdmin}
                aria-label={user.isAdmin ? t.adminPanel : profileCopy.fullName}
                title={user.isAdmin ? t.adminPanel : profileCopy.fullName}
                data-testid="side-menu-profile-avatar"
              >
                <img
                  className="side-navigation-profile__portrait"
                  src={getUserAvatar(user.id)}
                  alt=""
                />
                <img className="side-navigation-profile__brand" src={bitCapitalIcon} alt="" />
              </button>
              <div className="side-navigation-profile__identity">
                <span className="side-navigation-profile__eyebrow">BIT CAPITAL</span>
                <strong className="side-navigation-profile__name">{user.fullName}</strong>
              </div>
              <button
                type="button"
                className="side-navigation-profile__copy-all"
                aria-label={profileCopy.copyAll}
                title={profileCopy.copyAll}
                onClick={() => void handleProfileCopy("all")}
                data-testid="side-menu-profile-copy-all"
              >
                {copyFeedback?.key === "all" && copyFeedback.success
                  ? <Check size={15} aria-hidden="true" />
                  : <Copy size={15} aria-hidden="true" />}
              </button>
            </div>
            <div className="side-navigation-profile__fields">
              {profileFields.filter(({ key }) => key !== "fullName").map((field) => (
                <div
                  className="side-navigation-profile__row"
                  key={field.key}
                >
                  <span className="side-navigation-profile__field">
                    <span className="side-navigation-profile__label">{field.label}</span>
                    <span className="side-navigation-profile__value" dir="auto">{field.value}</span>
                  </span>
                  <button
                    type="button"
                    className="side-navigation-profile__copy"
                    aria-label={profileCopy.copyField.replace("{field}", field.label)}
                    title={profileCopy.copyField.replace("{field}", field.label)}
                    onClick={() => void handleProfileCopy(field.key, [field])}
                    data-testid={`side-menu-profile-copy-${field.key}`}
                  >
                    {copyFeedback?.key === field.key && copyFeedback.success
                      ? <Check size={14} aria-hidden="true" />
                      : <Copy size={14} aria-hidden="true" />}
                  </button>
                </div>
              ))}
            </div>
            <span className="side-navigation-profile__feedback" aria-live="polite" role="status">
              {copyFeedback
                ? copyFeedback.success
                  ? profileCopy.copied
                  : profileCopy.copyFailed
                : ""}
            </span>
          </div>
        )}
        <nav
          className="side-navigation-list"
          aria-label={copy.mainTitle}
        >
          {MAIN_LINKS.map(({ key, path, Icon }) => {
            const active = isCurrentPath(location, path);
            return (
              <button
                type="button"
                className="side-navigation-item"
                onClick={() => goTo(path)}
                aria-current={active ? "page" : undefined}
                key={`${path}-${key}`}
                data-testid={`side-menu-${key}`}
              >
                <span className="side-navigation-item__icon" aria-hidden="true">
                  <Icon size={18} />
                </span>
                <span className="side-navigation-item__label">{copy[key]}</span>
                <ChevronRight size={18} className="side-navigation-item__chevron" aria-hidden="true" />
              </button>
            );
          })}
          {user?.isAdmin && (
            <button
              type="button"
              className="side-navigation-item"
              onClick={openAdminAccess}
              data-testid="side-menu-admin"
            >
              <span className="side-navigation-item__icon" aria-hidden="true">
                <ShieldCheck size={18} />
              </span>
              <span className="side-navigation-item__label">{t.adminPanel}</span>
              <ChevronRight size={18} className="side-navigation-item__chevron" aria-hidden="true" />
            </button>
          )}
          <div className="side-navigation-section-divider" role="separator" aria-hidden="true" />
          {ACCOUNT_LINKS.map(({ key, path, Icon }) => {
            const active = isCurrentPath(location, path);
            return (
              <button
                type="button"
                className="side-navigation-item"
                onClick={() => goTo(path)}
                aria-current={active ? "page" : undefined}
                key={`${path}-${key}`}
                data-testid={`side-menu-${key}`}
              >
                <span className="side-navigation-item__icon" aria-hidden="true">
                  <Icon size={18} />
                </span>
                <span className="side-navigation-item__label">{copy[key]}</span>
                <ChevronRight size={18} className="side-navigation-item__chevron" aria-hidden="true" />
              </button>
            );
          })}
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
      <Dialog open={showAdminPin} onOpenChange={setShowAdminPin}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-center">{t.adminAccessCode}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              type="password"
              value={adminPin}
              onChange={(event) => setAdminPin(event.target.value.replace(/\D/g, "").slice(0, 4))}
              placeholder={t.pinPlaceholder}
              className="text-center text-2xl tracking-widest"
              maxLength={4}
              data-testid="side-menu-admin-pin"
            />
            <Button
              onClick={() => void verifyAdminPin()}
              disabled={adminPinPending || adminPin.length !== 4}
              className="w-full"
              data-testid="side-menu-admin-pin-submit"
              style={{ backgroundColor: "#004a99", color: "#ffffff" }}
            >
              {adminPinPending ? "…" : t.confirm}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Sheet>
  );
}
