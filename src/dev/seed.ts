// 개발용 샘플 데이터. 개발 모드에서 주소에 ?seed=N 을 붙이면 멤버 4명 + 항목 N개로 시작한다.
// 예: http://localhost:5173/expenses?seed=10
import { MEMBER_STYLES, type ExpenseInfo, type Member } from "../types";

const SAMPLE_NAMES = ["철수", "영희", "민수", "지수"];

// 나눠 떨어지지 않는 금액도 섞어서 1원 단위 처리 확인에 쓴다
const SAMPLE_PLACES = [
    { emoji: "🍖", place: "삼겹살집", amount: 128000 },
    { emoji: "🍺", place: "호프집", amount: 47500 },
    { emoji: "🎤", place: "노래방", amount: 33000 },
    { emoji: "☕", place: "카페", amount: 25700 },
    { emoji: "🍜", place: "라멘집", amount: 41000 },
    { emoji: "🍕", place: "피자집", amount: 36900 },
    { emoji: "🍣", place: "초밥집", amount: 99000 },
    { emoji: "🚕", place: "택시", amount: 18300 },
];

const MAX_SEED = 50;

export interface DevSeed {
    members: Member[];
    expenses: ExpenseInfo[];
}

export function getDevSeed(): DevSeed | null {
    const param = new URLSearchParams(window.location.search).get("seed");
    if (param === null) {
        return null;
    }

    const count = Math.min(Math.max(Number(param) || 0, 0), MAX_SEED);

    const members: Member[] = SAMPLE_NAMES.map((name, index) => {
        const style = MEMBER_STYLES[index % MEMBER_STYLES.length];
        return {
            id: crypto.randomUUID(),
            name,
            emoji: style.emoji,
            color: style.color,
            lightColor: style.lightColor,
        };
    });

    const expenses: ExpenseInfo[] = Array.from({ length: count }, (_, index) => {
        const sample = SAMPLE_PLACES[index % SAMPLE_PLACES.length];
        // 짝수 번째는 전원, 홀수 번째는 한 명씩 돌아가며 빠진다
        const participantIds =
            index % 2 === 0
                ? members.map((member) => member.id)
                : members
                      .filter((_, memberIndex) => memberIndex !== index % members.length)
                      .map((member) => member.id);

        return {
            id: crypto.randomUUID(),
            order: index + 1,
            emoji: sample.emoji,
            place: sample.place,
            amount: sample.amount,
            participantIds,
        };
    });

    return { members, expenses };
}
