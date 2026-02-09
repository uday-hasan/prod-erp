"use client";
import React, { useState } from "react";
import { ExpenseItem, useExpenses } from "@/hooks/expenses/useExpenses";
import { formatCurrency } from "@/lib/fotmatCurrency";
import { formatDate } from "@/lib/utils";
import CustomPagination from "../shared/custom/CustomPagination";
import CustomActionDropdown from "../shared/custom/CustomActionDropdown";
import { useRouter } from "next/navigation";
import { Button } from "../ui/button";
import { Plus } from "lucide-react";
import ExpenseAddModal from "./expense-add-modal";
import { COMPANY_EXPENSES_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import Swal from "sweetalert2";
import { useStaff } from "@/hooks/human-resource/useStaff";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "../auth/Unauthorized";
import CustomInput from "../shared/custom/CustomInput";
import DateFilter from "../shared/custom/DateFilter";
import { ExpenseType, useExpenseType } from "@/hooks/expenses/useExpenseType";
import CustomSelect from "../shared/custom/CustomSelect";

const StatusBadge = ({ status }: { status: string }) => {
  const isPaid = status.toLowerCase() === "paid";

  return (
    <span
      className={`inline-flex items-center justify-center px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide shadow-sm ${
        isPaid
          ? "bg-green-500 text-white border-2 border-green-600"
          : "bg-amber-500 text-white border-2 border-amber-600"
      }`}
    >
      {status}
    </span>
  );
};

const TableSkeleton = () => {
  return (
    <div className="bg-white rounded-xl shadow-lg border border-orange-200 overflow-hidden">
      <div className="animate-pulse p-6">
        {/* Header Row */}
        <div className="grid grid-cols-6 gap-4 mb-6">
          <div className="h-6 bg-orange-200 rounded"></div>
          <div className="h-6 bg-orange-200 rounded"></div>
          <div className="h-6 bg-orange-200 rounded"></div>
          <div className="h-6 bg-orange-200 rounded"></div>
          <div className="h-6 bg-orange-200 rounded"></div>
          <div className="h-6 bg-orange-200 rounded"></div>
        </div>

        {/* Skeleton Rows */}
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="grid grid-cols-6 gap-4 py-4 border-b border-orange-100"
          >
            <div className="h-5 bg-orange-100 rounded"></div>
            <div className="h-5 bg-orange-100 rounded"></div>
            <div className="h-5 bg-orange-100 rounded"></div>
            <div className="h-5 bg-orange-100 rounded"></div>
            <div className="h-5 bg-orange-100 rounded"></div>
            <div className="h-10 bg-orange-100 rounded"></div>
          </div>
        ))}
      </div>
    </div>
  );
};

