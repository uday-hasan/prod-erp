// import { TRANSACTIONS_API } from "@/api/api";
// import { RootState } from "@/redux/rootReducer";
// import { useEffect, useState } from "react";
// import { useSelector } from "react-redux";

// export interface StatementCustomer {
//   name: string;
//   email: string;
//   phone: string;
// }

// export interface StatementSummary {
//   customer: StatementCustomer;
//   opening_outstanding: number;
//   total_cr: number;
//   total_dr: number;
//   final_outstanding: number;
// }

// export interface TransactionItem {
//   id: number;
//   created_at: string;
//   transactionId: string;
//   order?: {
//     order_number: string;
//   };
//   cr: number;
//   dr: number;
//   outstanding: number;
// }

// export interface CustomerStatementResponse {
//   success: boolean;
//   statement: StatementSummary;
//   data: TransactionItem[];
// }

// // ------------------------------
// // Generate Date Range from Month
// // ------------------------------
// export const getMonthDateRange = (selectedMonth: string) => {
//   const [year, month] = selectedMonth.split("-").map(Number);

//   const start_date = `${year}-${String(month).padStart(2, "0")}-01`;

//   const lastDay = new Date(year, month, 0).getDate();
//   const end_date = `${year}-${String(month).padStart(2, "0")}-${lastDay}`;

//   return { start_date, end_date };
// };

// // ------------------------------
// // Types for API Response
// // ------------------------------
// export interface TransactionItem {
//   id: number;
//   date: string;
//   description: string;
//   type: string;
//   amount: number;
//   balance: number;
// }

// export interface CustomerStatementResponse {
//   success: boolean;
//   message?: string;
//   data: TransactionItem[];
// }

// // ------------------------------
// // Main Hook
// // ------------------------------
// interface UseCustomerStatementProps {
//   start_date: string;
//   end_date: string;
//   customer_id: string | number;
// }

// export const useCustomerStatement = ({
//   start_date,
//   end_date,
//   customer_id,
// }: UseCustomerStatementProps) => {
//   const [data, setData] = useState<CustomerStatementResponse | null>(null);
//   const [loading, setLoading] = useState<boolean>(true);
//   const [error, setError] = useState<string | null>(null);

//   const { token } = useSelector((state: RootState) => state.user);

//   useEffect(() => {
//     if (!customer_id || !start_date || !end_date) return;

//     const fetchStatement = async () => {
//       setLoading(true);
//       setError(null);

//       try {
//         const url = `${TRANSACTIONS_API}?start_date=${start_date}&end_date=${end_date}&customer_id=${customer_id}&is_statement=1`;

//         const res = await fetch(url, {
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${token}`,
//           },
//         });

//         if (!res.ok) {
//           throw new Error(`Request failed with status ${res.status}`);
//         }

//         const json: CustomerStatementResponse = await res.json();
//         setData(json);
//       } catch (err: any) {
//         console.error(err);
//         setError(err.message || "Something went wrong");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchStatement();
//   }, [start_date, end_date, customer_id, token]);

//   return { data, loading, error };
// };

import { TRANSACTIONS_API } from "@/api/api";
import { RootState } from "@/redux/rootReducer";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

// --- Types based on your JSON Response ---

export interface StatementCustomer {
  id: number;
  name: string;
  email: string;
  phone: string;
  address?: string;
  company_name?: string;
}

export interface StatementSummary {
  customer: StatementCustomer;
  opening_outstanding: number;
  total_cr: number;
  total_dr: number;
  final_outstanding: number;
}

export interface OrderInfo {
  id: number;
  order_number: string;
  total?: number | null;
}

export interface TransactionItem {
  id: number;
  transactionId: string;
  created_at: string;
  type: string;
  amount: number;
  cr: number;
  dr: number;
  outstanding: number;
  remarks?: string;
  order?: OrderInfo;
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface PaginatedData {
  data: TransactionItem[];
  meta: PaginationMeta;
  links: any;
}

export interface CustomerStatementResponse {
  success: boolean;
  statement: StatementSummary;
  full: TransactionItem[]; // For Printing (All data)
  paginated: PaginatedData; // For Table Display
}

// ------------------------------
// Generate Date Range from Month
// ------------------------------
export const getMonthDateRange = (selectedMonth: string) => {
  const [year, month] = selectedMonth.split("-").map(Number);
  const start_date = `${year}-${String(month).padStart(2, "0")}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const end_date = `${year}-${String(month).padStart(2, "0")}-${lastDay}`;
  return { start_date, end_date };
};

// ------------------------------
// Main Hook
// ------------------------------
interface UseCustomerStatementProps {
  start_date: string;
  end_date: string;
  customer_id: string | number;
}

export const useCustomerStatement = ({
  start_date,
  end_date,
  customer_id,
}: UseCustomerStatementProps) => {
  const [data, setData] = useState<CustomerStatementResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // New: Pagination State
  const [page, setPage] = useState<number>(1);

  const { token } = useSelector((state: RootState) => state.user);

  // Reset page when date or customer changes
  useEffect(() => {
    setPage(1);
  }, [start_date, end_date, customer_id]);

  useEffect(() => {
    if (!customer_id || !start_date || !end_date) return;

    const fetchStatement = async () => {
      setLoading(true);
      setError(null);

      try {
        // Added page parameter to URL
        const url = `${TRANSACTIONS_API}?start_date=${start_date}&end_date=${end_date}&customer_id=${customer_id}&is_statement=1&page=${page}&per_page=20`;

        const res = await fetch(url, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) {
          throw new Error(`Request failed with status ${res.status}`);
        }

        const json: CustomerStatementResponse = await res.json();
        setData(json);
      } catch (err: any) {
        console.error(err);
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchStatement();
  }, [start_date, end_date, customer_id, token, page]); // Dependency added: page

  return { data, loading, error, page, setPage };
};
