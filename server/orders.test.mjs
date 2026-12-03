import { test } from "node:test";
import assert from "node:assert/strict";
import { catalog, newOrderId, normalizePhone, validateOrder } from "./orders.mjs";

const base = { phone: "0912 345 678", address: "12 Nguyễn Trãi, Quận 1", note: "" };

test("chuẩn hóa số điện thoại", () => {
  assert.equal(normalizePhone("0912 345 678"), "0912345678");
  assert.equal(normalizePhone("+84912345678"), "0912345678");
  assert.equal(normalizePhone("84912345678"), "0912345678");
  assert.equal(normalizePhone("091234567"), null);
  assert.equal(normalizePhone("abc"), null);
  assert.equal(normalizePhone(undefined), null);
});

test("tính lại tiền từ catalog, không tin giá client", () => {
  const r = validateOrder({ ...base, lines: [
    { productId: "p1", size: "M", color: "Trắng", giftWrap: true, quantity: 2, unitPrice: 1 },
    { productId: "p8", color: "Kem", giftWrap: false, quantity: 1 },
  ] });
  assert.equal(r.ok, true);
  const gift = catalog.shop.giftWrapPrice;
  assert.equal(r.order.total, (129000 + gift) * 2 + 129000);
  assert.equal(r.order.phone, "0912345678");
});

test("từ chối sản phẩm lạ, size sai, số lượng sai", () => {
  assert.equal(validateOrder({ ...base, lines: [{ productId: "x", quantity: 1 }] }).ok, false);
  assert.equal(validateOrder({ ...base, lines: [{ productId: "p1", size: "XXL", color: "Trắng", quantity: 1 }] }).ok, false);
  assert.equal(validateOrder({ ...base, lines: [{ productId: "p1", size: "M", color: "Trắng", quantity: 0 }] }).ok, false);
  assert.equal(validateOrder({ ...base, lines: [{ productId: "p1", size: "M", color: "Trắng", quantity: 1.5 }] }).ok, false);
  assert.equal(validateOrder({ ...base, lines: [{ productId: "p1", size: "M", color: "Tím", quantity: 1 }] }).ok, false);
});

test("từ chối thiếu địa chỉ, sai số, giỏ trống", () => {
  const line = [{ productId: "p2", size: "L", color: "Đen", quantity: 1 }];
  assert.equal(validateOrder({ ...base, address: "  ", lines: line }).ok, false);
  assert.equal(validateOrder({ ...base, phone: "123", lines: line }).ok, false);
  assert.equal(validateOrder({ ...base, lines: [] }).ok, false);
  assert.equal(validateOrder(null).ok, false);
});

test("mã đơn có ngày và phần ngẫu nhiên", () => {
  const id = newOrderId(new Date("2026-10-23T10:00:00Z"));
  assert.match(id, /^261023-[0-9A-F]{6}$/);
});
