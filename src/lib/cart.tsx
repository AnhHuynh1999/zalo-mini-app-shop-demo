import React, { createContext, useContext, useMemo, useReducer } from "react";
import { catalog, findProduct } from "./catalog";
import { CartLine, lineKey, linePrice } from "./price";

type Action =
  | { type: "add"; line: Omit<CartLine, "key"> }
  | { type: "setQuantity"; key: string; quantity: number }
  | { type: "clear" };

function reducer(lines: CartLine[], action: Action): CartLine[] {
  switch (action.type) {
    case "add": {
      const key = lineKey(action.line.productId, action.line.size, action.line.color, action.line.giftWrap);
      const existing = lines.find((l) => l.key === key);
      if (existing) {
        return lines.map((l) =>
          l.key === key ? { ...l, quantity: l.quantity + action.line.quantity } : l,
        );
      }
      return [...lines, { ...action.line, key }];
    }
    case "setQuantity":
      return action.quantity <= 0
        ? lines.filter((l) => l.key !== action.key)
        : lines.map((l) => (l.key === action.key ? { ...l, quantity: action.quantity } : l));
    case "clear":
      return [];
  }
}

interface CartValue {
  lines: CartLine[];
  count: number;
  total: number;
  add: (line: Omit<CartLine, "key">) => void;
  setQuantity: (key: string, quantity: number) => void;
  clear: () => void;
}

const CartContext = createContext<CartValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, dispatch] = useReducer(reducer, []);
  const value = useMemo<CartValue>(() => {
    const total = lines.reduce((sum, l) => {
      const product = findProduct(l.productId);
      return product ? sum + linePrice(product, l, catalog.shop.giftWrapPrice) : sum;
    }, 0);
    return {
      lines,
      count: lines.reduce((n, l) => n + l.quantity, 0),
      total,
      add: (line) => dispatch({ type: "add", line }),
      setQuantity: (key, quantity) => dispatch({ type: "setQuantity", key, quantity }),
      clear: () => dispatch({ type: "clear" }),
    };
  }, [lines]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart phải nằm trong CartProvider");
  return value;
}
