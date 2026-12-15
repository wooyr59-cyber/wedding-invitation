"use client";

import { useRef, useState } from "react";
import ScrollReveal from "@/components/ScrollReveal";
import { weddingConfig } from "@/config/wedding";

const CARD_ROTATIONS = [-5, 4, -3, 5, -2, 3];

export default function OurStory() {
  const stories = weddingConfig.story || [];
  const [currentIndex, setCurrentIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  if (stories.length === 0) return null;

  const total = stories.length;
  const currentStory = stories[currentIndex];

  function goNext() {
    setCurrentIndex((prev) => (prev + 1) % total);
  }

  function goPrev() {
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  }

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return;
    const diffX = touchStartX.current - e.changedTouches[0].clientX;
    if (diffX > 35) goNext();
    else if (diffX < -35) goPrev();
    touchStartX.current = null;
  }

  return (
    <section className="paper-section our-story-section">
      <ScrollReveal>
        <p className="eyebrow">OUR STORY</p>
        <h2 className="section-title">우리의 이야기</h2>
        <p className="section-desc">사진을 넘기면 다음 이야기를 보실 수 있습니다</p>

        <div
          className="story-stack"
          onClick={goNext}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          role="button"
          tabIndex={0}
          aria-label="다음 이야기 보기"
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              goNext();
            }
          }}
        >
          <button
            type="button"
            className="story-arrow prev"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            aria-label="이전 이야기"
          >
            &lt;
          </button>

          {stories.map((item, idx) => {
            const offset = (idx - currentIndex + total) % total;
            const isTop = offset === 0;
            const rotate = isTop ? 0 : CARD_ROTATIONS[idx % CARD_ROTATIONS.length];
            const translateY = isTop ? 0 : Math.min(offset * 3, 12);
            const translateX = isTop ? 0 : (idx % 2 === 0 ? -1 : 1) * Math.min(offset * 2, 6);

            return (
              <div
                key={item.id}
                className={`story-polaroid${isTop ? " is-top" : ""}`}
                style={{
                  transform: `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotate}deg)`,
                  zIndex: total - offset,
                }}
              >
                <div className="story-photo-box">
                  <img src={item.image} alt={item.caption} draggable={false} />
                </div>
                <div className="story-caption-row">
                  <p className="story-caption">{item.caption}</p>
                  <span className="story-stamp">#{String(idx + 1).padStart(2, "0")}</span>
                </div>
              </div>
            );
          })}

          <button
            type="button"
            className="story-arrow next"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            aria-label="다음 이야기"
          >
            &gt;
          </button>
        </div>

        <div className="story-meta">
          <span className="story-index">
            <strong>{String(currentIndex + 1).padStart(2, "0")}</strong>
            <span> / {String(total).padStart(2, "0")}</span>
          </span>
          <span className="story-date">{currentStory.date}</span>
        </div>

        <p className="story-content">{currentStory.content}</p>
      </ScrollReveal>
    </section>
  );
}