import { useEffect, useState, type CSSProperties } from "react";
import { Navigate, useNavigate } from "react-router";
import { BANKS, isListedBank } from "../constants/banks";
import Avatar from "../components/Avatar";
import ReceiptLayout from "../components/ReceiptLayout";
import { useSettlement } from "../context/useSettlement";
import { MessageFormat, RoundingMode, RoundingUnit, type Member } from "../types";
import { formatReceiptDate } from "../utils/format";
import { buildMessage } from "../utils/message";
import { calculateBalances } from "../utils/settle";
import "../style/ResultPage.css";

const UNIT_OPTIONS = [
    { unit: RoundingUnit.exact, label: "정확히" },
    { unit: RoundingUnit.one, label: "1원" },
    { unit: RoundingUnit.ten, label: "10원" },
    { unit: RoundingUnit.hundred, label: "100원" },
];

const MODE_OPTIONS = [
    { mode: RoundingMode.round, label: "반올림" },
    { mode: RoundingMode.ceil, label: "올림" },
    { mode: RoundingMode.floor, label: "내림" },
];

const MODE_LABEL: Record<RoundingMode, string> = Object.fromEntries(
    MODE_OPTIONS.map(({ mode, label }) => [mode, label])
) as Record<RoundingMode, string>;

const FORMAT_OPTIONS = [
    { format: MessageFormat.detail, label: "상세" },
    { format: MessageFormat.simple, label: "간단" },
];

// "복사했어요" 안내를 보여줄 시간
const TOAST_DURATION_MS = 2000;

// "직접 입력" 옵션 값 (실제 은행 이름과 겹치지 않게)
const CUSTOM_BANK = "__custom__";

