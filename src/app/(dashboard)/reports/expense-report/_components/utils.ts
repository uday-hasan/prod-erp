import { ExpenseItemType } from "@/hooks/reports/useGetExpenseReport";

export const getCurrentMonthDates = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const formatDate = (date: Date) => {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, "0");
        const d = String(date.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
    };

    return {
        start_date: formatDate(firstDay),
        end_date: formatDate(lastDay),
        all: 0
    };
};

export const flattenExpenses = (expenseList?: ExpenseItemType[][]) => {
    if (!expenseList) return [];
    return expenseList.reduce<ExpenseItemType[]>((acc, group) => acc.concat(group), []);
};

export const parseNumber = (value?: number | string | null) => {
    if (typeof value === "number") return value;
    if (typeof value === "string") {
        const parsed = parseFloat(value);
        return Number.isNaN(parsed) ? 0 : parsed;
    }
    return 0;
};


