
export type WalletTransactionType =
  | "gift"
  | "refund"
  | "purchase"
  | "coupon"
  | "adjustment";

export type WalletTransaction = {
  id: string;
  type: WalletTransactionType;
  title: string;
  description: string;
  amount: number;
  date: string;
  orderId?: string;
};
