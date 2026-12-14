import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  alternates: siteUrl ? { canonical: siteUrl } : undefined,
  title: "김동우 ♥ 우유림 결혼합니다.",
  description: "우리의 소중한 날에 초대합니다.",
  openGraph: {
    title: "김동우 ♥ 우유림 결혼합니다.",
    description: "우리의 소중한 날에 초대합니다.",
    images: [{ url: "/images/og-img.jpg", width: 1200, height: 630, alt: "김동우 ♥ 우유림 결혼식" }],
    type: "website",
    url: siteUrl
  },
  twitter: { card: "summary_large_image", title: "김동우 ♥ 우유림 결혼합니다.", images: ["/images/og-img.jpg"] }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>
        <Script src="https://t1.kakaocdn.net/kakao_js_sdk/2.8.1/kakao.min.js" strategy="afterInteractive" />
        {children}
      </body>
    </html>
  );
}
