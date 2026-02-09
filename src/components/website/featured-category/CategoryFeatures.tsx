"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, EyeIcon, PenSquare } from "lucide-react";
import { useCmsFeaturedCategory } from "@/hooks/cms/blogs/useCategoryFeatures";
import AddCategoryFeature from "./AddCategoryFeatures";
import { useRouter } from "next/navigation";
import CustomInput from "@/components/shared/custom/CustomInput";
import { Button } from "@/components/ui/button";
import CustomPagination from "@/components/shared/custom/CustomPagination";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "@/components/auth/Unauthorized";

export default function CategoryFeaturesList() {
  const { checkAccess } = useCheckPermission();
  const editCategory = checkAccess("category-feature.update");
  const viewCategory = checkAccess("category-feature.view");
  const listCategory = checkAccess("category-feature.list");
  const addCategory = checkAccess("category-feature.create");
  const deleteCategory = checkAccess("category-feature.delete");
  const {
    data: items,
    loading,
    handleDelete: deleteItem,
    filters,
    setFilters,
    page,
    perPage,
    setPage,
    total: totalData,
  } = useCmsFeaturedCategory({ hasPermission: listCategory });

  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [type, setType] = useState<"add" | "edit" | "view">("add");

  const openModal = (mode: "add" | "edit" | "view", feature: any = null) => {
    setType(mode);
    setSelected(feature);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelected(null);
  };
  const router = useRouter();
  useEffect(() => {
    if (!modalOpen) {
      setSelected(null);
    }
  }, [modalOpen]);
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      {(listCategory || addCategory) && (
        <div className="bg-white rounded-lg shadow-sm px-6 py-4 mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Category Features
            </h1>
            {listCategory && (
              <div className="relative max-w-md mt-2">
                <CustomInput
                  placeholder="Search category features..."
                  value={filters.name}
                  onChange={(e) =>
                    setFilters({ ...filters, name: e.target.value })
                  }
                />
              </div>
            )}
          </div>
          {addCategory && (
            <button
              onClick={() => openModal("add")}
              className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg transition-colors"
            >
              <Plus size={18} /> Add Feature
            </button>
          )}
        </div>
      )}

      {/* Search */}

      {/* Content */}
      {loading ? (
        <p className="text-center text-gray-500">Loading...</p>
      ) : !listCategory ? (
        <Unauthorized requiredPermission="feature-category.list" />
      ) : items?.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-10 text-center text-gray-600">
          No category features found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items?.map((item) => (
            <div
              key={item.id}
              className="bg-white p-5 rounded-lg shadow-sm hover:shadow-md transition"
            >
              <div className="flex flex-row-reverse justify-between">
                {/* Image */}
                <div className="flex justify-center mb-3">
                  {item.image ? (
                    <img
                      src={
                        typeof item.image === "string"
                          ? item.image
                          : URL.createObjectURL(item.image)
                      }
                      alt={item.title}
                      className="h-32 w-32 object-contain rounded-lg"
                      onError={(e) => {
                        // fallback in case the URL breaks
                        e.currentTarget.src =
                          "https://via.placeholder.com/64x64?text=No+Image";
                      }}
                    />
                  ) : (
                    <div className="h-16 w-16 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 text-sm">
                      No image
                    </div>
                  )}
                </div>

                <div>
                  {/* Text */}
                  <h3 className="text-lg font-semibold mb-1">{item.title}</h3>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {item.short_description}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 mt-1">
                {viewCategory && (
                  <Button
                    variant="outline"
                    className="border-blue-300 text-blue-600 hover:bg-blue-50 rounded-lg px-4"
                    onClick={() => openModal("view", item)}
                    title="See Details"
                  >
                    <EyeIcon className="h-4 w-4" />
                  </Button>
                )}
                {editCategory && (
                  <Button
                    variant="outline"
                    className="border-amber-300 text-amber-600 hover:bg-amber-50 rounded-lg px-4"
                    onClick={() => openModal("edit", item)}
                    title="Edit"
                  >
                    <PenSquare className="h-4 w-4" />
                  </Button>
                )}
                {deleteCategory && (
                  <Button
                    variant="outline"
                    title="Delete"
                    className="border-red-300 text-red-600 hover:bg-red-50 rounded-lg px-4"
                    onClick={() => deleteItem(item.id!)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      <CustomPagination
        page={page}
        setPage={setPage}
        totalPages={Math.ceil(totalData / perPage)}
        totalData={totalData}
      />
      {/* Modal */}
      <AddCategoryFeature
        isOpen={modalOpen}
        onClose={closeModal}
        feature={selected}
        type={type}
      />
    </div>
  );
}
