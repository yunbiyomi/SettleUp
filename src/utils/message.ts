import {
    MessageFormat,
    type Account,
    type Balance,
    type ExpenseInfo,
    type Member,
    type RoundingRule,
} from "../types";
import { formatWon } from "./format";
import { splitAmount } from "./settle";

export interface MessageInput {
    members: Member[];
    expenses: ExpenseInfo[];
    balances: Balance[];
    rounding: RoundingRule;
    account: Account;
    receiverId: string | null;
    format: MessageFormat;
}

// 예:
// 카카오뱅크 3333-01-1234567
// (예금주: 철수)
// 아직 아무것도 입력하지 않았으면 빈 문자열
function accountText(account: Account): string {
    const number = [account.bank, account.accountNumber].filter(Boolean).join(" ");
    const holder = account.holder ? `(예금주: ${account.holder})` : "";
    return [number, holder].filter(Boolean).join("\n");
}

// "■ 제목" + 내용. 내용이 비어 있으면 섹션째 뺀다
function section(title: string, body: string): string {
    return body ? `■ ${title}\n${body}` : "";
}

// 예: "- 영희: 56,090원". 받는 사람과 낼 금액이 0원인 사람은 뺀다
function payerLines(input: MessageInput): string {
    return input.balances
        .filter((balance) => balance.memberId !== input.receiverId && balance.total > 0)
        .map((balance) => {
            const member = input.members.find((m) => m.id === balance.memberId);
            return member ? `- ${member.name}: ${formatWon(balance.total)}` : "";
        })
        .filter(Boolean)
        .join("\n");
}

// 예: "- 1차 삼겹살집: 128,000원 / 4명 / 1인 32,000원"
function expenseLines(input: MessageInput): string {
    return input.expenses
        .map((expense) => {
            const count = expense.participantIds.length;
            const share = splitAmount(expense.amount, count, input.rounding);
            return `- ${expense.order}차 ${expense.place}: ${formatWon(expense.amount)} / ${count}명 / 1인 ${formatWon(share)}`;
        })
        .join("\n");
}

function buildDetail(input: MessageInput): string {
    const total = input.expenses.reduce((sum, expense) => sum + expense.amount, 0);

    return [
        section("보낼 금액", payerLines(input)),
        section("입금 계좌", accountText(input.account)),
        section("상세 내역", expenseLines(input)),
        `총 ${formatWon(total)}`,
    ]
        .filter(Boolean)
        .join("\n\n");
}

function buildSimple(input: MessageInput): string {
    return [section("보낼 금액", payerLines(input)), accountText(input.account)]
        .filter(Boolean)
        .join("\n\n");
}

export function buildMessage(input: MessageInput): string {
    return input.format === MessageFormat.detail ? buildDetail(input) : buildSimple(input);
}
