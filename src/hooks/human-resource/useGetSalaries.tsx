"use client";

import { useCallback, useEffect, useState } from "react";
import { SALARY_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import Swal from "sweetalert2";

export type EmployeeType = {
  id: number;
  name: string;
  username: string;
  email: string;
  phone: string;
  login_attempts: number;
  last_attempt_at: string | null;
  blocked_until: string | null;
  is_permanently_blocked: boolean;
  designation: string;
  dob: string;
  gender: string;
  profile_picture: string | null;
  street_address: string | null;
  thana: string | null;
  district: string | null;
  division: string | null;
  country: string | null;
  post_code: string | null;
  joining_date: string | null;
  leaving_date: string | null;
  salary_amount: number;
  nid: string | null;
  nid_number: string | null;
  passport: string | null;
  passport_number: string | null;
  driving: string | null;
  driving_number: string | null;
  status: string;
  user_type: string;
  parent: string | null;
  parent_phone: string | null;
  otp_code: string | null;
  otp_expires_at: string | null;
  two_factor_enabled: boolean;
  two_factor_verified: boolean;
  login_way: string;
};

export type SalaryType = {
  id: number;
  employee_id: number;
  basic_salary: string;
  bonus: string;
  sales_commission: string;
  incentive: string;
  gross_salary: string;
  deduct_amount: string;
  payable_salary: string;
  due_salary: string;
  issued_salary: string;
  issue_date: string;
  salary_month: string | null;
  status: string;
  approved_by: number | null;
  remarks: string;
  created_at: string;
  updated_at: string;
  employee: EmployeeType;
  approved_by_user: EmployeeType | null;
  is_approved: "yes" | "no";
  transactions: Array<{
    id: number;
    expense_date: string;
    expense_type: {
      id: number;
      name: string;
      slug: string;
    };
    amount: string;
    invoice_number: string | null;
    description: string;
    status: string;
    salary_id: number | null;
    tada_id: number | null;
    employee: {
      id: number;
      name: string;
      email: string | null;
    };
    creator: {
      id: number;
      name: string;
      email: string;
    };
    approver: {
      id: number;
      name: string;
      email: string;
    } | null;
    attachment: string | null;
    created_at: string;
    updated_at: string;
  }>;
};

export type SalaryListResponseType = {
  success: boolean;
  data: SalaryType[];
  meta: Record<string, any>;
  links: Record<string, any>;
};

export const useGetSalaries = (
  hasPermission: boolean = false,
  perPage: number = 20,
  ownSalary: boolean = false,
  employeeId?: number,
  month?: string,
) => {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<SalaryListResponseType | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const { token, user } = useSelector((state: RootState) => state.user);

  const fetchData = useCallback(async () => {
    if (!hasPermission) {
      return;
    }
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({
        page: String(page),
        per_page: String(perPage),
      });

      if (ownSalary) {
        params.set("employee_id", user?.id?.toString() || "");
      } else if (employeeId) {
        params.set("employee_id", employeeId.toString());
      }

      if (month) {
        params.set("month", month);
      }

      const url = `${SALARY_API}?${params.toString()}`;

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

      const json = await response.json();
      setData(json);
      setTotal(json.meta?.total ?? 0);
    } catch (err) {
      console.error("Error fetching salaries", err);
      setError("Failed to fetch salaries");
      setData(undefined);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [token, page, perPage, hasPermission, employeeId, ownSalary, month]);

  useEffect(() => {
    if (token) {
      fetchData();
    }
  }, [fetchData, token]);

  const refetch = async () => {
    setLoading(true);
    await new Promise((res) => setTimeout(res, 2000));
    await fetchData();
  };

  const updateSalary = (updatedSalary: SalaryType) => {
    setData((prevData) => {
      if (!prevData) return prevData;
      return {
        ...prevData,
        data: prevData.data.map((salary) =>
          salary.id === updatedSalary.id
            ? { ...salary, ...updatedSalary }
            : salary,
        ),
      };
    });
  };

  const handleDelete = async (id: number) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This will delete the item permanently!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#EF4444",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        const res = await fetch(`${SALARY_API}/${id}`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        const json = await res.json();

        if (json.success) {
          setData((prev) => {
            if (!prev) return prev;
            return {
              ...prev,
              data: prev.data.filter((item) => item.id !== id),
            };
          });
          Swal.fire(
            "Deleted!",
            json.message || "Item has been deleted.",
            "success",
          );
        } else {
          Swal.fire("Error", json.message || "Failed to delete item", "error");
        }
      } catch (err) {
        console.error("Delete error:", err);
        Swal.fire("Error", "Something went wrong.", "error");
      }
    });
  };

  return {
    data: data?.data ?? [],
    loading,
    error,
    refetch,
    updateSalary,
    page,
    setPage,
    total,
    perPage,
    meta: data?.meta,
    handleDelete,
  };
};
