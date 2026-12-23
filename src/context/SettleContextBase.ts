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
}

export const SettleContext = createContext<SettleContextType | null>(null);
