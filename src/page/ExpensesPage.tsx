import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useNavigate } from "react-router";
import { useSettlement } from "../context/useSettlement";
import { PLACE_EMOJIS, type ExpenseInfo } from "../types";
import { splitAmount } from "../utils/settle";
import "../style/ExpensesPage.css";

// 폼이 새 항목 추가용일 때의 표시 (수정일 때는 그 항목의 id)
const NEW_EXPENSE = "new";

export default function ExpensesPage() {
    const { members, expenses, setExpenses, rounding } = useSettlement();
    const navigate = useNavigate();

    // 열려 있는 폼: null(닫힘) / NEW_EXPENSE(추가) / 항목 id(수정). 한 번에 하나만 연다
    const [formTarget, setFormTarget] = useState<string | null>(null);
    const [placeName, setPlaceName] = useState("");
    const [placeEmoji, setPlaceEmoji] = useState(PLACE_EMOJIS[0]);
    const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
    const [amountInput, setAmountInput] = useState("");
    const [participantIds, setParticipantIds] = useState<string[]>([]);

    const formRef = useRef<HTMLLIElement>(null);
    const placeInputRef = useRef<HTMLInputElement>(null);

    // 폼이 열리면(추가/수정 모두) 폼 위치로 스크롤하고 장소 입력칸에 포커스
    useEffect(() => {
        if (!formTarget) {
            return;
        }
        placeInputRef.current?.focus({ preventScroll: true });
        formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, [formTarget]);

    const isAdding = formTarget === NEW_EXPENSE;
    // 항목이 1개 이상이고, 추가/수정 폼에 입력 중이 아닐 때만 결과로 넘어갈 수 있다
    const canSettle = expenses.length > 0 && formTarget === null;
    const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const amount = Number(amountInput) || 0;
    const perPerson = splitAmount(amount, participantIds.length, rounding);

    function toggleParticipant(id: string) {
        setParticipantIds((prev) =>
            prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id]
        );
    }

    function closeForm() {
        setFormTarget(null);
        setPlaceName("");
        setPlaceEmoji(PLACE_EMOJIS[0]);
        setIsEmojiPickerOpen(false);
        setAmountInput("");
        setParticipantIds([]);
    }

    // 새 항목 추가 폼 열기. 열려 있던 폼은 닫히고 입력 중이던 내용은 버려진다
    function openAddForm() {
        setPlaceName("");
        setPlaceEmoji(PLACE_EMOJIS[0]);
        setIsEmojiPickerOpen(false);
        setAmountInput("");
        setParticipantIds(members.map((member) => member.id));
        setFormTarget(NEW_EXPENSE);
    }

    // 기존 항목 수정 폼 열기. 기존 값으로 채운다
    function openEditForm(expense: ExpenseInfo) {
        setPlaceName(expense.place);
        setPlaceEmoji(expense.emoji);
        setIsEmojiPickerOpen(false);
        setAmountInput(String(expense.amount));
        setParticipantIds(expense.participantIds);
        setFormTarget(expense.id);
    }

    function submitForm() {
        const name = placeName.trim();
        if (!name || amount <= 0 || participantIds.length === 0) {
            return;
        }

        if (isAdding) {
            setExpenses((prev) => [
                ...prev,
                {
                    id: crypto.randomUUID(),
                    order: prev.length + 1,
                    emoji: placeEmoji,
                    place: name,
                    amount,
                    participantIds,
                },
            ]);
        } else {
            // 수정: 그 항목만 바꾸고 id와 차수는 유지
            setExpenses((prev) =>
                prev.map((expense) =>
                    expense.id === formTarget
                        ? { ...expense, emoji: placeEmoji, place: name, amount, participantIds }
                        : expense
                )
            );
        }
        closeForm();
    }

    function removeExpense(id: string) {
        setExpenses((prev) =>
            prev
                .filter((expense) => expense.id !== id)
                .map((expense, index) => ({ ...expense, order: index + 1 }))
        );
    }

    // Render
    const renderExpense = (expense: ExpenseInfo) => {
        const participantEmojis = expense.participantIds
            .map((id) => members.find((member) => member.id === id)?.emoji)
            .filter((emoji): emoji is string => Boolean(emoji));

        return (
            <li key={expense.id} className="expenses-item">
                <span className="expenses-item-dot" aria-hidden />
                <button
                    type="button"
                    className="expenses-item-edit"
                    onClick={() => openEditForm(expense)}
                    aria-label={`${expense.place} 수정`}
                >
                    <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z" />
                    </svg>
                </button>
                <button
                    type="button"
                    className="expenses-item-delete"
                    onClick={() => removeExpense(expense.id)}
                    aria-label={`${expense.place} 삭제`}
                >
                    <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M3 6h18" />
                        <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                        <line x1="10" y1="11" x2="10" y2="17" />
                        <line x1="14" y1="11" x2="14" y2="17" />
                    </svg>
                </button>
                <span className="expenses-item-order">{expense.order}차</span>
                <div className="expenses-item-name">
                    <span className="expenses-item-emoji">{expense.emoji}</span>
                    <span>{expense.place}</span>
                </div>
                <div className="expenses-item-meta">
                    {expense.amount.toLocaleString()}원 · {participantEmojis.join(" ")}{" "}
                    {expense.participantIds.length}명
                </div>
            </li>
        );
    };

    // 추가/수정 공용 폼. label 예: "3차 · 새 장소", "2차 · 수정"
    const renderExpenseForm = (key: string, label: string) => {
        return (
            <li key={key} ref={formRef} className="expenses-add expenses-add-form">
                <span className="expenses-item-dot" aria-hidden />
                <div className="expenses-add-header">
                    <span className="expenses-add-label">{label}</span>
                    <button type="button" className="expenses-add-cancel" onClick={closeForm}>
                        취소
                    </button>
                </div>
                <div className="expenses-name-row">
                    <div className="expenses-emoji-select">
                        <button
                            type="button"
                            className="expenses-emoji-current"
                            onClick={() => setIsEmojiPickerOpen((prev) => !prev)}
                        >
                            {placeEmoji}
                        </button>
                        {isEmojiPickerOpen && (
                            <div className="expenses-emoji-dropdown">
                                {PLACE_EMOJIS.map((emoji) => (
                                    <button
                                        key={emoji}
                                        type="button"
                                        className={`expenses-emoji-option${
                                            placeEmoji === emoji ? " selected" : ""
                                        }`}
                                        onClick={() => {
                                            setPlaceEmoji(emoji);
                                            setIsEmojiPickerOpen(false);
                                        }}
                                    >
                                        {emoji}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                    <input
                        ref={placeInputRef}
                        className="expenses-name-input"
                        type="text"
                        placeholder="어디였어? 예: 음식점"
                        value={placeName}
                        onChange={(e) => setPlaceName(e.target.value)}
                        onFocus={() => setIsEmojiPickerOpen(false)}
                    />
                </div>
                <div className="expenses-amount-row">
                    <input
                        className="expenses-amount-input"
                        type="text"
                        inputMode="numeric"
                        placeholder="0"
                        value={amountInput === "" ? "" : amount.toLocaleString()}
                        onChange={(e) => setAmountInput(e.target.value.replace(/[^0-9]/g, ""))}
                    />
                    <span className="expenses-amount-unit">원</span>
                </div>
                <p className="expenses-section-label">누가 참여했어?</p>
                <div className="expenses-participants">
                    {members.map((member) => {
                        const selected = participantIds.includes(member.id);
                        return (
                            <button
                                key={member.id}
                                type="button"
                                className={`expenses-participant-chip${
                                    selected ? " selected" : ""
                                }`}
                                style={
                                    {
                                        "--chip-bg-light": member.lightColor,
                                        "--chip-bg-dark": member.color,
                                    } as CSSProperties
                                }
                                onClick={() => toggleParticipant(member.id)}
                            >
                                <span className="expenses-participant-emoji">{member.emoji}</span>
                                <span>{member.name}</span>
                            </button>
                        );
                    })}
                </div>
                {participantIds.length > 0 && (
                    <p className="expenses-split-info">
                        {participantIds.length}명이 나눠 내면 1인당{" "}
                        <span className="expenses-split-amount">
                            {perPerson.toLocaleString()}원
                        </span>
                    </p>
                )}
                <button
                    type="button"
                    className="expenses-add-submit"
                    disabled={!placeName.trim() || amount <= 0 || participantIds.length === 0}
                    onClick={submitForm}
                    aria-label={isAdding ? "장소 추가하기" : "수정 저장하기"}
                >
                    {isAdding ? (
                        "+"
                    ) : (
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden
                        >
                            <path d="M20 6L9 17l-5-5" />
                        </svg>
                    )}
                </button>
            </li>
        );
    };

    const renderAddExpense = () => {
        return (
            <>
                {renderExpenseForm(NEW_EXPENSE, `${expenses.length + 1}차 · 새 장소`)}
                <li className="expenses-next-placeholder">
                    <span className="expenses-add-dot" aria-hidden />
                    다음 장소는 여기에
                </li>
            </>
        );
    };

    const renderAddExpenseButton = () => {
        return (
            <li className="expenses-add">
                <span className="expenses-add-dot" aria-hidden />
                <button type="button" className="expenses-add-btn" onClick={openAddForm}>
                    + 다음 장소 추가하기
                </button>
            </li>
        );
    };

    return (
        <div className="expenses-page">
            <div className="expenses-card">
                <header className="expenses-header">
                    <button
                        type="button"
                        className="expenses-back-btn"
                        onClick={() => navigate("/")}
                        aria-label="멤버 페이지로 돌아가기"
                    >
                        <svg
                            width="22"
                            height="22"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M15 18l-6-6 6-6" />
                        </svg>
                    </button>
                    <h1 className="expenses-title">정산 코스</h1>
                    <p className="expenses-subtitle">
                        총 {total.toLocaleString()}원 · {expenses.length}군데
                    </p>
                </header>
                <div className="expenses-scroll">
                    <ul className="expenses-list">
                        {expenses.map((expense) =>
                            expense.id === formTarget
                                ? renderExpenseForm(expense.id, `${expense.order}차 · 수정`)
                                : renderExpense(expense)
                        )}
                        {isAdding ? renderAddExpense() : renderAddExpenseButton()}
                    </ul>
                </div>
                <button
                    type="button"
                    className="expenses-settle-btn"
                    disabled={!canSettle}
                    onClick={() => navigate("/result")}
                >
                    정산 결과 보기
                </button>
            </div>
        </div>
    );
}
