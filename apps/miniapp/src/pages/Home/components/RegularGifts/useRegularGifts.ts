import { useEffect, useState } from "react";
import type { RegularGift } from "./components/GiftCard/GiftCard";
import { regularGifts } from "./data/regularGifts.data";
import { fetchRegularGifts } from "./data/regularGifts.api";

export default function useRegularGifts(enabled = true) {
  const [gifts, setGifts] = useState<RegularGift[]>(regularGifts);

  useEffect(() => {
    if (!enabled) return;

    let isMounted = true;

    fetchRegularGifts()
      .then((databaseGifts) => {
        if (isMounted) {
          setGifts(databaseGifts);
        }
      })
      .catch((error) => {
        console.error(
          "[Original Net] Could not load regular gifts from database:",
          error
        );
      });

    return () => {
      isMounted = false;
    };
  }, [enabled]);

  return gifts;
}