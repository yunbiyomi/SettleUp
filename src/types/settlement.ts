// 끝자리 단위: 정확히(소수점 둘째 자리까지) / 1원 / 10원 / 100원
// 값은 처리할 단위 금액. 0은 "정확히"
export const RoundingUnit = {
    exact: 0,
    one: 1,
    ten: 10,
    hundred: 100,
} as const;

export type RoundingUnit = (typeof RoundingUnit)[keyof typeof RoundingUnit];

// 끝자리 처리 방식: 반올림 / 내림 / 올림 ("정확히"일 때는 쓰지 않음)
export const RoundingMode = {
    round: "round",
    floor: "floor",
    ceil: "ceil",
} as const;

export type RoundingMode = (typeof RoundingMode)[keyof typeof RoundingMode];

// 끝자리 처리 규칙 (예: 10원 올림)
export interface RoundingRule {
    unit: RoundingUnit;
    mode: RoundingMode;
}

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
