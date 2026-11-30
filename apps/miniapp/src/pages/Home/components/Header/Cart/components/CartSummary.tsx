
import { ArrowLeft } from "lucide-react";
import type { CartSummaryProps } from "../types";

export default function CartSummary({
  subtotal,
  itemCount,
  onCheckout,
}: CartSummaryProps) {
  const formatPrice = (price: number) =>
    new Intl.NumberFormat("fa-IR").format(price);

  return (
    <div className="cart-summary">
      <div className="cart-summary__details">
        <span>تعداد محصولات</span>
        <span>{new Intl.NumberFormat("fa-IR").format(itemCount)} عدد</span>
      </div>

      <div className="cart-summary__total">
        <span>مبلغ قابل پرداخت</span>
        <strong>{formatPrice(subtotal)} تومان</strong>
      </div>

      <button
        type="button"
        className="cart-summary__checkout"
        onClick={onCheckout}
      >
        ادامه خرید
        <ArrowLeft size={17} />
      </button>
    </div>
  );
}
