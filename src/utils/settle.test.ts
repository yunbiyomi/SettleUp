import { describe, expect, it } from "vitest";
import { RoundingMode, type ExpenseInfo, type Member } from "../types";
import { applyRounding, calculateBalances, splitAmount } from "./settle";

function member(id: string): Member {
    return { id, name: id, emoji: "🐶", color: "", lightColor: "" };
}

function expense(id: string, amount: number, participantIds: string[]): ExpenseInfo {
    return { id, order: 1, emoji: "📍", place: id, amount, participantIds };
}

describe("applyRounding", () => {
    it("4가지 방식으로 처리한다", () => {
        expect(applyRounding(3333.5, RoundingMode.round)).toBe(3334);
        expect(applyRounding(3333.4, RoundingMode.round)).toBe(3333);
        expect(applyRounding(3333.9, RoundingMode.floor)).toBe(3333);
        expect(applyRounding(3333.1, RoundingMode.ceil)).toBe(3334);
        expect(applyRounding(8566.666, RoundingMode.exact)).toBe(8566.67);
    });
});

describe("splitAmount", () => {
    it("나눠 떨어지면 모든 방식에서 같은 값", () => {
        for (const mode of Object.values(RoundingMode)) {
            expect(splitAmount(30000, 3, mode)).toBe(10000);
        }
    });

    it("나눠 떨어지지 않으면 방식마다 다르다", () => {
        // 25,700 / 3 = 8,566.666...
        expect(splitAmount(25700, 3, RoundingMode.exact)).toBe(8566.67);
        expect(splitAmount(25700, 3, RoundingMode.round)).toBe(8567);
        expect(splitAmount(25700, 3, RoundingMode.floor)).toBe(8566);
        expect(splitAmount(25700, 3, RoundingMode.ceil)).toBe(8567);
    });

    it("인원이 0명이면 0", () => {
        expect(splitAmount(10000, 0, RoundingMode.round)).toBe(0);
    });
});

describe("calculateBalances", () => {
    const members = [member("a"), member("b"), member("c")];

    it("항목마다 1원 단위를 처리하고 합계는 그 합", () => {
        const expenses = [
            expense("e1", 10000, ["a", "b", "c"]),
            expense("e2", 10000, ["a", "b", "c"]),
        ];
        const [a] = calculateBalances(members, expenses, RoundingMode.round);

        expect(a.shares).toEqual([
            { expenseId: "e1", amount: 3333 },
            { expenseId: "e2", amount: 3333 },
        ]);
        // 합계에서 한 번만 반올림했다면 6,667원이 됐을 것
        expect(a.total).toBe(6666);
    });

    it("참여하지 않은 항목은 빠진다", () => {
        const expenses = [expense("e1", 30000, ["a", "b", "c"]), expense("e2", 20000, ["a", "b"])];
        const [a, b, c] = calculateBalances(members, expenses, RoundingMode.round);

        expect(a.total).toBe(20000);
        expect(b.total).toBe(20000);
        expect(c.total).toBe(10000);
        expect(c.shares).toEqual([{ expenseId: "e1", amount: 10000 }]);
    });

    it("항목이 없거나 참여하지 않은 멤버는 0원", () => {
        expect(calculateBalances(members, [], RoundingMode.round)[0]).toEqual({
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
        const [a] = calculateBalances(members, expenses, RoundingMode.exact);
        expect(a.total).toBe(99.99);
    });

    it("결과는 멤버 순서를 따른다", () => {
        const result = calculateBalances(members, [], RoundingMode.round);
        expect(result.map((balance) => balance.memberId)).toEqual(["a", "b", "c"]);
    });
});
