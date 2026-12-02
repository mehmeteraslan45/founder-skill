"use client";
import { useEffect, useRef } from "react";
/** Görünür alana girince yumuşak beliriş. JS yoksa veya hareket azaltma açıksa içerik zaten görünür. */
export function Reveal({ children, className = "", delay = 0, as: Tag = "div" }: { children: React.ReactNode; className?: string; delay?: number; as?: "div" | "li" | "section" }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    el.classList.add("reveal");
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("is-in"); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <Tag ref={ref as never} className={className} style={{ transitionDelay: `${delay}ms` }}>{children}</Tag>;
}
