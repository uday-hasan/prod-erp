"use client";
import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Trash } from "lucide-react";
import CustomPagination from "@/components/shared/custom/CustomPagination";
import Unauthorized from "@/components/auth/Unauthorized";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { Switch } from "@/components/ui/switch";
import { BLOG_TAGS_API } from "@/api/api";
import { toast } from "sonner";
import EditBlogCategoryModal from "./EditBlogTagModal";
import AddBlogTags from "./AddBlogTags";
import {
  CmsBlogTagItem,
  useCmsBlogTags,
} from "@/hooks/cms/blogs/useCmsBlogTags";
import CustomInput from "@/components/shared/custom/CustomInput";
import useCheckPermission from "@/hooks/useCheckPermission";

// ---------- Types ----------

const BlogTags = () => {
  const { checkAccess } = useCheckPermission();
  const editTags = checkAccess("blog-tag.update");
  const viewTags = checkAccess("blog-tag.view");
  const listTags = checkAccess("blog-tag.list");
  const addTags = checkAccess("blog-tag.create");
  const deleteTags = checkAccess("blog-tag.delete");

  const {
    data: tags,
    setData: setTags,
    loading,
    total,
    handleDelete,
    perPage,
    page,
    setPage,
    filters,
    setFilters,
  } = useCmsBlogTags({ hasPermission: listTags });

  return (
    <div className="bg-amber-50/30 p-3 sm:p-6 rounded-2xl border border-orange-100">
      {/* Header */}
      {(listTags || addTags) && (
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {listTags && (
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
          {addTags && <AddBlogTags setTags={setTags as any} />}
        </div>
      )}

      {/* Table */}
      {listTags ? (
        <div className="overflow-x-auto rounded-xl border border-orange-200 bg-white shadow-lg">
          <Table className="min-w-[700px]">
            <TableHeader>
              <TableRow className="bg-orange-600 hover:bg-orange-600 text-white">
                <TableHead className="px-4 py-3">Name</TableHead>
                <TableHead className="px-4 py-3">Status</TableHead>
                {(editTags || deleteTags || viewTags) && (
                  <TableHead className="px-4 py-3">Actions</TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading || tags === null ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-6">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : tags.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-6">
                    No data
                  </TableCell>
                </TableRow>
              ) : (
                tags.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>{c.name}</TableCell>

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
                      {editTags ? (
                        <UpdateBlogCategoryStatus row={c} />
                      ) : (
                        c.status
                      )}
                    </TableCell>
                    {(editTags || viewTags || deleteTags) && (
                      <TableCell>
                        <div className="flex gap-3">
                          <EditBlogCategoryModal
                            setTags={setTags as any}
                            tag={c as any}
                            canEdit={editTags}
                            canView={viewTags}
                          />
                          {deleteTags && (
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

export default BlogTags;

const UpdateBlogCategoryStatus = ({ row }: { row: CmsBlogTagItem }) => {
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
            const res = await fetch(`${BLOG_TAGS_API}/${row.id}`, {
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
