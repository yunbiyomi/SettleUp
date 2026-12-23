import { useState, type FormEvent, type KeyboardEvent } from "react";
import { useNavigate } from "react-router";
import Avatar from "../components/Avatar";
import ReceiptLayout from "../components/ReceiptLayout";
import { useSettlement } from "../context/useSettlement";
import { MEMBER_COLORS } from "../types";
import { formatReceiptDate } from "../utils/format";
import "../style/MemberPage.css";

export default function MemberPage() {
    const { members, setMembers, setExpenses, setReceiverId } = useSettlement();
    const navigate = useNavigate();
    const [memberName, setMemberName] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [isComposing, setIsComposing] = useState(false);
    // 영수증 맨 위에 찍히는 발행 시각 (페이지를 연 시각)
    const [issuedAt] = useState(() => formatReceiptDate(new Date()));

    function addMember() {
        const name = memberName.trim();
        if (!name) {
            setErrorMessage("이름을 입력해주세요.");
            return;
        }

        if (members.some((member) => member.name === name)) {
            setErrorMessage("이미 추가된 멤버예요.");
            return;
        }

        // 아직 아무도 안 쓰는 색을 먼저 고른다 (중간에 지운 멤버가 있어도 색이 겹치지 않게)
        const usedColors = new Set<string>(members.map((member) => member.color));
        const color =
            MEMBER_COLORS.find((candidate) => !usedColors.has(candidate)) ??
            MEMBER_COLORS[members.length % MEMBER_COLORS.length];
        setMembers((prev) => [...prev, { id: crypto.randomUUID(), name, color }]);
        setMemberName("");
        setErrorMessage("");
    }

    function removeMember(id: string) {
        setMembers((prev) => prev.filter((member) => member.id !== id));
        setReceiverId((prev) => (prev === id ? null : prev));
        // 지운 멤버를 항목 참여자에서 빼고, 참여자가 0명이 된 항목은 지운 뒤 차수를 다시 매긴다
        setExpenses((prev) =>
            prev
                .map((expense) => ({
                    ...expense,
                    participantIds: expense.participantIds.filter((pid) => pid !== id),
                }))
                .filter((expense) => expense.participantIds.length > 0)
                .map((expense, index) => ({ ...expense, order: index + 1 }))
        );
    }

    function resetMembers() {
        setMembers([]);
        setExpenses([]);
        setReceiverId(null);
    }

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        addMember();
    }

    function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
        if (e.key === "Enter") {
            // IME 문제로 한글 입력 후 엔터 쳤을 때 두 번 추가되는 문제 방지
            if (isComposing || e.nativeEvent.isComposing) {
                return;
            }
            e.preventDefault();
            addMember();
        }
    }

    function goToExpenses() {
        if (members.length === 0) {
            return;
        }

        navigate("/expenses");
    }

    return (
        <ReceiptLayout
            actions={
                <button
                    type="button"
                    className="receipt-btn receipt-btn-main"
                    disabled={members.length === 0}
                    onClick={goToExpenses}
                >
                    {members.length > 0 ? `${members.length}명이랑 정산하기` : "멤버를 추가해줘"}
                </button>
            }
        >
            <div className="receipt-meta">
                <span>New receipt</span>
                <span>{issuedAt}</span>
            </div>
            <h1 className="member-title">누구누구 모였어?</h1>
            <p className="receipt-label">정산할 사람을 적어줘</p>

            <form className="member-entry" onSubmit={handleSubmit}>
                <input
                    className="member-entry-input"
                    type="text"
                    placeholder="이름"
                    aria-label="멤버 이름"
                    value={memberName}
                    onChange={(e) => {
                        setMemberName(e.target.value);
                        setErrorMessage("");
                    }}
                    onKeyDown={handleKeyDown}
                    onCompositionStart={() => setIsComposing(true)}
                    onCompositionEnd={() => setIsComposing(false)}
                />
                <button
                    type="submit"
                    className="member-entry-add"
                    disabled={!memberName.trim()}
                    aria-label="멤버 추가"
                >
                    <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                    >
                        <path d="M12 5v14M5 12h14" />
                    </svg>
                </button>
            </form>
            {errorMessage && (
                <p className="member-error" role="alert">
                    {errorMessage}
                </p>
            )}

            <div className="receipt-perf" />

            <div className="receipt-sec">
                <span>Crew</span>
                {members.length > 0 && (
                    <button type="button" className="receipt-sec-action" onClick={resetMembers}>
                        전체 삭제
                    </button>
                )}
            </div>
            {members.length === 0 ? (
                <p className="member-empty">아직 아무도 없어요. 위에 이름을 적고 + 를 눌러줘</p>
            ) : (
                <ul className="member-list">
                    {members.map((member) => (
                        <li key={member.id} className="member-row">
                            <Avatar member={member} />
                            <span className="member-row-name">{member.name}</span>
                            <button
                                type="button"
                                className="member-row-remove"
                                onClick={() => removeMember(member.id)}
                                aria-label={`${member.name} 삭제`}
                            >
                                <svg
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                >
                                    <path d="M6 6l12 12M18 6L6 18" />
                                </svg>
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            <div className="receipt-perf" />

            <div className="member-count">
                <span className="receipt-label">인원</span>
                <span className="num">{members.length}명</span>
            </div>
        </ReceiptLayout>
    );
}
