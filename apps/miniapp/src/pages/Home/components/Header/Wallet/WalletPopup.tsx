
import "./WalletPopup.css";

import { useCallback, useEffect, useState } from "react";
import { X, Wallet, ShieldCheck } from "lucide-react";

import { walletMockData } from "./data/walletMockData";
import type { WalletTransaction } from "./data/walletMockData";

import WalletBalance from "./components/WalletBalance";
import WalletActions from "./components/WalletActions";
import type { WalletActionType } from "./components/WalletActions";
import WalletTransactions from "./components/WalletTransactions";
import WalletTransactionDetails from "./components/WalletTransactionDetails";

interface WalletPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function WalletPopup({
  isOpen,
  onClose,
}: WalletPopupProps) {
  const [isClosing, setIsClosing] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  const [selectedTransaction, setSelectedTransaction] =
    useState<WalletTransaction | null>(null);

  const [activeAction, setActiveAction] =
    useState<WalletActionType | null>(null);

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

  // فقط بعد از اجرای تمام Hookها مجاز به خروج هستیم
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
          ) : (
            <>
              <WalletBalance
                balance={walletMockData.balance}
                giftBalance={walletMockData.giftBalance}
                refundBalance={walletMockData.refundBalance}
              />

              <WalletActions onAction={handleAction} />

              <WalletTransactions
                transactions={walletMockData.transactions.slice(0, 6)}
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
