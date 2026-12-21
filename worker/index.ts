/**
 * MBA CAKE WALE order server (Cloudflare Worker).
 *
 * The website itself is static files in ./out, served by Cloudflare directly.
 * Only /api/* reaches this code (see "run_worker_first" in wrangler.jsonc):
 *
 *   GET  /api/config              live prices, product changes, promo codes shown on the site
 *   GET  /api/images/:id          a product photo uploaded on the admin page
 *   POST /api/coupons/check       check a promo code a customer typed
 *   POST /api/orders              save an order, give it its MCW-SHK number
 *
 *   POST /api/admin/login         password → admin token
 *   GET  /api/admin/orders        order history (search, status filter)
 *   PATCH /api/admin/orders/:no   change an order's status
 *   GET  /api/admin/customers     customers and what they ordered
 *   GET  /api/admin/settings      prices, products, promo codes, order numbering
 *   PUT  /api/admin/catalog       change prices and products (names, photos, new products)
 *   POST /api/admin/images        upload a product photo
 *   PUT  /api/admin/coupons       change promo codes
 *   PUT  /api/admin/delivery      delivery charge for Mini & Nano Cakes
 *   PUT  /api/admin/order-number  set the next order number
 *
 * It also answers /products/* (see "run_worker_first"): old product
 * addresses are redirected, and products added on the admin page get the
 * page from src/app/products/view (it shows the product in the browser).
 *
 * Data lives in a D1 (SQLite) database bound as DB. The admin password is the
 * ADMIN_PASSWORD secret (`npx wrangler secret put ADMIN_PASSWORD`).
 */

import { getProduct, renamedProducts } from "../src/data/products";
import { pickupOutletText } from "../src/data/outlets";
import {
  IMAGE_URL_PATTERN,
  MAX_ADDED_PRODUCTS,
  MAX_DESCRIPTION_LENGTH,
  MAX_NAME_LENGTH,
  MAX_VARIANTS,
  MAX_VARIANT_LABEL_LENGTH,
  NO_CATALOG_CHANGES,
  RESERVED_SLUGS,
  SLUG_PATTERN,
  VARIANT_ID_PATTERN,
  findLiveProduct,
  isCategoryId,
  type AddedProduct,
  type CatalogChanges,
  type ProductEdit,
} from "../src/lib/catalog";
import {
  COUPON_CODE_PATTERN,
  FALLBACK_ORDER_PATTERN,
  MAX_COUPON_PERCENT,
  MAX_DELIVERY_CHARGE,
  MAX_PRICE,
  MIN_PRICE,
  ORDER_PREFIX,
  ORDER_STATUSES,
  couponProblem,
  normaliseCouponCode,
  orderTotals,
  priceItems,
  priceKey,
  toPublicCoupon,
  type AdminCustomer,
  type AdminOrder,
  type AdminSettings,
  type AdminStats,
  type Coupon,
  type FulfilmentMethod,
  type OrderRequest,
  type OrderRequestItem,
  type OrderResponse,
  type OrderStatus,
  type PriceOverrides,
  type PricedItem,
  type PublicCoupon,
} from "../src/lib/pricing";
import { normaliseIndianMobile, validateName } from "../src/lib/validation";

interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  ADMIN_PASSWORD?: string;
}

class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

function json(data: unknown, status = 200, cache = "no-store"): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": cache,
      "x-content-type-options": "nosniff",
    },
  });
}

async function readJson(request: Request, maxLength = 50_000): Promise<Record<string, unknown>> {
  const text = await request.text();
  if (text.length > maxLength) throw new HttpError(413, "That request is too large.");
  try {
    const data: unknown = JSON.parse(text);
    if (data && typeof data === "object" && !Array.isArray(data)) return data as Record<string, unknown>;
  } catch {
    /* fall through */
  }
  throw new HttpError(400, "Please send valid JSON.");
}

const str = (value: unknown, max: number): string | undefined => {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, max) : undefined;
};

/* ── Rate limits (per visitor IP, fixed window) ─────────────────────────── */

async function allow(env: Env, request: Request, bucket: string, limit: number, windowSeconds: number): Promise<boolean> {
  const ip = request.headers.get("cf-connecting-ip") ?? "local";
  const now = Math.floor(Date.now() / 1000);
  const row = await env.DB.prepare(
    `INSERT INTO rate_limits (key, count, window_start) VALUES (?1, 1, ?2)
     ON CONFLICT (key) DO UPDATE SET
       count = CASE WHEN window_start <= ?2 - ?3 THEN 1 ELSE count + 1 END,
       window_start = CASE WHEN window_start <= ?2 - ?3 THEN ?2 ELSE window_start END
     RETURNING count`,
  )
    .bind(`${bucket}:${ip}`, now, windowSeconds)
    .first<{ count: number }>();
  return (row?.count ?? 0) <= limit;
}

