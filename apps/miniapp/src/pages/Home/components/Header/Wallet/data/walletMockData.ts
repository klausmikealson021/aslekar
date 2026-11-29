
export type WalletTransactionType =
  | "gift"
  | "refund"
  | "purchase"
  | "coupon";

export type WalletTransaction = {
  id: string;
  type: WalletTransactionType;
  title: string;
  description: string;
  amount: number;
  date: string;
  status: "completed" | "pending" | "cancelled";
  orderId?: string;
  expiresAt?: string;
};

export const walletMockData = {
  balance: 150000,
  giftBalance: 50000,
  refundBalance: 100000,

  transactions: [
    {
      id: "TX-1001",
      type: "gift",
      title: "اعتبار هدیه",
      description: "هدیه خوش‌آمدگویی به Original Net",
      amount: 50000,
      date: "۱۴۰۵/۰۸/۲۹",
      status: "completed",
      expiresAt: "۱۴۰۵/۰۹/۲۹",
    },
    {
      id: "TX-1002",
      type: "refund",
      title: "بازگشت وجه سفارش",
      description: "بازگشت اعتبار سفارش لغوشده",
      amount: 100000,
      date: "۱۴۰۵/۰۸/۲۷",
      status: "completed",
      orderId: "ON-1024",
    },
    {
      id: "TX-1003",
      type: "purchase",
      title: "خرید تلگرام استارز",
      description: "استفاده از اعتبار کیف پول",
      amount: -25000,
      date: "۱۴۰۵/۰۸/۲۶",
      status: "completed",
      orderId: "ON-1021",
    },
    {
      id: "TX-1004",
      type: "coupon",
      title: "اعتبار کد تخفیف",
      description: "استفاده از کد تخفیف آزمایشی",
      amount: 20000,
      date: "۱۴۰۵/۰۸/۲۵",
      status: "completed",
    },
    {
      id: "TX-1005",
      type: "purchase",
      title: "خرید تلگرام پریمیوم",
      description: "پرداخت بخشی از سفارش با اعتبار",
      amount: -40000,
      date: "۱۴۰۵/۰۸/۲۴",
      status: "completed",
      orderId: "ON-1018",
    },
    {
      id: "TX-1006",
      type: "gift",
      title: "هدیه مناسبتی",
      description: "اعتبار هدیه مناسبتی",
      amount: 30000,
      date: "۱۴۰۵/۰۸/۲۲",
      status: "pending",
      expiresAt: "۱۴۰۵/۰۹/۲۲",
    },
    {
      id: "TX-1007",
      type: "refund",
      title: "بازگشت وجه",
      description: "اصلاح مبلغ سفارش",
      amount: 15000,
      date: "۱۴۰۵/۰۸/۲۰",
      status: "completed",
    },
    {
      id: "TX-1008",
      type: "purchase",
      title: "خرید تلگرام استارز",
      description: "استفاده از اعتبار کیف پول",
      amount: -10000,
      date: "۱۴۰۵/۰۸/۱۸",
      status: "completed",
      orderId: "ON-1012",
    },
  ] satisfies WalletTransaction[],
};
