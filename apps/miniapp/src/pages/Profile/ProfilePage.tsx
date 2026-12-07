import { useEffect, useRef, useState } from "react";
import {
  fetchTelegramProfile,
  fetchRecentOrders,
  fetchOrderDetails,
} from "../../telegram/auth";

import type { TelegramProfile, RecentOrder } from "../../telegram/auth";
import premiumStarImage from "../../../../../assets/images/profile/profile heder/PremiumStar-for-heder-profile.png?url";
import ownerBackgroundVideo from "../../../../../assets/images/profile/profile heder/owner-bg.mp4?url";
import starsBoxIcon from "../../../../../assets/images/profile/stars-icon-for-stars-box.png?url";

import {
  UserRound,
  AtSign,
  Link2,
  Globe2,
  Star,
  Hash,
  CalendarDays,
  ShoppingBag,
  Wallet,
  RefreshCw,
  AlertTriangle,
  Package,
  X,
} from "lucide-react";

import "./ProfilePage.css";

const profileHeaderImages = import.meta.glob(
  "../../../../../assets/images/profile/profile heder/user/*.webp",
  {
    eager: true,
    query: "?url",
    import: "default",
  },
) as Record<string, string>;

type ProfileTab = "orders" | "wallet";

interface OriginalNetProfileProps {
  sessionId: string | null;
}

type ProfileLoadingState = "loading" | "success" | "error";

function getFullName(profile: TelegramProfile): string {
  const fullName = [profile.firstName, profile.lastName]
    .filter((name): name is string => Boolean(name?.trim()))
    .join(" ");

  return fullName || "نامشخص";
}

function getUsername(username: string | null): string {
  if (!username) {
    return "ثبت نشده";
  }

  return username.startsWith("@") ? username : `@${username}`;
}

function getLanguageName(languageCode: string | null): string {
  if (!languageCode) {
    return "نامشخص";
  }

  const languageNames: Record<string, string> = {
    fa: "فارسی",
    en: "English",
    de: "Deutsch",
    ar: "العربية",
    ru: "Русский",
    tr: "Türkçe",
    fr: "Français",
    es: "Español",
    it: "Italiano",
    pt: "Português",
    zh: "中文",
    ja: "日本語",
    ko: "한국어",
  };

  return languageNames[languageCode.toLowerCase()] || languageCode;
}

function getRegistrationDate(createdAt: string | null): string {
  if (!createdAt) {
    return "نامشخص";
  }

  const date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) {
    return "نامشخص";
  }

  return date.toLocaleDateString("fa-IR");
}

// سربرگ پروفایل با اطلاعات واقعی API

