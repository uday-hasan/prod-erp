"use client";
import React from "react";
import { useCustomers } from "@/hooks/useCustomers";
import AddCustomer from "./AddCustomer";
import { useRouter } from "next/navigation";
import useCheckPermission from "@/hooks/useCheckPermission";
import CustomPagination from "../shared/custom/CustomPagination";
import Unauthorized from "../auth/Unauthorized";
import CustomActionDropdown from "../shared/custom/CustomActionDropdown";

const CustomerTable = () => {
  const { checkAccess } = useCheckPermission();
  const editCustomer = checkAccess("customer.update");
  const viewCustomer = checkAccess("customer.view");
  const listCustomer = checkAccess("customer.list");
  const addCustomer = checkAccess("customer.create");
  const deleteCustomer = checkAccess("customer.delete");
  const {
    data: customers,
    setData: setCustomers,
    page,
    setPage,
    perPage,
    total,
    loading,
    handleDelete,
    filters,
    setFilters,
  } = useCustomers({ hasPermission: listCustomer });

  const router = useRouter();

  return (
    <div className="bg-amber-50/30 p-6 rounded-2xl border border-orange-100">
      {/* Header Section */}
      {(listCustomer || addCustomer) && (
        <div className="mb-8 bg-white/70 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-orange-100">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            {/* Filters */}
            {listCustomer && (
              <div className="space-y-2 w-full max-w-sm">
                <label className="block text-sm font-semibold text-orange-800">
                  Search Customer
                </label>
                <div className="relative">
                  <input
                    value={filters.name}
                    onChange={(e) => {
                      setFilters({ ...filters, name: e.target.value });
                    }}
                    placeholder="Enter customer name..."
                    className="w-full rounded-lg border-2 border-orange-200 bg-white/80 px-4 py-3 text-sm font-medium text-gray-800 placeholder-gray-800 transition-all focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-200/50"
                  />
                </div>
              </div>
            )}

            {/* Actions */}
            {addCustomer && (
              <div className="flex items-center gap-3">
                <AddCustomer setCustomer={setCustomers} />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Table */}
      {listCustomer ? (
        <div className="bg-white rounded-xl shadow-lg border border-orange-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="bg-orange-600 text-white">
                  <th className="px-6 py-4 text-left">Name</th>
                  <th className="px-6 py-4 text-left">Phone</th>
                  <th className="px-6 py-4 text-left">Email</th>
                  <th className="px-6 py-4 text-left">Address</th>
                  <th className="px-6 py-4 text-left">Status</th>
                  {(deleteCustomer || viewCustomer) && (
                    <th className="px-6 py-4 text-center">Action</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-16 text-center">
                      <p className="text-lg font-semibold text-orange-600">
                        Loading...
                      </p>
                    </td>
                  </tr>
                ) : (customers || []).length > 0 ? (
                  (customers || []).map((row) => (
                    <tr key={row.id} className="hover:bg-amber-50/50">
                      <td className="px-6 py-4 font-semibold">
                        <span>{row.name}</span>
                        <br />
                        <span className="text-xs text-gray-500">
                          Company: {row.company_name}
                        </span>
                      </td>
                      <td className="px-6 py-4">{row.phone}</td>
                      <td className="px-6 py-4">{row.email || "N/A"}</td>
                      <td className="px-6 py-4">{row.address}</td>
                      <td className="px-6 py-4">
                        {row.status === "active" ? (
                          <span className="px-3 py-1 rounded-full bg-green-500 text-white text-sm font-semibold">
                            Active
                          </span>
                        ) : (
                          <span className="px-3 py-1 rounded-full bg-red-500 text-white text-sm font-semibold">
                            Inactive
                          </span>
                        )}
                      </td>
                      {(deleteCustomer || viewCustomer) && (
                        <td className="px-6 py-4 text-center">
                          <CustomActionDropdown canView={viewCustomer || editCustomer} handleView={() => router.push(`/contacts/customers/${row.id}`)} />

                        </td>
                      )}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-16 text-center">
                      <p className="text-xl font-semibold text-orange-600">
                        No customers found
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <Unauthorized requiredPermission="customer.list" />
      )}

      <CustomPagination
        page={page}
        setPage={setPage}
        totalPages={Math.ceil(total / perPage)}
        totalData={total}
      />
    </div>
  );
};

export default CustomerTable;
