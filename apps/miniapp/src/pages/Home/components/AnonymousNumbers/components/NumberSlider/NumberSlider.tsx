
import type { AnonymousNumber } from "../../types/anonymousNumber.types";
import NumberCard from "../NumberCard/NumberCard";

interface NumberSliderProps {
  numbers: AnonymousNumber[];
}

export default function NumberSlider({ numbers }: NumberSliderProps) {
  const visibleNumbers = numbers.slice(0, 6);

  if (visibleNumbers.length === 0) {
    return null;
  }

  return (
    <div className="number-slider">
      <div className="number-slider__track">
        {visibleNumbers.map((number) => (
          <div className="number-slider__item" key={number.id}>
            <NumberCard number={number} />
          </div>
        ))}
      </div>
    </div>
  );
}
