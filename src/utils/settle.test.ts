import { describe, expect, it } from "vitest";
import {
    RoundingMode,
    RoundingUnit,
    type ExpenseInfo,
    type Member,
    type RoundingRule,
} from "../types";
import { applyRounding, calculateBalances, splitAmount } from "./settle";

function member(id: string): Member {
    return { id, name: id, emoji: "🐶", color: "", lightColor: "" };
}

function expense(id: string, amount: number, participantIds: string[]): ExpenseInfo {
    return { id, order: 1, emoji: "📍", place: id, amount, participantIds };
}

function rule(unit: RoundingUnit, mode: RoundingMode = RoundingMode.round): RoundingRule {
    return { unit, mode };
}

const EXACT = rule(RoundingUnit.exact);
const ONE_ROUND = rule(RoundingUnit.one, RoundingMode.round);

describe("applyRounding", () => {
    it("1원 단위 반올림/올림/내림", () => {
        expect(applyRounding(3333.5, rule(RoundingUnit.one, RoundingMode.round))).toBe(3334);
        expect(applyRounding(3333.4, rule(RoundingUnit.one, RoundingMode.round))).toBe(3333);
        expect(applyRounding(3333.9, rule(RoundingUnit.one, RoundingMode.floor))).toBe(3333);
        expect(applyRounding(3333.1, rule(RoundingUnit.one, RoundingMode.ceil))).toBe(3334);
    });

    it("정확히는 소수점 둘째 자리까지, 방식은 무시", () => {
        expect(applyRounding(8566.666, rule(RoundingUnit.exact, RoundingMode.ceil))).toBe(8566.67);
        expect(applyRounding(8566.666, rule(RoundingUnit.exact, RoundingMode.floor))).toBe(8566.67);
    });

    it("10원, 100원 단위", () => {
        const value = 59066.67;
        expect(applyRounding(value, rule(RoundingUnit.ten, RoundingMode.round))).toBe(59070);
        expect(applyRounding(value, rule(RoundingUnit.ten, RoundingMode.ceil))).toBe(59070);
        expect(applyRounding(value, rule(RoundingUnit.ten, RoundingMode.floor))).toBe(59060);
        expect(applyRounding(value, rule(RoundingUnit.hundred, RoundingMode.round))).toBe(59100);
        expect(applyRounding(value, rule(RoundingUnit.hundred, RoundingMode.ceil))).toBe(59100);
        expect(applyRounding(value, rule(RoundingUnit.hundred, RoundingMode.floor))).toBe(59000);
    });

    it("이미 단위에 맞는 금액은 그대로", () => {
        for (const mode of Object.values(RoundingMode)) {
            expect(applyRounding(59100, rule(RoundingUnit.hundred, mode))).toBe(59100);
            expect(applyRounding(59070, rule(RoundingUnit.ten, mode))).toBe(59070);
        }
    });

    it("100원 올림에서 1원 미만 차이도 올린다", () => {
        // 30,001 / 3 = 10,000.33... → 100원 올림이면 10,100원
        expect(splitAmount(30001, 3, rule(RoundingUnit.hundred, RoundingMode.ceil))).toBe(10100);
    });
});

describe("splitAmount", () => {
    it("나눠 떨어지면 모든 규칙에서 같은 값", () => {
        for (const unit of Object.values(RoundingUnit)) {
            for (const mode of Object.values(RoundingMode)) {
                expect(splitAmount(30000, 3, rule(unit, mode))).toBe(10000);
            }
        }
    });

    it("나눠 떨어지지 않으면 규칙마다 다르다", () => {
        // 25,700 / 3 = 8,566.666...
        expect(splitAmount(25700, 3, EXACT)).toBe(8566.67);
        expect(splitAmount(25700, 3, rule(RoundingUnit.one, RoundingMode.round))).toBe(8567);
        expect(splitAmount(25700, 3, rule(RoundingUnit.one, RoundingMode.floor))).toBe(8566);
        expect(splitAmount(25700, 3, rule(RoundingUnit.ten, RoundingMode.ceil))).toBe(8570);
        expect(splitAmount(25700, 3, rule(RoundingUnit.hundred, RoundingMode.floor))).toBe(8500);
    });

    it("인원이 0명이면 0", () => {
        expect(splitAmount(10000, 0, ONE_ROUND)).toBe(0);
    });
});

describe("calculateBalances", () => {
    const members = [member("a"), member("b"), member("c")];

    it("항목마다 끝자리를 처리하고 합계는 그 합", () => {
        const expenses = [
            expense("e1", 10000, ["a", "b", "c"]),
            expense("e2", 10000, ["a", "b", "c"]),
        ];
        const [a] = calculateBalances(members, expenses, ONE_ROUND);

        expect(a.shares).toEqual([
            { expenseId: "e1", amount: 3333 },
            { expenseId: "e2", amount: 3333 },
        ]);
        // 합계에서 한 번만 반올림했다면 6,667원이 됐을 것
        expect(a.total).toBe(6666);
    });

    it("10원 올림도 항목마다 처리", () => {
        const expenses = [
            expense("e1", 10000, ["a", "b", "c"]),
            expense("e2", 10000, ["a", "b", "c"]),
        ];
        const [a] = calculateBalances(members, expenses, rule(RoundingUnit.ten, RoundingMode.ceil));
        // 3,333.33 → 3,340 씩
        expect(a.total).toBe(6680);
    });

    it("참여하지 않은 항목은 빠진다", () => {
        const expenses = [expense("e1", 30000, ["a", "b", "c"]), expense("e2", 20000, ["a", "b"])];
        const [a, b, c] = calculateBalances(members, expenses, ONE_ROUND);

        expect(a.total).toBe(20000);
        expect(b.total).toBe(20000);
        expect(c.total).toBe(10000);
        expect(c.shares).toEqual([{ expenseId: "e1", amount: 10000 }]);
    });

    it("항목이 없거나 참여하지 않은 멤버는 0원", () => {
        expect(calculateBalances(members, [], ONE_ROUND)[0]).toEqual({
            memberId: "a",
            total: 0,
            shares: [],
        });
    });

    it("정확히 모드에서 소수 합계 오차가 없다", () => {
        // 100 / 3 = 33.33 씩, 세 번 더하면 99.99
        const expenses = [
            expense("e1", 100, ["a", "b", "c"]),
            expense("e2", 100, ["a", "b", "c"]),
            expense("e3", 100, ["a", "b", "c"]),
        ];
        const [a] = calculateBalances(members, expenses, EXACT);
        expect(a.total).toBe(99.99);
    });

    it("결과는 멤버 순서를 따른다", () => {
        const result = calculateBalances(members, [], ONE_ROUND);
        expect(result.map((balance) => balance.memberId)).toEqual(["a", "b", "c"]);
    });
});
