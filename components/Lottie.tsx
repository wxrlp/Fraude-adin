"use client";

import { useEffect, useRef } from "react";
import lottie from "lottie-web";

export default function Lottie({
  src,
  className,
}: {
  src: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const anim = lottie.loadAnimation({
      container: ref.current!,
      path: src,
      renderer: "svg",
      loop: true,
      autoplay: true,
    });
    // Ping-pong. The last frame does not match the first, so a plain loop
    // snaps back; reversing on each completion hides the seam.
    anim.addEventListener("loopComplete", () => {
      anim.setDirection(anim.playDirection === 1 ? -1 : 1);
      anim.play();
    });
    return () => anim.destroy();
  }, [src]);

  return <div ref={ref} className={className} aria-hidden />;
}
