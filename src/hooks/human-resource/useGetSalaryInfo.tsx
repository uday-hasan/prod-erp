"use client";

import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { SALARY_INFO_API } from "@/api/api";
import { RootState } from "@/redux/rootReducer";

export type SalaryInfoItem = {
  id: number;
  expense_date: string;
  expense_type_id: number;
  amount: number;
  invoice_number: string;
  description: string | null;
  status: string;
  employee_id: number;
  created_by: number;
  approved_by: number | null;
  attachment: string | null;
  created_at: string;
  updated_at: string;
};

export type SalaryInfoResponse = {
  success: boolean;
  data: SalaryInfoItem[];
  meta: Record<string, any>;
  links: Record<string, any>;
};

export const useGetSalaryInfo = (month: string) => {
  const [data, setData] = useState<SalaryInfoResponse | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const token = useSelector((state: RootState) => state.user.token);

  const fetchData = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (month) {
        params.append("month", month);
      }

      const url =
        params.toString().length > 0
          ? `${SALARY_INFO_API}?${params.toString()}`
          : SALARY_INFO_API;

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Application: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const json = (await response.json()) as SalaryInfoResponse;
      setData(json);
    } catch (err) {
      console.error("Error fetching salary info", err);
      setError("Failed to fetch salary info");
      setData(undefined);
    } finally {
      setLoading(false);
    }
  }, [token, month]);

  useEffect(() => {
    if (token) {
      fetchData();
    }
  }, [fetchData, token]);

  const refetch = async () => {
    setLoading(true);
    await new Promise((res) => setTimeout(res, 500));
    await fetchData();
  };

  return { data, loading, error, refetch };
};


