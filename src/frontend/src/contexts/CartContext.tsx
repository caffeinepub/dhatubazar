import type React from "react";
import { createContext, useContext, useEffect, useState } from "react";
import type { Product } from "../backend";

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: bigint) => void;
  updateQuantity: (productId: bigint, quantity: number) => void;
  clearCart: () => void;
  cartTotal: bigint;
  itemCount: number;
}

const CartContext = createContext<CartContextType>({
  items: [],
  addToCart: () => {},
  removeFromCart: () => {},
  updateQuantity: () => {},
  clearCart: () => {},
  cartTotal: 0n,
  itemCount: 0,
});

const CART_KEY = "dhatubazar_cart";

function serializeCart(items: CartItem[]): string {
  return JSON.stringify(
    items.map((i) => ({
      product: {
        ...i.product,
        id: i.product.id.toString(),
        pricePerUnit: i.product.pricePerUnit.toString(),
        availableQuantity: i.product.availableQuantity.toString(),
        minOrderQuantity: i.product.minOrderQuantity.toString(),
      },
      quantity: i.quantity,
    })),
  );
}

function deserializeCart(str: string): CartItem[] {
  try {
    const arr = JSON.parse(str);
    return arr.map(
      (i: { product: Record<string, unknown>; quantity: number }) => ({
        product: {
          ...i.product,
          id: BigInt(i.product.id as string),
          pricePerUnit: BigInt(i.product.pricePerUnit as string),
          availableQuantity: BigInt(i.product.availableQuantity as string),
          minOrderQuantity: BigInt(i.product.minOrderQuantity as string),
        } as Product,
        quantity: i.quantity,
      }),
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    const stored = localStorage.getItem(CART_KEY);
    return stored ? deserializeCart(stored) : [];
  });

  useEffect(() => {
    localStorage.setItem(CART_KEY, serializeCart(items));
  }, [items]);

  const addToCart = (product: Product, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: i.quantity + quantity }
            : i,
        );
      }
      return [...prev, { product, quantity }];
    });
  };

  const removeFromCart = (productId: bigint) => {
    setItems((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const updateQuantity = (productId: bigint, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.product.id === productId ? { ...i, quantity } : i)),
    );
  };

  const clearCart = () => setItems([]);

  const cartTotal = items.reduce(
    (sum, i) => sum + i.product.pricePerUnit * BigInt(i.quantity),
    0n,
  );

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartTotal,
        itemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
