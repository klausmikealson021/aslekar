
import {
  Gift,
  RotateCcw,
  ShoppingBag,
  TicketPercent,
  Wallet,
  X,
  CalendarDays,
  Hash,
} from "lucide-react";

import type { WalletTransaction } from "../data/walletMockData";

interface WalletTransactionDetailsProps {
  transaction: WalletTransaction;
  onClose: () => void;
}

const formatPrice = (amount: number) =>
  new Intl.NumberFormat("fa-IR").format(Math.abs(amount));

const typeLabels = {
  gift: "اعتبار هدیه",
  refund: "بازگشت وجه",
  purchase: "خرید",
  coupon: "کد تخفیف",
  adjustment: "اصلاح موجودی",
};

const typeIcons = {
  gift: Gift,
  refund: RotateCcw,
  purchase: ShoppingBag,
  coupon: TicketPercent,
  adjustment: Wallet,
};

export default function WalletTransactionDetails({
  transaction,
  onClose,
}: WalletTransactionDetailsProps) {
  const TypeIcon = typeIcons[transaction.type];
  const isIncoming = transaction.amount > 0;

  return (
    <section
      className="wallet-transaction-details"
      role="dialog"
      aria-modal="true"
      aria-label="جزئیات تراکنش"
    >
      <div className="wallet-transaction-details__heading">
        <div>
          <span>WALLET / TRANSACTION</span>
          <h3>جزئیات تراکنش</h3>
        </div>

        <button
          type="button"
          className="wallet-icon-action"
          onClick={onClose}
          aria-label="بستن جزئیات"
        >
          <X size={19} />
        </button>
      </div>

      <div className="wallet-transaction-details__amount">
        <span className="wallet-transaction-details__type-icon">
          <TypeIcon size={23} />
        </span>

        <strong className={isIncoming ? "is-positive" : "is-negative"}>
          {isIncoming ? "+" : transaction.amount < 0 ? "−" : ""}
          {formatPrice(transaction.amount)}
        </strong>

        <span>تومان</span>
        <small>{typeLabels[transaction.type]}</small>
      </div>

      <div className="wallet-transaction-details__rows">
        <div>
          <CalendarDays size={17} />
          <span>تاریخ</span>
          <strong>{transaction.date}</strong>
        </div>

        <div>
          <Hash size={17} />
          <span>شناسه تراکنش</span>
          <strong>{transaction.id}</strong>
        </div>

        {transaction.orderId && (
          <div>
            <ShoppingBag size={17} />
            <span>شناسه سفارش</span>
            <strong>{transaction.orderId}</strong>
          </div>
        )}
      </div>

      <div className="wallet-transaction-details__description">
        <span>توضیحات</span>
        <p>{transaction.description}</p>
      </div>
    </section>
  );
}
