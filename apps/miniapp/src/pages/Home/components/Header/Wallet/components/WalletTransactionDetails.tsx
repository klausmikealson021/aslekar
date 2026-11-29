
import {
  Gift,
  RotateCcw,
  ShoppingBag,
  TicketPercent,
  X,
  CalendarDays,
  Hash,
  Clock3,
  CheckCircle2,
  AlertCircle,
  XCircle,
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
};

const typeIcons = {
  gift: Gift,
  refund: RotateCcw,
  purchase: ShoppingBag,
  coupon: TicketPercent,
};

const statusConfig = {
  completed: {
    label: "موفق",
    icon: CheckCircle2,
  },
  pending: {
    label: "در انتظار",
    icon: AlertCircle,
  },
  cancelled: {
    label: "لغوشده",
    icon: XCircle,
  },
};

export default function WalletTransactionDetails({
  transaction,
  onClose,
}: WalletTransactionDetailsProps) {
  const TypeIcon = typeIcons[transaction.type];
  const StatusIcon = statusConfig[transaction.status].icon;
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

      <div className="wallet-transaction-details__status">
        <StatusIcon size={17} />
        <span>{statusConfig[transaction.status].label}</span>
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
            <span>شماره سفارش</span>
            <strong>{transaction.orderId}</strong>
          </div>
        )}

        {transaction.expiresAt && (
          <div>
            <Clock3 size={17} />
            <span>تاریخ انقضا</span>
            <strong>{transaction.expiresAt}</strong>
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
