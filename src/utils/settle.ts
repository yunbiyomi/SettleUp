import {
    RoundingMode,
    RoundingUnit,
    type Balance,
    type ExpenseInfo,
    type Member,
    type RoundingRule,
} from "../types";

// "정확히"일 때 남길 소수점 자릿수
const EXACT_DECIMALS = 2;
const EXACT_FACTOR = 10 ** EXACT_DECIMALS;
// 단위로 나눈 값을 정리할 때 쓰는 자릿수 (소수점 여섯째 자리)
const SCALE_PRECISION = 10 ** 6;

// 소수점 둘째 자리까지 정리 (소수 계산 오차 제거용)
function toCents(value: number): number {
    return Math.round(value * EXACT_FACTOR) / EXACT_FACTOR;
}

const ROUND_FUNCTIONS: Record<RoundingMode, (value: number) => number> = {
    [RoundingMode.round]: Math.round,
    [RoundingMode.floor]: Math.floor,
    [RoundingMode.ceil]: Math.ceil,
};

// 금액 하나를 끝자리 규칙에 맞게 처리한다 (예: 10원 올림이면 59,066.67 → 59,070)
export function applyRounding(value: number, rule: RoundingRule): number {
    if (rule.unit === RoundingUnit.exact) {
        return toCents(value);
    }
    // 단위로 나눌 때 생기는 아주 작은 소수 오차(예: 5906.9999999999)로 올림/내림이 어긋나지 않게
    // 먼저 정리한다. 자릿수를 크게 잡아서 실제 금액 차이(예: 100.0033)는 지우지 않는다
    const scaled = Math.round((value / rule.unit) * SCALE_PRECISION) / SCALE_PRECISION;
    return ROUND_FUNCTIONS[rule.mode](scaled) * rule.unit;
}

// 금액을 count명으로 나눈 1인당 금액
export function splitAmount(amount: number, count: number, rule: RoundingRule): number {
    if (count <= 0) {
        return 0;
    }
    return applyRounding(amount / count, rule);
}

// 멤버별 정산 결과. 끝자리 처리는 항목마다 하고, 합계는 처리된 금액을 더한다
// (상세 메시지의 차수별 금액을 더하면 합계와 정확히 맞도록)
export function calculateBalances(
    members: Member[],
    expenses: ExpenseInfo[],
    rule: RoundingRule
): Balance[] {
    return members.map((member) => {
        const shares = expenses
            .filter((expense) => expense.participantIds.includes(member.id))
            .map((expense) => ({
                expenseId: expense.id,
                amount: splitAmount(expense.amount, expense.participantIds.length, rule),
            }));

        const sum = shares.reduce((acc, share) => acc + share.amount, 0);
        // "정확히"일 때 소수를 더하면 0.30000000000000004 같은 오차가 생겨서 한 번 더 정리한다
        const total = toCents(sum);

        return { memberId: member.id, total, shares };
    });
}