/* ── Settings ───────────────────────────────────────────────────────────── */

async function getSetting<T>(env: Env, key: string, fallback: T): Promise<T> {
  const row = await env.DB.prepare("SELECT value FROM settings WHERE key = ?").bind(key).first<{ value: string }>();
  if (!row) return fallback;
  try {
    return JSON.parse(row.value) as T;
  } catch {
    return fallback;
  }
}

async function putSetting(env: Env, key: string, value: unknown) {
  await env.DB.prepare("INSERT INTO settings (key, value) VALUES (?1, ?2) ON CONFLICT (key) DO UPDATE SET value = ?2")
    .bind(key, JSON.stringify(value))
    .run();
}

const getPrices = (env: Env) => getSetting<PriceOverrides>(env, "prices", {});
const getCoupons = (env: Env) => getSetting<Coupon[]>(env, "coupons", []);
const getSmallCakeDelivery = (env: Env) => getSetting<number>(env, "smallCakeDelivery", 0);

async function getCatalog(env: Env): Promise<CatalogChanges> {
  const catalog = await getSetting<Partial<CatalogChanges>>(env, "catalog", NO_CATALOG_CHANGES);
  return { edits: catalog.edits ?? {}, added: catalog.added ?? [] };
}

async function findCoupon(env: Env, code: string): Promise<Coupon | null> {
  const wanted = normaliseCouponCode(code);
  if (!COUPON_CODE_PATTERN.test(wanted)) return null;
  return (await getCoupons(env)).find((coupon) => coupon.active && coupon.code === wanted) ?? null;
}

/* ── Public endpoints ───────────────────────────────────────────────────── */

async function getConfig(env: Env) {
  const [prices, coupons, catalog, smallCakeDelivery] = await Promise.all([
    getPrices(env),
    getCoupons(env),
    getCatalog(env),
    getSmallCakeDelivery(env),
  ]);
  const shown = coupons.filter((coupon) => coupon.active && coupon.showOnSite).map(toPublicCoupon);
  return json({ prices, coupons: shown, catalog, smallCakeDelivery }, 200, "public, max-age=15");
}

/* ── Product photos ─────────────────────────────────────────────────────── */

const MAX_IMAGE_BYTES = 1_000_000;

function imageType(bytes: Uint8Array): string | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));
  if (bytes.length > 12 && ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  return null;
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let index = 0; index < bytes.length; index += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
  }
  return btoa(binary);
}

async function uploadImage(request: Request, env: Env) {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_IMAGE_BYTES) throw new HttpError(413, "That photo is too large. Please choose a smaller one.");
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length > MAX_IMAGE_BYTES) throw new HttpError(413, "That photo is too large. Please choose a smaller one.");
  const mime = imageType(bytes);
  if (!mime) throw new HttpError(415, "Please upload a JPG, PNG or WebP photo.");
  const id = Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) => byte.toString(16).padStart(2, "0")).join("");
  await env.DB.prepare("INSERT INTO images (id, mime, data, created_at) VALUES (?1, ?2, ?3, ?4)")
    .bind(id, mime, toBase64(bytes), new Date().toISOString())
    .run();
  return json({ url: `/api/images/${id}` }, 201);
}

async function serveImage(request: Request, env: Env, ctx: ExecutionContext, id: string) {
  if (!/^[a-f0-9]{16}$/.test(id)) throw new HttpError(404, "Not found.");
  // Photos never change (a new photo gets a new id), so they are cached for good.
  const cache = caches.default;
  const cached = await cache.match(request);
  if (cached) return cached;
  const row = await env.DB.prepare("SELECT mime, data FROM images WHERE id = ?").bind(id).first<{ mime: string; data: string }>();
  if (!row) throw new HttpError(404, "Not found.");
  const binary = atob(row.data);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  const response = new Response(bytes, {
    headers: {
      "content-type": row.mime,
      "cache-control": "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
    },
  });
  ctx.waitUntil(cache.put(request, response.clone()));
  return response;
}

