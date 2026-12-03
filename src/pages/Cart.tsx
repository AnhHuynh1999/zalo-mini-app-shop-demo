import React, { useState } from "react";
import { Button, Header, Input, Page, Text, useSnackbar } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import { useCart } from "../lib/cart";
import { catalog, findProduct } from "../lib/catalog";
import { linePrice, vnd } from "../lib/price";
import { normalizePhone } from "../lib/phone";
import { isDemoMode, requestPhoneFromZalo, submitOrder } from "../lib/zalo";
import { Stepper } from "../components/Stepper";

export function CartPage() {
  const { lines, total, count, setQuantity, clear } = useCart();
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [askingZalo, setAskingZalo] = useState(false);
  const [sending, setSending] = useState(false);

  const fillFromZalo = async () => {
    setAskingZalo(true);
    const number = await requestPhoneFromZalo();
    setAskingZalo(false);
    if (number) setPhone(number);
    else openSnackbar({ type: "info", text: "Chưa lấy được số qua Zalo, bạn gõ giúp shop nhé" });
  };

  const placeOrder = async () => {
    const normalized = normalizePhone(phone);
    if (!address.trim()) return openSnackbar({ type: "warning", text: "Bạn nhập giúp địa chỉ nhận hàng nhé" });
    if (!normalized) return openSnackbar({ type: "warning", text: "Số điện thoại chưa đúng, bạn kiểm tra lại nhé" });
    setSending(true);
    try {
      const result = await submitOrder(
        {
          lines: lines.map(({ productId, size, color, giftWrap, quantity }) => ({ productId, size, color, giftWrap, quantity })),
          phone: normalized,
          address: address.trim(),
          note: note.trim(),
        },
        total,
      );
      clear();
      navigate("/done", { replace: true, state: { ...result, count } });
    } catch (error) {
      openSnackbar({ type: "error", text: (error as Error).message || "Gửi đơn không thành công, bạn thử lại nhé" });
    } finally {
      setSending(false);
    }
  };

  if (lines.length === 0) {
    return (
      <Page className="page with-header">
        <Header title="Giỏ hàng" showBackIcon={false} />
        <div className="empty">
          Giỏ hàng đang trống.
          <Button size="small" variant="secondary" onClick={() => navigate("/")}>Xem hàng</Button>
        </div>
      </Page>
    );
  }

  return (
    <Page className="page cart with-header">
      <Header title="Giỏ hàng" showBackIcon={false} />

      <section className="box">
        {lines.map((line) => {
          const product = findProduct(line.productId);
          if (!product) return null;
          const details = [line.size && `Size ${line.size}`, line.color, line.giftWrap && "Gói quà"].filter(Boolean).join(" · ");
          return (
            <div key={line.key} className="line">
              <img src={product.image} alt="" className="line-image" />
              <div className="line-info">
                <div className="line-name">{product.name}</div>
                {details && <div className="muted small">{details}</div>}
                <div className="line-bottom">
                  <span className="price">{vnd(linePrice(product, line, catalog.shop.giftWrapPrice))}</span>
                  <Stepper label={`Số lượng ${product.name}`} min={0} value={line.quantity} onChange={(q) => setQuantity(line.key, q)} />
                </div>
              </div>
            </div>
          );
        })}
      </section>

      <section className="box form">
        <Text.Title size="small">Thông tin giao hàng</Text.Title>
        <Input.TextArea label="Địa chỉ nhận hàng" placeholder="Số nhà, đường, phường, quận/huyện, tỉnh" value={address} onChange={(e) => setAddress(e.target.value)} />
        <div>
          <Input label="Số điện thoại" type="text" inputMode="tel" placeholder="Ví dụ 0912 345 678" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <button type="button" className="link" onClick={fillFromZalo} disabled={askingZalo}>
            {askingZalo ? "Đang hỏi Zalo..." : "Điền số điện thoại Zalo của tôi"}
          </button>
        </div>
        <Input.TextArea label="Ghi chú cho shop" placeholder="Chiều cao, cân nặng nếu muốn shop tư vấn size..." value={note} onChange={(e) => setNote(e.target.value)} />
        <div className="muted small">
          Số điện thoại và địa chỉ chỉ dùng để shop xác nhận và giao đơn này. Shop nhắn xác nhận phí ship trước khi gửi hàng, bạn thanh toán khi nhận.
        </div>
      </section>

      <div className="checkout">
        <div>
          <div className="muted small">{count} sản phẩm · tạm tính</div>
          <div className="total">{vnd(total)}</div>
        </div>
        <Button onClick={placeOrder} loading={sending} disabled={sending}>Đặt hàng</Button>
      </div>
      {isDemoMode && <div className="demo-note">Bản demo: đơn không được gửi đi.</div>}
    </Page>
  );
}
