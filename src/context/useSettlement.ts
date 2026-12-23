import { useContext } from "react";
import { SettleContext } from "./SettleContextBase";

export function useSettlement() {
    const context = useContext(SettleContext);
    if (!context) {
        throw new Error("useSettlement must be used within SettlementProvider");
    }
    return context;
}
