import type { NextFunction, Request, Response } from "express";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);
const VERIFIED_PROVIDER_CALLBACKS = new Set([
  "POST /nowpayments/ipn",
  "POST /webhook/westpay",
]);

// These GET handlers reconcile verified payments or process member earnings.
// Require browser fetch metadata when the browser omits Origin on a same-origin
// GET, and reject cross-site requests before they reach the financial logic.
const STATEFUL_GET_PATHS = [
  /^\/auth\/captcha\/?$/,
  /^\/user\/products\/?$/,
  /^\/crypto-deposits\/[^/]+\/status\/?$/,
];

function firstHeaderValue(value: string | undefined): string {
  return value?.split(",")[0]?.trim() ?? "";
}

export function isSameOriginRequest(
  originHeader: string | undefined,
  requestProtocol: string | undefined,
  requestHost: string | undefined,
): boolean {
  if (!originHeader || !requestProtocol || !requestHost) return false;

  const protocol = firstHeaderValue(requestProtocol).replace(/:$/, "").toLowerCase();
  const host = firstHeaderValue(requestHost);
  if (!["http", "https"].includes(protocol) || !host) return false;

  try {
    const origin = new URL(originHeader);
    const requestOrigin = new URL(`${protocol}://${host}`);
    if (
      !["http:", "https:"].includes(origin.protocol) ||
      !["http:", "https:"].includes(requestOrigin.protocol) ||
      origin.username ||
      origin.password ||
      origin.pathname !== "/" ||
      origin.search ||
      origin.hash ||
      requestOrigin.username ||
      requestOrigin.password ||
      requestOrigin.pathname !== "/" ||
      requestOrigin.search ||
      requestOrigin.hash
    ) {
      return false;
    }
    return origin.origin === requestOrigin.origin;
  } catch {
    return false;
  }
}

export function createApiOriginGuard() {
  return (req: Request, res: Response, next: NextFunction) => {
    const method = req.method.toUpperCase();
    const path = req.path;
    if (VERIFIED_PROVIDER_CALLBACKS.has(`${method} ${path}`)) return next();

    const statefulGet = method === "GET" && STATEFUL_GET_PATHS.some((pattern) => pattern.test(path));
    if (SAFE_METHODS.has(method) && !statefulGet) return next();

    const forwardedHost = firstHeaderValue(req.get("x-forwarded-host"));
    const forwardedProtocol = firstHeaderValue(req.get("x-forwarded-proto"));
    const requestHost = forwardedHost || req.get("host");
    const requestProtocol = forwardedProtocol || req.protocol;
    let allowed = isSameOriginRequest(req.get("origin"), requestProtocol, requestHost);

    if (!allowed && statefulGet && !req.get("origin")) {
      allowed = req.get("sec-fetch-site")?.toLowerCase() === "same-origin";
    }

    if (!allowed) {
      return res.status(403).json({ message: "Origine de la requête non autorisée" });
    }
    return next();
  };
}
