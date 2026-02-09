"use client";
import React, { useState } from "react";
import {
  Search,
  Edit2,
  Trash2,
  Globe,
  Eye,
  Plus,
  Quote,
  Building2,
} from "lucide-react";
import { useCmsTestimonials } from "@/hooks/cms/testimonials/useCmsTestimonials";
import AddEditTestimonial from "./AddEditViewTestimonial";
import { CmsTestimonial } from "@/hooks/cms/testimonials/useCmsTestimonials";
import CustomInput from "@/components/shared/custom/CustomInput";
import CustomPagination from "@/components/shared/custom/CustomPagination";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "@/components/auth/Unauthorized";

const CmsTestimonials = () => {
  const { checkAccess } = useCheckPermission();
  const editTestimonial = checkAccess("testimonial.update");
  const viewTestimonial = checkAccess("testimonial.view");
  const listTestimonial = checkAccess("testimonial.list");
  const addTestimonial = checkAccess("testimonial.create");
  const deleteTestimonial = checkAccess("testimonial.delete");
  const {
    data,
    filters,
    handleDelete,
    loading,
    setFilters,
    setData,
    page,
    perPage,
    setPage,
    total: totalData,
  } = useCmsTestimonials({ hasPermission: listTestimonial });

  const [modalType, setModalType] = useState<"add" | "edit" | "view">("add");
  const [selectedTestimonial, setSelectedTestimonial] =
    useState<CmsTestimonial | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSearch = (value: string) => {
    setFilters({ ...filters, name: value });
  };

  const openModal = (
    type: "add" | "edit" | "view",
    testimonial: CmsTestimonial | null = null
  ) => {
    setModalType(type);
    setSelectedTestimonial(testimonial);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedTestimonial(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="">
        {/* Header Section */}
        {(listTestimonial || addTestimonial) && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8 mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8">
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-2">
                  Testimonials
                </h1>
                <p className="text-base text-gray-500">
                  Manage and organize customer testimonials
                </p>
              </div>

              {addTestimonial && (
                <button
                  onClick={() => openModal("add")}
                  className="flex items-center justify-center gap-3 bg-orange-600 hover:bg-orange-700 text-white px-8 py-4 rounded-xl transition-all font-semibold text-base shadow-lg shadow-orange-600/30 w-full lg:w-auto"
                >
                  <Plus className="w-5 h-5" />
                  Add Testimonial
                </button>
              )}
            </div>

            {/* Search */}
            {listTestimonial && (
              <div className="relative">
                <CustomInput
                  type="text"
                  placeholder="Search testimonials by name..."
                  value={filters.name || ""}
                  onChange={(e) => handleSearch(e.target.value)}
                />
              </div>
            )}
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8"
              >
                <div className="h-32 bg-gray-200 rounded-xl mb-6 animate-pulse"></div>
                <div className="h-7 bg-gray-200 rounded-lg w-3/4 mb-3 animate-pulse"></div>
                <div className="h-5 bg-gray-200 rounded-lg w-1/2 mb-6 animate-pulse"></div>
                <div className="h-12 bg-gray-200 rounded-lg animate-pulse"></div>
              </div>
            ))}
          </div>
        ) : !listTestimonial ? (
          <Unauthorized requiredPermission="testimonial.list" />
        ) : !data || data.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 sm:p-16 text-center">
            <div className="w-28 h-28 bg-orange-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <Quote className="w-14 h-14 text-orange-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-3">
              No Testimonials Found
            </h2>
            <p className="text-lg text-gray-500 mb-8 max-w-md mx-auto">
              Get started by adding your first testimonial.
            </p>
            <button
              onClick={() => openModal("add")}
              className="inline-flex items-center gap-3 bg-orange-600 hover:bg-orange-700 text-white px-8 py-4 rounded-xl transition-all font-semibold text-base shadow-lg shadow-orange-600/30"
            >
              <Plus className="w-5 h-5" />
              Add Your First Testimonial
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-200 hover:shadow-xl hover:border-orange-200 transition-all duration-300 overflow-hidden group"
              >
                <div className="p-4">
                  <div className="flex flex-row-reverse justify-between">
                    {/* Avatar / Visual */}
                    <div className="flex items-center justify-center mb-6  group-hover:border-orange-200 transition-all">
                      {typeof item.avatar === "string" && item.avatar ? (
                        <img
                          src={item.avatar}
                          alt={item.name}
                          className=" aspect-square object-contain w-32"
                        />
                      ) : (
                        <div className="w-20 h-20 bg-orange-100 rounded-2xl flex items-center justify-center">
                          <span className="text-3xl font-bold text-orange-600">
                            {item.name?.charAt(0).toUpperCase() || "U"}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex-1 pr-4">
                      {/* Testimonial Info */}
                      <h3 className="text-xl font-bold text-gray-900 mb-3 truncate">
                        {item.name}
                      </h3>
                      <p className="text-sm text-gray-600 mb-2 truncate">
                        {item.designation}
                      </p>
                      {item.company_name && (
                        <p className="text-sm text-gray-500 mb-4 truncate">
                          {item.company_name}
                        </p>
                      )}

                      {/* {item.comment && (
                        <p className="text-gray-600 text-sm italic mb-4 line-clamp-3">
                          “{item.comment}”
                        </p>
                      )} */}

                      {/* Status */}
                      <div className="mb-6">
                        <span
                          className={`inline-flex items-center px-4 py-2 rounded-lg text-sm font-semibold ${
                            item.status === "active"
                              ? "active-status"
                              : "inactive-status"
                          }`}
                        >
                          {item.status === "active" ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 mt-1">
                    {viewTestimonial && (
                      <button
                        className="border border-blue-300 text-blue-600 hover:bg-blue-50 rounded-lg px-4 py-2 flex items-center gap-2"
                        onClick={() => openModal("view", item)}
                        title="See Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    )}

                    {editTestimonial && (
                      <button
                        className="border border-amber-300 text-amber-600 hover:bg-amber-50 rounded-lg px-4 py-2 flex items-center gap-2"
                        onClick={() => openModal("edit", item)}
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    )}

                    {deleteTestimonial && (
                      <button
                        className="border border-red-300 text-red-600 hover:bg-red-50 rounded-lg px-4 py-2 flex items-center gap-2"
                        onClick={() => item.id && handleDelete(item.id)}
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <CustomPagination
        page={page}
        setPage={setPage}
        totalPages={Math.ceil(totalData / perPage)}
        totalData={totalData}
      />
      {/* Modal */}
      {isModalOpen && (
        <AddEditTestimonial
          isOpen={isModalOpen}
          onClose={closeModal}
          setTestimonials={setData as any}
          type={modalType}
          testimonial={selectedTestimonial}
        />
      )}
    </div>
  );
};

export default CmsTestimonials;
