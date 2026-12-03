import React from "react";
import { Route, useLocation, useNavigate } from "react-router-dom";
import { AnimationRoutes, App as ZaloApp, BottomNavigation, Icon, SnackbarProvider, ZMPRouter } from "zmp-ui";
import { CartProvider, useCart } from "./lib/cart";
import { CartIcon } from "./components/CartIcon";
import { HomePage } from "./pages/Home";
import { CartPage } from "./pages/Cart";
import { DonePage } from "./pages/Done";

const TABS = ["/", "/cart"];

function Tabs() {
  const location = useLocation();
  const navigate = useNavigate();
  const { count } = useCart();
  if (!TABS.includes(location.pathname)) return null;
  return (
    <BottomNavigation fixed activeKey={location.pathname} onChange={(key) => navigate(key)}>
      <BottomNavigation.Item key="/" label="Cửa hàng" icon={<Icon icon="zi-home" />} />
      <BottomNavigation.Item key="/cart" label="Giỏ hàng" icon={<CartIcon count={count} />} />
    </BottomNavigation>
  );
}

export function App() {
  return (
    <ZaloApp>
      <SnackbarProvider>
        <CartProvider>
          <ZMPRouter>
            <AnimationRoutes>
              <Route path="/" element={<HomePage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/done" element={<DonePage />} />
            </AnimationRoutes>
            <Tabs />
          </ZMPRouter>
        </CartProvider>
      </SnackbarProvider>
    </ZaloApp>
  );
}
