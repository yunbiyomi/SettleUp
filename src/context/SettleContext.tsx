import { useState } from "react";
import {
    MessageFormat,
    RoundingMode,
    RoundingUnit,
    type Account,
    type ExpenseInfo,
    type Member,
    type RoundingRule,
} from "../types";
import { SettleContext } from "./SettleContextBase";
import { getDevSeed } from "../dev/seed";

// 개발 모드에서만 ?seed=N 샘플 데이터를 읽는다 (배포 빌드에서는 제거됨)
const devSeed = import.meta.env.DEV ? getDevSeed() : null;

export function SettlementProvider({ children }: { children: React.ReactNode }) {
    const [members, setMembers] = useState<Member[]>(devSeed?.members ?? []);
    const [expenses, setExpenses] = useState<ExpenseInfo[]>(devSeed?.expenses ?? []);
    // 기본값: 10원 올림 (끝자리가 깔끔하고 받는 사람이 손해 보지 않음)
    const [rounding, setRounding] = useState<RoundingRule>({
        unit: RoundingUnit.ten,
        mode: RoundingMode.ceil,
    });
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
                rounding,
                setRounding,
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
