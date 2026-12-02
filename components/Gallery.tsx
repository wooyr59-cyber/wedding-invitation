"use client";

import { useEffect, useRef, useState } from "react";
import ScrollReveal from "@/components/ScrollReveal";

const images = Array.from({ length: 13 }, function (_, i) { return { src: `/images/wedding-${String(i + 1).padStart(2,"0")}.jpg`, alt: `웨딩 사진 ${i + 1}` }; });

export default function Gallery() {
  const [all, setAll] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const visible = all ? images : images.slice(0, 9);

  const lightboxOpen = selected !== null;

  useEffect(function () {
    if (!lightboxOpen) return;

    const scrollY = window.scrollY;
    const body = document.body;
    const html = document.documentElement;
    const previous = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
      htmlOverflow: html.style.overflow
    };

    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    body.style.overflow = "hidden";
    html.style.overflow = "hidden";

    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSelected(null);
        return;
      }
      if (e.key === "ArrowRight") {
        setSelected(function (current) { return current === null ? current : (current + 1) % images.length; });
      }
      if (e.key === "ArrowLeft") {
        setSelected(function (current) { return current === null ? current : (current - 1 + images.length) % images.length; });
      }
    }
    window.addEventListener("keydown", key);
    return function () {
      window.removeEventListener("keydown", key);
      body.style.position = previous.position;
      body.style.top = previous.top;
      body.style.left = previous.left;
      body.style.right = previous.right;
      body.style.width = previous.width;
      body.style.overflow = previous.overflow;
      html.style.overflow = previous.htmlOverflow;
      window.scrollTo(0, scrollY);
    };
  }, [lightboxOpen]);

  return <section className="paper-section gallery-section"><ScrollReveal>
    <p className="eyebrow">GALLERY</p>
    <h2 className="section-title">우리의 순간</h2>
    <p className="section-desc">함께한 소중한 순간들을 담았습니다.</p>
    <div className="gallery-grid">{visible.map(function (image, i) { return <button key={image.src} onClick={() => setSelected(i)}><img src={image.src} alt={image.alt}/></button>; })}</div>
    <button type="button" className="gallery-more-button" onClick={() => setAll(!all)} aria-expanded={all}>
      <span>{all ? "사진 접기" : "사진 더보기"}</span>
      <span className="gallery-more-count">{all ? "−" : "+"}</span>
    </button>
  </ScrollReveal>
  {selected !== null && <div
    className="lightbox"
    onClick={() => setSelected(null)}
    onTouchStart={(e) => {
      const touch = e.changedTouches[0];
      touchStart.current = { x: touch.clientX, y: touch.clientY };
    }}
    onTouchEnd={(e) => {
      if (!touchStart.current) return;
      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - touchStart.current.x;
      const deltaY = touch.clientY - touchStart.current.y;
      touchStart.current = null;
      // 가로 이동이 세로 이동보다 크고 충분히 움직였을 때만 사진을 넘깁니다.
      if (Math.abs(deltaX) > 42 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
        setSelected(function (current) {
          if (current === null) return current;
          return deltaX < 0
            ? (current + 1) % images.length
            : (current - 1 + images.length) % images.length;
        });
      }
    }}
  >
    <button type="button" className="lightbox-close" aria-label="사진 닫기" onClick={(e) => { e.stopPropagation(); setSelected(null); }}>×</button>
    <button type="button" className="lightbox-arrow left" aria-label="이전 사진" onClick={(e) => { e.stopPropagation(); setSelected((selected - 1 + images.length) % images.length); }}>‹</button>
    <img
      key={images[selected].src}
      src={images[selected].src}
      alt={images[selected].alt}
      draggable={false}
      onClick={(e) => e.stopPropagation()}
    />
    <button type="button" className="lightbox-arrow right" aria-label="다음 사진" onClick={(e) => { e.stopPropagation(); setSelected((selected + 1) % images.length); }}>›</button>
    <span className="lightbox-counter">{selected + 1} / {images.length}</span>
  </div>}
  </section>;
}
