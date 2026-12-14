"use client";

import { useEffect, useRef, useState } from "react";
import ScrollReveal from "@/components/ScrollReveal";

const images = Array.from({ length: 13 }, function (_, i) { return { src: `/images/wedding-${String(i + 1).padStart(2,"0")}.jpg`, alt: `웨딩 사진 ${i + 1}` }; });
const total = images.length;
// 무한 루프용 슬라이드: [마지막 복제, 1번 ... 마지막, 첫번째 복제]
const slides = [images[total - 1], ...images, images[0]];
const SLIDE_MS = 380;

export default function Gallery() {
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(1);            // slides 기준 위치 (1 ~ total)
  const [animate, setAnimate] = useState(true); // 트랜지션 사용 여부
  const [dragX, setDragX] = useState(0);        // 손가락을 따라 움직이는 거리(px)
  const posRef = useRef(1);
  const busyRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const horizontal = useRef(false);
  const visible = all ? images : images.slice(0, 9);
  const current = ((pos - 1) % total + total) % total;

  function goTo(next: number) {
    posRef.current = next;
    busyRef.current = true;
    setAnimate(true);
    setDragX(0);
    setPos(next);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    // 복제 슬라이드에 도착하면 트랜지션 없이 실제 위치로 순간 이동 → 눈에 띄지 않음
    timerRef.current = window.setTimeout(function () {
      if (posRef.current === total + 1) {
        posRef.current = 1;
        setAnimate(false);
        setPos(1);
      } else if (posRef.current === 0) {
        posRef.current = total;
        setAnimate(false);
        setPos(total);
      }
      busyRef.current = false;
    }, SLIDE_MS + 40);
  }

  function movePhoto(direction: "next" | "prev") {
    if (busyRef.current) return;
    goTo(posRef.current + (direction === "next" ? 1 : -1));
  }

  function openPhoto(index: number) {
    posRef.current = index + 1;
    busyRef.current = false;
    setAnimate(false);
    setDragX(0);
    setPos(index + 1);
    setOpen(true);
  }

  function closePhoto() {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    busyRef.current = false;
    setOpen(false);
  }

  useEffect(function () {
    if (!open) return;

    const body = document.body;
    const previousOverflow = body.style.overflow;
    body.style.overflow = "hidden";

    function key(e: KeyboardEvent) {
      if (e.key === "Escape") { closePhoto(); return; }
      if (e.key === "ArrowRight") movePhoto("next");
      if (e.key === "ArrowLeft") movePhoto("prev");
    }
    window.addEventListener("keydown", key);
    return function () {
      window.removeEventListener("keydown", key);
      body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(function () {
    return function () { if (timerRef.current) window.clearTimeout(timerRef.current); };
  }, []);

  function onTouchStart(e: React.TouchEvent) {
    if (busyRef.current) return;
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
    horizontal.current = false;
  }

  function onTouchMove(e: React.TouchEvent) {
    if (!touchStart.current) return;
    const t = e.touches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    if (!horizontal.current) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      horizontal.current = Math.abs(dx) > Math.abs(dy);
      if (!horizontal.current) { touchStart.current = null; return; }
    }
    setAnimate(false);
    setDragX(dx); // 손가락을 따라 사진이 실시간으로 움직입니다.
  }

  function onTouchEnd(e: React.TouchEvent) {
    if (!touchStart.current || !horizontal.current) { touchStart.current = null; return; }
    const dx = e.changedTouches[0].clientX - touchStart.current.x;
    touchStart.current = null;
    horizontal.current = false;
    const threshold = Math.min(90, window.innerWidth * 0.18);
    if (Math.abs(dx) > threshold) {
      goTo(posRef.current + (dx < 0 ? 1 : -1));
    } else {
      setAnimate(true);
      setDragX(0);
    }
  }

  return <section className="paper-section gallery-section"><ScrollReveal>
    <p className="eyebrow">GALLERY</p>
    <h2 className="section-title">우리의 순간</h2>
    <p className="section-desc">함께한 소중한 순간들을 담았습니다.</p>
    <div className="gallery-grid">{visible.map(function (image, i) { return <button className="gallery-item" key={image.src} type="button" onClick={() => openPhoto(i)} aria-label={`${image.alt} 크게 보기`}><img src={image.src} alt={image.alt} loading="lazy" decoding="async" /></button>; })}</div>
    <button type="button" className="gallery-more-button" onClick={() => setAll(!all)} aria-expanded={all}>
      <span>{all ? "사진 접기" : "사진 더보기"}</span>
      <span className="gallery-more-count">{all ? "−" : "+"}</span>
    </button>
  </ScrollReveal>
  {open && <div
    className="lightbox"
    onClick={closePhoto}
    onTouchStart={onTouchStart}
    onTouchMove={onTouchMove}
    onTouchEnd={onTouchEnd}
    onTouchCancel={onTouchEnd}
  >
    <button type="button" className="lightbox-close" aria-label="사진 닫기" onClick={(e) => { e.stopPropagation(); closePhoto(); }}>×</button>
    <button type="button" className="lightbox-arrow left" aria-label="이전 사진" onClick={(e) => { e.stopPropagation(); movePhoto("prev"); }}>‹</button>
    <div className="lightbox-viewport" onClick={(e) => e.stopPropagation()}>
      <div
        className="lightbox-track"
        style={{
          transform: `translate3d(calc(${-pos * 100}vw + ${dragX}px), 0, 0)`,
          transition: animate ? `transform ${SLIDE_MS}ms cubic-bezier(.22,.72,.24,1)` : "none"
        }}
      >
        {slides.map(function (image, index) {
          return <div className="lightbox-slide" key={index}>
            <img className="lightbox-photo" src={image.src} alt={image.alt} draggable={false} decoding="async" />
          </div>;
        })}
      </div>
    </div>
    <button type="button" className="lightbox-arrow right" aria-label="다음 사진" onClick={(e) => { e.stopPropagation(); movePhoto("next"); }}>›</button>
    <span className="lightbox-counter">{current + 1} / {total}</span>
  </div>}
  </section>;
}
