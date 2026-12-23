import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/ibm-plex-sans-kr/400.css";
import "@fontsource/ibm-plex-sans-kr/500.css";
import "@fontsource/ibm-plex-sans-kr/600.css";
import "@fontsource/geist-mono/400.css";
import "@fontsource/geist-mono/500.css";
import "@fontsource/geist-mono/600.css";
import "./style/reset.css";
import "./style/index.css";
import "./style/receipt.css";
import App from "./App.tsx";
import { applyTheme, getSavedTheme } from "./utils/theme";

// 첫 화면이 그려지기 전에 저장된 테마를 적용해서 깜빡임을 막는다
applyTheme(getSavedTheme());

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <App />
    </StrictMode>
);
