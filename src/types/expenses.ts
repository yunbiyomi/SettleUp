export interface ExpenseInfo {
    id: string;
    order: number;
    emoji: string;
    place: string;
    amount: number;
    participantIds: string[];
}

// 장소 이모지. 정산할 때 자주 가는 곳 위주로 종류별로 묶었다 (첫 번째 📍가 기본값)
export const PLACE_EMOJI_GROUPS = [
    {
        label: "기본",
        emojis: ["📍", "🧾"],
    },
    {
        label: "밥",
        emojis: [
            "🍖",
            "🥩",
            "🍗",
            "🍲",
            "🍚",
            "🍜",
            "🍝",
            "🍣",
            "🐟",
            "🍤",
            "🍱",
            "🍛",
            "🥟",
            "🍕",
            "🍔",
            "🌭",
            "🌮",
            "🥗",
            "🍢",
            "🍳",
        ],
    },
    {
        label: "술·카페",
        emojis: ["🍺", "🍻", "🍶", "🍷", "🥂", "🍸", "🥃", "☕", "🧋", "🍰", "🍩", "🍦", "🥐"],
    },
    {
        label: "놀거리",
        emojis: ["🎤", "🎮", "🎱", "🎳", "🎬", "🎢", "🎯", "⚽", "⛳", "🧖", "🎨", "📸"],
    },
    {
        label: "이동·숙소",
        emojis: ["🚕", "🚗", "⛽", "🅿️", "🚆", "🚌", "✈️", "🏨", "🏕️"],
    },
    {
        label: "쇼핑·기타",
        emojis: ["🛒", "🎁", "🎂", "💐", "🛍️", "💊", "🎫"],
    },
] as const;

export const PLACE_EMOJIS: readonly string[] = PLACE_EMOJI_GROUPS.flatMap((group) => group.emojis);