async function checkCoupon(request: Request, env: Env) {
  if (!(await allow(env, request, "coupon", 20, 600))) throw new HttpError(429, "Too many tries. Please wait a few minutes.");
  const body = await readJson(request);
  const coupon = await findCoupon(env, String(body.code ?? ""));
  if (!coupon) throw new HttpError(404, "This promo code isn't valid.");
  return json({ coupon: toPublicCoupon(coupon) });
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^\d{2}:\d{2}$/;
const CLIENT_REF = /^[A-Za-z0-9_-]{8,64}$/;

function parseOrder(body: Record<string, unknown>, catalog: CatalogChanges): OrderRequest {
  const fail = (message: string): never => {
    throw new HttpError(400, message);
  };
  const clientRef = typeof body.clientRef === "string" && CLIENT_REF.test(body.clientRef) ? body.clientRef : fail("Missing order reference.");
  const name = str(body.name, 60) ?? "";
  const nameError = validateName(name);
  if (nameError) fail(nameError);
  const phone = normaliseIndianMobile(String(body.phone ?? "")) ?? fail("Enter a valid 10-digit Indian mobile number.");
  const method: FulfilmentMethod = body.method === "pickup" ? "pickup" : body.method === "delivery" ? "delivery" : fail("Choose delivery or pickup.");
  const address = str(body.address, 300);
  if (method === "delivery" && (!address || address.length < 10)) fail("Please enter your delivery address.");
  // Pickup orders are collected only from the Sutahatti Chauraha outlet.
  const pickupOutlet = pickupOutletText();
  const date = typeof body.date === "string" && DATE.test(body.date) ? body.date : fail("Please choose a date.");
  const time = typeof body.time === "string" && TIME.test(body.time) ? body.time : fail("Please choose a time.");

  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 30) fail("Your cart is empty.");
  const items: OrderRequestItem[] = (body.items as unknown[]).map((raw) => {
    const item = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
    const slug = String(item.slug ?? "");
    const variantId = String(item.variantId ?? "");
    const product = findLiveProduct(catalog, slug);
    if (!product || product.hidden || !product.variants.some((variant) => variant.id === variantId)) {
      fail("An item in your cart is no longer available. Please remove it and try again.");
    }
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) fail("Please check the quantities in your cart.");
    const message = str(item.message, 40);
    return { slug, variantId, quantity, ...(message ? { message } : {}) };
  });

  const fallbackNo = typeof body.fallbackNo === "string" && FALLBACK_ORDER_PATTERN.test(body.fallbackNo) ? body.fallbackNo : undefined;
  const placedAt = typeof body.placedAt === "string" && !Number.isNaN(Date.parse(body.placedAt)) ? body.placedAt : undefined;

  return {
    clientRef,
    name: name.replace(/\s+/g, " "),
    phone,
    method,
    ...(method === "delivery" ? { address, landmark: str(body.landmark, 120) } : { pickupOutlet }),
    date,
    time,
    notes: str(body.notes, 300),
    items,
    coupon: str(body.coupon, 30),
    fallbackNo,
    placedAt,
  };
}

