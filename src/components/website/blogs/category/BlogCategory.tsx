"use client";
import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import Swal from "sweetalert2";
import { Trash } from "lucide-react";
import CustomPagination from "@/components/shared/custom/CustomPagination";
import Unauthorized from "@/components/auth/Unauthorized";
import {
  CmsBlogCategoryItem,
  useCmsBlogCategory,
} from "@/hooks/cms/blogs/useCmsBlogCategory";
import AddBlogCategory from "./AddBlogCategory";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { Switch } from "@/components/ui/switch";
import { BLOG_CATEGORY_API } from "@/api/api";
import { toast } from "sonner";
import EditBlogCategoryModal from "./EditBlogCategoryModal";
import CustomInput from "@/components/shared/custom/CustomInput";
import useCheckPermission from "@/hooks/useCheckPermission";

// ---------- Types ----------

const BlogCategory = () => {
  const { checkAccess } = useCheckPermission();

  const editCategory = checkAccess("blog-category.update");
  const viewCategory = checkAccess("blog-category.view");
  const listCategories = checkAccess("blog-category.list");
  const addCategory = checkAccess("blog-category.create");
  const deleteCategory = checkAccess("blog-category.delete");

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
  } = useCmsBlogCategory({ hasPermission: listCategories });

  return (
    <div className="bg-amber-50/30 p-3 sm:p-6 rounded-2xl border border-orange-100">
      {/* Header */}
      {(listCategories || addCategory) && (
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {listCategories && (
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
          {addCategory && (
            <AddBlogCategory setCategories={setCategories as any} />
          )}
        </div>
      )}

      {/* Table */}
      {listCategories ? (
        <div className="overflow-x-auto rounded-xl border border-orange-200 bg-white shadow-lg">
          <Table className="min-w-[700px]">
            <TableHeader>
              <TableRow className="bg-orange-600 hover:bg-orange-600 text-white">
                <TableHead className="px-4 py-3">Name</TableHead>
                <TableHead className="px-4 py-3">Image</TableHead>
                <TableHead className="px-4 py-3">Status</TableHead>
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
                    <TableCell>{c.name}</TableCell>
                    <TableCell>
                      <img src={c.image} className="w-10 h-10 object-cover" />
                    </TableCell>
                    <TableCell>
                      {/* {c.status === "active" ? (
                        <span className="bg-green-100 text-green-600 px-2 py-1 rounded-full text-xs">
                          Active
                        </span>
                      ) : (
                        <span className="bg-red-100 text-red-600 px-2 py-1 rounded-full text-xs">
                          Inactive
                        </span>
                      )} */}
                      {editCategory ? (
                        <UpdateBlogCategoryStatus row={c} />
                      ) : (
                        c.status
                      )}
                    </TableCell>
                    {(editCategory || viewCategory || deleteCategory) && (
                      <TableCell>
                        <div className="flex gap-3">
                          <EditBlogCategoryModal
                            setCategories={setCategories}
                            category={c}
                            canEdit={editCategory}
                            canView={viewCategory}
                          />
                          {deleteCategory && (
                            <button
                              onClick={() => handleDelete(c.id)}
                              className="rounded-full p-2 bg-orange-100 text-orange-600 hover:bg-orange-200 transition"
                            >
                              <Trash className="h-4 w-4" />
                            </button>
                          )}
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

export default BlogCategory;

const UpdateBlogCategoryStatus = ({ row }: { row: CmsBlogCategoryItem }) => {
  const token = useSelector((state: RootState) => state.user.token);
  const [checked, setChecked] = useState(
    row.status === "active" ? true : false
  );
  return (
    <div className="flex items-center space-x-2">
      <Switch
        id={`status-${row.id}`}
        checked={checked}
        onCheckedChange={async (checked) => {
          try {
            const res = await fetch(`${BLOG_CATEGORY_API}/${row.id}`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                name: row.name,
                status: checked ? "active" : "inactive",
              }),
            });
            const json = await res.json();
            if (json.success) {
              toast(`Status updated to ${checked ? "active" : "inactive"}`, {
                position: "top-right",
                duration: 2500,
                style: {
                  background: "#FFF7ED", // light orange bg
                  color: "#C2410C", // deep orange text
                  border: "1px solid #FDBA74", // orange-300 border
                  fontWeight: "600",
                },
              });
              setChecked(checked);
            } else {
              toast("Something went wrong!", {
                position: "top-right",
                duration: 3000,
                style: {
                  background: "#FEF2F2", // very light red-orange bg
                  color: "#B91C1C", // dark red-orange text
                  border: "1px solid #FCA5A5", // orange-red border
                  fontWeight: "600",
                },
              });
            }
          } catch (error) {
            console.error("Error updating product status:", error);
          }
        }}
        className="data-[state=checked]:bg-orange-500 data-[state=unchecked]:bg-gray-300"
      />
    </div>
  );
};
