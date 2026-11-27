
import { ArrowLeft, Trophy } from "lucide-react";

import "./TopUsersHeader.css";

interface TopUsersHeaderProps {
  onViewAll?: () => void;
}

export default function TopUsersHeader({
  onViewAll,
}: TopUsersHeaderProps) {
  return (
    <header className="top-users-header">
      <div className="top-users-header__info">
        <div className="top-users-header__icon">
          <Trophy size={19} strokeWidth={1.7} />
        </div>

        <div className="top-users-header__titles">
          <span className="top-users-header__english">
            TOP USERS
          </span>

          <h2 className="top-users-header__persian">
            کاربران برتر
          </h2>
        </div>
      </div>

      <button
        type="button"
        className="top-users-header__view-all"
        onClick={onViewAll}
      >
        <span>مشاهده همه</span>
        <ArrowLeft size={15} />
      </button>
    </header>
  );
}
