import React, { useEffect, useState } from "react";
import { Button, Sheet, Text, useSnackbar } from "zmp-ui";
import { catalog, Product } from "../lib/catalog";
import { linePrice, vnd } from "../lib/price";
import { useCart } from "../lib/cart";
import { Stepper } from "./Stepper";

interface Props {
  product: Product | null;
  onClose: () => void;
}

export function ProductSheet({ product, onClose }: Props) {
  const { add } = useCart();
  const { openSnackbar } = useSnackbar();
  const [size, setSize] = useState<string>();
  const [color, setColor] = useState<string>();
  const [giftWrap, setGiftWrap] = useState(false);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    // Mỗi lần mở sản phẩm mới thì bắt khách chọn size lại, tránh nhầm size của món trước.
    setSize(undefined);
    setColor(product?.colors.length === 1 ? product.colors[0] : undefined);
    setGiftWrap(false);
    setQuantity(1);
  }, [product?.id]);

  if (!product) return <Sheet visible={false} onClose={onClose} />;

  const needSize = product.sizes.length > 0 && !size;
  const needColor = product.colors.length > 0 && !color;
  const total = linePrice(product, { giftWrap, quantity }, catalog.shop.giftWrapPrice);

  const addToCart = () => {
    if (needSize || needColor) {
      openSnackbar({ type: "warning", text: needSize ? "Bạn chọn size giúp shop nhé" : "Bạn chọn màu giúp shop nhé" });
      return;
    }
    add({ productId: product.id, size, color, giftWrap, quantity });
    openSnackbar({ type: "success", text: "Đã thêm vào giỏ" });
    onClose();
  };

  return (
    <Sheet visible onClose={onClose} autoHeight mask handler swipeToClose>
      <div className="sheet-body">
        <div className="sheet-head">
          <img className="sheet-image" src={product.image} alt={product.name} />
          <div>
            <Text.Title size="small">{product.name}</Text.Title>
            <div className="price-row">
              <span className="price">{vnd(product.salePrice ?? product.price)}</span>
              {product.salePrice && <span className="price-old">{vnd(product.price)}</span>}
            </div>
          </div>
        </div>
        <Text size="small" className="muted">{product.description}</Text>

        {product.sizes.length > 0 && (
          <section>
            <div className="option-title">Size</div>
            <div className="chips">
              {product.sizes.map((s) => (
                <button key={s} type="button" className={`chip ${size === s ? "chip-on" : ""}`} onClick={() => setSize(s)}>{s}</button>
              ))}
            </div>
            <div className="size-guide">Bảng size: {catalog.shop.sizeGuide}</div>
          </section>
        )}

        {product.colors.length > 0 && (
          <section>
            <div className="option-title">Màu</div>
            <div className="chips">
              {product.colors.map((c) => (
                <button key={c} type="button" className={`chip ${color === c ? "chip-on" : ""}`} onClick={() => setColor(c)}>{c}</button>
              ))}
            </div>
          </section>
        )}

        <label className="gift">
          <input type="checkbox" checked={giftWrap} onChange={(e) => setGiftWrap(e.target.checked)} />
          <span>Gói quà kèm thiệp (+{vnd(catalog.shop.giftWrapPrice)})</span>
        </label>

        <div className="sheet-foot">
          <Stepper label="Số lượng" value={quantity} onChange={setQuantity} />
          <Button fullWidth onClick={addToCart}>Thêm vào giỏ · {vnd(total)}</Button>
        </div>
      </div>
    </Sheet>
  );
}
