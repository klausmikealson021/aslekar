
import type { TopUser } from "../../types/topUser.types";

import TopUserCard from "../TopUserCard/TopUserCard";

import "./TopUsersList.css";

interface TopUsersListProps {
  users: TopUser[];
  onUserClick?: (user: TopUser) => void;
}

export default function TopUsersList({
  users,
  onUserClick,
}: TopUsersListProps) {
  const remainingUsers = users
    .filter((user) => user.rank >= 4 && user.rank <= 6)
    .sort((a, b) => a.rank - b.rank);

  if (remainingUsers.length === 0) {
    return null;
  }

  return (
    <div className="top-users-list">
      {remainingUsers.map((user) => (
        <TopUserCard
          key={user.id}
          user={user}
          compact
          onClick={onUserClick}
        />
      ))}
    </div>
  );
}
