
import "./WalletPopup.css";

import { useCallback, useEffect, useState } from "react";
import { X, Wallet, ShieldCheck } from "lucide-react";

import type { WalletTransaction } from "./data/walletMockData";

import WalletBalance from "./components/WalletBalance";
import WalletActions from "./components/WalletActions";
import type { WalletActionType } from "./components/WalletActions";
import WalletTransactions from "./components/WalletTransactions";
import WalletTransactionDetails from "./components/WalletTransactionDetails";

interface WalletPopupProps {
  isOpen: boolean;
  onClose: () => void;
  sessionId: string | null;
}

interface WalletApiTransaction {
  id: string;
  balanceType: "gift" | "refund" | "purchased";
  amount: number;
  sourceType:
    | "admin_gift"
    | "coupon"
    | "order_payment"
    | "order_refund"
    | "expiration"
    | "adjustment"
    | "reversal";
  description: string | null;
  orderId: string | null;
  createdAt: string | number;
}

interface WalletApiResponse {
  success: boolean;
  message?: string;
  wallet: {
    currency: string | null;
    balance: number;
    giftBalance: number;
    refundBalance: number;
    purchasedBalance: number;
  };
  transactions: WalletApiTransaction[];
}

interface WalletData {
  balance: number;
  giftBalance: number;
  refundBalance: number;
  transactions: WalletTransaction[];
}

const API_BASE_URL =
  "https://original-net-api.mute-king-746a.workers.dev";

const emptyWallet: WalletData = {
  balance: 0,
  giftBalance: 0,
  refundBalance: 0,
  transactions: [],
};

const transactionTypeMap: Record<
  WalletApiTransaction["sourceType"],
  WalletTransaction["type"]
> = {
  admin_gift: "gift",
  coupon: "coupon",
  order_payment: "purchase",
  order_refund: "refund",
  expiration: "adjustment",
  adjustment: "adjustment",
  reversal: "adjustment",
};

const transactionTitleMap: Record<
  WalletApiTransaction["sourceType"],
  string
> = {
  admin_gift: "اعتبار هدیه",
  coupon: "اعتبار کد تخفیف",
  order_payment: "پرداخت سفارش",
  order_refund: "بازگشت وجه سفارش",
  expiration: "انقضای اعتبار",
  adjustment: "اصلاح موجودی",
  reversal: "برگشت تراکنش",
};

function formatTransactionDate(value: string | number): string {
  const date =
    typeof value === "number"
      ? new Date(value)
      : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "نامشخص";
  }

  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function mapTransaction(
  transaction: WalletApiTransaction
): WalletTransaction {
  return {
    id: transaction.id,
    type: transactionTypeMap[transaction.sourceType],
    title: transactionTitleMap[transaction.sourceType],
    description:
      transaction.description ||
      transactionTitleMap[transaction.sourceType],
    amount: Number(transaction.amount),
    date: formatTransactionDate(transaction.createdAt),
    ...(transaction.orderId
      ? { orderId: transaction.orderId }
      : {}),
  };
}

