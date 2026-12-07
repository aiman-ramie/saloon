import React, { Children, useId, useLayoutEffect, useRef, useState } from "react";
import SalonIcon from "./SalonIcon.jsx";

export default function CardCarousel({ label, className, controlsBelow = false, children }) {
  const id = useId();
  const track = useRef(null);
  const [slide, setSlide] = useState({ previous: false, next: false });
  const count = Children.count(children);

  useLayoutEffect(() => {
    const row = track.current;
    function updateControls() {
      const previous = row.scrollLeft > 1;
      const next = row.scrollWidth - row.clientWidth - row.scrollLeft > 1;
      setSlide((current) => current.previous === previous && current.next === next ? current : { previous, next });
    }
    updateControls();
    row.addEventListener("scroll", updateControls, { passive: true });
    const observer = new ResizeObserver(updateControls);
    observer.observe(row);
    return () => {
      row.removeEventListener("scroll", updateControls);
      observer.disconnect();
    };
  }, [count]);

  function move(direction) {
    const row = track.current;
    const gap = parseFloat(window.getComputedStyle(row).columnGap) || 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollBy({ left: direction * (row.clientWidth + gap), behavior: reducedMotion ? "auto" : "smooth" });
  }

  const controls = (slide.previous || slide.next) && (
    <div className={controlsBelow ? "fd-carousel-nav fd-carousel-nav-bottom" : "fd-carousel-nav"} role="group" aria-label={label + " navigation"}>
      <button className="fd-control fd-icon-control" type="button" aria-label={"Previous " + label} aria-controls={id}
        disabled={!slide.previous} onClick={() => move(-1)}><SalonIcon name="back" size={18} /></button>
      <button className="fd-control fd-icon-control" type="button" aria-label={"Next " + label} aria-controls={id}
        disabled={!slide.next} onClick={() => move(1)}><SalonIcon name="arrow" size={18} /></button>
    </div>
  );

  return (
    <>
      {!controlsBelow && controls}
      <div className={className} id={id} ref={track} role="region" aria-label={label}>{children}</div>
      {controlsBelow && controls}
    </>
  );
}
