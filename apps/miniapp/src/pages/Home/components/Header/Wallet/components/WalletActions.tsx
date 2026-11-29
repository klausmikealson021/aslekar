
import { TicketPercent, Gift, History, ChevronLeft } from "lucide-react";

export type WalletActionType = "coupon" | "gifts" | "history";

interface WalletActionsProps {
  onAction: (action: WalletActionType) => void;
}

const actions = [
  {
    id: "coupon" as const,
    title: "کد تخفیف",
    description: "ثبت کد هدیه",
    icon: TicketPercent,
  },
  {
    id: "gifts" as const,
    title: "هدایای من",
    description: "اعتبارهای هدیه",
    icon: Gift,
  },
  {
    id: "history" as const,
    title: "تاریخچه",
    description: "تمام تراکنش‌ها",
    icon: History,
  },
];

export default function WalletActions({
  onAction,
}: WalletActionsProps) {
  return (
    <section className="wallet-actions" aria-label="ابزارهای کیف پول">
      {actions.map(({ id, title, description, icon: Icon }) => (
        <button
          key={id}
          className="wallet-action"
          type="button"
          onClick={() => onAction(id)}
          aria-label={title}
        >
          <span className="wallet-action__icon">
            <Icon size={21} strokeWidth={1.8} />
          </span>

          <span className="wallet-action__text">
            <strong>{title}</strong>
            <small>{description}</small>
          </span>

          <ChevronLeft
            className="wallet-action__arrow"
            size={16}
          />
        </button>
      ))}
    </section>
  );
}