async function createOrder(request: Request, env: Env) {
  if (!(await allow(env, request, "order", 30, 600))) throw new HttpError(429, "Too many orders from this device. Please wait a few minutes.");
  const [catalog, prices, smallCakeDelivery] = await Promise.all([getCatalog(env), getPrices(env), getSmallCakeDelivery(env)]);
  const order = parseOrder(await readJson(request), catalog);

  // Prices come from the catalogue and the admin's changes, never from the browser.
  const items = priceItems(order.items, prices, catalog);
  let coupon: PublicCoupon | null = null;
  let couponError: string | undefined;
  if (order.coupon) {
    const found = await findCoupon(env, order.coupon);
    if (!found) couponError = `${normaliseCouponCode(order.coupon)} isn't valid any more, so it wasn't applied.`;
    else {
      const problem = couponProblem(found, order.method);
      if (problem) couponError = problem;
      else coupon = toPublicCoupon(found);
    }
  }
  const { subtotal, discount, deliveryCharged, deliveryCharge, total } = orderTotals(items, coupon, order.method, smallCakeDelivery);

  const now = new Date().toISOString();
  // A late catch-up keeps the time the order was really sent (within the last 60 days).
  const createdAt =
    order.fallbackNo && order.placedAt && Date.now() - Date.parse(order.placedAt) < 60 * 86_400_000 && Date.parse(order.placedAt) <= Date.now()
      ? new Date(order.placedAt).toISOString()
      : now;
  const details = [
    order.name,
    order.phone,
    order.method,
    order.address ?? null,
    order.landmark ?? null,
    order.pickupOutlet ?? null,
    order.date,
    order.time,
    order.notes ?? null,
    JSON.stringify(items),
    subtotal,
    discount,
    total,
    coupon?.code ?? null,
    coupon?.percent ?? null,
    deliveryCharge,
  ];

  const existing = await env.DB.prepare("SELECT order_no FROM orders WHERE client_ref = ?")
    .bind(order.clientRef)
    .first<{ order_no: string }>();

  let orderNo: string;
  if (existing) {
    // Sent again after editing: same order, same number, new details.
    await env.DB.prepare(
      `UPDATE orders SET name = ?1, phone = ?2, method = ?3, address = ?4, landmark = ?5, pickup_outlet = ?6, date = ?7,
         time = ?8, notes = ?9, items = ?10, subtotal = ?11, discount = ?12, total = ?13, coupon_code = ?14,
         coupon_percent = ?15, delivery_charge = ?16, updated_at = ?17
       WHERE client_ref = ?18`,
    )
      .bind(...details, now, order.clientRef)
      .run();
    orderNo = existing.order_no;
  } else if (order.fallbackNo) {
    await env.DB.prepare(
      `INSERT OR IGNORE INTO orders (name, phone, method, address, landmark, pickup_outlet, date, time, notes, items, subtotal,
         discount, total, coupon_code, coupon_percent, delivery_charge, order_no, seq, client_ref, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, NULL, ?18, ?19, ?20)`,
    )
      .bind(...details, order.fallbackNo, order.clientRef, createdAt, now)
      .run();
    orderNo = order.fallbackNo;
  } else {
    // Take the next number and save the order in one transaction, so two
    // customers ordering at the same moment never get the same number.
    try {
      await env.DB.batch([
        env.DB.prepare(
          `INSERT INTO orders (name, phone, method, address, landmark, pickup_outlet, date, time, notes, items, subtotal,
             discount, total, coupon_code, coupon_percent, delivery_charge, order_no, seq, client_ref, created_at, updated_at)
           SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17 || (value + 1), value + 1, ?18, ?19, ?20
           FROM counters WHERE name = 'order'`,
        ).bind(...details, ORDER_PREFIX, order.clientRef, createdAt, now),
        env.DB.prepare("UPDATE counters SET value = value + 1 WHERE name = 'order'"),
      ]);
    } catch (error) {
      // The same checkout was sent twice at once: the other request saved it.
      if (!String(error).includes("UNIQUE")) throw error;
    }
    const saved = await env.DB.prepare("SELECT order_no FROM orders WHERE client_ref = ?")
      .bind(order.clientRef)
      .first<{ order_no: string }>();
    if (!saved) throw new Error("Order was not saved");
    orderNo = saved.order_no;
  }

  const response: OrderResponse = {
    orderNo,
    items,
    subtotal,
    discount,
    deliveryCharged,
    deliveryCharge,
    total,
    coupon,
    ...(couponError ? { couponError } : {}),
  };
  return json(response, existing ? 200 : 201);
}

/* ── Admin: sign-in ─────────────────────────────────────────────────────── */

const encoder = new TextEncoder();
const TOKEN_HOURS = 24 * 7;

const toBase64Url = (bytes: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

function fromBase64Url(text: string): Uint8Array {
  const binary = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

/** Tokens are signed with the password, so changing the password signs everyone out. */
const signingKey = (password: string) =>
  crypto.subtle.importKey("raw", encoder.encode(`mcw-admin-v1:${password}`), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);

async function login(request: Request, env: Env) {
  const password = env.ADMIN_PASSWORD;
  if (!password) throw new HttpError(503, "Admin is not set up yet.");
  if (!(await allow(env, request, "login", 10, 900))) throw new HttpError(429, "Too many tries. Please wait 15 minutes.");
  const body = await readJson(request);
  const given = typeof body.password === "string" ? body.password : "";
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(given)),
    crypto.subtle.digest("SHA-256", encoder.encode(password)),
  ]);
  if (!crypto.subtle.timingSafeEqual(a, b)) throw new HttpError(401, "Wrong password.");
  const expiresAt = Date.now() + TOKEN_HOURS * 3_600_000;
  const payload = toBase64Url(encoder.encode(JSON.stringify({ exp: expiresAt })));
  const signature = await crypto.subtle.sign("HMAC", await signingKey(password), encoder.encode(payload));
  return json({ token: `${payload}.${toBase64Url(signature)}`, expiresAt });
}

async function requireAdmin(request: Request, env: Env) {
  const password = env.ADMIN_PASSWORD;
  if (!password) throw new HttpError(503, "Admin is not set up yet.");
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  const [payload, signature] = token.split(".");
  if (payload && signature) {
    try {
      const valid = await crypto.subtle.verify("HMAC", await signingKey(password), fromBase64Url(signature), encoder.encode(payload));
      const { exp } = JSON.parse(new TextDecoder().decode(fromBase64Url(payload))) as { exp?: number };
      if (valid && typeof exp === "number" && exp > Date.now()) return;
    } catch {
      /* fall through */
    }
  }
  throw new HttpError(401, "Please sign in again.");
}

