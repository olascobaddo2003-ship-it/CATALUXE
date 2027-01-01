"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";

export type HeroSlide = {
  id: string;
  kicker: string;
  title: string;
  accent: string;
  text: string;
  href: string;
  image: string;
  alt: string;
};

export function HomeHero({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const slide = slides[index] ?? slides[0];
  if (!slide) return null;

  const previous = () => setIndex((current) => (current === 0 ? slides.length - 1 : current - 1));
  const next = () => setIndex((current) => (current + 1) % slides.length);

  return (
    <section
      className="relative bg-[#111] text-white select-none"
      style={{ touchAction: "pan-y" }}
      onPointerDown={(event) => {
        if ((event.target as HTMLElement).closest("a, button")) return;
        start.current = { x: event.clientX, y: event.clientY };
      }}
      onPointerUp={(event) => {
        if (!start.current) return;
        const dx = event.clientX - start.current.x;
        const dy = event.clientY - start.current.y;
        start.current = null;
        if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return;
        if (dx < 0) next();
        else previous();
      }}
    >
      <div className="grid lg:min-h-[640px] lg:grid-cols-2">
        <div key={slide.id} className="hero-rise order-2 flex flex-col justify-center px-6 py-12 lg:order-1 lg:px-16 lg:py-16">
          <p className="text-[12px] font-bold tracking-[0.22em] text-orange uppercase">{slide.kicker}</p>
          <h1 className="mt-4 max-w-xl font-display text-5xl leading-[0.92] text-white lg:text-7xl">
            {slide.title}
            <span className="block text-orange">{slide.accent}</span>
          </h1>
          <p className="mt-6 max-w-md text-sm leading-7 text-white/80">{slide.text}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={slide.href}
              className="inline-flex h-11 items-center bg-orange px-6 text-[12px] font-bold tracking-[0.14em] text-white uppercase"
            >
              Shop new in
            </Link>
            <Link
              href="/shop"
              className="inline-flex h-11 items-center border border-white/50 px-6 text-[12px] font-bold tracking-[0.14em] uppercase"
            >
              View the collection
            </Link>
          </div>
        </div>
        <div className="relative order-1 min-h-[460px] bg-[#1a1a1a] lg:order-2 lg:min-h-full">
          <Image
            key={slide.image}
            src={slide.image}
            alt={slide.alt}
            fill
            priority
            unoptimized
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-contain"
          />
          {slides.length > 1 ? (
            <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-2">
              {slides.map((item, dot) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Go to slide ${dot + 1}`}
                  onClick={() => setIndex(dot)}
                  className={`h-2 rounded-full ${dot === index ? "w-6 bg-orange" : "w-2 bg-white/80"}`}
                />
              ))}
            </div>
          ) : null}
        </div>
      </div>
      {slides.length > 1 ? (
        <>
          <button
            type="button"
            aria-label="Previous slide"
            onClick={previous}
            className="absolute top-1/2 left-3 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/30 text-lg md:flex"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={next}
            className="absolute top-1/2 right-3 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/30 text-lg md:flex"
          >
            ›
          </button>
        </>
      ) : null}
    </section>
  );
}
