"use client";

import React from "react";
import CustomInput from "@/components/shared/custom/CustomInput";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useColors } from "@/hooks/inventory/useInventoryColors";
import AddColor from "./AddColor";
import EditColorModal from "./EditColor";
import CustomPagination from "@/components/shared/custom/CustomPagination";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "@/components/auth/Unauthorized";

const ColorsManager: React.FC = () => {
  const { checkAccess } = useCheckPermission();
  const editColor = checkAccess("color.update");
  const viewColor = checkAccess("color.view");
  const listColors = checkAccess("color.list");
  const addColor = checkAccess("color.create");
  const deleteColor = checkAccess("color.delete");

  // Table state
  const {
    data: colors,
    setData: setColors,
    handleDelete,
    total,
    page,
    setPage,
    perPage,
    loading,
    filters,
    setFilters,
  } = useColors({ hasPermission: listColors });

  return (
    <div className=" bg-amber-50/30 p-3 md:p-6 rounded-2xl  border border-orange-100">
      {/* Header Section */}
      {(listColors || addColor) && (
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {listColors && (
            <div className="flex flex-col sm:flex-row sm:justify-between gap-2">
              <CustomInput
                placeholder="Search..."
                value={filters.name}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, name: e.target.value }))
                }
              />
            </div>
          )}
          {addColor && <AddColor setColors={setColors} />}
        </div>
      )}

      {/* Table Container */}
      <div className="overflow-x-auto rounded-xl border border-orange-200 bg-white shadow-lg">
        {listColors ? (
          <Table>
            <TableHeader>
              <TableRow className="bg-orange-600 hover:bg-orange-600 text-white">
                <TableHead className="px-3 sm:px-6 py-3 sm:py-4">
                  Color Icon
                </TableHead>
                <TableHead className="px-3 sm:px-6 py-3 sm:py-4">
                  Color Name
                </TableHead>

                {(editColor || deleteColor || viewColor) && (
                  <TableHead className="px-3 sm:px-6 py-3 sm:py-4">
                    Actions
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading || colors === null ? (
                <tr>
                  <td colSpan={10} className="px-6 py-16 text-center">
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
                        Loading...
                      </p>
                    </div>
                  </td>
                </tr>
              ) : colors.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-gray-500">
                    No data
                  </TableCell>
                </TableRow>
              ) : (
                colors.map((c) => (
                  <TableRow
                    key={c.id}
                    className="transition-all hover:bg-amber-50/50"
                  >
                    <TableCell className="px-3 sm:px-6 py-3 sm:py-4">
                      <img
                        src={c.icon as string}
                        className="w-10 h-10 object-cover"
                      />
                    </TableCell>
                    <TableCell className="px-3 sm:px-6 py-3 sm:py-4">
                      {c.name}
                    </TableCell>

                    {(editColor || deleteColor || viewColor) && (
                      <TableCell className="px-3 sm:px-6 py-3 sm:py-4">
                        <div className="flex gap-3">
                          {(editColor || viewColor) && (
                            <EditColorModal
                              setColors={setColors}
                              color={c}
                              canEdit={editColor}
                              canView={viewColor}
                            />
                          )}
                          {/* {deleteColor && (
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
                                  if (result.isConfirmed) {
                                    handleDelete(c.id);
                                  }
                                });
                              }}
                              className="rounded-full p-2 bg-orange-100 text-orange-600 hover:bg-orange-200 transition"
                            >
                              <Trash className="h-4 w-4" />
                            </button>
                          )} */}
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        ) : (
          <Unauthorized requiredPermission="color.list" />
        )}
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

export default ColorsManager;
