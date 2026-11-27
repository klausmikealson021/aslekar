
import type { CollectibleUsername } from "./types/collectibleUsername.types";

import UsernameSectionHeader from "./components/UsernameSectionHeader/UsernameSectionHeader";
import UsernameSlider from "./components/UsernameSlider/UsernameSlider";

import "./CollectibleUsernames.css";

interface CollectibleUsernamesProps {
  usernames?: CollectibleUsername[];
  loading?: boolean;
  error?: string | null;
  onViewAll?: () => void;
}

export default function CollectibleUsernames({
  usernames = [],
  loading = false,
  error = null,
  onViewAll,
}: CollectibleUsernamesProps) {
  return (
    <section className="collectible-usernames">
      <UsernameSectionHeader onViewAll={onViewAll} />

      {loading ? (
        <div className="collectible-usernames__message">
          در حال دریافت یوزرنیم‌ها...
        </div>
      ) : error ? (
        <div className="collectible-usernames__message collectible-usernames__message--error">
          دریافت اطلاعات یوزرنیم‌ها با مشکل مواجه شد.
        </div>
      ) : usernames.length === 0 ? (
        <div className="collectible-usernames__message">
          در حال حاضر یوزرنیمی برای نمایش وجود ندارد.
        </div>
      ) : (
        <UsernameSlider usernames={usernames} />
      )}
    </section>
  );
}
