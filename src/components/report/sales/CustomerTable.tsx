"use client";
import React from "react";
import { Menu, Eye, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCustomers } from "@/hooks/useCustomers";
import { useRouter } from "next/navigation";
import useCheckPermission from "@/hooks/useCheckPermission";
import AddCustomer from "@/components/contacts/AddCustomer";
import CustomPagination from "@/components/shared/custom/CustomPagination";
import Unauthorized from "@/components/auth/Unauthorized";
import CustomActionDropdown from "@/components/shared/custom/CustomActionDropdown";

const CustomerTable = () => {
  const { checkAccess } = useCheckPermission();
  // const editCustomer = checkAccess("customer.update");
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
    // handleDelete,
    filters,
    setFilters,
  } = useCustomers({ hasPermission: listCustomer });

  const router = useRouter();

  return (
    <div className="bg-amber-50/30 rounded-2xl border border-orange-100">
      {/* Header Section */}
      {(listCustomer || addCustomer) && (
        <div className="mb-8  rounded-xl p-6  border-orange-100">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            {/* Filters */}
            {listCustomer && (
              <div className="space-y-2 w-full max-w-sm">
                <label className="block text-sm font-semibold text-orange-800">
                  Search Customer
                </label>
                <div className="relative">
                  <input
                    value={filters.name || ""}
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
                  <th className="px-6 py-4 text-left">Contact</th>
                  <th className="px-6 py-4 text-center">Completed Orders</th>
                  <th className="px-6 py-4 text-right">Paid Amount</th>
                  <th className="px-6 py-4 text-right">Due Amount</th>
                  {(deleteCustomer || viewCustomer) && (
                    <th className="px-6 py-4 text-center">Action</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-100">
                {loading ? (
                  <tr>
                    <td colSpan={9} className="px-6 py-16 text-center">
                      <p className="text-lg font-semibold text-orange-600">
                        Loading...
                      </p>
                    </td>
                  </tr>
                ) : (customers || []).length > 0 ? (
                  (customers || []).map((row) => (
                    <tr key={row.id} className="hover:bg-amber-50/50">
                      <td className="px-6 py-4 font-semibold">{row.name}</td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-medium">{row.phone}</span>
                          <span className="text-sm text-gray-500">
                            {row.email}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm font-semibold">
                          {row.completed_orders_count ?? 0}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-semibold text-green-600">
                        ৳{(row.total_paid_amount ?? 0).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right font-semibold text-red-600">
                        ৳{(row.total_due_amount ?? 0).toLocaleString()}
                      </td>
                      {(deleteCustomer || viewCustomer) && (
                        <td className="px-6 py-4 text-center">
                          <Button
                            variant={"outline"}
                            onClick={() => {
                              router.push(`/reports/sales/customer/${row.id}`);
                              sessionStorage.setItem(
                                "customer",
                                JSON.stringify(row)
                              );
                            }}
                          >
                            View Report
                          </Button>
                        </td>
                      )}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={9} className="px-6 py-16 text-center">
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
