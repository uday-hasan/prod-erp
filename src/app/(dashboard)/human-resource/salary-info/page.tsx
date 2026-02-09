"use client";

import React, { useState } from "react";
import { useGetSalaries, SalaryType } from "@/hooks/human-resource/useGetSalaries";
import { Loader2, Eye, ArrowLeft, FileText } from "lucide-react";
import { formatCurrency } from "@/lib/fotmatCurrency";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import CustomPagination from "@/components/shared/custom/CustomPagination";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";

const TransactionModal = ({
  isOpen,
  onClose,
  transactions,
  employeeName,
}: {
  isOpen: boolean;
  onClose: () => void;
  transactions: SalaryType["transactions"];
  employeeName: string;
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">
            Transactions for {employeeName}
          </h2>
        </div>

        <div className="flex-1 overflow-auto p-6">
          {transactions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No transactions found for this salary record.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-gray-700">
                    <th className="px-4 py-3 text-left font-semibold border-b">
                      Date
                    </th>
                    <th className="px-4 py-3 text-left font-semibold border-b">
                      Expense Type
                    </th>
                    <th className="px-4 py-3 text-left font-semibold border-b">
                      Status
                    </th>
                    <th className="px-4 py-3 text-right font-semibold border-b">
                      Amount
                    </th>
                    <th className="px-4 py-3 text-left font-semibold border-b">
                      Creator
                    </th>
                    <th className="px-4 py-3 text-left font-semibold border-b">
                      Approver
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((transaction) => (
                    <tr
                      key={transaction.id}
                      className="border-b last:border-b-0 hover:bg-gray-50"
                    >
                      <td className="px-4 py-3 text-gray-800 whitespace-nowrap">
                        {transaction.expense_date}
                      </td>
                      <td className="px-4 py-3 text-gray-800">
                        {transaction.expense_type.name}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${transaction.status === 'paid'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                          }`}>
                          {transaction.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-800 text-right font-medium">
                        {formatCurrency(parseFloat(transaction.amount))}
                      </td>
                      <td className="px-4 py-3 text-gray-800">
                        <div>
                          <div className="font-medium">{transaction.creator.name}</div>
                          <div className="text-xs text-gray-500">{transaction.creator.email}</div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-800">
                        {transaction.approver ? (
                          <div>
                            <div className="font-medium">{transaction.approver.name}</div>
                            <div className="text-xs text-gray-500">{transaction.approver.email}</div>
                          </div>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex justify-end">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};

const SalaryInfoPage = () => {
  const router = useRouter();
  const {
    data: salaries,
    loading,
    error,
    refetch,
    page,
    setPage,
    total,
    perPage
  } = useGetSalaries(true, 20, true);
  const [selectedSalary, setSelectedSalary] =
    useState<SalaryType | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleViewTransactions = (salary: SalaryType) => {
    setSelectedSalary(salary);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedSalary(null);
  };

  const { user } = useSelector((state: RootState) => state.user);

  // Format date function
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <button
              onClick={() => router.push("/")}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700 text-sm hover:bg-gray-200 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Salary Info</h1>
          <p className="text-gray-600 text-sm">
            View employee salary records and transactions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={refetch}
            className="inline-flex items-center px-3 py-1.5 rounded-lg bg-orange-600 text-white text-sm hover:bg-orange-500 transition"
          >
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[200px]">
          <div className="flex items-center gap-2 text-gray-500">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading salary info...</span>
          </div>
        </div>
      ) : error ? (
        <div className="p-4 rounded-lg bg-red-50 border border-red-100 text-red-700 text-sm">
          {error}
        </div>
      ) : salaries.length === 0 ? (
        <div className="p-6 rounded-lg bg-gray-50 border border-gray-100 text-center text-sm text-gray-500">
          No salary records found.
        </div>
      ) : (
        <>
          {/* Salary Table - Now with Orange Theme */}
          <div className="bg-white/70 rounded-xl p-5 border border-orange-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-orange-800 flex items-center space-x-2">
                <FileText className="h-5 w-5" />
                <span>Salary Records</span>
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-orange-50 text-orange-800 font-semibold">
                  <tr>
                    <th className="px-4 py-2 text-right rounded-tl-lg">
                      Basic Salary
                    </th>
                    <th className="px-4 py-2 text-right">
                      Bonus
                    </th>
                    <th className="px-4 py-2 text-right">
                      Sales Commission
                    </th>
                    <th className="px-4 py-2 text-right">
                      Incentive
                    </th>
                    <th className="px-4 py-2 text-right">
                      Gross Salary
                    </th>
                    <th className="px-4 py-2 text-right">
                      Deduction
                    </th>
                    <th className="px-4 py-2 text-right">
                      Payable
                    </th>
                    <th className="px-4 py-2 text-center">
                      Status
                    </th>
                    <th className="px-4 py-2 text-center">
                      Approved
                    </th>
                    <th className="px-4 py-2">
                      Issue Date
                    </th>
                    <th className="px-4 py-2 text-center rounded-tr-lg">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-orange-100">
                  {salaries.map((salary) => (
                    <tr
                      key={salary.id}
                      className="hover:bg-orange-50/50 transition-colors"
                    >
                      <td className="px-4 py-2 text-gray-800 text-right whitespace-nowrap">
                        {formatCurrency(parseFloat(salary.basic_salary))}
                      </td>
                      <td className="px-4 py-2 text-gray-800 text-right whitespace-nowrap">
                        {formatCurrency(parseFloat(salary.bonus))}
                      </td>
                      <td className="px-4 py-2 text-gray-800 text-right whitespace-nowrap">
                        {formatCurrency(parseFloat(salary.sales_commission))}
                      </td>
                      <td className="px-4 py-2 text-gray-800 text-right whitespace-nowrap">
                        {formatCurrency(parseFloat(salary.incentive))}
                      </td>
                      <td className="px-4 py-2 text-gray-900 text-right whitespace-nowrap font-medium">
                        {formatCurrency(parseFloat(salary.gross_salary))}
                      </td>
                      <td className="px-4 py-2 text-red-600 text-right whitespace-nowrap">
                        {formatCurrency(parseFloat(salary.deduct_amount))}
                      </td>
                      <td className="px-4 py-2 text-emerald-600 text-right whitespace-nowrap font-semibold">
                        {formatCurrency(parseFloat(salary.payable_salary))}
                      </td>
                      <td className="px-4 py-2 text-center">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-bold capitalize ${salary.status === "paid"
                            ? "bg-green-100 text-green-800"
                            : salary.status === "pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-gray-100 text-gray-800"
                            }`}
                        >
                          {salary.status}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-center">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-bold capitalize ${salary.is_approved === "yes"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-orange-100 text-orange-800"
                            }`}
                        >
                          {salary.is_approved === "yes" ? "Yes" : "No"}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-gray-700 whitespace-nowrap">
                        {salary.issue_date}
                      </td>
                      <td className="px-4 py-2 text-center">
                        <button
                          onClick={() => handleViewTransactions(salary)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-orange-600 text-white text-xs hover:bg-orange-500 transition"
                          title="View Transactions"
                        >
                          <Eye className="w-3 h-3" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          <CustomPagination
            totalPages={Math.ceil(total / perPage)}
            page={page}
            setPage={setPage}
            totalData={total}
          />

          {/* TA-DA History Section */}
          {user?.tada?.tada_current_month && user.tada.tada_current_month.length > 0 && (
            <div className="bg-white/70 rounded-xl p-5 border border-orange-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-orange-800 flex items-center space-x-2">
                  <FileText className="h-5 w-5" />
                  <span>TA-DA History (Current Month)</span>
                </h3>
                {user.tada.tada_limit > 0 && (
                  <div className="bg-orange-100 px-3 py-1 rounded-full border border-orange-200">
                    <span className="text-sm font-semibold text-orange-800">
                      Limit: {formatCurrency(user.tada.tada_limit)}
                    </span>
                  </div>
                )}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-orange-50 text-orange-800 font-semibold">
                    <tr>
                      <th className="px-4 py-2 rounded-tl-lg">Date</th>
                      <th className="px-4 py-2">Description</th>
                      <th className="px-4 py-2 text-right">Amount</th>
                      <th className="px-4 py-2 text-center rounded-tr-lg">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-orange-100">
                    {user.tada.tada_current_month.map((expense: any) => (
                      <tr key={expense.id} className="hover:bg-orange-50/50 transition-colors">
                        <td className="px-4 py-2 text-gray-700">{formatDate(expense.expense_date)}</td>
                        <td className="px-4 py-2 text-gray-700">{expense.description}</td>
                        <td className="px-4 py-2 text-right font-medium text-gray-900">
                          {formatCurrency(expense.amount)}
                        </td>
                        <td className="px-4 py-2 text-center">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold capitalize ${expense.status === 'paid' ? 'bg-green-100 text-green-800' :
                            expense.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                            {expense.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-orange-100 font-bold text-orange-900">
                    <tr>
                      <td colSpan={2} className="px-4 py-2 text-right">Total</td>
                      <td className="px-4 py-2 text-right">
                        {formatCurrency(
                          user.tada.tada_current_month.reduce((acc: number, curr: any) => acc + Number(curr.amount), 0)
                        )}
                      </td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* Transaction Modal */}
      {selectedSalary && (
        <TransactionModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          transactions={selectedSalary.transactions}
          employeeName={selectedSalary.employee.name}
        />
      )}
    </div>
  );
};

export default SalaryInfoPage;
