
import type { ReactNode } from "react";
import "./CollectibleGiftSlider.css";

interface CollectibleGiftSliderProps {
  children: ReactNode;
}

export default function CollectibleGiftSlider({
  children,
}: CollectibleGiftSliderProps) {
  return (
    <div className="collectible-gift-slider">
      <div className="collectible-gift-slider__track">
        {children}
      </div>
    </div>
  );
}
