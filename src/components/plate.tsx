"use client";

import { useId } from "react";
import type { Plate } from "@/lib/types";

export function PlateArt({ plate, label }: { plate: Plate; label?: string }) {
  const raw = useId().replace(/:/g, "");
  const grain = `grain-${raw}`;

  return (
    <svg
      viewBox="0 0 400 500"
      role="img"
      aria-label={label}
      className="block h-full w-full"
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="400" height="500" fill={plate.swatch} />
      <g fill={plate.ink}>
        <Garment kind={plate.kind} />
      </g>
      <filter id={grain}>
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" />
        <feColorMatrix type="saturate" values="0" />
        <feComponentTransfer>
          <feFuncA type="linear" slope="0.22" />
        </feComponentTransfer>
      </filter>
      <rect width="400" height="500" filter={`url(#${grain})`} />
    </svg>
  );
}

function Garment({ kind }: { kind: Plate["kind"] }) {
  switch (kind) {
    case "hoodie":
      return (
        <path d="M118 214c18-62 48-92 82-92s64 30 82 92l46 28-22 62-36-22v168H130V282l-36 22-22-62z M168 318h64v42h-64z" />
      );
    case "overshirt":
      return (
        <g>
          <path d="M132 168l68-36 68 36 42 28-18 48-28-16v210H136V228l-28 16-18-48z" />
          <path d="M200 140v250" stroke="currentColor" strokeWidth="3" opacity="0.35" />
          <circle cx="200" cy="196" r="3" opacity="0.45" />
          <circle cx="200" cy="230" r="3" opacity="0.45" />
          <circle cx="200" cy="264" r="3" opacity="0.45" />
        </g>
      );
    case "cargo":
      return (
        <path d="M148 118h104l14 150-8 150h-46l-6-150h-12l-6 150h-46l-8-150z M112 196h36v48h-36z M252 196h36v48h-36z" />
      );
    case "tank":
      return (
        <path d="M150 150c18-28 28-36 50-36s32 8 50 36l18 18-22 28-14-10-6 196h-52l-6-196-14 10-22-28z" />
      );
    case "cap":
      return (
        <g>
          <path d="M128 262c8-78 28-118 72-118s64 40 72 118z" />
          <path d="M68 258h264c-8 36-62 52-132 52s-124-16-132-52z" />
        </g>
      );
    case "tote":
      return (
        <g>
          <path d="M118 200h164v168H118z" />
          <path d="M150 200c0-48 12-78 50-78s50 30 50 78" fill="none" stroke="currentColor" strokeWidth="14" />
        </g>
      );
    case "polo":
      return (
        <g>
          <path d="M126 196l48-28c8 22 18 34 26 34s18-12 26-34l48 28 22 36-28 18-8-20v176H140V230l-8 20-28-18z" />
          <path d="M186 176h28l-6 22h-16z" opacity="0.35" />
        </g>
      );
    case "trouser":
      return (
        <g>
          <path d="M148 118h104v36H148z" />
          <path d="M152 150h42l6 248h-46z" />
          <path d="M206 150h42l-2 248h-46z" />
        </g>
      );
    case "tee":
      return (
        <path d="M78 196l62-46c10 26 22 40 60 40s50-14 60-40l62 46-28 42-22-14v184H128V224l-22 14z" />
      );
    case "short":
      return <path d="M142 168h116l16 120-10 18H214l-8-78h-12l-8 78H136l-10-18z" />;
    default:
      return null;
  }
}
