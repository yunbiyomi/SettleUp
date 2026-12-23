export interface Member {
    id: string;
    name: string;
    // 아바타 원과 선택된 칩 배경에 쓰는 파스텔 색 (라이트/다크 공통)
    color: string;
}

// 멤버 파스텔 색 23가지. 서로 구분되도록 색상환 전체에 퍼뜨린 값
export const MEMBER_COLORS = [
    "#f6e0c2",
    "#e8dcf7",
    "#e1e4e9",
    "#fadfc4",
    "#fadce6",
    "#f9dcd0",
    "#ecdccb",
    "#e6e6e6",
    "#d6ecf5",
    "#dfeee6",
    "#f9ecc4",
    "#f2edc4",
    "#e8e2da",
    "#f7dcec",
    "#dcf0de",
    "#f0e0c4",
    "#f7d9d9",
    "#dbe4f0",
    "#f9edc0",
    "#ecdcf5",
    "#d4f0ea",
    "#e1e0f0",
    "#ecdce2",
] as const;
