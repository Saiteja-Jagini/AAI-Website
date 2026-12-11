"use client";

import { useEffect, useRef } from "react";
import "./ReactiveText.css";

interface ReactiveTextProps {
  children: string;
  className?: string;
  strength?: number;
  radius?: number;
}

/** A damped spring bends the phrase into an arc while hovered. */
export function ReactiveText({ children, className = "", strength = 0.5 }: ReactiveTextProps) {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    const letters = Array.from(container.querySelectorAll<HTMLSpanElement>(".reactive-letter"));
    const values = letters.map(() => ({ y: 0, angle: 0, vy: 0, va: 0 }));
    let active = false;
    let frame = 0;
    let last = 0;
    let pointer = 0.5;

    const animate = (time: number) => {
      const dt = Math.min((time - (last || time)) / 16.67, 2);
      last = time;
      const height = Math.min(22, container.getBoundingClientRect().height * 0.33) * strength * 1.8;
      let moving = false;
      values.forEach((value, index) => {
        const position = letters.length === 1 ? 0.5 : index / (letters.length - 1);
        const arch = Math.sin(Math.PI * position);
        const proximity = Math.max(0.45, 1 - Math.abs(position - pointer) * 0.55);
        const targetY = active ? -height * arch * proximity : 0;
        const targetAngle = active ? height * Math.cos(Math.PI * position) * proximity * 0.55 : 0;
        value.vy = (value.vy + (targetY - value.y) * 0.14 * dt) * Math.pow(0.72, dt);
        value.va = (value.va + (targetAngle - value.angle) * 0.14 * dt) * Math.pow(0.72, dt);
        value.y += value.vy * dt;
        value.angle += value.va * dt;
        letters[index].style.transform = `translate3d(0, ${value.y.toFixed(2)}px, 0) rotate(${value.angle.toFixed(2)}deg)`;
        moving ||= Math.abs(targetY - value.y) + Math.abs(value.vy) + Math.abs(targetAngle - value.angle) + Math.abs(value.va) > 0.05;
      });
      frame = moving ? requestAnimationFrame(animate) : 0;
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(animate); };
    const enter = () => { active = true; schedule(); };
    const leave = () => { active = false; schedule(); };
    const move = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointer = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      schedule();
    };
    container.addEventListener("pointerenter", enter);
    container.addEventListener("pointermove", move);
    container.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      container.removeEventListener("pointerenter", enter);
      container.removeEventListener("pointermove", move);
      container.removeEventListener("pointerleave", leave);
    };
  }, [children, strength]);

  return (
    <span ref={containerRef} className={`reactive-text ${className}`} aria-label={children}>
      {Array.from(children).map((char, index) => (
        <span key={index} className={`reactive-letter${char === " " ? " space" : ""}`} aria-hidden="true">
          {char === " " ? "\u00a0" : char}
        </span>
      ))}
    </span>
  );
}
