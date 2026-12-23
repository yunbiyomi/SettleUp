// 은행 선택 목록 (자주 쓰는 순). 목록에 없으면 결과 페이지에서 "직접 입력"을 고른다
export const BANKS = [
    "카카오뱅크",
    "토스뱅크",
    "KB국민은행",
    "신한은행",
    "우리은행",
    "하나은행",
    "NH농협은행",
    "IBK기업은행",
    "케이뱅크",
    "우체국",
    "새마을금고",
    "신협",
    "SC제일은행",
    "한국씨티은행",
    "Sh수협은행",
    "KDB산업은행",
    "iM뱅크",
    "부산은행",
    "경남은행",
    "광주은행",
    "전북은행",
    "제주은행",
] as const;

export function isListedBank(bank: string): boolean {
    return (BANKS as readonly string[]).includes(bank);
}