/* ── Admin: orders and customers ────────────────────────────────────────── */

interface OrderRow {
  order_no: string;
  created_at: string;
  name: string;
  phone: string;
  method: FulfilmentMethod;
  address: string | null;
  landmark: string | null;
  pickup_outlet: string | null;
  date: string;
  time: string;
  notes: string | null;
  items: string;
  subtotal: number;
  discount: number;
  total: number;
  coupon_code: string | null;
  coupon_percent: number | null;
  delivery_charge: number | null;
  status: OrderStatus;
}

function toAdminOrder(row: OrderRow): AdminOrder {
  let items: PricedItem[] = [];
  try {
    items = JSON.parse(row.items) as PricedItem[];
  } catch {
    items = [];
  }
  return {
    orderNo: row.order_no,
    createdAt: row.created_at,
    name: row.name,
    phone: row.phone,
    method: row.method,
    ...(row.address ? { address: row.address } : {}),
    ...(row.landmark ? { landmark: row.landmark } : {}),
    ...(row.pickup_outlet ? { pickupOutlet: row.pickup_outlet } : {}),
    date: row.date,
    time: row.time,
    ...(row.notes ? { notes: row.notes } : {}),
    items,
    subtotal: row.subtotal,
    discount: row.discount,
    deliveryCharged: row.method === "delivery" && items.some((item) => item.noOffers),
    deliveryCharge: row.delivery_charge ?? 0,
    total: row.total,
    ...(row.coupon_code ? { couponCode: row.coupon_code, couponPercent: row.coupon_percent ?? undefined } : {}),
    status: row.status,
  };
}

/** Midnight in India today, as an ISO timestamp. */
function startOfTodayInIndia(): string {
  const offset = 330 * 60_000;
  const india = new Date(Date.now() + offset);
  return new Date(Date.UTC(india.getUTCFullYear(), india.getUTCMonth(), india.getUTCDate()) - offset).toISOString();
}

