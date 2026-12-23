import { describe, expect, it } from "vitest";
import {
    MessageFormat,
    RoundingMode,
    RoundingUnit,
    type ExpenseInfo,
    type Member,
    type RoundingRule,
} from "../types";
import { buildMessage, type MessageInput } from "./message";
import { calculateBalances } from "./settle";

const members: Member[] = [
    { id: "c", name: "철수", emoji: "🐶", color: "", lightColor: "" },
    { id: "y", name: "영희", emoji: "🐱", color: "", lightColor: "" },
    { id: "m", name: "민수", emoji: "🐭", color: "", lightColor: "" },
    { id: "j", name: "지수", emoji: "🐹", color: "", lightColor: "" },
];

const expenses: ExpenseInfo[] = [
    {
        id: "e1",
        order: 1,
        emoji: "🍖",
        place: "삼겹살집",
        amount: 128000,
        participantIds: ["c", "y", "m", "j"],
    },
    {
        id: "e2",
        order: 2,
        emoji: "🍺",
        place: "호프집",
        amount: 47500,
        participantIds: ["c", "y", "j"],
    },
    {
        id: "e3",
        order: 3,
        emoji: "🎤",
        place: "노래방",
        amount: 33000,
        participantIds: ["c", "y", "m", "j"],
    },
];

const TEN_CEIL: RoundingRule = { unit: RoundingUnit.ten, mode: RoundingMode.ceil };

function input(overrides: Partial<MessageInput> = {}): MessageInput {
    const rounding = overrides.rounding ?? TEN_CEIL;
    return {
        members,
        expenses,
        balances: calculateBalances(members, expenses, rounding),
        rounding,
        account: { bank: "카카오뱅크", accountNumber: "3333-01-1234567", holder: "철수" },
        receiverId: "c",
        format: MessageFormat.detail,
        ...overrides,
    };
}

describe("buildMessage", () => {
    it("상세 메시지 (확정 문구와 동일)", () => {
        expect(buildMessage(input())).toBe(
            [
                "■ 보낼 금액",
                "- 영희: 56,090원",
                "- 민수: 40,250원",
                "- 지수: 56,090원",
                "",
                "■ 입금 계좌",
                "카카오뱅크 3333-01-1234567",
                "(예금주: 철수)",
                "",
                "■ 상세 내역",
                "- 1차 삼겹살집: 128,000원 / 4명 / 1인 32,000원",
                "- 2차 호프집: 47,500원 / 3명 / 1인 15,840원",
                "- 3차 노래방: 33,000원 / 4명 / 1인 8,250원",
                "",
                "총 208,500원",
            ].join("\n")
        );
    });

    it("간단 메시지 (확정 문구와 동일)", () => {
        expect(buildMessage(input({ format: MessageFormat.simple }))).toBe(
            [
                "■ 보낼 금액",
                "- 영희: 56,090원",
                "- 민수: 40,250원",
                "- 지수: 56,090원",
                "",
                "카카오뱅크 3333-01-1234567",
                "(예금주: 철수)",
            ].join("\n")
        );
    });

    it("받는 사람을 안 고르면 모두 나온다", () => {
        const message = buildMessage(input({ receiverId: null, format: MessageFormat.simple }));
        expect(message).toContain("- 철수: 56,090원");
    });

    it("낼 금액이 0원인 사람은 빠진다", () => {
        const withIdle = [
            ...members,
            { id: "x", name: "구경꾼", emoji: "🐰", color: "", lightColor: "" },
        ];
        const message = buildMessage(
            input({
                members: withIdle,
                balances: calculateBalances(withIdle, expenses, TEN_CEIL),
                format: MessageFormat.simple,
            })
        );
        expect(message).not.toContain("구경꾼");
    });

    it("계좌를 아직 입력하지 않았으면 계좌 줄이 없다", () => {
        const empty = { bank: "", accountNumber: "", holder: "" };
        expect(buildMessage(input({ account: empty }))).not.toContain("입금 계좌");
        expect(buildMessage(input({ account: empty, format: MessageFormat.simple }))).toBe(
            ["■ 보낼 금액", "- 영희: 56,090원", "- 민수: 40,250원", "- 지수: 56,090원"].join("\n")
        );
    });

    it("예금주가 없으면 예금주 줄을 붙이지 않는다", () => {
        const message = buildMessage(
            input({
                account: { bank: "토스뱅크", accountNumber: "1000-1234", holder: "" },
                format: MessageFormat.simple,
            })
        );
        expect(message.endsWith("\n\n토스뱅크 1000-1234")).toBe(true);
    });
});
