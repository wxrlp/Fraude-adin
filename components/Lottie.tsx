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
    return () => anim.destroy();
  }, [src]);

  return <div ref={ref} className={className} aria-hidden />;
}
