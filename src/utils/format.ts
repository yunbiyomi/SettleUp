// 금액 표시: 12,345원 / 8,566.67원
export function formatWon(value: number): string {
    return `${value.toLocaleString("ko-KR")}원`;
}

// 영수증 발행 시각: 12.23 22:41
export function formatReceiptDate(date: Date): string {
    const pad = (value: number) => String(value).padStart(2, "0");
    return `${pad(date.getMonth() + 1)}.${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
