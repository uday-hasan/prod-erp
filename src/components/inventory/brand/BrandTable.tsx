"use client";
import React, { Dispatch, SetStateAction, useState } from "react";
import { Image, Menu, Trash } from "lucide-react";
import { IBrand, useBrands } from "@/hooks/inventory/useInventoryBrands";
import AddBrand from "./AddBrand";
import EditBrand from "./EditBrand";
import CustomPagination from "@/components/shared/custom/CustomPagination";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "@/components/auth/Unauthorized";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from "@/components/ui/menubar";
import { Button } from "@/components/ui/button";
import CustomActionDropdown from "@/components/shared/custom/CustomActionDropdown";
import CustomInput from "@/components/shared/custom/CustomInput";

const BrandTable: React.FC = () => {
  const { checkAccess } = useCheckPermission();
  const editBrand = checkAccess("brand.update");
  const viewBrand = checkAccess("brand.view");
  const listBrands = checkAccess("brand.list");
  const addBrand = checkAccess("brand.create");
  const deleteBrand = checkAccess("brand.delete");

  const {
    data: brands,
    setData: setBrands,
    loading,
    total,
    handleDelete,
    perPage,
    page,
    setPage,
    filters,
    setFilters,
  } = useBrands({ hasPermission: listBrands });

  const [openEditModal, setEditModal] = useState(false);
  const [editData, setEditData] = useState<IBrand | null>(null);

  return (
    <div className="bg-amber-50/30 p-3 md:p-6 rounded-2xl border border-orange-100">
      {/* Header */}

      {(listBrands || addBrand) && (
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {listBrands && (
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
          {addBrand && <AddBrand setBrands={setBrands} />}
        </div>
      )}

      {/* Table */}
      {listBrands ? (
        <div className="bg-white rounded-xl shadow-lg border border-orange-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="bg-orange-600 text-white">
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase">
                    Name
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase">
                    Image
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase">
                    Created At
                  </th>
                  {(viewBrand || editBrand || deleteBrand) && (
                    <th className="px-6 py-4 text-center text-sm font-bold uppercase">
                      Action
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-100">
                {loading || brands === null ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-16 text-center">
                      <p className="text-xl font-semibold text-orange-600">
                        Loading...
                      </p>
                    </td>
                  </tr>
                ) : brands.length > 0 ? (
                  brands.map((row, index) => (
                    <tr
                      key={row.id}
                      className={`transition-all hover:bg-amber-50/50 ${
                        index % 2 === 0 ? "bg-orange-25/30" : "bg-white"
                      }`}
                    >
                      <td className="px-6 py-4 font-semibold text-gray-900">
                        {row.name}
                      </td>
                      <td className="px-6 py-4">
                        {row.image ? (
                          <img
                            src={row.image}
                            alt={row.name}
                            className="h-10 w-10 rounded object-cover"
                          />
                        ) : (
                          <div>
                            <Image size={36} />
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        {row.status === "active" ? (
                          <span className="inline-flex items-center rounded-full bg-green-400 px-2 py-1 text-sm font-bold text-white shadow-lg">
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-red-400 px-2 py-1 text-sm font-bold text-white shadow-lg">
                            Inactive
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {new Date(row.created_at).toLocaleDateString()}
                      </td>
                      {(viewBrand || editBrand || deleteBrand) && (
                        <td className="px-6 py-4 flex justify-center">
                          <CustomActionDropdown
                            canEdit={editBrand}
                            handleEdit={() => {
                              setEditData(row);
                              setEditModal(true);
                            }}
                          />
                        </td>
                      )}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-16 text-center">
                      <p className="text-xl font-semibold text-orange-600">
                        No brands found
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <Unauthorized requiredPermission="brand.list" />
      )}

      {openEditModal && editData && (
        <EditBrand
          brand={editData}
          setBrands={setBrands}
          canEdit={editBrand}
          canView={viewBrand}
          open={openEditModal}
          setOpen={setEditModal}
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

export default BrandTable;
