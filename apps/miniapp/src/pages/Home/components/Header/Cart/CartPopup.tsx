
import { useEffect, useState } from "react";
import { ShoppingCart, X } from "lucide-react";

import type { CartItemData, CartPopupProps } from "./types";
import { mockCartData } from "./mockCartData";
import CartItem from "./components/CartItem";
import CartSummary from "./components/CartSummary";
import "./Cart.css";

export default function CartPopup({
  isOpen,
  onClose,
}: CartPopupProps) {
  const [items, setItems] = useState<CartItemData[]>(mockCartData);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const increaseQuantity = (id: string) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  const decreaseQuantity = (id: string) => {
    setItems((current) =>
      current
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  };

  const subtotal = items.reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0
  );

  const itemCount = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const handleCheckout = () => {
    // اتصال به فرایند ثبت سفارش در مرحله بعد
  };

  return (
    <div className="cart-overlay" onMouseDown={onClose}>
      <section
        className="cart-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="cart-sheet__handle" />

        <header className="cart-header">
          <div className="cart-header__title">
            <span className="cart-header__icon">
              <ShoppingCart size={19} />
            </span>

            <div>
              <h2 id="cart-title">سبد خرید</h2>
              <p>
                {new Intl.NumberFormat("fa-IR").format(itemCount)} محصول
              </p>
            </div>
          </div>

          <button
            type="button"
            className="cart-header__close"
            onClick={onClose}
            aria-label="بستن سبد خرید"
          >
            <X size={20} />
          </button>
        </header>

        <div className="cart-content">
          {items.length > 0 ? (
            <div className="cart-items">
              {items.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  onIncrease={increaseQuantity}
                  onDecrease={decreaseQuantity}
                  onRemove={removeItem}
                />
              ))}
            </div>
          ) : (
            <div className="cart-empty">
              <ShoppingCart size={35} />
              <h3>سبد خرید خالی است</h3>
              <p>هنوز محصولی به سبد خرید اضافه نکرده‌اید</p>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <CartSummary
            subtotal={subtotal}
            itemCount={itemCount}
            onCheckout={handleCheckout}
          />
        )}
      </section>
    </div>
  );
}
