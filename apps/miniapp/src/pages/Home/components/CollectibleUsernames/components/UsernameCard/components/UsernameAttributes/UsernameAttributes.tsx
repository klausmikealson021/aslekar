
import type { CollectibleUsername } from "../../../../types/collectibleUsername.types";

interface UsernameAttributesProps {
  username: CollectibleUsername;
}

const statusLabels: Record<string, string> = {
  for_sale: "در حال فروش",
  auction: "حراج فعال",
  sold: "فروخته شده",
  taken: "تصاحب شده",
  available: "آزاد",
  unavailable: "نامشخص",
};

const saleTypeLabels: Record<string, string> = {
  fixed_price: "قیمت ثابت",
  auction: "مزایده",
  offer: "پذیرش پیشنهاد",
  not_listed: "بدون عرضه فعال",
};

export default function UsernameAttributes({
  username,
}: UsernameAttributesProps) {
  const telegramOwner = username.ownership?.telegramOwner;
  const walletOwner = username.ownership?.walletOwner;

  return (
    <section className="username-attributes">
      <h4 className="username-attributes__title">
        اطلاعات یوزرنیم
      </h4>

      <div className="username-attributes__list">
        <div className="username-attributes__item">
          <span>وضعیت فروش</span>
          <strong>
            {statusLabels[username.sale.status] ?? "نامشخص"}
          </strong>
        </div>

        <div className="username-attributes__item">
          <span>نوع عرضه</span>
          <strong>
            {saleTypeLabels[username.sale.type] ?? "نامشخص"}
          </strong>
        </div>

        {username.availability && (
          <div className="username-attributes__item">
            <span>وضعیت دسترسی</span>
            <strong>
              {statusLabels[username.availability.status] ?? "نامشخص"}
            </strong>
          </div>
        )}

        {telegramOwner?.name && (
          <div className="username-attributes__item">
            <span>مالک تلگرامی</span>
            <strong>{telegramOwner.name}</strong>
          </div>
        )}

        {telegramOwner?.username && (
          <div className="username-attributes__item">
            <span>شناسه مالک</span>
            <strong dir="ltr">@{telegramOwner.username.replace(/^@/, "")}</strong>
          </div>
        )}

        {walletOwner?.address && (
          <div className="username-attributes__item">
            <span>آدرس کیف پول مالک</span>
            <strong dir="ltr">
              {walletOwner.address}
            </strong>
          </div>
        )}
      </div>
    </section>
  );
}
