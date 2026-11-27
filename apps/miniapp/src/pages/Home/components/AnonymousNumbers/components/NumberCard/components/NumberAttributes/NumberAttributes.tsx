
import type { AnonymousNumber } from "../../../../types/anonymousNumber.types";

interface NumberAttributesProps {
  number: AnonymousNumber;
}

const statusLabels: Record<string, string> = {
  for_sale: "برای فروش",
  auction: "در مزایده",
  sold: "فروخته شده",
  taken: "واگذار شده",
  available: "موجود",
  unavailable: "نامشخص",
};

const saleTypeLabels: Record<string, string> = {
  fixed_price: "قیمت ثابت",
  auction: "مزایده",
  offer: "پیشنهاد قیمت",
  not_listed: "بدون آگهی فروش",
};

export default function NumberAttributes({
  number,
}: NumberAttributesProps) {
  const telegramOwner = number.ownership?.telegramOwner;
  const walletOwner = number.ownership?.walletOwner;
  const availability = number.availability;

  return (
    <section className="number-attributes">
      <h4 className="number-attributes__title">
        مشخصات و مالکیت
      </h4>

      <div className="number-attributes__list">
        <div className="number-attributes__item">
          <span className="number-attributes__label">شماره</span>
          <span className="number-attributes__value number-attributes__value--technical">
            {number.phoneNumber}
          </span>
        </div>

        <div className="number-attributes__item">
          <span className="number-attributes__label">پیش‌شماره</span>
          <span className="number-attributes__value">+888</span>
        </div>

        <div className="number-attributes__item">
          <span className="number-attributes__label">وضعیت فروش</span>
          <span className="number-attributes__value">
            {statusLabels[number.sale.status] ?? "نامشخص"}
          </span>
        </div>

        <div className="number-attributes__item">
          <span className="number-attributes__label">نوع معامله</span>
          <span className="number-attributes__value">
            {saleTypeLabels[number.sale.type] ?? "نامشخص"}
          </span>
        </div>

        {availability && (
          <div className="number-attributes__item">
            <span className="number-attributes__label">وضعیت دسترسی</span>
            <span className="number-attributes__value">
              {statusLabels[availability.status] ?? "نامشخص"}
            </span>
          </div>
        )}
      </div>

      {(telegramOwner?.name ||
        telegramOwner?.username ||
        telegramOwner?.peerId) && (
        <div className="number-attributes__section">
          <h5 className="number-attributes__section-title">
            مالک تلگرامی
          </h5>

          {telegramOwner.name && (
            <div className="number-attributes__item">
              <span className="number-attributes__label">نام مالک</span>
              <span className="number-attributes__value">
                {telegramOwner.name}
              </span>
            </div>
          )}

          {telegramOwner.username && (
            <div className="number-attributes__item">
              <span className="number-attributes__label">یوزرنیم</span>
              <span className="number-attributes__value number-attributes__value--technical">
                @{telegramOwner.username}
              </span>
            </div>
          )}

          {telegramOwner.peerId && (
            <div className="number-attributes__item">
              <span className="number-attributes__label">شناسه مالک</span>
              <span className="number-attributes__value number-attributes__value--technical">
                {telegramOwner.peerId}
              </span>
            </div>
          )}
        </div>
      )}

      {walletOwner?.address && (
        <div className="number-attributes__section">
          <h5 className="number-attributes__section-title">
            مالک کیف پول
          </h5>

          <div className="number-attributes__item">
            <span className="number-attributes__label">آدرس کیف پول</span>
            <span className="number-attributes__value number-attributes__value--technical">
              {walletOwner.address}
            </span>
          </div>
        </div>
      )}

      {!telegramOwner?.name &&
        !telegramOwner?.username &&
        !telegramOwner?.peerId &&
        !walletOwner?.address && (
          <p className="number-attributes__empty">
            اطلاعات مالکیت در منبع موجود نیست.
          </p>
        )}
    </section>
  );
}
