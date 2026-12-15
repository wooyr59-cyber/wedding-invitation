"use client";

import { useEffect, useState } from "react";
import ScrollReveal from "@/components/ScrollReveal";
import { PencilIcon } from "@/components/Icon";

type Guest = {
  id: number | string;
  name: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};

type ModalType = "list" | "write" | null;

export default function Guestbook() {
  const [name, setName] = useState("");
  const [content, setContent] = useState("");
  const [password, setPassword] = useState("");
  const [items, setItems] = useState<Guest[]>([]);
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editPassword, setEditPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function loadItems() {
    try {
      const response = await fetch("/api/guestbook", { cache: "no-store" });
      if (!response.ok) throw new Error("방명록을 불러오지 못했습니다.");
      const data = await response.json();
      setItems(data.items || []);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "방명록 조회 중 오류가 발생했습니다.");
    }
  }

  useEffect(function () {
    loadItems();
  }, []);

  useEffect(function () {
    if (!activeModal) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return function () {
      document.body.style.overflow = previousOverflow;
    };
  }, [activeModal]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim() || !content.trim() || !password.trim()) return;
    setLoading(true);
    setErrorMessage("");
    try {
      const response = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), content: content.trim(), password: password })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "등록에 실패했습니다.");
      setName("");
      setContent("");
      setPassword("");
      await loadItems();
      setActiveModal("list");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "등록 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  function beginEdit(item: Guest) {
    const enteredPassword = window.prompt("이 글을 작성할 때 입력한 삭제 비밀번호를 입력해 주세요.");
    if (enteredPassword === null) return;
    setEditingId(Number(item.id));
    setEditPassword(enteredPassword);
    setActiveModal("write");
    setName(item.name);
    setContent(item.content);
    setErrorMessage("");
  }

  async function saveEdit(event: React.FormEvent) {
    event.preventDefault();
    if (editingId === null) return;
    setLoading(true);
    setErrorMessage("");
    try {
      const response = await fetch("/api/guestbook", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editingId, name: name.trim(), content: content.trim(), password: editPassword })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "수정에 실패했습니다.");
      cancelEdit();
      await loadItems();
      setActiveModal("list");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "수정 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  function cancelEdit() {
    setEditingId(null);
    setEditPassword("");
    setName("");
    setContent("");
  }

  async function deleteItem(item: Guest) {
    const enteredPassword = window.prompt("이 글을 작성할 때 입력한 삭제 비밀번호를 입력해 주세요.");
    if (enteredPassword === null) return;
    if (!window.confirm("작성한 축하 메시지를 삭제할까요?")) return;
    setErrorMessage("");
    try {
      const response = await fetch("/api/guestbook", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, password: enteredPassword })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "삭제에 실패했습니다.");
      await loadItems();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "삭제 중 오류가 발생했습니다.");
    }
  }

  function formatDate(value: string) {
    return new Date(value)
      .toLocaleDateString("ko-KR", { year: "numeric", month: "2-digit", day: "2-digit" })
      .replace(/\. /g, ".")
      .replace(/\.$/, "");
  }

  function renderPostIt(item: Guest, showEditButton: boolean) {
    return (
      <article className={`guest-postit${showEditButton ? " has-edit" : ""}`} key={item.id}>
        <span className="guest-postit-tape" aria-hidden="true" />
        <div className="guest-postit-actions">
          {showEditButton && (
            <button type="button" className="guest-icon-button" onClick={() => beginEdit(item)} aria-label="수정">
              <PencilIcon />
            </button>
          )}
          <button type="button" className="guest-postit-close" onClick={() => deleteItem(item)} aria-label="삭제">
            ×
          </button>
        </div>
        <span className="guest-postit-text">{item.content}</span>
        <div className="guest-postit-footer">
          <span className="guest-postit-from">from</span>
          <b className="guest-postit-name">{item.name}</b>
          <time className="guest-postit-date">{formatDate(item.createdAt)}</time>
        </div>
      </article>
    );
  }

  return <section className="paper-section guestbook-section">
    <ScrollReveal>
      <p className="eyebrow">GUESTBOOK</p>
      <h2 className="section-title">축하의 한마디</h2>
      <p className="section-desc">두 사람에게 따뜻한 축하의 마음을 남겨주세요.</p>
      {items.length > 0 && <div className="guest-list guest-list-preview">
        {items.slice(0, 3).map(function (item) {
          return renderPostIt(item, false);
        })}
      </div>}
      <div className="guestbook-actions">
        <button type="button" className="invitation-button invitation-button-soft guestbook-all-button" onClick={() => { setErrorMessage(""); setActiveModal("list"); }}>전체보기</button>
        <button type="button" className="invitation-button invitation-button-soft guestbook-write-button" onClick={() => { cancelEdit(); setErrorMessage(""); setActiveModal("write"); }}>작성</button>
      </div>
    </ScrollReveal>
    {activeModal && <div className="modal-backdrop guestbook-backdrop" onClick={() => { setActiveModal(null); cancelEdit(); }}>
      <div className="guestbook-modal" role="dialog" aria-modal="true" aria-labelledby="guestbook-modal-title" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="modal-close" onClick={() => { setActiveModal(null); cancelEdit(); }} aria-label="닫기">×</button>
        <p className="eyebrow">GUESTBOOK</p>
        <h3 id="guestbook-modal-title">{activeModal === "list" ? "축하 메시지" : editingId === null ? "축하의 한마디 작성" : "축하 메시지 수정"}</h3>
        {errorMessage && <p className="guestbook-error" role="alert">{errorMessage}</p>}
        {activeModal === "list" ? <div className="guest-list guest-list-modal">
          {items.length === 0 ? <p className="guest-empty">등록된 글이 없습니다.</p> : items.map(function (item) {
            return renderPostIt(item, true);
          })}
        </div> : <form className="guest-form guest-form-modal" onSubmit={editingId === null ? submit : saveEdit}>
          <input value={name} onChange={(event) => setName(event.target.value)} placeholder="이름" maxLength={50} required />
          <textarea value={content} onChange={(event) => setContent(event.target.value)} placeholder="축하 메시지를 남겨주세요." rows={6} maxLength={5000} required />
          {editingId === null && <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="수정·삭제 비밀번호" minLength={4} maxLength={32} autoComplete="new-password" required />}
          <button type="submit" className="invitation-button invitation-button-soft guestbook-submit-button" disabled={loading}>{loading ? "처리 중..." : editingId === null ? "등록하기" : "수정 완료"}</button>
          {editingId !== null && <button type="button" className="guest-cancel-edit" onClick={cancelEdit}>수정 취소</button>}
        </form>}
      </div>
    </div>}
  </section>;
}