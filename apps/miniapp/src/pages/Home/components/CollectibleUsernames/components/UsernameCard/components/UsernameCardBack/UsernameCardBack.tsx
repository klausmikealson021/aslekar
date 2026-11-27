
import type { CollectibleUsername } from "../../../../types/collectibleUsername.types";

import UsernameAttributes from "../UsernameAttributes/UsernameAttributes";
import UsernamePrice from "../UsernamePrice/UsernamePrice";

interface UsernameCardBackProps {
  username: CollectibleUsername;
  onBack: () => void;
}

export default function UsernameCardBack({
  username,
  onBack,
}: UsernameCardBackProps) {
  return (
    <div className="username-card-back">
      <div className="username-card-back__header">
        <span className="username-card-back__label">
          USERNAME DETAILS
        </span>

        <strong dir="ltr">
          @{username.username.replace(/^@/, "")}
        </strong>
      </div>

      <div className="username-card-back__content">
        <UsernameAttributes username={username} />
        <UsernamePrice username={username} />

        <div className="username-card-back__source">
          <span>منبع اطلاعات:</span>
          <strong>
            {username.source.provider === "fragment"
              ? "Fragment"
              : username.source.provider === "sales_tracker"
                ? "Sales Tracker"
                : username.source.provider === "getgems"
                  ? "Getgems"
                  : "Original Net"}
          </strong>
        </div>

        {username.source.updatedAt && (
          <div className="username-card-back__updated">
            آخرین به‌روزرسانی:{" "}
            {new Date(username.source.updatedAt).toLocaleString("fa-IR")}
          </div>
        )}
      </div>

      <button
        type="button"
        className="username-card-back__back-button"
        onClick={onBack}
      >
        بازگشت به کارت
      </button>
    </div>
  );
}
