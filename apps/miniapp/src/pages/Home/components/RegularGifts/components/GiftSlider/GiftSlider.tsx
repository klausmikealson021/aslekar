
import type { ReactNode } from "react";
import "./GiftSlider.css";

interface GiftSliderProps {
  children: ReactNode;
}

export default function GiftSlider({ children }: GiftSliderProps) {
  return (
    <div className="gift-slider">
      <div className="gift-slider__track">
        {children}
      </div>
    </div>
  );
}
