import { Theme } from "../types";

const STORAGE_KEY = "theme";

// 저장된 테마 (없거나 읽을 수 없으면 라이트)
export function getSavedTheme(): Theme {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved === Theme.light || saved === Theme.dark ? saved : Theme.light;
    } catch {
        return Theme.light;
    }
}

// 화면에 적용하고 저장
export function applyTheme(theme: Theme) {
    document.documentElement.setAttribute("data-theme", theme);
    // 휴대폰 상단 상태바 색을 종이 뒤 바탕색(--field)에 맞춘다
    const field = getComputedStyle(document.documentElement).getPropertyValue("--field").trim();
    if (field) {
        document.querySelector('meta[name="theme-color"]')?.setAttribute("content", field);
    }
    try {
        localStorage.setItem(STORAGE_KEY, theme);
    } catch {
        // 저장이 막힌 환경(사생활 보호 모드 등)에서는 이번 방문 동안만 적용
    }
}