function ProfileHeader({ profile }: { profile: TelegramProfile }) {
  const fullName = getFullName(profile);
  const isPremium = Boolean(profile.isPremium);

  const profileHeaderImagePath = profile.profileHeaderImage
    ? `../../../../../assets/images/profile/profile heder/user/${profile.profileHeaderImage}`
    : "";

  const profileHeaderImageUrl = profileHeaderImages[profileHeaderImagePath];

  const videoRefs = useRef<(HTMLVideoElement | null)[]>([null, null]);
  const isTransitioning = useRef(false);

  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [isCrossfading, setIsCrossfading] = useState(false);

  const fadeDuration = 1.2;

  useEffect(() => {
    if (!profile.isOwner) return;

    const firstVideo = videoRefs.current[0];

    if (firstVideo) {
      firstVideo.play().catch((error) => {
        console.warn("[Original Net] Owner video autoplay failed:", error);
      });
    }

    return () => {
      videoRefs.current.forEach((video) => {
        video?.pause();
      });
      isTransitioning.current = false;
    };
  }, [profile.isOwner]);

  function handleVideoTimeUpdate(index: number) {
    if (!profile.isOwner || index !== activeVideoIndex) return;
    if (isTransitioning.current) return;

    const currentVideo = videoRefs.current[index];

    if (!currentVideo || !Number.isFinite(currentVideo.duration)) return;

    const remainingTime = currentVideo.duration - currentVideo.currentTime;

    if (remainingTime <= fadeDuration) {
      const nextIndex = index === 0 ? 1 : 0;
      const nextVideo = videoRefs.current[nextIndex];

      if (!nextVideo || nextVideo.readyState < 2) return;

      isTransitioning.current = true;
      nextVideo.currentTime = 0;
      setIsCrossfading(true);

      nextVideo.play().catch((error) => {
        console.warn("[Original Net] Owner video transition failed:", error);
        setIsCrossfading(false);
        isTransitioning.current = false;
      });
    }
  }

  function handleVideoEnded(index: number) {
    if (!profile.isOwner || !isTransitioning.current) return;

    const nextIndex = index === 0 ? 1 : 0;
    const oldVideo = videoRefs.current[index];

    setActiveVideoIndex(nextIndex);
    setIsCrossfading(false);

    if (oldVideo) {
      oldVideo.pause();
      oldVideo.currentTime = 0;
    }

    isTransitioning.current = false;
  }

  return (
    <section className="profile-hero">
      <div
        className={`profile-banner${profile.isOwner ? " profile-banner--owner" : ""}`}
        style={{
          backgroundImage:
            !profile.isOwner && profileHeaderImageUrl
              ? `linear-gradient(rgba(0, 0, 0, 0.2), rgba(0, 0, 0, 0.35)), url("${profileHeaderImageUrl}")`
              : undefined,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        {profile.isOwner && (
          <>
            {[0, 1].map((index) => (
              <video
                key={index}
                ref={(element) => {
                  videoRefs.current[index] = element;
                }}
                className={[
                  "profile-banner__video",
                  index === activeVideoIndex ? "is-active" : "",
                  index === activeVideoIndex && isCrossfading
                    ? "is-outgoing"
                    : "",
                  index !== activeVideoIndex && isCrossfading
                    ? "is-incoming"
                    : "",
                ].join(" ")}
                src={ownerBackgroundVideo}
                autoPlay={index === 0}
                muted
                playsInline
                preload="auto"
                onTimeUpdate={() => handleVideoTimeUpdate(index)}
                onEnded={() => handleVideoEnded(index)}
                aria-hidden="true"
              />
            ))}
          </>
        )}

        <div className="profile-brand">
          <span className="profile-brand__symbol">✦</span>
          <span>Original Net</span>
        </div>

        {isPremium && (
          <div className="profile-banner__premium">
            <span className="profile-premium">
              <img
                className="profile-premium__icon"
                src={premiumStarImage}
                alt=""
              />
              <span className="profile-premium__text">Premium Member</span>
            </span>
          </div>
        )}
      </div>

      <div className="profile-hero__content">
        <div className="profile-user">
          <div className="profile-avatar">
            <div className="profile-avatar__scene">
              {profile.photoUrl ? (
                <img
                  src={profile.photoUrl}
                  alt={fullName}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    borderRadius: "inherit",
                  }}
                />
              ) : (
                <UserRound size={54} strokeWidth={1.1} />
              )}
            </div>

            {isPremium && (
              <span className="profile-avatar__premium">
                <Star size={16} fill="currentColor" />
              </span>
            )}
          </div>

          <div className="profile-user__details">
            <h1>{fullName}</h1>
          </div>
        </div>
        <div className="profile-stars-card">
          <div className="profile-stars-card__icon">
            <img
              className="profile-stars-card__image"
              src={starsBoxIcon}
              alt="Telegram Stars"
            />
            <span className="profile-stars-card__sparkle profile-stars-card__sparkle--one" />
            <span className="profile-stars-card__sparkle profile-stars-card__sparkle--two" />
            <span className="profile-stars-card__sparkle profile-stars-card__sparkle--three" />
          </div>

          <div className="profile-stars-card__content">
            <span>مجموع Stars خریداری‌شده</span>
            <strong dir="ltr">
              {Number(profile.purchasedStars ?? 0).toLocaleString("en-US")}
            </strong>
          </div>
        </div>
      </div>
    </section>
  );
}

