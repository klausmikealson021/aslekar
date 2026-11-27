
import type { AnonymousNumber } from "../../../../types/anonymousNumber.types";

import NumberAttributes from "../NumberAttributes/NumberAttributes";
import NumberPrice from "../NumberPrice/NumberPrice";

interface NumberCardBackProps {
  number: AnonymousNumber;
  onBack: () => void;
}

const sourceLabels: Record<string, string> = {
  fragment: "Fragment",
  sales_tracker: "Sales Tracker",
  getgems: "Getgems",
  originalnet: "Original Net",
};

export default function NumberCardBack({
  number,
  onBack,
}: NumberCardBackProps) {
  const sourceLabel =
    sourceLabels[number.source.provider] ?? "نامشخص";

  return (
    <div className="number-card-back">
      <div className="number-card-back__header">
        <h3 className="number-card-back__title">
          جزئیات شماره ناشناس
        </h3>

        <span className="number-card-back__number">
          {number.phoneNumber}
        </span>
      </div>

      <div className="number-card-back__content">
        <NumberAttributes number={number} />

        <NumberPrice sale={number.sale} />
      </div>

      <div className="number-card-back__footer">
        <div className="number-card-back__source">
          <span>منبع اطلاعات: {sourceLabel}</span>

          {number.source.updatedAt && (
            <span>
              آخرین بروزرسانی:{" "}
              {new Date(number.source.updatedAt).toLocaleString("fa-IR")}
            </span>
          )}
        </div>

        <button
          type="button"
          className="number-card-back__back-button"
          onClick={onBack}
        >
          بازگشت به کارت
        </button>
      </div>
    </div>
  );
}
