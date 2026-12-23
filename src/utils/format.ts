// 금액 표시: 12,345원 / 8,566.67원
export function formatWon(value: number): string {
    return `${value.toLocaleString("ko-KR")}원`;
}
