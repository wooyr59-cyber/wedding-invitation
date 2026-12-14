"use client";

import { useEffect, useState } from "react";
import ScrollReveal from "@/components/ScrollReveal";

declare global {
  interface Window {
    Kakao?: any;
  }
}

export default function Share() {
  const [kakaoReady, setKakaoReady] = useState(false);

  useEffect(function () {
    const key = process.env.NEXT_PUBLIC_KAKAO_JS_KEY;
    if (!key) return;

    let count = 0;
    const timer = window.setInterval(function () {
      count += 1;
      if (window.Kakao) {
        try {
          if (!window.Kakao.isInitialized()) window.Kakao.init(key);
          const ready = window.Kakao.isInitialized() && !!window.Kakao.Share;
          setKakaoReady(ready);
          if (ready) window.clearInterval(timer);
        } catch (error) {
          console.error("Kakao SDK initialization failed", error);
          window.clearInterval(timer);
        }
      }
      if (count >= 40) window.clearInterval(timer);
    }, 250);

    return function () { window.clearInterval(timer); };
  }, []);

  async function copyInvitationLink(invitationUrl: string) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(invitationUrl);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = invitationUrl;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      window.alert("청첩장 링크를 복사했어요.\n\n'청첩장 보기' 버튼이 포함된 카카오톡 카드는 카카오 SDK 공유로 전송해야 표시됩니다.");
    } catch (error) {
      window.alert("링크 복사에 실패했어요. 주소창의 청첩장 주소를 복사해 주세요.");
    }
  }

  function shareKakao() {
    const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;
    const invitationUrl = configuredUrl
      ? configuredUrl.replace(/\/$/, "")
      : window.location.origin;
    const key = process.env.NEXT_PUBLIC_KAKAO_JS_KEY;

    if (!key || !window.Kakao || !window.Kakao.Share) {
      copyInvitationLink(invitationUrl);
      return;
    }

    try {
      if (!window.Kakao.isInitialized()) window.Kakao.init(key);
      if (!window.Kakao.isInitialized()) {
        copyInvitationLink(invitationUrl);
        return;
      }

      // buttonTitle은 피드 템플릿의 기본 '자세히 보기' 버튼명을 변경합니다.
      // URL을 단순 복사하거나 OS 공유 메뉴로 전달하면 이 CTA 버튼은 생성되지 않습니다.
      const shareResult = window.Kakao.Share.sendDefault({
        objectType: "feed",
        content: {
          title: "김동우 ♥ 우유림 결혼합니다.",
          description: "저희의 소중한 날에 초대합니다.",
          imageUrl: `${window.location.origin}/images/og-img.jpg`,
          link: { mobileWebUrl: invitationUrl, webUrl: invitationUrl }
        },
        buttonTitle: "청첩장 보기"
      });
      if (shareResult && typeof shareResult.catch === "function") {
        shareResult.catch(function (error: unknown) {
          console.error("Kakao Talk share failed", error);
          copyInvitationLink(invitationUrl);
        });
      }
    } catch (error) {
      console.error("Kakao Talk share failed", error);
      copyInvitationLink(invitationUrl);
    }
  }

  return (
    <section className="share-section">
      <ScrollReveal>
        <p className="eyebrow">SHARE</p>
        <p className="share-copy">청첩장을 카카오톡으로 전해보세요.</p>
        <button type="button" className="invitation-button invitation-button-primary kakao-share" onClick={shareKakao}>
          <span className="kakao-share-icon" aria-hidden="true">
            <img src="/icons/kakao-talk.svg" alt="" />
          </span>
          <span className="kakao-share-label">카카오톡으로 초대장 보내기</span>
          <span className="kakao-share-arrow" aria-hidden="true">↗</span>
        </button>
        <p className="share-hint">{kakaoReady ? "카카오톡 카드에 '청첩장 보기' 버튼이 포함되어 전송됩니다." : "카카오 SDK 설정 시 '청첩장 보기' 버튼이 포함된 카카오톡 카드로 공유됩니다."}</p>
      </ScrollReveal>
    </section>
  );
}
