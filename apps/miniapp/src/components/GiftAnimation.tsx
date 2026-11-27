
import { useEffect, useRef } from "react";
import lottie, { type AnimationItem } from "lottie-web";
import { ungzip } from "pako";

interface GiftAnimationProps {
  gift: string;
  className?: string;
}

export default function GiftAnimation({
  gift,
  className
}: GiftAnimationProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let animation: AnimationItem | null = null;
    let cancelled = false;

    async function loadAnimation() {
      try {
        const response = await fetch(
          `/assets/gifts/normal/${gift}.tgs`
        );

        if (!response.ok) {
          throw new Error(`Failed to load ${gift}.tgs`);
        }

        const compressedData = new Uint8Array(
          await response.arrayBuffer()
        );

        const jsonText = new TextDecoder().decode(
          ungzip(compressedData)
        );

        const animationData = JSON.parse(jsonText);

        if (cancelled || !containerRef.current) return;

        animation = lottie.loadAnimation({
          container: containerRef.current,
          renderer: "svg",
          loop: true,
          autoplay: true,
          animationData
        });
      } catch (error) {
        console.error(`Gift animation error (${gift}):`, error);
      }
    }

    void loadAnimation();

    return () => {
      cancelled = true;
      animation?.destroy();
    };
  }, [gift]);

  return (
    <div
      ref={containerRef}
      className={className}
      aria-label={gift}
    />
  );
}
