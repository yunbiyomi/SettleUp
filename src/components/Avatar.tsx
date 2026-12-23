import type { CSSProperties } from "react";
import type { Member } from "../types";

interface AvatarProps {
    member: Member;
    size?: number;
}

// 이름 첫 글자 (영문은 대문자). 이모지 등 두 칸짜리 글자도 깨지지 않게 Array.from 사용
function initial(name: string): string {
    return (Array.from(name.trim())[0] ?? "?").toUpperCase();
}

// 이름 첫 글자 + 멤버 파스텔 색 원
export default function Avatar({ member, size }: AvatarProps) {
    const style = {
        "--avatar-bg": member.color,
        ...(size ? { "--avatar-size": `${size}px` } : {}),
    } as CSSProperties;

    return (
        <span className="avatar" style={style} aria-hidden>
            {initial(member.name)}
        </span>
    );
}