const likePattern = (text: string) => `%${text.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;

/** Digits to look for in phone numbers, when the search looks like a phone number. */
function phoneDigits(q: string): string {
  if (!/^[\d\s+()-]+$/.test(q)) return "";
  const digits = q.replace(/\D/g, "");
  return digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
}

async function listOrders(url: URL, env: Env) {
  const q = (url.searchParams.get("q") ?? "").trim().slice(0, 60);
  const status = url.searchParams.get("status") ?? "";
  const statusFilter = ORDER_STATUSES.includes(status as OrderStatus) ? status : "";
  const limit = Math.min(500, Math.max(1, Number(url.searchParams.get("limit")) || 30));
  const offset = Math.max(0, Number(url.searchParams.get("offset")) || 0);
  const like = likePattern(q);
  const digits = phoneDigits(q);

  const [orders, stats] = await Promise.all([
    env.DB.prepare(
      `SELECT * FROM orders
       WHERE (?1 = '' OR order_no LIKE ?2 ESCAPE '\\' OR name LIKE ?2 ESCAPE '\\' OR (?3 != '' AND phone LIKE ?4))
         AND (?5 = '' OR status = ?5)
       ORDER BY created_at DESC LIMIT ?6 OFFSET ?7`,
    )
      .bind(q, like, digits, `%${digits}%`, statusFilter, limit + 1, offset)
      .all<OrderRow>(),
    env.DB.prepare(
      `SELECT
         COALESCE(SUM(CASE WHEN created_at >= ?1 THEN 1 ELSE 0 END), 0) AS todayCount,
         COALESCE(SUM(CASE WHEN created_at >= ?1 AND status != 'cancelled' THEN total ELSE 0 END), 0) AS todayTotal,
         COALESCE(SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END), 0) AS newCount,
         COUNT(*) AS allCount,
         COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total ELSE 0 END), 0) AS allTotal
       FROM orders`,
    )
      .bind(startOfTodayInIndia())
      .first<AdminStats>(),
  ]);

  const rows = orders.results ?? [];
  return json({
    orders: rows.slice(0, limit).map(toAdminOrder),
    hasMore: rows.length > limit,
    stats: stats ?? { todayCount: 0, todayTotal: 0, newCount: 0, allCount: 0, allTotal: 0 },
  });
}

async function updateOrderStatus(request: Request, env: Env, orderNo: string) {
  const body = await readJson(request);
  const status = String(body.status ?? "") as OrderStatus;
  if (!ORDER_STATUSES.includes(status)) throw new HttpError(400, "Unknown status.");
  const result = await env.DB.prepare("UPDATE orders SET status = ?1, updated_at = ?2 WHERE order_no = ?3")
    .bind(status, new Date().toISOString(), orderNo)
    .run();
  if (!result.meta.changes) throw new HttpError(404, "Order not found.");
  return json({ orderNo, status });
}

async function listCustomers(url: URL, env: Env) {
  const q = (url.searchParams.get("q") ?? "").trim().slice(0, 60);
  const digits = phoneDigits(q);
  const { results } = await env.DB.prepare(
    `SELECT phone,
       (SELECT name FROM orders latest WHERE latest.phone = o.phone ORDER BY created_at DESC LIMIT 1) AS name,
       COUNT(*) AS orders,
       COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total ELSE 0 END), 0) AS total,
       MAX(created_at) AS lastAt
     FROM orders o
     WHERE (?1 = '' OR name LIKE ?2 ESCAPE '\\' OR (?3 != '' AND phone LIKE ?4))
     GROUP BY phone
     ORDER BY lastAt DESC
     LIMIT 300`,
  )
    .bind(q, likePattern(q), digits, `%${digits}%`)
    .all<AdminCustomer>();
  return json({ customers: results ?? [] });
}

/* ── Admin: prices, promo codes, numbering ──────────────────────────────── */

async function lastSequence(env: Env): Promise<number | null> {
  const row = await env.DB.prepare("SELECT MAX(seq) AS last FROM orders").first<{ last: number | null }>();
  return row?.last ?? null;
}

async function getSettings(env: Env) {
  const [prices, catalog, smallCakeDelivery, coupons, counter, last] = await Promise.all([
    getPrices(env),
    getCatalog(env),
    getSmallCakeDelivery(env),
    getCoupons(env),
    env.DB.prepare("SELECT value FROM counters WHERE name = 'order'").first<{ value: number }>(),
    lastSequence(env),
  ]);
  const settings: AdminSettings = {
    prices,
    catalog,
    smallCakeDelivery,
    coupons,
    nextOrderNumber: (counter?.value ?? 499) + 1,
    lastOrderNumber: last,
  };
  return json(settings);
}

function parsePrices(input: unknown): PriceOverrides {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new HttpError(400, "Send prices as an object.");
  const prices: PriceOverrides = {};
  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    const [slug = "", variantId = ""] = key.split("::");
    const variant = getProduct(slug)?.variants.find((entry) => entry.id === variantId);
    // A product or size that is no longer on the menu: drop its old price.
    if (!variant || priceKey(slug, variantId) !== key) continue;
    const price = Number(value);
    if (!Number.isInteger(price) || price < MIN_PRICE || price > MAX_PRICE) {
      throw new HttpError(400, `Price for ${key} must be a whole number from ${MIN_PRICE} to ${MAX_PRICE}.`);
    }
    // Same as the catalogue price: nothing to store.
    if (price !== variant.price) prices[key] = price;
  }
  return prices;
}

/** One line of text: spaces tidied, at most `max` characters. */
const line = (value: unknown, max: number): string | undefined => str(typeof value === "string" ? value.replace(/\s+/g, " ") : value, max);

function parseImage(value: unknown, what: string): string | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string" || !IMAGE_URL_PATTERN.test(value)) throw new HttpError(400, `${what}: the photo isn't valid. Please upload it again.`);
  return value;
}