// اطلاعات حساب کاربری با اطلاعات واقعی API
function ProfileInformation({ profile }: { profile: TelegramProfile }) {
  const fullName = getFullName(profile);
  const username = getUsername(profile.username);
  const language = getLanguageName(profile.languageCode);
  const registeredAt = getRegistrationDate(profile.createdAt);

  const rightItems = [
    {
      label: "نام و نام خانوادگی",
      value: fullName,
      icon: UserRound,
    },
    {
      label: "آیدی عددی تلگرام",
      value: profile.telegramUserId,
      icon: Link2,
    },
    {
      label: "وضعیت Telegram Premium",
      value: profile.isPremium ? "فعال" : "غیرفعال",
      icon: Star,
    },
  ];

  const leftItems = [
    {
      label: "نام کاربری تلگرام",
      value: username,
      icon: AtSign,
      ltr: true,
    },
    {
      label: "زبان کاربر",
      value: language,
      icon: Globe2,
    },
    {
      label: "شناسه اختصاصی کاربر",
      value: profile.publicId || "نامشخص",
      icon: Hash,
      ltr: true,
    },
    {
      label: "تاریخ ثبت‌نام در Original Net",
      value: registeredAt,
      icon: CalendarDays,
      ltr: true,
    },
  ];

  return (
    <section className="profile-information">
      <h2 className="profile-section-title">
        <UserRound size={19} />
        اطلاعات حساب کاربری
      </h2>

      <div className="profile-information__grid">
        {[rightItems, leftItems].map((group, index) => (
          <div className="profile-information__column" key={index}>
            {group.map((item) => {
              const Icon = item.icon;

              return (
                <div className="profile-info-row" key={item.label}>
                  <span className="profile-info-row__label">
                    <Icon size={16} />
                    {item.label}
                  </span>

                  <strong
                    className="profile-info-row__value"
                    dir={"ltr" in item && item.ltr ? "ltr" : undefined}
                  >
                    {item.value}
                  </strong>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}

function ActivitySection({ sessionId }: { sessionId: string }) {
  const [activeTab, setActiveTab] = useState<ProfileTab>("orders");
  const [orders, setOrders] = useState<RecentOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [selectedOrder, setSelectedOrder] = useState<Awaited<
    ReturnType<typeof fetchOrderDetails>
  > | null>(null);

  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState(false);

  useEffect(() => {
    let isActive = true;

    async function loadOrders() {
      try {
        setLoading(true);
        setError(false);

        const result = await fetchRecentOrders(sessionId);

        if (isActive) setOrders(result);
      } catch (err) {
        console.error("[Original Net] Recent orders error:", err);
        if (isActive) setError(true);
      } finally {
        if (isActive) setLoading(false);
      }
    }

    loadOrders();

    return () => {
      isActive = false;
    };
  }, [sessionId]);

  async function openOrder(orderId: string) {
    try {
      setDetailsLoading(true);
      setDetailsError(false);
      setSelectedOrder(null);

      const result = await fetchOrderDetails(sessionId, orderId);

      setSelectedOrder(result);
    } catch (err) {
      console.error("[Original Net] Order details error:", err);
      setDetailsError(true);
    } finally {
      setDetailsLoading(false);
    }
  }

  function closeOrderDetails() {
    setSelectedOrder(null);
    setDetailsLoading(false);
    setDetailsError(false);
  }

  const formatPrice = (amount: number, currency: string) =>
    `${new Intl.NumberFormat("fa-IR").format(amount)} ${currency}`;

  const formatDate = (date: string) => new Date(date).toLocaleString("fa-IR");

  const statusLabels: Record<string, string> = {
    pending: "در انتظار پرداخت",
    paid: "پرداخت شده",
    preparing: "در حال آماده‌سازی",
    processing: "در حال انجام",
    completed: "تکمیل شده",
    cancelled: "لغو شده",
    rejected: "رد شده",
    failed: "ناموفق",
  };

  return (
    <section className="profile-activity">
      <div className="profile-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "orders"}
          className={activeTab === "orders" ? "is-active" : ""}
          onClick={() => setActiveTab("orders")}
        >
          <ShoppingBag size={17} />
          خریدهای اخیر
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "wallet"}
          className={activeTab === "wallet" ? "is-active" : ""}
          onClick={() => setActiveTab("wallet")}
        >
          <Wallet size={17} />
          کیف پول
        </button>
      </div>

      <div className="profile-tab-content">
        {activeTab === "wallet" ? (
          <EmptyState type="wallet" />
        ) : loading ? (
          <EmptyState type="loading" />
        ) : error ? (
          <EmptyState type="error" />
        ) : orders.length === 0 ? (
          <EmptyState type="orders" />
        ) : (
          <>
            <div className="profile-list">
              {orders.map((order) => {
                const firstItem = order.items[0];

                const statusClass =
                  order.status === "completed"
                    ? "completed"
                    : ["cancelled", "rejected", "failed"].includes(order.status)
                      ? "failed"
                      : "pending";

                return (
                  <button
                    type="button"
                    className="profile-order-row"
                    key={order.id}
                    onClick={() => openOrder(order.id)}
                  >
                    <span className="profile-order-icon profile-order-icon--telegram">
                      <Package size={20} />
                    </span>

                    <span className="profile-order-row__name">
                      <strong>{firstItem?.productTitle || "سفارش"}</strong>
                      <span>سفارش #{order.orderNumber}</span>
                    </span>

                    <span className="profile-order-row__price">
                      <strong>
                        {formatPrice(order.totalAmount, order.currencyCode)}
                      </strong>
                      <span>
                        {firstItem ? `${firstItem.quantity} عدد` : "بدون محصول"}
                      </span>
                    </span>

                    <span className="profile-order-row__date">
                      {formatDate(order.createdAt)}
                    </span>

                    <span
                      className={`profile-status profile-status--${statusClass}`}
                    >
                      {statusLabels[order.status] || order.status}
                    </span>

                    <span className="profile-row-action">
                      <Package size={16} />
                    </span>
                  </button>
                );
              })}
            </div>

            {(detailsLoading || detailsError || selectedOrder) && (
              <div className="profile-order-modal" onClick={closeOrderDetails}>
                <div
                  className="profile-order-modal__content"
                  role="dialog"
                  aria-modal="true"
                  aria-label="جزئیات سفارش"
                  onClick={(event) => event.stopPropagation()}
                >
                  <div className="profile-order-modal__header">
                    <div>
                      <span>ORDER DETAILS</span>
                      <h3>
                        {selectedOrder
                          ? `سفارش #${selectedOrder.order.orderNumber}`
                          : "جزئیات سفارش"}
                      </h3>
                    </div>

                    <button
                      type="button"
                      className="profile-order-modal__close"
                      onClick={closeOrderDetails}
                      aria-label="بستن"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  {detailsLoading ? (
                    <EmptyState type="loading" />
                  ) : detailsError ? (
                    <div className="profile-order-modal__message">
                      <h3>خطا در دریافت جزئیات سفارش</h3>
                      <p>لطفاً دوباره سفارش را انتخاب کن.</p>
                    </div>
                  ) : selectedOrder ? (
                    <div className="profile-order-details">
                      <div className="profile-order-details__summary">
                        <p>
                          وضعیت سفارش:
                          <strong>
                            {statusLabels[selectedOrder.order.status] ||
                              selectedOrder.order.status}
                          </strong>
                        </p>

                        <p>
                          مبلغ کل:
                          <strong>
                            {formatPrice(
                              selectedOrder.order.totalAmount,
                              selectedOrder.order.currencyCode,
                            )}
                          </strong>
                        </p>
                      </div>

                      <h4>محصولات سفارش</h4>

                      {selectedOrder.items.map((item) => (
                        <p key={item.id}>
                          {item.productTitle} — {item.quantity} عدد
                        </p>
                      ))}

                      <h4>تاریخچه وضعیت سفارش</h4>

                      {selectedOrder.statusHistory.length === 0 ? (
                        <p>تاریخچه‌ای ثبت نشده است.</p>
                      ) : (
                        selectedOrder.statusHistory.map((history) => (
                          <div
                            className="profile-order-details__history"
                            key={history.id}
                          >
                            <strong>
                              {statusLabels[history.newStatus] ||
                                history.newStatus}
                            </strong>
                            <p>{history.description || "تغییر وضعیت سفارش"}</p>
                            <small>{formatDate(history.createdAt)}</small>
                          </div>
                        ))
                      )}
                    </div>
                  ) : null}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

function EmptyState({
  type,
}: {
  type: "loading" | "orders" | "error" | "wallet";
}) {
  const content = {
    loading: {
      title: "در حال بارگذاری...",
      description: "در حال دریافت اطلاعات شما...",
      icon: Package,
    },
    orders: {
      title: "فهرست سفارش‌ها خالی است",
      description: "هنوز سفارشی ثبت نکرده‌اید",
      icon: ShoppingBag,
    },
    error: {
      title: "خطا در دریافت اطلاعات",
      description: "در دریافت اطلاعات مشکلی پیش آمده است",
      icon: AlertTriangle,
    },
    wallet: {
      title: "فهرست تراکنش‌های کیف پول خالی است",
      description: "هیچ تراکنشی یافت نشد",
      icon: Wallet,
    },
  }[type];

  const Icon = content.icon;

  return (
    <div className={`profile-empty-state profile-empty-state--${type}`}>
      <h3>{content.title}</h3>
      <p>{content.description}</p>

      <div className="profile-empty-state__icon">
        <Icon size={type === "error" ? 43 : 54} strokeWidth={1.2} />
      </div>

      {type === "error" && (
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="profile-retry-button"
        >
          <RefreshCw size={14} />
          تلاش مجدد
        </button>
      )}
    </div>
  );
}

export default function OriginalNetProfile({
  sessionId,
}: OriginalNetProfileProps) {
  const [profileData, setProfileData] = useState<TelegramProfile | null>(null);

  const [loadingState, setLoadingState] =
    useState<ProfileLoadingState>("loading");

  useEffect(() => {
    if (!sessionId) {
      setLoadingState("loading");
      setProfileData(null);
      return;
    }

    const currentSessionId: string = sessionId;

    let isActive = true;

    async function loadProfile() {
      try {
        setLoadingState("loading");

        const data = await fetchTelegramProfile(currentSessionId);

        if (isActive) {
          setProfileData(data);
          setLoadingState("success");
        }
      } catch (error) {
        console.error("[Original Net] Profile loading error:", error);

        if (isActive) {
          setProfileData(null);
          setLoadingState("error");
        }
      }
    }

    loadProfile();

    return () => {
      isActive = false;
    };
  }, [sessionId]);

  if (loadingState === "loading") {
    return <EmptyState type="loading" />;
  }

  if (loadingState === "error" || !profileData) {
    return <EmptyState type="error" />;
  }

  return (
    <main className="profile-page" dir="rtl">
      <div className="profile-layout">
        <div className="profile-main">
          <ProfileHeader profile={profileData} />

          <ProfileInformation profile={profileData} />

          {sessionId ? (
            <ActivitySection sessionId={sessionId} />
          ) : (
            <EmptyState type="loading" />
          )}
        </div>
      </div>
    </main>
  );
}
