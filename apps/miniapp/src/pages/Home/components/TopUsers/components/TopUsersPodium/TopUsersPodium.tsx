
import type { TopUser } from "../../types/topUser.types";

import TopUserCard from "../TopUserCard/TopUserCard";

import "./TopUsersPodium.css";

interface TopUsersPodiumProps {
  users: TopUser[];
  onUserClick?: (user: TopUser) => void;
}

export default function TopUsersPodium({
  users,
  onUserClick,
}: TopUsersPodiumProps) {
  const first = users.find((user) => user.rank === 1);
  const second = users.find((user) => user.rank === 2);
  const third = users.find((user) => user.rank === 3);

  return (
    <div className="top-users-podium">
      {second && (
        <div className="top-users-podium__second">
          <TopUserCard
            user={second}
            onClick={onUserClick}
          />
        </div>
      )}

      {first && (
        <div className="top-users-podium__first">
          <TopUserCard
            user={first}
            onClick={onUserClick}
          />
        </div>
      )}

      {third && (
        <div className="top-users-podium__third">
          <TopUserCard
            user={third}
            onClick={onUserClick}
          />
        </div>
      )}
    </div>
  );
}