function parseCatalog(input: unknown): CatalogChanges {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const rawEdits = raw.edits && typeof raw.edits === "object" && !Array.isArray(raw.edits) ? (raw.edits as Record<string, unknown>) : {};
  const edits: Record<string, ProductEdit> = {};
  for (const [slug, value] of Object.entries(rawEdits)) {
    const product = getProduct(slug);
    // No longer on the menu: drop its old changes.
    if (!product) continue;
    const item = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
    const name = line(item.name, MAX_NAME_LENGTH);
    if (name !== undefined && name.length < 2) throw new HttpError(400, `${product.name}: the name is too short.`);
    const description = line(item.description, MAX_DESCRIPTION_LENGTH);
    const image = parseImage(item.image, product.name);
    const edit: ProductEdit = {
      ...(name && name !== product.name ? { name } : {}),
      ...(description && description !== product.details && description !== product.description ? { description } : {}),
      ...(image ? { image } : {}),
      ...(item.hidden === true ? { hidden: true } : {}),
    };
    if (Object.keys(edit).length > 0) edits[slug] = edit;
  }

  if (raw.added !== undefined && !Array.isArray(raw.added)) throw new HttpError(400, "Send new products as a list.");
  const rawAdded = (raw.added as unknown[] | undefined) ?? [];
  if (rawAdded.length > MAX_ADDED_PRODUCTS) throw new HttpError(400, `You can add up to ${MAX_ADDED_PRODUCTS} products.`);
  const slugs = new Set<string>();
  const added: AddedProduct[] = rawAdded.map((value) => {
    const item = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
    const name = line(item.name, MAX_NAME_LENGTH) ?? "";
    if (name.length < 2) throw new HttpError(400, "Every new product needs a name.");
    const slug = typeof item.slug === "string" ? item.slug : "";
    if (!SLUG_PATTERN.test(slug) || slug.length > 60) throw new HttpError(400, `${name}: the web address isn't valid.`);
    if (getProduct(slug) || slugs.has(slug) || renamedProducts[slug] || RESERVED_SLUGS.includes(slug)) throw new HttpError(400, `${name}: another product already uses this web address.`);
    slugs.add(slug);
    if (!isCategoryId(item.category)) throw new HttpError(400, `${name}: please choose a category.`);
    if (!Array.isArray(item.variants) || item.variants.length < 1 || item.variants.length > MAX_VARIANTS) {
      throw new HttpError(400, `${name}: add 1 to ${MAX_VARIANTS} sizes with prices.`);
    }
    const ids = new Set<string>();
    const variants = (item.variants as unknown[]).map((entry) => {
      const variant = (entry && typeof entry === "object" ? entry : {}) as Record<string, unknown>;
      const id = typeof variant.id === "string" ? variant.id : "";
      if (!VARIANT_ID_PATTERN.test(id) || ids.has(id)) throw new HttpError(400, `${name}: a size isn't valid. Please add it again.`);
      ids.add(id);
      const label = line(variant.label, MAX_VARIANT_LABEL_LENGTH);
      if (!label) throw new HttpError(400, `${name}: every size needs a name, like "½ kg" or "1 piece".`);
      const price = Number(variant.price);
      if (!Number.isInteger(price) || price < MIN_PRICE || price > MAX_PRICE) {
        throw new HttpError(400, `${name} (${label}): enter a whole rupee price from ${MIN_PRICE} to ${MAX_PRICE}.`);
      }
      return { id, label, price };
    });
    const image = parseImage(item.image, name);
    return {
      slug,
      name,
      description: line(item.description, MAX_DESCRIPTION_LENGTH) ?? "",
      category: item.category,
      variants,
      ...(image ? { image } : {}),
      ...(item.hidden === true ? { hidden: true } : {}),
    };
  });
  return { edits, added };
}

async function saveCatalog(request: Request, env: Env) {
  const body = await readJson(request, 1_000_000);
  const prices = parsePrices(body.prices);
  const catalog = parseCatalog(body.catalog);
  await env.DB.batch([
    env.DB.prepare("INSERT INTO settings (key, value) VALUES ('prices', ?1) ON CONFLICT (key) DO UPDATE SET value = ?1").bind(
      JSON.stringify(prices),
    ),
    env.DB.prepare("INSERT INTO settings (key, value) VALUES ('catalog', ?1) ON CONFLICT (key) DO UPDATE SET value = ?1").bind(
      JSON.stringify(catalog),
    ),
  ]);
  // Photos no product uses any more (replaced or abandoned uploads), a day after upload.
  const used = [...Object.values(catalog.edits), ...catalog.added].flatMap((item) => (item.image ? [item.image.split("/").pop()] : []));
  await env.DB.prepare("DELETE FROM images WHERE created_at < ?1 AND id NOT IN (SELECT value FROM json_each(?2))")
    .bind(new Date(Date.now() - 86_400_000).toISOString(), JSON.stringify(used))
    .run();
  return json({ prices, catalog });
}

async function saveDelivery(request: Request, env: Env) {
  const body = await readJson(request);
  const charge = Number(body.smallCakeDelivery);
  if (!Number.isInteger(charge) || charge < 0 || charge > MAX_DELIVERY_CHARGE) {
    throw new HttpError(400, `Enter a whole rupee amount from 0 to ${MAX_DELIVERY_CHARGE}.`);
  }
  await putSetting(env, "smallCakeDelivery", charge);
  return json({ smallCakeDelivery: charge });
}

