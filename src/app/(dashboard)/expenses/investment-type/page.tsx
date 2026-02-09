"use client";

import React from "react";
import { useGetInvestmentType } from "@/hooks/investment/useGetInvestmentType";
import CustomPagination from "@/components/shared/custom/CustomPagination";
import CustomBasicSelect from "@/components/shared/custom/CustomBasicSelect";
import { formatDate } from "@/lib/utils";
import AddInvestmentType from "@/components/expenses/investment/AddInvestmentType";
import { Trash2 } from "lucide-react";

const InvestmentTypePage = () => {
  const {
    data,
    setData,
    filters,
    page,
    perPage,
    setFilters,
    setPage,
    total,
    loading,
    handleDelete,
  } = useGetInvestmentType({ hasPermission: true });

  return (
    <div className="bg-amber-50/30 p-3 md:p-6 rounded-2xl border border-orange-100">
      {/* Header Section */}
      <div className="mb-8 md:bg-white/70 backdrop-blur-sm rounded-xl md:p-6 md:shadow-lg md:border border-orange-100">
        {/* Title + Add Dialog */}
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <h1 className="text-2xl font-bold text-orange-900">
            Fixed Investment Types
          </h1>
          <AddInvestmentType
            onCreated={(created) =>
              setData((prev) => (prev ? [created, ...prev] : [created]))
            }
          />
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-orange-800">
              Search Name
            </label>
            <div className="relative">
              <input
                value={filters.name}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    name: e.target.value,
                  }))
                }
                placeholder="Enter name..."
                className="w-full rounded-lg border-2 border-orange-200 bg-white/80 px-4 py-1.5 text-sm font-medium text-gray-800 placeholder-gray-800 transition-all focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-200/50"
              />

              <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                <svg
                  className="h-5 w-5 text-orange-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
            </div>
          </div>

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
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  status: e === "all" ? "" : e,
                }))
              }
              placeholder="Select status..."
            />
          </div> */}
        </div>
      </div>

      {/* TABLE UI */}
      <div className="bg-white rounded-xl shadow-lg border border-orange-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="bg-orange-600 text-white">
                <th className="px-6 py-2 text-left text-sm font-bold uppercase tracking-wider">
                  Name
                </th>
                {/* <th className="px-6 py-2 text-left text-sm font-bold uppercase tracking-wider">
                  Status
                </th> */}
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
                      <div className="h-4 w-32 bg-orange-200 rounded"></div>
                    </td>
                    <td className="px-6 py-3">
                      <div className="h-4 w-20 bg-orange-200 rounded"></div>
                    </td>
                    <td className="px-6 py-3">
                      <div className="h-4 w-28 bg-orange-200 rounded"></div>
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
                      <td className="px-6 py-2">
                        <span className="text-sm font-semibold text-gray-900">
                          {row.name}
                        </span>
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

                      <td className="px-6 py-2 ">
                        <div className="text-sm">
                          <div className="font-semibold text-gray-900">
                            {formatDate(row.created_at)}
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-2 text-center">
                        <div className="flex items-center justify-end gap-2">
                          <AddInvestmentType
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
                          {/* <button
                            type="button"
                            onClick={() => handleDelete(row.id)}
                            className="inline-flex items-center justify-center rounded-full p-1.5 text-red-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                            aria-label="Delete investment type"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button> */}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={3} className="px-6 py-12 text-center">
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

export default InvestmentTypePage;
