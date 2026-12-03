import type { Product } from "./catalog";

export interface CartLine {
  key: string;
  productId: string;
  size?: string;
  color?: string;
  giftWrap: boolean;
  quantity: number;
}

export const unitPrice = (product: Product) =>
  product.salePrice ?? product.price;

export const linePrice = (
  product: Product,
  line: Pick<CartLine, "giftWrap" | "quantity">,
  giftWrapPrice: number,
) => (unitPrice(product) + (line.giftWrap ? giftWrapPrice : 0)) * line.quantity;

const formatter = new Intl.NumberFormat("vi-VN");
export const vnd = (value: number) => `${formatter.format(value)}đ`;

export const lineKey = (
  productId: string,
  size?: string,
  color?: string,
  giftWrap?: boolean,
) => [productId, size ?? "", color ?? "", giftWrap ? "qua" : ""].join("|");
