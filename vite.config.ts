import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

// 링크 미리보기(og:image 등)는 https://로 시작하는 전체 주소여야 카카오톡이 이미지를 보여준다.
// index.html의 %SITE_URL%을 배포 주소로 바꾼다.
// - SITE_URL 환경 변수가 있으면 그 값 (개인 도메인을 붙였을 때 Vercel 환경 변수로 지정)
// - 없으면 Vercel이 빌드할 때 알려주는 운영 주소 (VERCEL_PROJECT_PRODUCTION_URL)
// - 로컬 개발에서는 빈 값 → "/og-image.png" 같은 상대 주소
function siteUrl(): Plugin {
    const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
    const url = (process.env.SITE_URL ?? (host ? `https://${host}` : "")).replace(/\/$/, "");
    return {
        name: "site-url",
        transformIndexHtml: (html) => html.replaceAll("%SITE_URL%", url),
    };
}

// https://vite.dev/config/
export default defineConfig({
    plugins: [react(), siteUrl()],
    server: {
        port: 5173,
        strictPort: true,
    },
    css: {
        devSourcemap: true,
    },
});
