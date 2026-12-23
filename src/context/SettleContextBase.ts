import { createContext, type Dispatch, type SetStateAction } from "react";
import type { Account, ExpenseInfo, Member, MessageFormat, RoundingMode } from "../types";

export interface SettleContextType {
    members: Member[];
    setMembers: Dispatch<SetStateAction<Member[]>>;
    expenses: ExpenseInfo[];
    setExpenses: Dispatch<SetStateAction<ExpenseInfo[]>>;
    roundingMode: RoundingMode;
    setRoundingMode: Dispatch<SetStateAction<RoundingMode>>;
    messageFormat: MessageFormat;
    setMessageFormat: Dispatch<SetStateAction<MessageFormat>>;
    account: Account;
    setAccount: Dispatch<SetStateAction<Account>>;
    // 돈을 받는 멤버 (보내는 목록과 메시지에서 빠진다)
    receiverId: string | null;
    setReceiverId: Dispatch<SetStateAction<string | null>>;
}

export const SettleContext = createContext<SettleContextType | null>(null);
