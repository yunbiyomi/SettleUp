// 1원 단위 처리 방식: 정확히(소수점 포함) / 반올림 / 내림 / 올림
export const RoundingMode = {
    exact: "exact",
    round: "round",
    floor: "floor",
    ceil: "ceil",
} as const;

export type RoundingMode = (typeof RoundingMode)[keyof typeof RoundingMode];

// 메시지 형식: 상세(몇 차, 어디, 얼마) / 간단(누가 얼마)
export const MessageFormat = {
    detail: "detail",
    simple: "simple",
} as const;

export type MessageFormat = (typeof MessageFormat)[keyof typeof MessageFormat];

// 입금 받을 계좌
export interface Account {
    bank: string;
    accountNumber: string;
    holder: string;
}

// 멤버 한 명이 항목 하나에서 내야 하는 금액
export interface BalanceShare {
    expenseId: string;
    amount: number;
}

// 멤버별 정산 결과
export interface Balance {
    memberId: string;
    total: number;
    shares: BalanceShare[];
}
