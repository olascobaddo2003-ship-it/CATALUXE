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
      className="relative overflow-hidden bg-paper text-ink select-none"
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
      <div className="grid lg:min-h-[680px] lg:grid-cols-2">
        <div
          key={slide.id}
          className="hero-rise pinstripe order-2 flex flex-col justify-center px-6 py-12 lg:order-1 lg:px-16 lg:py-16"
        >
          <p className="kicker">{slide.kicker}</p>
          <h1 className="display mt-5 max-w-xl text-5xl text-navy lg:text-7xl">
            {slide.title}
            <span className="mt-1 block font-display italic text-gold">{slide.accent}</span>
          </h1>
          <p className="mt-6 max-w-md text-sm leading-7 text-mute">{slide.text}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={slide.href} className="btn btn-navy">
              Shop new in
            </Link>
            <Link href="/shop" className="btn btn-ghost">
              View the collection
            </Link>
          </div>
        </div>
        <div className="relative order-1 min-h-[420px] bg-navy lg:order-2 lg:min-h-full">
          <Image
            key={slide.image}
            src={slide.image}
            alt={slide.alt}
            fill
            priority
            unoptimized
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/35 via-transparent to-transparent" />
          {slides.length > 1 ? (
            <div className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 gap-2">
              {slides.map((item, dot) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Go to slide ${dot + 1}`}
                  onClick={() => setIndex(dot)}
                  className={`h-1.5 rounded-full transition-all ${
                    dot === index ? "w-8 bg-gold-bright" : "w-2 bg-paper/80"
                  }`}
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
            className="absolute top-1/2 left-4 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center border border-navy/15 bg-paper/90 text-lg text-navy shadow-sm transition-colors hover:border-gold hover:text-gold md:flex"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={next}
            className="absolute top-1/2 right-4 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center border border-navy/15 bg-paper/90 text-lg text-navy shadow-sm transition-colors hover:border-gold hover:text-gold md:flex"
          >
            ›
          </button>
        </>
      ) : null}
    </section>
  );
}
