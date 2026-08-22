"use client";

import { useEffect, useRef } from "react";
import lottie from "lottie-web";

export default function Lottie({
  src,
  className,
  // Reserve height before the JSON loads so the first paint doesn't collapse
  // to zero and jump when the animation lands. Square unless overridden.
  aspectRatio = "1 / 1",
}: {
  src: string;
  className?: string;
  aspectRatio?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const anim = lottie.loadAnimation({
      container: ref.current!,
      path: src,
      renderer: "svg",
      // Ping-pong, because the last frame does not match the first and a plain
      // loop snaps back. `loop: false` matters: with looping on, lottie has
      // already wrapped past the boundary by the time it reports the cycle, so
      // reversing there plays the snap first and then the reverse. Stopping at
      // the boundary and turning around from that frame is seamless.
      loop: false,
      autoplay: true,
    });
    anim.addEventListener("complete", () => {
      anim.setDirection(anim.playDirection === 1 ? -1 : 1);
      anim.play();
    });
    return () => anim.destroy();
  }, [src]);

  return <div ref={ref} className={className} style={{ aspectRatio }} aria-hidden />;
}