const RegularExpensesTable = () => {
  const { checkAccess } = useCheckPermission();
  const listExpense = checkAccess("company_expense.list");
  const createExpense = checkAccess("company_expense.create");
  const editExpense = checkAccess("company_expense.update");
  const listExpenseType = checkAccess("expense_type.list");
  const approveExpense = checkAccess("company_expense.approve");

  const {
    data,
    setData,
    loading,
    filters,
    setFilters,
    page,
    setPage,
    perPage,
    total,
  } = useExpenses({ hasPermission: listExpense });
  const router = useRouter();
  const [addModal, setAddModal] = useState({
    open: false,
    mode: "add" as "add" | "edit",
    editData: null as ExpenseItem | null,
    isTada: false,
  });
  const { token } = useSelector((state: RootState) => state.user);
  const {
    data: employees,
    loading: employeeLoading,
    refetch: refetchEmployees,
  } = useStaff({ hasPermission: true });
  const {
    data: expenseTypes,
    loading: expenseTypeLoading,
    refetch: refetchExpenseTypes,
  } = useExpenseType({ hasPermission: listExpenseType });
  if (!listExpense) {
    return <Unauthorized requiredPermission="expense_type.list" />;
  }
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Expense Management
        </h1>
        <p className="text-gray-600">
          Track and manage all your company expenses in one place
        </p>
      </div>

      {/* Filters & Actions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          {/* Left Side: Search & Filter */}
          <div className="flex flex-col sm:flex-row flex-wrap gap-4 flex-1">
            <div className="flex-1 min-w-[180px] flex items-end gap-2">
              <div className="relative w-full sm:w-auto">
                <CustomInput
                  placeholder="Search expenses..."
                  value={filters.q}
                  onChange={(e) => {
                    setFilters((prev) => ({ ...prev, q: e.target.value }));
                    setPage(1);
                  }}
                />
              </div>
              {listExpenseType && expenseTypes && expenseTypes.length > 0 && (
                <div className="w-full sm:w-[200px]">
                  <CustomSelect
                    className="py-5"
                    placeholder="Select Expense Type"
                    value={filters.expense_type_id}
                    onChange={(e) => {
                      setFilters((prev) => ({ ...prev, expense_type_id: e }));
                    }}
                    options={[
                      { value: "-1", label: "All" },
                      ...expenseTypes.map((item: ExpenseType) => ({
                        value: item.id.toString(),
                        label: item.name,
                      })),
                    ]}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Right Side: Date & Actions */}
          <div className="flex flex-col sm:flex-row items-end gap-3 h-full justify-end ">
            <div className="w-full sm:w-auto">
              <DateFilter
                filters={filters}
                setFilters={setFilters}
                mode="from-to"
              />
            </div>

            {createExpense && (
              <div className="flex items-end justify-end gap-2 w-full sm:w-auto h-full">
                <Button
                  variant={"outline"}
                  onClick={() =>
                    setAddModal({
                      open: true,
                      mode: "add",
                      editData: null,
                      isTada: true,
                    })
                  }
                  className="py-5"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add TA-DA
                </Button>
                <Button
                  variant={"primary"}
                  onClick={() =>
                    setAddModal({
                      open: true,
                      mode: "add",
                      editData: null,
                      isTada: false,
                    })
                  }
                  className="py-5"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Expense
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Table Container */}
      {loading ? (
        <TableSkeleton />
      ) : (
        <div className="bg-white rounded-xl shadow-lg border border-orange-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="bg-orange-600 text-white">
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                    Expense Title
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                    Expense Description
                  </th>
                  <th className="px-6 py-4 text-right text-sm font-bold uppercase tracking-wider">
                    Expense Amount
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-bold uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                    Expense Date
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                    Added By
                  </th>
                  <th className="px-6 py-4 text-sm font-bold uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-100">
                {data?.map((row, index) => {
                  const isEven = index % 2 === 0;
                  return (
                    <tr
                      key={row.id}
                      className={`transition-all  hover:bg-amber-50/50  ${
                        isEven ? "bg-orange-25/30" : "bg-white"
                      }`}
                    >
                      <td className="px-6 py-4">
                        <span className="text-sm font-semibold text-gray-900">
                          {row.expense_type.name}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-semibold text-gray-900">
                          {row.description}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-lg font-bold text-gray-900">
                          {formatCurrency(row.amount.toString())}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center">
                          <StatusBadge status={row.status} />
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          <div className="font-semibold text-gray-900">
                            {formatDate(row.expense_date)}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-500 text-sm font-bold text-white">
                            {/* {row.addedBy
                            .split(" ")
                            .map((n) => n[0])
                            .join("")} */}
                          </div>
                          <span className="ml-3 text-sm font-semibold text-gray-900">
                            {row.creator.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 flex justify-center">
                        <CustomActionDropdown
                          // canRefund={true}
                          // canReturn={true}
                          canView={true}
                          canEdit={row.status === "pending" && editExpense}
                          canUpdateStatus={
                            row.status === "pending" && approveExpense
                          }
                          handleUpdateStatus={async () => {
                            Swal.fire({
                              title: "Do you want to approve the expense?",
                              showCancelButton: true,
                              confirmButtonText: "Save",
                            }).then(async (result) => {
                              /* Read more about isConfirmed, isDenied below */
                              if (result.isConfirmed) {
                                const res = await fetch(
                                  `${COMPANY_EXPENSES_API}/${row.id}/approve`,
                                  {
                                    method: "PATCH",
                                    headers: {
                                      "content-type": "application/json",
                                      Authorization: `Bearer ${token}`,
                                    },
                                  },
                                );
                                const result = await res.json();
                                if (result.success) {
                                  Swal.fire({
                                    title: result.message || "Approved",
                                    icon: "success",
                                  });
                                  setData((prev) =>
                                    (prev || []).map((item) =>
                                      item.id === row.id
                                        ? {
                                            ...item,
                                            status: result.data.status,
                                          }
                                        : item,
                                    ),
                                  );
                                } else {
                                  Swal.fire({
                                    title:
                                      result.message || "Something went wrong",
                                    icon: "error",
                                  });
                                }
                                window.dispatchEvent(
                                  new Event("refresh-sidebar-counts"),
                                );
                              }
                            });
                          }}
                          handleEdit={() => {
                            router.push(
                              `/expenses/regular-expenses/${row.id}?isEdit=true`,
                            );
                          }}
                          // canDelete={true}
                          // handleDelete={() => handleDelete(row.id)}
                          handleView={() =>
                            router.push(`/expenses/regular-expenses/${row.id}`)
                          }
                          // handleReturn={() =>
                          //   alert(`Return not applicable for expenses`)
                          // }
                          // handleRefund={() =>
                          //   alert(`Refund not applicable for expenses`)
                          // }
                        />
                      </td>
                    </tr>
                  );
                })}

                {data?.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center">
                        <svg
                          className="h-16 w-16 text-orange-300 mb-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1}
                            d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.47-.881-6.08-2.33"
                          />
                        </svg>
                        <p className="text-xl font-semibold text-orange-600">
                          No results found
                        </p>
                        <p className="text-sm text-orange-500 mt-1">
                          Try adjusting your search filters
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>

              {/* Footer with Totals */}
              <tfoot>
                <tr className="bg-orange-600  text-white">
                  <td
                    className="px-6 py-4 text-sm font-bold uppercase tracking-wider"
                    colSpan={2}
                  >
                    Summary Totals
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="text-xl font-bold">
                      {formatCurrency(
                        data?.reduce((acc, r) => acc + r.amount, 0).toString()!,
                      )}
                    </span>
                  </td>
                  <td className="px-6 py-4" />
                  <td className="px-6 py-4" />
                  <td className="px-6 py-4" />
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {addModal && (
        <ExpenseAddModal
          open={addModal.open}
          onOpenChange={() =>
            setAddModal((prev) => ({ ...prev, open: !prev.open }))
          }
          setData={setData}
          isEdit={addModal.mode === "edit"}
          employees={employees}
          isTada={addModal.isTada}
        />
      )}

      {/* Pagination */}
      <CustomPagination
        page={page}
        setPage={setPage}
        totalPages={Math.ceil(total / perPage)}
        totalData={total}
      />
    </div>
  );
};

export default RegularExpensesTable;
