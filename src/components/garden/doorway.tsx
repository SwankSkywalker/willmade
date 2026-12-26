"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { useGardenGate} from "@/lib/use-garden-gate";
import { useLook } from "@/lib/use-look";
import { SoundWaves } from "./hills-of-sound";
import { styles } from "./doorway.module.css";

interface DoorwayProps {
  title: string;
  description: string;
  door: "moon" | "arch" | "shoji";
  world: "flip" | "light" | "dark";
  layers: { image: { src: string }; depth: number }[];
  children?: ReactNode;
}

export function Doorway({
  title,
  description,
  door,
  world,
  layers,
  children,
}: DoorwayProps) {
  const root = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const crossing = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  const { open, goHome } = useGardenGate();
  useLook(root);

  // A world locked to light or dark isn't the vis opp.
  const canCross = open && world === "flip";

  async function stepThrough() {
    const veil = crossing.current;
    const opening = frame.current;
    if (busy.current || !veil || !opening) return;
    busy.current = true;

    try {
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!calm) {
        const box = opening.getBoundingClientRect();
        const x = box.left + box.width / 2;
        const y = box.top + box.height / 2;
        // Far enuff to reach the furthest screen corner.
        const reach = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y),
        );
        // Freeze the far sides color: it flips when the theme does.
        veil.style.background = getComputedStyle(opening).backgroundColor;
        veil.hidden = false;
        await veil.animate(
          [
            { clipPath: `circle(0px at ${x}px ${y}px` },
            { clipPath: `circle(${reach}px at ${x}px ${y}px` },
          ],
          { duration: 700, easing: "cubic-bezier(.6,0,.2,1"), fill: "forwards" }
        ).finished;
      }

      goHome();
      // The button is about to dissapear, so keep focus here.
      root.current?.focus({ preventScroll: true });

      if (!calm) {
        await veil.animate([{ opacity: 1}, { opacity: 0}], { duration: 300 })
          .finished;
      }
    } catch {
      // Animation cancelled, e.g. nav away mid-step.
    } finally {
      veil.getAnimations().forEach((animation) => animation.cancel());
      veil.hidden = true;
      busy.current = false;
    }
  }

  return (
  <article
      ref={root}
      tabIndex={-1}
      aria-label={title}
      data-world={world}
      className={cn(styles.doorway, "outline-none")}
  >
    <div
      ref={frame}
      role="img"
      aria-label={description}
      className={cn(styles.frame, styles[door])}
    >
      {layers.length === 0 ? (
        <SoundWaves />
      ) : (
        layers.map(({ image, depth }) => (
          <div
            key={image.src}
            classname={styles.layer}
            style={{ "--depth": depth} as CSSProperties}
          >
            <Image src={image.src} alt="" fill sizes="(max-width: 700px) 130vw, 710px" />
          </div>
        ))
      )}
    </div>

    {canCross && (
      <>
        {/** Haring's motion lines: this door's alive baby. */}
        <svg
          viewBox="0 0 44 44"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          aria-hidden="true"
          className={styles.marks}
        >
          <path d="M8 18 10 5M20 24 32 12M26 36 39 34" />
        </svg>
        <button
          type="button"
          onClick={stepThrough}
          className="mt-4 min-h-11 w-full rounded-full bg-foreground px-6 font-semibold text-background focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground sm:w-auto"
        >
          Step Inside?<span className="sr-only">: {title}</span>
        </button>
      </>
    )}
    <div className="mt-6">{children}</div>
    <div ref={crossing} hidden aria-hidden="true" className={styles.crossing} />
  </article>
  );
}

/** One quiet announcement for the wholen page, not one per door. */
export function GardenAnnouncer() {
  const { open } = useGardenGate();
  return (
    <p aria-live="polite" className="sr-only">
      { open ? "A door in the Garden has opened." : ""}
    </p>
  );
}
