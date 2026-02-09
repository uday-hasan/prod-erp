"use client";

import React from "react";
import { useGetInvestments } from "@/hooks/investment/useGetInvestments";
import { useGetInvestmentType } from "@/hooks/investment/useGetInvestmentType";
import CustomPagination from "@/components/shared/custom/CustomPagination";
import CustomBasicSelect from "@/components/shared/custom/CustomBasicSelect";
import { formatDate } from "@/lib/utils";
import AddInvestment from "@/components/expenses/investment/AddInvestment";

const InvestmentPage = () => {
  const {
    data,
    setData,
    page,
    perPage,
    total,
    setPage,
    loading,
    handleDelete,
    filters,
    setFilters,
  } = useGetInvestments({ hasPermission: true });

  const { data: investmentTypes } = useGetInvestmentType({
    hasPermission: true,
  });

  return (
    <div className="bg-amber-50/30 p-3 md:p-6 rounded-2xl border border-orange-100">
      {/* Header & Filters */}
      <div className="mb-8 md:bg-white/70 backdrop-blur-sm rounded-xl md:p-6 md:shadow-lg md:border border-orange-100">
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <h1 className="text-2xl font-bold text-orange-900">Fixed Investments</h1>
          <AddInvestment
            onCreated={(created) =>
              setData((prev) => (prev ? [created, ...prev] : [created]))
            }
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Status Filter */}
          {/* <div className="space-y-2">
            <label className="block text-sm font-semibold text-orange-800">
              Status
            </label>
            <CustomBasicSelect
              data={[
                { label: "All", value: "all" },
                { label: "Active", value: "active" },
                { label: "Inactive", value: "inactive" },
              ]}
              value={filters.status || "all"}
              onChange={(value) =>
                setFilters((prev) => ({
                  ...prev,
                  status: value === "all" ? "" : value,
                }))
              }
              placeholder="Select status..."
            />
          </div> */}

          {/* Investment Type Filter */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-orange-800">
              Fixed Investment Type
            </label>
            <CustomBasicSelect
              data={[
                { label: "All", value: "all" },
                ...(investmentTypes || []).map((it) => ({
                  label: it.name,
                  value: String(it.id),
                })),
              ]}
              value={
                filters.investment_type_id
                  ? String(filters.investment_type_id)
                  : "all"
              }
              onChange={(value) =>
                setFilters((prev) => ({
                  ...prev,
                  investment_type_id:
                    value === "all" ? undefined : Number(value),
                }))
              }
              placeholder="Select investment type..."
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-lg border border-orange-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="bg-orange-600 text-white">
                <th className="px-6 py-2 text-left text-sm font-bold uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-2 text-left text-sm font-bold uppercase tracking-wider">
                  Investment Type ID
                </th>
                <th className="px-6 py-2 text-left text-sm font-bold uppercase tracking-wider">
                  Amount
                </th>
                {/* <th className="px-6 py-2 text-left text-sm font-bold uppercase tracking-wider">
                  Status
                </th> */}
                <th className="px-6 py-2 text-left text-sm font-bold uppercase tracking-wider">
                  Remarks
                </th>
                <th className="px-6 py-2 text-left text-sm font-bold uppercase tracking-wider">
                  Created At
                </th>
                <th className="px-6 py-2 flex justify-end text-center text-sm font-bold uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-100">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-6 py-3">
                      <div className="h-4 w-20 bg-orange-200 rounded" />
                    </td>
                    <td className="px-6 py-3">
                      <div className="h-4 w-32 bg-orange-200 rounded" />
                    </td>
                    <td className="px-6 py-3">
                      <div className="h-4 w-24 bg-orange-200 rounded" />
                    </td>
                    <td className="px-6 py-3">
                      <div className="h-4 w-16 bg-orange-200 rounded" />
                    </td>
                    <td className="px-6 py-3">
                      <div className="h-4 w-32 bg-orange-200 rounded" />
                    </td>
                    <td className="px-6 py-3">
                      <div className="h-4 w-28 bg-orange-200 rounded" />
                    </td>
                    <td className="px-6 py-3">
                      <div className="h-4 w-16 bg-orange-200 rounded" />
                    </td>
                  </tr>
                ))
              ) : data && data.length > 0 ? (
                data.map((row, index) => {
                  const isEven = index % 2 === 0;
                  return (
                    <tr
                      key={row.id}
                      className={`transition-all hover:bg-amber-50/50 ${isEven ? "bg-orange-25/30" : "bg-white"
                        }`}
                    >
                      <td className="px-6 py-2 text-sm font-semibold text-gray-900">
                        {row.id}
                      </td>
                      <td className="px-6 py-2 text-sm text-gray-800">
                        {row.investment_type_id}
                      </td>
                      <td className="px-6 py-2 text-sm font-semibold text-gray-900">
                        {row.amount}
                      </td>
                      {/* <td className="px-6 py-2">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${row.status === "active"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                            }`}
                        >
                          {row.status}
                        </span>
                      </td> */}
                      <td className="px-6 py-2 text-sm text-gray-800">
                        {row.remarks}
                      </td>
                      <td className="px-6 py-2">
                        <div className="text-sm font-semibold text-gray-900">
                          {formatDate(row.created_at)}
                        </div>
                      </td>
                      <td className="px-6 py-2 text-center">
                        <div className="flex items-center justify-end gap-2">
                          <AddInvestment
                            instance={row}
                            onUpdated={(updated) =>
                              setData((prev) =>
                                prev
                                  ? prev.map((it) =>
                                    it.id === updated.id ? updated : it
                                  )
                                  : [updated]
                              )
                            }
                          />
                          <button
                            type="button"
                            onClick={() => handleDelete(row.id)}
                            className="inline-flex items-center justify-center rounded-full px-3 py-1 text-xs font-medium text-red-600 hover:text-red-700 hover:bg-red-50 transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <svg
                        className="w-16 h-16 text-gray-400 mb-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                        />
                      </svg>
                      <p className="text-lg font-semibold text-gray-600">
                        No data found
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <CustomPagination
        page={page}
        setPage={setPage}
        totalPages={Math.ceil(total / perPage)}
        totalData={total}
      />
    </div>
  );
};

export default InvestmentPage;
