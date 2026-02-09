"use client";
import React, { useMemo, useState } from "react";
import { Eye, Trash } from "lucide-react";
import useUnits from "@/hooks/settings/useUnits";
import AddUnit from "./AddMeasurement";
import EditUnit from "./EditMeasurement";
import Swal from "sweetalert2";
import CustomPagination from "../shared/custom/CustomPagination";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "../auth/Unauthorized";

const BrandTable: React.FC = () => {
  const { checkAccess } = useCheckPermission();
  const editUnit = checkAccess("measurement-unit.update");
  const viewUnit = checkAccess("measurement-unit.view");
  const listUnits = checkAccess("measurement-unit.list");
  const addUnit = checkAccess("measurement-unit.create");
  const deleteUnit = checkAccess("measurement-unit.delete");
  const {
    setData: setUnits,
    loading,
    setLoading,
    data: units,
    handleDelete,
    filters,
    setFilters,
    page,
    perPage,
    setPage,
    total,
  } = useUnits({ hasPermission: listUnits });

  return (
    <div className="bg-amber-50/30 p-3 md:p-6 rounded-2xl border border-orange-100">
      {/* Header */}
      {(listUnits || addUnit) && (
        <div className="mb-8 md:bg-white/70 backdrop-blur-sm rounded-xl md:p-6 md:shadow md:border border-orange-100">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            {/* Search */}
            {listUnits && (
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-orange-800">
                  Search Units
                </label>
                <div className="relative">
                  <input
                    value={filters.name}
                    onChange={(e) =>
                      setFilters((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="Enter units..."
                    className="w-full rounded-lg border-2 border-orange-200 bg-white/80 px-4 py-3 text-sm font-medium text-gray-800 placeholder-gray-800 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-200/50"
                  />
                </div>
              </div>
            )}

            {/* Add Brand (Future button) */}
            {addUnit && (
              <div className="flex items-center gap-3">
                <AddUnit setUnits={setUnits} />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl shadow-lg border border-orange-200 overflow-hidden">
        <div className="overflow-x-auto">
          {listUnits ? (
            <table className="min-w-full">
              <thead>
                <tr className="bg-orange-600 text-white">
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase">
                    Name
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase">
                    Full Name
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase">
                    Created At
                  </th>
                  {(editUnit || viewUnit || deleteUnit) && (
                    <th className="px-6 py-4 text-center text-sm font-bold uppercase">
                      Action
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-100">
                {loading || units === null ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-16 text-center">
                      <p className="text-xl font-semibold text-orange-600">
                        Loading...
                      </p>
                    </td>
                  </tr>
                ) : units.length > 0 ? (
                  units.map((row, index) => (
                    <tr
                      key={row.id}
                      className={`transition-all hover:bg-amber-50/50 ${
                        index % 2 === 0 ? "bg-orange-25/30" : "bg-white"
                      }`}
                    >
                      <td className="px-6 py-4 font-semibold text-gray-900">
                        {row.name}
                      </td>
                      <td className="px-6 py-4 font-semibold text-gray-900">
                        {row.full_name}
                      </td>

                      <td className="px-6 py-4">
                        {row.status === "active" ? (
                          <span className="inline-flex items-center rounded-full bg-green-400 px-4 py-2 text-sm font-bold text-white shadow-lg">
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-red-400 px-4 py-2 text-sm font-bold text-white shadow-lg">
                            Inactive
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {new Date(row.created_at).toLocaleDateString()}
                      </td>
                      {(editUnit || viewUnit || deleteUnit) && (
                        <td className="px-6 py-4 text-center">
                          <div className="flex justify-center gap-3">
                            {(editUnit || viewUnit) && (
                              <EditUnit
                                units={row}
                                setUnits={setUnits}
                                canEdit={editUnit}
                                canView={viewUnit}
                              />
                            )}
                            {deleteUnit && (
                              <button
                                onClick={() => {
                                  Swal.fire({
                                    title: `Are you sure to delete ?`,
                                    text: "You won't be able to revert this!",
                                    icon: "warning",
                                    showCancelButton: true,
                                    confirmButtonColor: "#EF4444", // red-500
                                    confirmButtonText: "Yes, delete it!",
                                    cancelButtonText: "Cancel",
                                    customClass: {
                                      cancelButton: "swal-cancel-button",
                                      confirmButton: "swal-confirm-button",
                                    },
                                  }).then((result) => {
                                    console.log(result);
                                    if (result.isConfirmed) {
                                      handleDelete(row.id);
                                    }
                                  });
                                }}
                                className="rounded-full p-2 bg-orange-100 text-orange-600 hover:bg-orange-200 transition"
                              >
                                <Trash className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-16 text-center">
                      <p className="text-xl font-semibold text-orange-600">
                        No units found
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : (
            <Unauthorized requiredPermission="measurement-unit.list" />
          )}
        </div>
      </div>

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

export default BrandTable;