export default function ResultPage() {
    const {
        members,
        expenses,
        rounding,
        setRounding,
        account,
        setAccount,
        receiverId,
        setReceiverId,
        messageFormat,
        setMessageFormat,
    } = useSettlement();
    const navigate = useNavigate();
    // 목록에 없는 은행을 직접 입력하는 중인지 (이미 목록 밖 이름이 들어 있으면 직접 입력으로 시작)
    const [isCustomBank, setIsCustomBank] = useState(
        () => account.bank !== "" && !isListedBank(account.bank)
    );
    const [toast, setToast] = useState("");
    // 영수증 맨 위에 찍히는 발행 시각 (페이지를 연 시각)
    const [issuedAt] = useState(() => formatReceiptDate(new Date()));

    useEffect(() => {
        if (!toast) {
            return;
        }
        const timer = setTimeout(() => setToast(""), TOAST_DURATION_MS);
        return () => clearTimeout(timer);
    }, [toast]);

    // 주소를 직접 입력해서 들어온 경우: 필요한 데이터가 없으면 앞 페이지로
    if (members.length === 0) {
        return <Navigate to="/" replace />;
    }
    if (expenses.length === 0) {
        return <Navigate to="/expenses" replace />;
    }

    const isExact = rounding.unit === RoundingUnit.exact;
    const balances = calculateBalances(members, expenses, rounding);
    const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    // 받는 사람을 고르면 나머지 사람이 보내는 금액의 합, 안 고르면 전체 합
    const receiveTotal = balances
        .filter((balance) => balance.memberId !== receiverId)
        .reduce((sum, balance) => sum + balance.total, 0);

    const message = buildMessage({
        members,
        expenses,
        balances,
        rounding,
        account,
        receiverId,
        format: messageFormat,
    });
    // 계좌 정보가 다 있어야 공유/복사할 수 있다
    const canShare =
        account.bank.trim() !== "" &&
        account.accountNumber.trim() !== "" &&
        account.holder.trim() !== "";

    async function copyMessage() {
        try {
            await navigator.clipboard.writeText(message);
            setToast("메시지를 복사했어요");
        } catch {
            setToast("복사하지 못했어요. 미리보기를 길게 눌러 복사해줘");
        }
    }

    // 휴대폰 공유 창(카카오톡, 문자 등)을 띄운다. 공유 창이 없는 브라우저는 복사로 대신
    async function shareMessage() {
        if (!navigator.share) {
            await copyMessage();
            return;
        }
        try {
            await navigator.share({ text: message });
        } catch (error) {
            // 사용자가 공유 창을 닫은 경우는 무시
            if (error instanceof DOMException && error.name === "AbortError") {
                return;
            }
            await copyMessage();
        }
    }

    function selectBank(value: string) {
        const custom = value === CUSTOM_BANK;
        setIsCustomBank(custom);
        setAccount((prev) => ({ ...prev, bank: custom ? "" : value }));
    }

    function selectReceiver(member: Member) {
        const previous = members.find((m) => m.id === receiverId);
        const isDeselect = receiverId === member.id;

        setReceiverId(isDeselect ? null : member.id);
        // 예금주가 비어 있거나 이전 받는 사람 이름이면 자동으로 바꿔준다 (직접 고친 값은 유지)
        setAccount((prev) => {
            const isAutoFilled = prev.holder === "" || prev.holder === previous?.name;
            if (!isAutoFilled) {
                return prev;
            }
            return { ...prev, holder: isDeselect ? "" : member.name };
        });
    }

    const ruleLabel = isExact ? "정확히" : `${rounding.unit}원 ${MODE_LABEL[rounding.mode]}`;
    const receiver = members.find((member) => member.id === receiverId);
    const payerCount = balances.filter((b) => b.memberId !== receiverId && b.total > 0).length;
    const orderOf = (expenseId: string) =>
        expenses.find((expense) => expense.id === expenseId)?.order ?? 0;

    return (
        <ReceiptLayout
            title="정산 결과"
            onBack={() => navigate("/expenses")}
            backLabel="정산 코스로 돌아가기"
            actions={
                <>
                    {(toast || !canShare) && (
                        <p className="receipt-hint" role="status">
                            {toast || "은행, 계좌번호, 예금주를 입력하면 보낼 수 있어요"}
                        </p>
                    )}
                    <div className="receipt-actions-row">
                        <button
                            type="button"
                            className="receipt-btn receipt-btn-ghost"
                            disabled={!canShare}
                            onClick={copyMessage}
                        >
                            <svg
                                width="17"
                                height="17"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden
                            >
                                <rect x="9" y="9" width="12" height="12" rx="2" />
                                <path d="M5 15V5a2 2 0 0 1 2-2h10" />
                            </svg>
                            복사
                        </button>
                        <button
                            type="button"
                            className="receipt-btn receipt-btn-main"
                            disabled={!canShare}
                            onClick={shareMessage}
                        >
                            공유하기
                        </button>
                    </div>
                </>
            }
        >
            <div className="receipt-meta">
                <span>Settle-up</span>
                <span>{issuedAt}</span>
            </div>

            <div className="result-hero">
                <span className="receipt-label">{receiver ? "받을 금액" : "합계"}</span>
                <div className="receipt-amount">
                    <span>{receiveTotal.toLocaleString()}</span>
                    <small>원</small>
                </div>
                <p className="result-to">
                    {receiver ? (
                        <>
                            <b>{receiver.name}</b>에게 {payerCount}명이 보내요
                        </>
                    ) : (
                        "받는 사람을 고르면 보낼 사람만 모아서 보여줘요"
                    )}
                </p>
            </div>

            <div className="receipt-perf" />

            <div className="receipt-sec">
                <span>Split</span>
                <span className="receipt-sec-note">
                    {expenses.length}군데 · <span className="num">{total.toLocaleString()}</span>원
                </span>
            </div>
            <ul className="result-rows">
                {balances.map((balance) => {
                    const member = members.find((m) => m.id === balance.memberId);
                    if (!member) {
                        return null;
                    }
                    const isReceiver = member.id === receiverId;
                    const rounds = balance.shares.map((share) => orderOf(share.expenseId));
                    return (
                        <li
                            key={member.id}
                            className={`result-row${isReceiver ? " receiver" : ""}`}
                        >
                            <Avatar member={member} />
                            <span className="result-row-who">
                                <span className="result-row-name">
                                    {member.name}
                                    {isReceiver && <span className="result-badge">받는 사람</span>}
                                </span>
                                <span className="result-row-rounds">
                                    {rounds.length > 0 ? `${rounds.join("·")}차` : "참여 안 함"}
                                </span>
                            </span>
                            <span className="result-row-amount num">
                                {isReceiver ? "—" : balance.total.toLocaleString()}
                            </span>
                        </li>
                    );
                })}
            </ul>

            <div className="receipt-perf" />

            <div className="receipt-sec">
                <span>Rounding</span>
                <span className="receipt-sec-note">끝자리 {ruleLabel}</span>
            </div>
            <div className="result-rounding">
                <div className="receipt-seg" role="radiogroup" aria-label="끝자리 단위">
                    {UNIT_OPTIONS.map(({ unit, label }) => (
                        <button
                            key={unit}
                            type="button"
                            role="radio"
                            aria-checked={rounding.unit === unit}
                            onClick={() => setRounding((prev) => ({ ...prev, unit }))}
                        >
                            {label}
                        </button>
                    ))}
                </div>
                <div className="receipt-seg" role="radiogroup" aria-label="끝자리 방식">
                    {MODE_OPTIONS.map(({ mode, label }) => (
                        <button
                            key={mode}
                            type="button"
                            role="radio"
                            aria-checked={rounding.mode === mode}
                            // "정확히"일 때는 처리할 끝자리가 없어서 고를 수 없다
                            disabled={isExact}
                            onClick={() => setRounding((prev) => ({ ...prev, mode }))}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="receipt-perf" />

            <div className="receipt-sec">
                <span>Pay to</span>
            </div>
            <p className="receipt-label">누가 받아?</p>
            <div className="result-receiver-chips">
                {members.map((member) => (
                    <button
                        key={member.id}
                        type="button"
                        className="result-receiver-chip"
                        aria-pressed={member.id === receiverId}
                        style={{ "--chip-bg": member.color } as CSSProperties}
                        onClick={() => selectReceiver(member)}
                    >
                        <Avatar member={member} size={20} />
                        {member.name}
                    </button>
                ))}
            </div>

            <div className="result-account">
                <label className="receipt-field">
                    <span className="receipt-field-label">은행</span>
                    <select
                        className={`result-bank-select${
                            !isCustomBank && account.bank === "" ? " empty" : ""
                        }`}
                        value={isCustomBank ? CUSTOM_BANK : account.bank}
                        onChange={(e) => selectBank(e.target.value)}
                    >
                        <option value="" disabled>
                            은행 선택
                        </option>
                        {BANKS.map((bank) => (
                            <option key={bank} value={bank}>
                                {bank}
                            </option>
                        ))}
                        <option value={CUSTOM_BANK}>직접 입력</option>
                    </select>
                    <svg
                        className="result-bank-arrow"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden
                    >
                        <path d="M6 9l6 6 6-6" />
                    </svg>
                </label>
                {isCustomBank && (
                    <label className="receipt-field">
                        <span className="receipt-field-label" aria-hidden />
                        <input
                            className="receipt-input"
                            type="text"
                            placeholder="은행 이름 입력"
                            aria-label="은행 이름 직접 입력"
                            autoFocus
                            value={account.bank}
                            onChange={(e) =>
                                setAccount((prev) => ({ ...prev, bank: e.target.value }))
                            }
                        />
                    </label>
                )}
                <label className="receipt-field">
                    <span className="receipt-field-label">계좌번호</span>
                    <input
                        className="receipt-input num"
                        type="text"
                        inputMode="numeric"
                        placeholder="숫자와 - 만"
                        value={account.accountNumber}
                        onChange={(e) =>
                            setAccount((prev) => ({
                                ...prev,
                                accountNumber: e.target.value.replace(/[^0-9-]/g, ""),
                            }))
                        }
                    />
                </label>
                <label className="receipt-field">
                    <span className="receipt-field-label">예금주</span>
                    <input
                        className="receipt-input"
                        type="text"
                        placeholder="이름"
                        value={account.holder}
                        onChange={(e) =>
                            setAccount((prev) => ({ ...prev, holder: e.target.value }))
                        }
                    />
                </label>
            </div>

            <div className="receipt-perf" />

            <div className="receipt-sec">
                <span>Message</span>
            </div>
            <div className="receipt-seg result-format" role="radiogroup" aria-label="메시지 형식">
                {FORMAT_OPTIONS.map(({ format, label }) => (
                    <button
                        key={format}
                        type="button"
                        role="radio"
                        aria-checked={messageFormat === format}
                        onClick={() => setMessageFormat(format)}
                    >
                        {label}
                    </button>
                ))}
            </div>
            <pre className="result-message">{message}</pre>
        </ReceiptLayout>
    );
}
