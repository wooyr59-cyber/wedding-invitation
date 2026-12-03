"use client";

import { useEffect, useState } from "react";
import ScrollReveal from "@/components/ScrollReveal";

type Guest = { name: string; message: string };

export default function Guestbook() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [items, setItems] = useState<Guest[]>([]);
  const [activeModal, setActiveModal] = useState<"list" | "write" | null>(null);
  const [storageReady, setStorageReady] = useState(false);

  useEffect(function () {
    try {
      const saved = window.localStorage.getItem("wedding-guestbook-v1");
      if (saved) setItems(JSON.parse(saved) as Guest[]);
    } catch (error) {
      console.warn("Guestbook data could not be loaded", error);
    }
    setStorageReady(true);
  }, []);

  useEffect(function () {
    if (!storageReady) return;
    try {
      window.localStorage.setItem("wedding-guestbook-v1", JSON.stringify(items));
    } catch (error) {
      console.warn("Guestbook data could not be saved", error);
    }
  }, [items, storageReady]);

  // 전체보기/작성 모달이 열려 있는 동안 페이지 뒷배경 스크롤을 잠급니다.
  useEffect(function () {
    if (!activeModal) return;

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

    return function () {
      body.style.position = previous.position;
      body.style.top = previous.top;
      body.style.left = previous.left;
      body.style.right = previous.right;
      body.style.width = previous.width;
      body.style.overflow = previous.overflow;
      html.style.overflow = previous.htmlOverflow;
      window.scrollTo(0, scrollY);
    };
  }, [activeModal]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    setItems(function (previous) { return [{ name: name.trim(), message: message.trim() }, ...previous]; });
    setName("");
    setMessage("");
    setActiveModal("list");
  }

  return <section className="paper-section guestbook-section">
    <ScrollReveal>
      <p className="eyebrow">GUESTBOOK</p>
      <h2 className="section-title">축하의 한마디</h2>
      <p className="section-desc">두 사람에게 따뜻한 축하의 마음을 남겨주세요.</p>
      <div className="guestbook-actions">
        <button type="button" className="invitation-button invitation-button-soft" onClick={() => setActiveModal("list")}>전체보기</button>
        <button type="button" className="invitation-button invitation-button-primary" onClick={() => setActiveModal("write")}>작성</button>
      </div>
    </ScrollReveal>
    {activeModal && <div className="modal-backdrop guestbook-backdrop" onClick={() => setActiveModal(null)}>
      <div className="guestbook-modal" role="dialog" aria-modal="true" aria-labelledby="guestbook-modal-title" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={() => setActiveModal(null)} aria-label="닫기">×</button>
        <p className="eyebrow">GUESTBOOK</p>
        <h3 id="guestbook-modal-title">{activeModal === "list" ? "축하 메시지" : "축하의 한마디 작성"}</h3>
        {activeModal === "list" ? <div className="guest-list guest-list-modal">
          {items.length === 0 ? <p className="guest-empty">등록된 글이 없습니다.</p> : items.map(function (item, i) {
            return <article key={i}><div><b>{item.name}</b><span>{item.message}</span></div><small>방명록</small></article>;
          })}
        </div> : <form className="guest-form guest-form-modal" onSubmit={submit}>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="이름" maxLength={30} required />
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="축하 메시지를 남겨주세요." rows={5} maxLength={500} required />
          <button type="submit" className="invitation-button invitation-button-primary">등록하기</button>
        </form>}
      </div>
    </div>}
  </section>;
}