export default function WalletPopup({
  isOpen,
  onClose,
  sessionId,
}: WalletPopupProps) {
  const [isClosing, setIsClosing] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  const [wallet, setWallet] = useState<WalletData>(emptyWallet);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedTransaction, setSelectedTransaction] =
    useState<WalletTransaction | null>(null);

  const [activeAction, setActiveAction] =
    useState<WalletActionType | null>(null);

  // دریافت اطلاعات واقعی کیف پول از دیتابیس
  useEffect(() => {
    if (!isOpen) return;

    if (!sessionId) {
      setWallet(emptyWallet);
      setLoadError("احراز هویت تلگرام هنوز تکمیل نشده است.");
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();

    async function loadWallet() {
      setIsLoading(true);
      setLoadError(null);
      setWallet(emptyWallet);

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/wallet`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${sessionId}`,
            },
            signal: controller.signal,
          }
        );

        const result =
          (await response.json()) as WalletApiResponse;

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "دریافت اطلاعات کیف پول ناموفق بود."
          );
        }

        setWallet({
          balance: Number(result.wallet.balance ?? 0),
          giftBalance: Number(result.wallet.giftBalance ?? 0),
          refundBalance: Number(result.wallet.refundBalance ?? 0),
          transactions: result.transactions.map(mapTransaction),
        });
      } catch (error) {
        if (controller.signal.aborted) return;

        console.error("[Original Net] Wallet error:", error);

        setWallet(emptyWallet);
        setLoadError(
          "دریافت اطلاعات کیف پول با مشکل مواجه شد."
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadWallet();

    return () => {
      controller.abort();
    };
  }, [isOpen, sessionId]);

  // مدیریت ورود و خروج پنجره
  useEffect(() => {
    let frameId: number | undefined;

    if (isOpen) {
      setIsClosing(false);

      frameId = requestAnimationFrame(() => {
        setIsMounted(true);
      });
    } else if (isMounted) {
      setIsClosing(true);
    }

    return () => {
      if (frameId !== undefined) {
        cancelAnimationFrame(frameId);
      }
    };
  }, [isOpen, isMounted]);

  // مدیریت بستن پنجره
  const handleClose = useCallback(() => {
    if (isClosing) return;
    setIsClosing(true);
  }, [isClosing]);

  // حذف پنجره پس از پایان انیمیشن خروج
  useEffect(() => {
    if (!isClosing) return;

    const timeout = window.setTimeout(() => {
      setIsMounted(false);
      onClose();
    }, 750);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [isClosing, onClose]);

  // مدیریت کلید Escape
  useEffect(() => {
    if (!isOpen && !isMounted) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;

      if (selectedTransaction) {
        setSelectedTransaction(null);
        return;
      }

      if (activeAction) {
        setActiveAction(null);
        return;
      }

      handleClose();
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    isOpen,
    isMounted,
    selectedTransaction,
    activeAction,
    handleClose,
  ]);

  // مدیریت بخش‌های داخلی کیف پول
  const handleAction = (action: WalletActionType) => {
    setSelectedTransaction(null);
    setActiveAction(action);
  };

  const actionTitles: Record<WalletActionType, string> = {
    coupon: "کد تخفیف",
    gifts: "هدایای من",
    history: "تاریخچه تراکنش‌ها",
  };

  if (!isMounted && !isOpen) {
    return null;
  }

  return (
    <div
      className={`wallet-popup-backdrop ${
        isMounted && !isClosing ? "is-opening" : "is-closing"
      }`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <section
        className={`wallet-popup ${
          isMounted && !isClosing ? "is-opening" : "is-closing"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="کیف پول"
        dir="rtl"
      >
        <header className="wallet-popup__header">
          <div className="wallet-popup__brand">
            <span className="wallet-popup__brand-icon">
              <Wallet size={20} />
            </span>

            <div>
              <span className="wallet-popup__eyebrow">
                ORIGINAL NET
              </span>

              <h2>کیف پول من</h2>
            </div>
          </div>

          <button
            type="button"
            className="wallet-icon-action wallet-popup__close"
            onClick={handleClose}
            aria-label="بستن کیف پول"
          >
            <X size={20} />
          </button>
        </header>

        <div className="wallet-popup__body">
          {selectedTransaction ? (
            <WalletTransactionDetails
              transaction={selectedTransaction}
              onClose={() => setSelectedTransaction(null)}
            />
          ) : activeAction ? (
            <section className="wallet-action-placeholder">
              <div className="wallet-action-placeholder__icon">
                {activeAction === "coupon" ? (
                  <Wallet size={25} />
                ) : activeAction === "gifts" ? (
                  <ShieldCheck size={25} />
                ) : (
                  <Wallet size={25} />
                )}
              </div>

              <h3>{actionTitles[activeAction]}</h3>

              <p>
                این بخش در مرحله بعدی توسعه تکمیل می‌شود.
              </p>

              <button
                type="button"
                onClick={() => setActiveAction(null)}
              >
                بازگشت به کیف پول
              </button>
            </section>
          ) : isLoading ? (
            <div className="wallet-transactions__empty">
              در حال دریافت اطلاعات کیف پول...
            </div>
          ) : loadError ? (
            <div className="wallet-transactions__empty">
              {loadError}
            </div>
          ) : (
            <>
              <WalletBalance
                balance={wallet.balance}
                giftBalance={wallet.giftBalance}
                refundBalance={wallet.refundBalance}
              />

              <WalletActions onAction={handleAction} />

              <WalletTransactions
                transactions={wallet.transactions.slice(0, 6)}
                onSelect={setSelectedTransaction}
              />
            </>
          )}
        </div>

        <footer className="wallet-popup__footer">
          <ShieldCheck size={15} />

          <span>
            اعتبار کیف پول فقط برای خرید در ORIGINAL NET
          </span>
        </footer>
      </section>
    </div>
  );
}
