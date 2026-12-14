"use client";

import { useEffect, useRef } from "react";
import ScrollReveal from "@/components/ScrollReveal";
import { weddingConfig } from "@/config/wedding";

declare global { interface Window { naver: any; Kakao?: any; } }

type NavigationType = "naver" | "tmap" | "kakao";

const navigationIcons: Record<NavigationType, { official: string; fallback: string; label: string }> = {
  naver: {
    official: "https://play-lh.googleusercontent.com/URf_NsdR_zz2jAQFWHQf2ArOPdAa7n0Exolkm0h4ydFvmUMxG4puOam19EahHIge16Ojl0_jNRnoH1LRVad_SQ=w240-h480",
    fallback: "/icons/naver-map.svg",
    label: "네이버 내비"
  },
  tmap: {
    official: "https://play-lh.googleusercontent.com/49iwmmjM20TL_OlZucUw1y3xxA3ZmjO7ZDV_8vcGi8Ef4yq0naS7rLantFLxyUDUCBMBTzuROn1kOWvbPZA=w240-h480",
    fallback: "/icons/tmap.svg",
    label: "티맵"
  },
  kakao: {
    official: "https://play-lh.googleusercontent.com/EIIH4FHiPuT8GKBy8-8Mlnr0SKoaMFmZJbBG62EBz30Fwe4c926qMZT6vSXukHDcnD6RxeanPoTefQ2vv2buzGA=w240-h480",
    fallback: "/icons/kakao-navi.svg",
    label: "카카오내비"
  }
};

function NavIcon({ type }: { type: NavigationType }) {
  const icon = navigationIcons[type];
  return (
    <span className={`nav-icon nav-icon-${type}`} aria-hidden="true">
      <img
        src={icon.official}
        alt=""
        onError={function (event) {
          event.currentTarget.onerror = null;
          event.currentTarget.src = icon.fallback;
        }}
      />
    </span>
  );
}

export default function Location() {
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(function () {
    const clientId = process.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID;
    if (!clientId) return;

    function initMap() {
      if (!window.naver || !window.naver.maps || !mapRef.current) return;
      const position = new window.naver.maps.LatLng(weddingConfig.venue.latitude, weddingConfig.venue.longitude);
      const map = new window.naver.maps.Map(mapRef.current, {
        center: position,
        zoom: 16,
        zoomControl: true,
        zoomControlOptions: { position: window.naver.maps.Position.TOP_RIGHT }
      });
      new window.naver.maps.Marker({ position: position, map: map });
    }

    if (window.naver && window.naver.maps) { initMap(); return; }
    const script = document.createElement("script");
    script.src = "https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=" + clientId;
    script.async = true;
    script.onload = initMap;
    document.head.appendChild(script);
    return function () { script.remove(); };
  }, []);

  function openNaver() {
    window.open("https://map.naver.com/p/search/" + encodeURIComponent(weddingConfig.venue.name), "_blank", "noopener,noreferrer");
  }
  function openTmap() {
    const venue = weddingConfig.venue;
    const appUrl = "tmap://route?goalname=" + encodeURIComponent(venue.name + " " + venue.hall) + "&goalx=" + venue.longitude + "&goaly=" + venue.latitude;
    window.location.href = appUrl;
  }
  function openKakao() {
    const venue = weddingConfig.venue;
    const destinationName = venue.name + " " + venue.hall;
    const key = process.env.NEXT_PUBLIC_KAKAO_JS_KEY;

    // Kakao Navi SDK is the preferred launch path on both iOS and Android.
    if (key && window.Kakao) {
      try {
        if (!window.Kakao.isInitialized()) window.Kakao.init(key);
        if (window.Kakao.Navi && typeof window.Kakao.Navi.start === "function") {
          window.Kakao.Navi.start({
            name: destinationName,
            x: venue.longitude,
            y: venue.latitude,
            coordType: "wgs84"
          });
          return;
        }
      } catch (error) {
        console.error("Kakao Navi launch failed", error);
      }
    }

    // SDK is not configured: try the native app scheme without a delayed redirect
    // (a delayed web redirect can interrupt a successful app launch).
    const appUrl = "kakaonavi://navigate?name=" + encodeURIComponent(destinationName)
      + "&x=" + venue.longitude + "&y=" + venue.latitude + "&coord_type=wgs84";
    window.location.href = appUrl;
  }

  return (
    <section className="location-section">
      <ScrollReveal>
        <p className="eyebrow">LOCATION</p>
        <h2 className="section-title">오시는 길</h2>
        <div className="map-wrap" ref={mapRef}><div className="map-placeholder">지도를 불러오는 중입니다.</div></div>
        <div className="location-copy">
          <strong>{weddingConfig.venue.name} {weddingConfig.venue.hall}</strong>
          <p>{weddingConfig.venue.address}</p>
        </div>
        <div className="route-info">
          <h3 className="route-title">내비게이션</h3>
          <p className="route-desc">원하시는 앱을 선택하시면 길안내가 시작됩니다.</p>
          <div className="navigation-row">
            <button type="button" className="invitation-button invitation-button-soft" onClick={openKakao}><NavIcon type="kakao"/><span>카카오내비</span></button>
            <button type="button" className="invitation-button invitation-button-soft" onClick={openNaver}><NavIcon type="naver"/><span>네이버 내비</span></button>
            <button type="button" className="invitation-button invitation-button-soft" onClick={openTmap}><NavIcon type="tmap"/><span>티맵</span></button>
          </div>

          <div className="route-divider" />

          <h3 className="route-title">지하철</h3>
          <ul className="route-list">
            <li><i className="route-dot dot-subway" />1호선 중동역 2번 출구</li>
          </ul>
          <p className="route-note">· 2번 출구에서 도보 약 10분</p>

          <div className="route-divider" />

          <h3 className="route-title">버스</h3>
          <ul className="route-list">
            <li><i className="route-dot dot-bus" />송내역 정류장 하차</li>
          </ul>
          <p className="route-note">· 하차 후 셔틀 또는 도보로 이용해 주세요.</p>

          <div className="route-divider" />

          <h3 className="route-title">주차</h3>
          <ul className="route-list">
            <li><i className="route-dot dot-parking" />웨딩홀 지하 주차장 이용 가능</li>
          </ul>
        </div>
      </ScrollReveal>
    </section>
  );
}
