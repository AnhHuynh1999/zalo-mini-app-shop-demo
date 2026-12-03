// Server nhỏ cho Mini App của shop. Node 18+, không cần cài thư viện.
//   POST /api/phone   đổi token getPhoneNumber ra số thật (cần secret key của Zalo App)
//   POST /api/orders  kiểm tra đơn, tính lại tiền, ghi vào Google Sheet qua Apps Script
//   GET  /health      kiểm tra server còn sống
// Cấu hình trong server/.env (xem server/.env.example). Không commit file .env.
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { newOrderId, validateOrder } from "./orders.mjs";

loadEnv(new URL("./.env", import.meta.url));

const PORT = Number(process.env.PORT || 8787);
const ZALO_APP_SECRET = process.env.ZALO_APP_SECRET || "";
const SHEET_WEBHOOK_URL = process.env.SHEET_WEBHOOK_URL || "";
const SHEET_SHARED_SECRET = process.env.SHEET_SHARED_SECRET || "";
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
const MAX_BODY = 20 * 1024;

function loadEnv(url) {
  if (!existsSync(url)) return;
  for (const raw of readFileSync(url, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const i = line.indexOf("=");
    if (i < 0) continue;
    const key = line.slice(0, i).trim();
    const value = line.slice(i + 1).trim().replace(/^["']|["']$/g, "");
    if (!(key in process.env)) process.env[key] = value;
  }
}

// Giới hạn đơn giản theo IP để chặn spam: 30 yêu cầu mỗi phút.
const hits = new Map();
function tooMany(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 30;
}

function cors(req, res) {
  const origin = req.headers.origin;
  if (!origin) return true;
  if (ALLOWED_ORIGINS.length === 0 || ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    return true;
  }
  return false;
}

function send(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      // Quá giới hạn thì bỏ phần thừa nhưng vẫn đọc hết, để trả được lỗi 413 cho client.
      if (size <= MAX_BODY) chunks.push(c);
    });
    req.on("end", () => {
      if (size > MAX_BODY) return reject(new Error("too_large"));
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"));
      } catch {
        reject(new Error("bad_json"));
      }
    });
    req.on("error", reject);
  });
}

const maskPhone = (p) => (p ? p.slice(0, 3) + "****" + p.slice(-3) : "");

async function handlePhone(body, res) {
  if (!ZALO_APP_SECRET) return send(res, 503, { error: "Server chưa cấu hình ZALO_APP_SECRET" });
  const { token, accessToken } = body || {};
  if (typeof token !== "string" || typeof accessToken !== "string") return send(res, 400, { error: "Thiếu token" });
  const r = await fetch("https://graph.zalo.me/v2.0/me/info", {
    headers: { access_token: accessToken, code: token, secret_key: ZALO_APP_SECRET },
  });
  const data = await r.json().catch(() => ({}));
  const phone = data?.data?.number;
  if (data?.error !== 0 || !phone) {
    console.warn("Zalo không trả số điện thoại, mã lỗi:", data?.error);
    return send(res, 502, { error: "Không lấy được số điện thoại" });
  }
  // Số dạng 84xxxxxxxxx; app sẽ chuẩn hóa lại.
  return send(res, 200, { phone: String(phone) });
}

async function handleOrder(body, res) {
  const result = validateOrder(body);
  if (!result.ok) return send(res, 400, { error: result.error });
  const orderId = newOrderId();
  const { order } = result;
  if (SHEET_WEBHOOK_URL) {
    const r = await fetch(SHEET_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret: SHEET_SHARED_SECRET, orderId, createdAt: new Date().toISOString(), ...order }),
      redirect: "follow",
    });
    const ok = r.ok && (await r.json().catch(() => ({}))).ok === true;
    if (!ok) {
      console.error("Ghi Google Sheet thất bại, đơn", orderId, "HTTP", r.status);
      return send(res, 502, { error: "Shop chưa nhận được đơn, bạn thử lại sau ít phút nhé" });
    }
  } else {
    console.warn("Chưa cấu hình SHEET_WEBHOOK_URL, đơn chỉ được ghi log:", orderId);
  }
  console.log("Đơn mới", orderId, maskPhone(order.phone), order.total);
  return send(res, 200, { orderId, total: order.total });
}

export const server = createServer(async (req, res) => {
  if (!cors(req, res)) return send(res, 403, { error: "Origin không được phép" });
  if (req.method === "OPTIONS") return res.writeHead(204).end();
  if (req.method === "GET" && req.url === "/health") return send(res, 200, { ok: true });
  if (req.method !== "POST") return send(res, 404, { error: "Không có đường dẫn này" });

  const ip = req.headers["x-forwarded-for"]?.toString().split(",")[0].trim() || req.socket.remoteAddress || "?";
  if (tooMany(ip)) return send(res, 429, { error: "Bạn thao tác hơi nhanh, thử lại sau một phút nhé" });

  let body;
  try {
    body = await readJson(req);
  } catch (e) {
    return send(res, e.message === "too_large" ? 413 : 400, { error: "Dữ liệu gửi lên không hợp lệ" });
  }
  try {
    if (req.url === "/api/phone") return await handlePhone(body, res);
    if (req.url === "/api/orders") return await handleOrder(body, res);
    return send(res, 404, { error: "Không có đường dẫn này" });
  } catch (error) {
    console.error(error);
    return send(res, 500, { error: "Server gặp lỗi, bạn thử lại sau nhé" });
  }
});

if (process.argv[1] && import.meta.url === new URL(process.argv[1], "file://").href) {
  if (ALLOWED_ORIGINS.length === 0) console.warn("ALLOWED_ORIGINS đang trống: chấp nhận mọi origin. Chỉ để vậy khi chạy thử.");
  server.listen(PORT, () => console.log(`Server chạy ở cổng ${PORT}`));
}
