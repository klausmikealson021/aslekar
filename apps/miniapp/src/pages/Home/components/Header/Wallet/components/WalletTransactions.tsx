
import {
  Gift,
  RotateCcw,
  ShoppingBag,
  TicketPercent,
  Wallet,
} from "lucide-react";

import type { WalletTransaction } from "../data/walletMockData";

interface WalletTransactionsProps {
  transactions: WalletTransaction[];
  onSelect: (transaction: WalletTransaction) => void;
}

const formatPrice = (amount: number) =>
  new Intl.NumberFormat("en-US").format(Math.abs(amount));

const transactionIcons = {
  gift: Gift,
  refund: RotateCcw,
  purchase: ShoppingBag,
  coupon: TicketPercent,
  adjustment: Wallet,
};

export default function WalletTransactions({
  transactions,
  onSelect,
}: WalletTransactionsProps) {
  return (
    <section className="wallet-transactions">
      <div className="wallet-transactions__heading">
        <h3>تراکنش‌های اخیر</h3>
        <span>{transactions.length} تراکنش</span>
      </div>

      <div className="wallet-transactions__scroll">
        {transactions.length === 0 ? (
          <div className="wallet-transactions__empty">
            هنوز تراکنشی ثبت نشده است.
          </div>
        ) : (
          transactions.map((transaction) => {
            const Icon = transactionIcons[transaction.type];
            const isIncoming = transaction.amount > 0;

            return (
              <button
                key={transaction.id}
                type="button"
                className="wallet-transaction"
                onClick={() => onSelect(transaction)}
              >
                <span
                  className={`wallet-transaction__icon wallet-transaction__icon--${transaction.type}`}
                >
                  <Icon size={18} />
                </span>

                <span className="wallet-transaction__info">
                  <strong>{transaction.title}</strong>
                  <small className="technical-text">
                    {transaction.date}
                  </small>
                </span>

                <span
                  className={`wallet-transaction__amount ${
                    isIncoming ? "is-positive" : "is-negative"
                  }`}
                >
                  <strong className="technical-text">
                    {isIncoming ? "+" : transaction.amount < 0 ? "−" : ""}
                    {formatPrice(transaction.amount)}
                  </strong>
                  <small>تومان</small>
                </span>
              </button>
            );
          })
        )}
      </div>
    </section>
  );
}
