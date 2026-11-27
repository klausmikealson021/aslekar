
import type { CollectibleUsername } from "../../types/collectibleUsername.types";
import UsernameCard from "../UsernameCard/UsernameCard";

import "./UsernameSlider.css";

interface UsernameSliderProps {
  usernames: CollectibleUsername[];
}

export default function UsernameSlider({
  usernames,
}: UsernameSliderProps) {
  const visibleUsernames = usernames.slice(0, 6);

  if (visibleUsernames.length === 0) {
    return null;
  }

  return (
    <div
      className="username-slider"
      role="region"
      aria-label="یوزرنیم‌های کلکسیونی"
    >
      <div className="username-slider__track">
        {visibleUsernames.map((username) => (
          <div
            className="username-slider__item"
            key={username.id}
          >
            <UsernameCard username={username} />
          </div>
        ))}
      </div>
    </div>
  );
}
