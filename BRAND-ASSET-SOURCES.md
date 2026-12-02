# Navigation and Kakao brand asset sources (v5)

The navigation buttons use the current app icons published by the official app publishers in their app-store listings. The original image URLs are used in the UI, with local SVG fallbacks in `public/icons/` so an icon still renders if an external image host is unavailable.

- Kakao Navi: Kakao Mobility app listing on Apple App Store (Kakao Mobility Corp.)
  - App listing: https://play.google.com/store/apps/details?id=com.locnall.KimGiSa
  - Image URL: https://play-lh.googleusercontent.com/EIIH4FHiPuT8GKBy8-8Mlnr0SKoaMFmZJbBG62EBz30Fwe4c926qMZT6vSXukHDcnD6RxeanPoTefQ2vv2buzGA=w240-h480
  - Official Kakao Developers navigation design resources: https://developers.kakao.com/tool/resource/navi
- NAVER Maps: NAVER Corp. app listing on Google Play
  - App listing: https://play.google.com/store/apps/details?id=com.nhn.android.nmap
  - Image URL: https://play-lh.googleusercontent.com/URf_NsdR_zz2jAQFWHQf2ArOPdAa7n0Exolkm0h4ydFvmUMxG4puOam19EahHIge16Ojl0_jNRnoH1LRVad_SQ=w240-h480
  - NAVER brand guide: https://www.navercorp.com/company/brandGuide
- TMAP: TMAP Mobility Co. app listing on Google Play
  - App listing: https://play.google.com/store/apps/details?id=com.skt.tmap.ku
  - Image URL: https://play-lh.googleusercontent.com/49iwmmjM20TL_OlZucUw1y3xxA3ZmjO7ZDV_8vcGi8Ef4yq0naS7rLantFLxyUDUCBMBTzuROn1kOWvbPZA=w240-h480
  - TMAP Mobility official site: https://www.tmapmobility.com/

Local fallback SVGs:
- `public/icons/kakao-navi.svg`
- `public/icons/naver-map.svg`
- `public/icons/tmap.svg`

KakaoTalk share CTA:
- Kakao Developers JavaScript Share documentation: https://developers.kakao.com/docs/ko/kakaotalk-share/js-link
- The feed template uses `buttonTitle: "청첩장 보기"`. The CTA is only part of a message sent through Kakao Share SDK; copying a plain URL or using the operating-system share sheet cannot attach this custom button.
