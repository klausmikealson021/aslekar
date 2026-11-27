
import type { TopUser } from "./types/topUser.types";

import TopUsersHeader from "./components/TopUsersHeader/TopUsersHeader";
import TopUsersPodium from "./components/TopUsersPodium/TopUsersPodium";
import TopUsersList from "./components/TopUsersList/TopUsersList";

import "./TopUsers.css";

interface TopUsersProps {
  users?: TopUser[];
  loading?: boolean;
  error?: string | null;
  onViewAll?: () => void;
  onUserClick?: (user: TopUser) => void;
}

export default function TopUsers({
  users = [],
  loading = false,
  error = null,
  onViewAll,
  onUserClick,
}: TopUsersProps) {
  const topUsers = [...users]
    .sort((a, b) => a.rank - b.rank)
    .filter((user) => user.rank >= 1 && user.rank <= 6)
    .slice(0, 6);

  return (
    <section className="top-users">
      <TopUsersHeader onViewAll={onViewAll} />

      {loading ? (
        <div className="top-users__message">
          در حال دریافت اطلاعات کاربران برتر...
        </div>
      ) : error ? (
        <div className="top-users__message top-users__message--error">
          دریافت اطلاعات کاربران با مشکل مواجه شد.
        </div>
      ) : topUsers.length === 0 ? (
        <div className="top-users__message">
          در حال حاضر اطلاعاتی برای نمایش کاربران برتر وجود ندارد.
        </div>
      ) : (
        <div className="top-users__content">
          <TopUsersPodium
            users={topUsers}
            onUserClick={onUserClick}
          />

          <TopUsersList
            users={topUsers}
            onUserClick={onUserClick}
          />
        </div>
      )}
    </section>
  );
}
