"use client";

import { useEffect, useRef } from "react";
import lottie from "lottie-web";

export default function Lottie({
  src,
  className,
  // Reserve height before the JSON loads so the first paint doesn't collapse
  // to zero and jump when the animation lands. Square unless overridden.
  aspectRatio = "1 / 1",
  // Ping-pong by default, see below. An animation authored to loop seamlessly
  // (its dotLottie manifest says mode "normal") must NOT bounce: played
  // backwards half the time, a robot that nods turns into a robot that
  // un-nods, which is the tell that something is driving it wrong.
  bounce = true,
}: {
  src: string;
  className?: string;
  aspectRatio?: string;
  bounce?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const anim = lottie.loadAnimation({
      container: ref.current!,
      path: src,
      renderer: "svg",
      // Ping-pong needs `loop: false`: with looping on, lottie has already
      // wrapped past the boundary by the time it reports the cycle, so
      // reversing there plays the snap first and then the reverse. Stopping at
      // the boundary and turning around from that frame is seamless.
      loop: !bounce,
      autoplay: true,
    });
    if (bounce) {
      anim.addEventListener("complete", () => {
        anim.setDirection(anim.playDirection === 1 ? -1 : 1);
        anim.play();
      });
    }
    return () => anim.destroy();
  }, [src, bounce]);

  return <div ref={ref} className={className} style={{ aspectRatio }} aria-hidden />;
}
