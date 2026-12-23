import { useState } from "react";
import { MessageFormat, RoundingMode, type Account, type ExpenseInfo, type Member } from "../types";
import { SettleContext } from "./SettleContextBase";
import { getDevSeed } from "../dev/seed";

// 개발 모드에서만 ?seed=N 샘플 데이터를 읽는다 (배포 빌드에서는 제거됨)
const devSeed = import.meta.env.DEV ? getDevSeed() : null;

export function SettlementProvider({ children }: { children: React.ReactNode }) {
    const [members, setMembers] = useState<Member[]>(devSeed?.members ?? []);
    const [expenses, setExpenses] = useState<ExpenseInfo[]>(devSeed?.expenses ?? []);
    const [roundingMode, setRoundingMode] = useState<RoundingMode>(RoundingMode.round);
    const [messageFormat, setMessageFormat] = useState<MessageFormat>(MessageFormat.detail);
    const [account, setAccount] = useState<Account>({ bank: "", accountNumber: "", holder: "" });
    const [receiverId, setReceiverId] = useState<string | null>(null);

    return (
        <SettleContext.Provider
            value={{
                members,
                setMembers,
                expenses,
                setExpenses,
                roundingMode,
                setRoundingMode,
                messageFormat,
                setMessageFormat,
                account,
                setAccount,
                receiverId,
                setReceiverId,
            }}
        >
            {children}
        </SettleContext.Provider>
    );
}
