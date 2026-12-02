"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { weddingConfig } from "@/config/wedding";
import { MessageIcon, PhoneIcon } from "@/components/Icon";

const contactGroups = [
  { side: "신랑측", people: weddingConfig.family.groom.filter(function (person) { return person.label === "신랑" || person.label === "아버지" || person.label === "어머니"; }) },
  { side: "신부측", people: weddingConfig.family.bride.filter(function (person) { return person.label === "신부" || person.label === "아버지" || person.label === "어머니"; }) },
];

export default function Contact() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(function () {
    setMounted(true);
  }, []);

  useEffect(function () {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return function () {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return <>
    <button type="button" className="invitation-button invitation-button-soft contact-open" onClick={() => setOpen(true)}>연락하기</button>
    {mounted && open && createPortal(
      <div className="modal-backdrop" onClick={() => setOpen(false)}>
        <div
          className="contact-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-modal-title"
          onClick={function (e) { e.stopPropagation(); }}
        >
          <button type="button" className="modal-close" onClick={() => setOpen(false)} aria-label="닫기">×</button>
          <p className="eyebrow">CONTACT</p>
          <h3 id="contact-modal-title">연락하기</h3>
          <div className="contact-groups">
            {contactGroups.map(function (group) { return <section className="contact-family" key={group.side}>
              <h4>{group.side}</h4>
              {group.people.map(function (person) { return <div className="contact-row" key={person.label}>
                <div><span>{person.label}</span><strong>{person.name}</strong></div>
                <div className="contact-actions">
                  <a href={`tel:${person.phone}`} aria-label={`${group.side} ${person.label} 전화하기`}><PhoneIcon /></a>
                  <a href={`sms:${person.phone}`} aria-label={`${group.side} ${person.label} 문자하기`}><MessageIcon /></a>
                </div>
              </div>; })}
            </section>; })}
          </div>
        </div>
      </div>,
      document.body
    )}
  </>;
}
