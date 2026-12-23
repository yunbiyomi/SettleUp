import type { ReactNode } from "react";
import ThemeToggle from "./ThemeToggle";

interface ReceiptLayoutProps {
    // 가운데 제목. 없으면 왼쪽에 SETTLE-UP 로고 글자
    title?: string;
    // 있으면 왼쪽에 뒤로 가기 버튼
    onBack?: () => void;
    backLabel?: string;
    // 종이 안 내용
    children: ReactNode;
    // 하단 고정 영역 (버튼 등)
    actions?: ReactNode;
}

// 상단 바 / 출력구에서 나오는 종이(스크롤) / 하단 고정 버튼
export default function ReceiptLayout({
    title,
    onBack,
    backLabel = "뒤로 가기",
    children,
    actions,
}: ReceiptLayoutProps) {
    return (
        <div className="receipt-page">
            <div className="receipt-frame">
                <nav className="receipt-nav">
                    {onBack ? (
                        <button
                            type="button"
                            className="receipt-back"
                            onClick={onBack}
                            aria-label={backLabel}
                        >
                            <svg
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M15 18l-6-6 6-6" />
                            </svg>
                        </button>
                    ) : (
                        !title && <span className="receipt-nav-brand">Settle-up</span>
                    )}
                    {title && (
                        <>
                            {!onBack && <span />}
                            <h1 className="receipt-nav-title">{title}</h1>
                        </>
                    )}
                    <span className="receipt-nav-end">
                        <ThemeToggle />
                    </span>
                </nav>

                <div className="receipt-slot" aria-hidden />
                <div className="receipt-feed">
                    <div className="receipt-sheet">{children}</div>
                </div>

                {actions && <div className="receipt-actions">{actions}</div>}
            </div>
        </div>
    );
}