async function saveCoupons(request: Request, env: Env) {
  const body = await readJson(request);
  if (!Array.isArray(body.coupons) || body.coupons.length > 50) throw new HttpError(400, "Send up to 50 promo codes.");
  const seen = new Set<string>();
  const coupons: Coupon[] = (body.coupons as unknown[]).map((raw) => {
    const item = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
    const code = normaliseCouponCode(String(item.code ?? ""));
    if (!COUPON_CODE_PATTERN.test(code)) throw new HttpError(400, `"${code || "(empty)"}": use 3–20 letters or numbers, no spaces.`);
    if (seen.has(code)) throw new HttpError(400, `${code} is listed twice.`);
    seen.add(code);
    const percent = Number(item.percent);
    if (!Number.isInteger(percent) || percent < 1 || percent > MAX_COUPON_PERCENT) {
      throw new HttpError(400, `${code}: discount must be a whole number from 1 to ${MAX_COUPON_PERCENT}%.`);
    }
    return {
      code,
      percent,
      pickupOnly: item.pickupOnly === true,
      active: item.active === true,
      showOnSite: item.showOnSite === true,
    };
  });
  await putSetting(env, "coupons", coupons);
  return json({ coupons });
}

async function saveOrderNumber(request: Request, env: Env) {
  const body = await readJson(request);
  const next = Number(body.next);
  if (!Number.isInteger(next) || next < 1 || next > 99_999_999) throw new HttpError(400, "Enter a whole number.");
  const last = await lastSequence(env);
  if (last !== null && next <= last) {
    throw new HttpError(400, `The next number must be higher than the last order, ${ORDER_PREFIX}${last}.`);
  }
  await env.DB.prepare("INSERT INTO counters (name, value) VALUES ('order', ?1) ON CONFLICT (name) DO UPDATE SET value = ?1")
    .bind(next - 1)
    .run();
  return json({ nextOrderNumber: next });
}

/* ── Router ─────────────────────────────────────────────────────────────── */

async function route(request: Request, env: Env, ctx: ExecutionContext, url: URL): Promise<Response> {
  const { pathname } = url;
  const method = request.method;

  if (pathname === "/api/config" && method === "GET") return getConfig(env);
  const imageMatch = /^\/api\/images\/([^/]+)$/.exec(pathname);
  if (imageMatch && (method === "GET" || method === "HEAD")) return serveImage(request, env, ctx, imageMatch[1] ?? "");
  if (pathname === "/api/coupons/check" && method === "POST") return checkCoupon(request, env);
  if (pathname === "/api/orders" && method === "POST") return createOrder(request, env);
  if (pathname === "/api/admin/login" && method === "POST") return login(request, env);

  if (pathname.startsWith("/api/admin/")) {
    await requireAdmin(request, env);
    if (pathname === "/api/admin/orders" && method === "GET") return listOrders(url, env);
    const statusMatch = /^\/api\/admin\/orders\/([^/]+)$/.exec(pathname);
    if (statusMatch && method === "PATCH") return updateOrderStatus(request, env, decodeURIComponent(statusMatch[1] ?? ""));
    if (pathname === "/api/admin/customers" && method === "GET") return listCustomers(url, env);
    if (pathname === "/api/admin/settings" && method === "GET") return getSettings(env);
    if (pathname === "/api/admin/catalog" && method === "PUT") return saveCatalog(request, env);
    if (pathname === "/api/admin/images" && method === "POST") return uploadImage(request, env);
    if (pathname === "/api/admin/coupons" && method === "PUT") return saveCoupons(request, env);
    if (pathname === "/api/admin/delivery" && method === "PUT") return saveDelivery(request, env);
    if (pathname === "/api/admin/order-number" && method === "PUT") return saveOrderNumber(request, env);
  }

  throw new HttpError(404, "Not found.");
}

/* ── Product pages ──────────────────────────────────────────────────────── */

async function productPage(request: Request, env: Env, url: URL): Promise<Response> {
  const slug = decodeURIComponent(url.pathname.slice("/products/".length)).replace(/\/$/, "");
  const renamed = renamedProducts[slug];
  if (renamed) return Response.redirect(new URL(`/products/${renamed}${url.search}`, url).toString(), 301);

  const page = await env.ASSETS.fetch(request);
  if (page.status !== 404 || !SLUG_PATTERN.test(slug) || (request.method !== "GET" && request.method !== "HEAD")) return page;
  try {
    const catalog = await getCatalog(env);
    if (!catalog.added.some((item) => item.slug === slug)) return page;
  } catch (error) {
    console.error(error);
    return page;
  }
  // A product added on the admin page: the page that shows it in the browser.
  const shell = await env.ASSETS.fetch(new Request(new URL("/products/view", url), { method: request.method }));
  if (!shell.ok) return page;
  return new Response(shell.body, { status: 200, headers: shell.headers });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/products/")) return productPage(request, env, url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    try {
      return await route(request, env, ctx, url);
    } catch (error) {
      if (error instanceof HttpError) return json({ error: error.message }, error.status);
      console.error(error);
      return json({ error: "Something went wrong. Please try again." }, 500);
    }
  },
} satisfies ExportedHandler<Env>;
