"use client";
import React from "react";
// import { Input } from "@/components/ui/input";
import CustomInput from "@/components/shared/custom/CustomInput";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import AddCategory from "./AddCategoryForm";
import Swal from "sweetalert2";
import { Trash } from "lucide-react";
import EditCategoryModal from "./EditCategoryModal";
import CustomPagination from "@/components/shared/custom/CustomPagination";
import { useInventoryCategory } from "@/hooks/inventory/useInventoryCategory";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "@/components/auth/Unauthorized";

// ---------- Types ----------
export type CategoryIconType = "none" | "image" | "emoji";

const CategoryManager = () => {
  const { checkAccess } = useCheckPermission();
  const editCategory = checkAccess("category.update");
  const viewCategory = checkAccess("category.view");
  const listCategories = checkAccess("category.list");
  const addCategory = checkAccess("category.create");
  const deleteCategory = checkAccess("category.delete");

  const {
    data: categories,
    setData: setCategories,
    loading,
    total,
    handleDelete,
    perPage,
    page,
    setPage,
    filters,
    setFilters,
  } = useInventoryCategory({ hasPermission: listCategories });

  return (
    <div className="bg-amber-50/30 p-3 sm:p-6 rounded-2xl border border-orange-100">
      {/* Header */}
      {(listCategories || addCategory) && (
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {listCategories && (
            <div className="flex flex-col sm:flex-row sm:justify-between gap-2">
              <CustomInput
                label="Search Category"
                placeholder="Search..."
                value={filters.name}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, name: e.target.value }))
                }
              />
            </div>
          )}
          {addCategory && <AddCategory setCategories={setCategories as any} />}
        </div>
      )}

      {/* Table */}
      {listCategories ? (
        <div className="overflow-x-auto rounded-xl border border-orange-200 bg-white shadow-lg">
          <Table className="min-w-[700px]">
            <TableHeader>
              <TableRow className="bg-orange-600 hover:bg-orange-600 text-white">
                <TableHead className="px-4 py-3">Icon</TableHead>
                <TableHead className="px-4 py-3">Name</TableHead>
                {/* <TableHead className="px-4 py-3">Slug</TableHead> */}
                <TableHead className="px-4 py-3">Type</TableHead>
                {(editCategory || deleteCategory || viewCategory) && (
                  <TableHead className="px-4 py-3">Actions</TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading || categories === null ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-6">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : categories.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-6">
                    No data
                  </TableCell>
                </TableRow>
              ) : (
                categories.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>
                      <img src={c.icon} className="w-10 h-10 object-cover" />
                    </TableCell>
                    <TableCell>{c.name}</TableCell>
                    {/* <TableCell>{c.slug}</TableCell> */}
                    <TableCell>{c.icon_type}</TableCell>
                    {(editCategory || viewCategory || deleteCategory) && (
                      <TableCell>
                        <div className="flex gap-3">
                          <EditCategoryModal
                            setCategories={setCategories}
                            category={c}
                            canEdit={editCategory}
                            canView={viewCategory}
                          />
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      ) : (
        <Unauthorized requiredPermission="category.list" />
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

export default CategoryManager;
