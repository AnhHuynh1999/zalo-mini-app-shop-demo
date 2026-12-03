// Kiểm tra và tính tiền đơn hàng. Tách riêng để test được mà không cần chạy server.
import { readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

const catalogUrl = new URL("../src/data/catalog.json", import.meta.url);
export const catalog = JSON.parse(readFileSync(catalogUrl, "utf8"));

const MAX_LINES = 30;
const MAX_QUANTITY = 20;

// Giống src/lib/phone.ts. Giữ hai bản vì server chạy Node thuần, không build TypeScript.
export function normalizePhone(input) {
  if (typeof input !== "string") return null;
  let digits = input.replace(/[\s.\-()]/g, "");
  if (digits.startsWith("+84")) digits = "0" + digits.slice(3);
  else if (digits.startsWith("84") && digits.length === 11) digits = "0" + digits.slice(2);
  return /^0\d{9}$/.test(digits) ? digits : null;
}

const cleanText = (value, max) =>
  typeof value === "string" ? value.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max) : "";

/**
 * Kiểm tra đơn từ app gửi lên. Không tin giá ở client: tiền tính lại từ catalog.
 * Trả về { ok: true, order } hoặc { ok: false, error }.
 */
export function validateOrder(body, shop = catalog) {
  if (!body || typeof body !== "object") return { ok: false, error: "Dữ liệu đơn không hợp lệ" };
  const { lines } = body;
  if (!Array.isArray(lines) || lines.length === 0) return { ok: false, error: "Giỏ hàng trống" };
  if (lines.length > MAX_LINES) return { ok: false, error: "Đơn có quá nhiều dòng" };

  const items = [];
  let total = 0;
  for (const line of lines) {
    const product = shop.products.find((p) => p.id === line?.productId);
    if (!product) return { ok: false, error: "Có sản phẩm không còn bán" };
    const quantity = Number(line.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      return { ok: false, error: `Số lượng ${product.name} không hợp lệ` };
    }
    if (product.sizes.length > 0 && !product.sizes.includes(line.size)) {
      return { ok: false, error: `Chưa chọn đúng size cho ${product.name}` };
    }
    if (product.colors.length > 0 && !product.colors.includes(line.color)) {
      return { ok: false, error: `Chưa chọn đúng màu cho ${product.name}` };
    }
    const giftWrap = line.giftWrap === true;
    const unit = (product.salePrice ?? product.price) + (giftWrap ? shop.shop.giftWrapPrice : 0);
    total += unit * quantity;
    items.push({
      productId: product.id,
      name: product.name,
      size: product.sizes.length ? line.size : "",
      color: product.colors.length ? line.color : "",
      giftWrap,
      quantity,
      unitPrice: unit,
    });
  }

  const phone = normalizePhone(body.phone);
  if (!phone) return { ok: false, error: "Số điện thoại chưa đúng" };
  const address = cleanText(body.address, 300);
  if (address.length < 8) return { ok: false, error: "Địa chỉ nhận hàng chưa đủ" };
  const note = cleanText(body.note, 500);

  return { ok: true, order: { items, total, phone, address, note } };
}

export function newOrderId(now = new Date()) {
  const ymd = now.toISOString().slice(2, 10).replace(/-/g, "");
  return `${ymd}-${randomBytes(3).toString("hex").toUpperCase()}`;
}
