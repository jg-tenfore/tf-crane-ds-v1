import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { CartLine } from "@/data/activity-bookings";

interface AppCartApi {
    lines: CartLine[];
    count: number;
    add: (id: string, qty?: number) => void;
    setQty: (id: string, qty: number) => void;
    clear: () => void;
}

const AppCartContext = createContext<AppCartApi | null>(null);

/**
 * AppCartProvider — the iPhone app's cart (Home › Store → the cart button in the course header).
 * In memory only. Without a provider the cart is empty and every call is a no-op.
 */
export const AppCartProvider = ({ initial = [], children }: { initial?: CartLine[]; children: ReactNode }) => {
    const [lines, setLines] = useState(initial);
    const api = useMemo<AppCartApi>(
        () => ({
            lines,
            count: lines.reduce((n, l) => n + l.qty, 0),
            add: (id, qty = 1) => setLines((ls) => (ls.some((l) => l.id === id) ? ls.map((l) => (l.id === id ? { ...l, qty: l.qty + qty } : l)) : [...ls, { id, qty }])),
            setQty: (id, qty) => setLines((ls) => (qty <= 0 ? ls.filter((l) => l.id !== id) : ls.map((l) => (l.id === id ? { ...l, qty } : l)))),
            clear: () => setLines([]),
        }),
        [lines],
    );
    return <AppCartContext.Provider value={api}>{children}</AppCartContext.Provider>;
};

export const useAppCart = (): AppCartApi => useContext(AppCartContext) ?? { lines: [], count: 0, add: () => {}, setQty: () => {}, clear: () => {} };
