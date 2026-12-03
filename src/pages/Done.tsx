import React from "react";
import { Button, Page, Text } from "zmp-ui";
import { useLocation, useNavigate } from "react-router-dom";
import { vnd } from "../lib/price";

interface DoneState {
  orderId: string;
  total: number;
  count: number;
  demo: boolean;
}

export function DonePage() {
  const navigate = useNavigate();
  const state = useLocation().state as DoneState | null;

  return (
    <Page className="page done">
      <div className="done-icon" aria-hidden="true">✓</div>
      <Text.Title>{state ? "Shop đã nhận đơn" : "Chưa có đơn nào"}</Text.Title>
      {state && (
        <>
          {!state.demo && <div className="muted">Mã đơn {state.orderId}</div>}
          <Text className="muted center">
            {state.count} sản phẩm, tạm tính {vnd(state.total)}. Shop sẽ nhắn bạn qua Zalo để xác nhận đơn và phí ship.
          </Text>
          {state.demo && <div className="demo-note">Bản demo: đơn không được gửi đi.</div>}
        </>
      )}
      <Button fullWidth onClick={() => navigate("/", { replace: true })}>Tiếp tục xem hàng</Button>
    </Page>
  );
}
