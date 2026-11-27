
import type { TopUser } from "../../types/topUser.types";
import { BadgeCheck, Crown, Medal, ShieldCheck } from "lucide-react";

import "./TopUserCard.css";

interface TopUserCardProps {
  user: TopUser;
  onClick?: (user: TopUser) => void;
  compact?: boolean;
}

export default function TopUserCard({
  user,
  onClick,
  compact = false,
}: TopUserCardProps) {
  const medalClass = `top-user-card--${user.medal}`;

  return (
    <button
      type="button"
      className={`top-user-card ${medalClass} ${
        compact ? "top-user-card--compact" : ""
      }`}
      onClick={() => onClick?.(user)}
    >
      <div className="top-user-card__rank">
        {user.rank === 1 ? (
          <Crown size={17} />
        ) : user.rank <= 3 ? (
          <Medal size={16} />
        ) : (
          <span>#{user.rank}</span>
        )}
      </div>

      <div className="top-user-card__avatar-wrapper">
        {user.avatarUrl ? (
          <img
            className="top-user-card__avatar"
            src={user.avatarUrl}
            alt={user.displayName}
          />
        ) : (
          <div className="top-user-card__avatar top-user-card__avatar--empty">
            {user.displayName.slice(0, 1)}
          </div>
        )}

        {user.verified && (
          <span className="top-user-card__verified">
            <BadgeCheck size={14} />
          </span>
        )}
      </div>

      <div className="top-user-card__identity">
        <div className="top-user-card__name">
          <span>{user.displayName}</span>
        </div>

        <span className="top-user-card__username">
          @{user.username.replace(/^@/, "")}
        </span>
      </div>

      <div className="top-user-card__score">
        <span className="top-user-card__score-value">
          {user.score.toLocaleString("en-US")}
        </span>
        <span className="top-user-card__score-label">
          POINTS
        </span>
      </div>

      <div className="top-user-card__level">
        <ShieldCheck size={13} />
        <span>{user.level}</span>
      </div>
    </button>
  );
}
