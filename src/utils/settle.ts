import { RoundingMode, type Balance, type ExpenseInfo, type Member } from "../types";

// "정확히"일 때 남길 소수점 자릿수
const EXACT_DECIMALS = 2;
const EXACT_FACTOR = 10 ** EXACT_DECIMALS;

// 금액 하나를 1원 단위 방식에 맞게 처리한다
export function applyRounding(value: number, mode: RoundingMode): number {
    switch (mode) {
        case RoundingMode.round:
            return Math.round(value);
        case RoundingMode.floor:
            return Math.floor(value);
        case RoundingMode.ceil:
            return Math.ceil(value);
        case RoundingMode.exact:
            return Math.round(value * EXACT_FACTOR) / EXACT_FACTOR;
    }
}

// 금액을 count명으로 나눈 1인당 금액
export function splitAmount(amount: number, count: number, mode: RoundingMode): number {
    if (count <= 0) {
        return 0;
    }
    return applyRounding(amount / count, mode);
}

// 멤버별 정산 결과. 1원 단위 처리는 항목마다 하고, 합계는 처리된 금액을 더한다
// (상세 메시지의 차수별 금액을 더하면 합계와 정확히 맞도록)
export function calculateBalances(
    members: Member[],
    expenses: ExpenseInfo[],
    mode: RoundingMode
): Balance[] {
    return members.map((member) => {
        const shares = expenses
            .filter((expense) => expense.participantIds.includes(member.id))
            .map((expense) => ({
                expenseId: expense.id,
                amount: splitAmount(expense.amount, expense.participantIds.length, mode),
            }));

        const sum = shares.reduce((acc, share) => acc + share.amount, 0);
        // "정확히"일 때 소수를 더하면 0.30000000000000004 같은 오차가 생겨서 한 번 더 정리한다
        const total = applyRounding(sum, RoundingMode.exact);

        return { memberId: member.id, total, shares };
    });
}
