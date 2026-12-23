import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useNavigate } from "react-router";
import Avatar from "../components/Avatar";
import ReceiptLayout from "../components/ReceiptLayout";
import { useSettlement } from "../context/useSettlement";
import { PLACE_EMOJI_GROUPS, PLACE_EMOJIS, type ExpenseInfo, type Member } from "../types";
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
    const emojiPickerRef = useRef<HTMLDivElement>(null);

    // 폼이 열리면(추가/수정 모두) 폼 위치로 스크롤하고 장소 입력칸에 포커스
    useEffect(() => {
        if (!formTarget) {
            return;
        }
        placeInputRef.current?.focus({ preventScroll: true });
        formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, [formTarget]);

    // 이모지 선택창이 열리면 종이 아래로 잘리지 않게 보이는 위치까지 스크롤
    useEffect(() => {
        if (isEmojiPickerOpen) {
            emojiPickerRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
    }, [isEmojiPickerOpen]);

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

    function selectEmoji(emoji: string) {
        setPlaceEmoji(emoji);
        setIsEmojiPickerOpen(false);
    }

    // ───────── Render ─────────
    const renderExpense = (expense: ExpenseInfo) => {
        const crew = expense.participantIds
            .map((id) => members.find((member) => member.id === id))
            .filter((member): member is Member => Boolean(member));
        const share = splitAmount(expense.amount, expense.participantIds.length, rounding);

        return (
            <li key={expense.id} className="course-item">
                <span className="course-item-order num">{expense.order}차</span>
                <span className="course-item-place">
                    <span aria-hidden>{expense.emoji}</span>
                    {expense.place}
                </span>
                <span className="course-item-amount num">{expense.amount.toLocaleString()}</span>

                <span className="course-item-crew">
                    <span className="avatar-stack">
                        {crew.map((member) => (
                            <Avatar key={member.id} member={member} size={18} />
                        ))}
                    </span>
                    {crew.length}명 · 1인 <span className="num">{share.toLocaleString()}</span>
                </span>
                <span className="course-item-tools">
                    <button
                        type="button"
                        className="course-icon-btn"
                        onClick={() => openEditForm(expense)}
                        aria-label={`${expense.place} 수정`}
                    >
                        <svg
                            width="15"
                            height="15"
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
                        className="course-icon-btn danger"
                        onClick={() => removeExpense(expense.id)}
                        aria-label={`${expense.place} 삭제`}
                    >
                        <svg
                            width="15"
                            height="15"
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
                        </svg>
                    </button>
                </span>
            </li>
        );
    };

    // 추가/수정 공용 폼. label 예: "4차 · 새 장소", "2차 · 수정"
    const renderExpenseForm = (key: string, label: string) => {
        const canSubmit = placeName.trim() !== "" && amount > 0 && participantIds.length > 0;

        return (
            <li key={key} ref={formRef} className="course-form">
                <div className="course-form-head">
                    <span className="course-form-label">{label}</span>
                    <button type="button" className="receipt-sec-action" onClick={closeForm}>
                        취소
                    </button>
                </div>

                <div className="course-form-place">
                    <div className="course-emoji">
                        <button
                            type="button"
                            className="course-emoji-current"
                            onClick={() => setIsEmojiPickerOpen((prev) => !prev)}
                            aria-label="장소 이모지 고르기"
                            aria-expanded={isEmojiPickerOpen}
                        >
                            {placeEmoji}
                        </button>
                        {isEmojiPickerOpen && (
                            <div
                                ref={emojiPickerRef}
                                className="course-emoji-picker"
                                role="dialog"
                                aria-label="장소 이모지"
                            >
                                {PLACE_EMOJI_GROUPS.map((group) => (
                                    <div key={group.label} className="course-emoji-group">
                                        <span className="course-emoji-group-label">
                                            {group.label}
                                        </span>
                                        <div className="course-emoji-grid">
                                            {group.emojis.map((emoji) => (
                                                <button
                                                    key={emoji}
                                                    type="button"
                                                    className="course-emoji-option"
                                                    aria-pressed={placeEmoji === emoji}
                                                    onClick={() => selectEmoji(emoji)}
                                                >
                                                    {emoji}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    <input
                        ref={placeInputRef}
                        className="course-place-input"
                        type="text"
                        placeholder="어디였어? 예: 삼겹살집"
                        aria-label="장소 이름"
                        value={placeName}
                        onChange={(e) => setPlaceName(e.target.value)}
                        onFocus={() => setIsEmojiPickerOpen(false)}
                    />
                </div>

                <div className="course-form-amount">
                    <input
                        className="course-amount-input num"
                        type="text"
                        inputMode="numeric"
                        placeholder="0"
                        aria-label="금액"
                        value={amountInput === "" ? "" : amount.toLocaleString()}
                        onChange={(e) => setAmountInput(e.target.value.replace(/[^0-9]/g, ""))}
                    />
                    <span className="course-amount-unit">원</span>
                </div>

                <p className="receipt-label">누가 참여했어?</p>
                <div className="course-crew-chips">
                    {members.map((member) => {
                        const selected = participantIds.includes(member.id);
                        return (
                            <button
                                key={member.id}
                                type="button"
                                className="course-crew-chip"
                                aria-pressed={selected}
                                style={{ "--chip-bg": member.color } as CSSProperties}
                                onClick={() => toggleParticipant(member.id)}
                            >
                                <Avatar member={member} size={20} />
                                {member.name}
                            </button>
                        );
                    })}
                </div>

                <p className="course-split">
                    {participantIds.length > 0 ? (
                        <>
                            {participantIds.length}명이 나눠 내면 1인당{" "}
                            <b className="num">{perPerson.toLocaleString()}원</b>
                        </>
                    ) : (
                        "참여한 사람을 한 명 이상 골라줘"
                    )}
                </p>

                <button
                    type="button"
                    className="course-submit"
                    disabled={!canSubmit}
                    onClick={submitForm}
                    aria-label={isAdding ? "장소 추가하기" : "수정 저장하기"}
                >
                    {isAdding ? (
                        <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            aria-hidden
                        >
                            <path d="M12 5v14M5 12h14" />
                        </svg>
                    ) : (
                        <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.4"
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

    return (
        <ReceiptLayout
            title="정산 코스"
            onBack={() => navigate("/")}
            backLabel="멤버 페이지로 돌아가기"
            actions={
                <button
                    type="button"
                    className="receipt-btn receipt-btn-main"
                    disabled={!canSettle}
                    onClick={() => navigate("/result")}
                >
                    정산 결과 보기
                </button>
            }
        >
            <div className="receipt-meta">
                <span>Settle-up</span>
                <span className="receipt-sec-note">{members.length}명</span>
            </div>
            <div className="course-hero">
                <span className="receipt-label">오늘 쓴 돈</span>
                <div className="receipt-amount">
                    <span>{total.toLocaleString()}</span>
                    <small>원</small>
                </div>
            </div>

            <div className="receipt-perf" />

            <div className="receipt-sec">
                <span>Items</span>
                <span>{expenses.length}</span>
            </div>
            <ul className="course-list">
                {expenses.map((expense) =>
                    expense.id === formTarget
                        ? renderExpenseForm(expense.id, `${expense.order}차 · 수정`)
                        : renderExpense(expense)
                )}
                {isAdding && renderExpenseForm(NEW_EXPENSE, `${expenses.length + 1}차 · 새 장소`)}
            </ul>
            {!isAdding && (
                <button type="button" className="course-add" onClick={openAddForm}>
                    + 다음 장소
                </button>
            )}
        </ReceiptLayout>
    );
}
