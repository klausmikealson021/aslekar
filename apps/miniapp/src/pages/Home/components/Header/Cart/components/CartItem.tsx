
import { Minus, Plus, Trash2 } from "lucide-react";
import type { CartItemProps } from "../types";

export default function CartItem({
  item,
  onIncrease,
  onDecrease,
  onRemove,
}: CartItemProps) {
  const formatPrice = (price: number) =>
    new Intl.NumberFormat("fa-IR").format(price);

  return (
    <article className="cart-item">
      <div className="cart-item__image">
        {item.image ? (
          <img src={item.image} alt={item.title} />
        ) : (
          <span>{item.title.slice(0, 1)}</span>
        )}
      </div>

      <div className="cart-item__info">
        <h3>{item.title}</h3>
        <p>{item.description}</p>
        <strong>{formatPrice(item.unitPrice * item.quantity)} تومان</strong>
      </div>

      <div className="cart-item__controls">
        <button
          type="button"
          aria-label="افزایش تعداد"
          onClick={() => onIncrease(item.id)}
        >
          <Plus size={14} />
        </button>

        <span>{item.quantity}</span>

        <button
          type="button"
          aria-label="کاهش تعداد"
          onClick={() => onDecrease(item.id)}
        >
          <Minus size={14} />
        </button>

        <button
          type="button"
          className="cart-item__remove"
          aria-label="حذف محصول"
          onClick={() => onRemove(item.id)}
        >
          <Trash2 size={15} />
        </button>
      </div>
    </article>
  );
}
