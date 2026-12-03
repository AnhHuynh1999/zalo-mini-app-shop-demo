import { getAccessToken, getPhoneNumber } from "zmp-sdk";
import type { CartLine } from "./price";
import { normalizePhone } from "./phone";

const API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "");

/** Có server thật hay đang chạy chế độ demo. */
export const isDemoMode = !API_URL;

/**
 * Xin số điện thoại qua Zalo. Trả về số đã chuẩn hóa, hoặc null nếu khách từ chối,
 * chạy ngoài Zalo, hoặc chưa cấu hình server (token phải đổi ra số ở server vì cần secret key).
 */
export async function requestPhoneFromZalo(): Promise<string | null> {
  try {
    const { token } = await getPhoneNumber({});
    if (!token || !API_URL) return null;
    const accessToken = await getAccessToken({});
    const res = await fetch(`${API_URL}/api/phone`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, accessToken }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { phone?: string };
    return data.phone ? normalizePhone(data.phone) : null;
  } catch (error) {
    console.warn("Không lấy được số qua Zalo", error);
    return null;
  }
}

export interface OrderInput {
  lines: Pick<CartLine, "productId" | "size" | "color" | "giftWrap" | "quantity">[];
  phone: string;
  address: string;
  note: string;
}

export interface OrderResult {
  orderId: string;
  total: number;
  demo: boolean;
}

/** Gửi đơn lên server của shop. Chế độ demo thì không gửi gì, chỉ trả về mã giả. */
export async function submitOrder(order: OrderInput, clientTotal: number): Promise<OrderResult> {
  if (!API_URL) {
    return { orderId: "DEMO", total: clientTotal, demo: true };
  }
  const res = await fetch(`${API_URL}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(order),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error ?? "Gửi đơn không thành công");
  }
  return { ...(data as { orderId: string; total: number }), demo: false };
}
