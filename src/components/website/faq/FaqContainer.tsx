"use client";
import React, { useState } from "react";
import {
  Trash2,
  Plus,
  Search,
  Calendar,
  Check,
  X,
  EyeIcon,
  PenSquare,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { CmsBlogFaq, useCmsFaq } from "@/hooks/cms/faq/useCmsFaq";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { FAQS_API } from "@/api/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import CustomPagination from "@/components/shared/custom/CustomPagination";
import CustomRadio from "@/components/shared/custom/CustomRadio";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "@/components/auth/Unauthorized";

const FaqContainer = () => {
  const { checkAccess } = useCheckPermission();
  const editFaq = checkAccess("fag.update");
  const viewFaq = checkAccess("fag.view");
  const listFaq = checkAccess("fag.list");
  const addFaq = checkAccess("fag.create");
  const deleteFaq = checkAccess("fag.delete");
  const {
    loading,
    data: faqs,
    total: totalData,
    handleDelete,
    perPage,
    page,
    setPage,
    setData: setFaqs,
    filters,
    setFilters,
  } = useCmsFaq({ hasPermission: listFaq });

  const { token } = useSelector((state: RootState) => state.user);
  const [viewDialog, setViewDialog] = useState<CmsBlogFaq | null>(null);
  const [editDialog, setEditDialog] = useState<CmsBlogFaq | null>(null);
  const [addDialog, setAddDialog] = useState(false);
  const [addLoading, setAddLoading] = useState(false);
  const [editLoading, setEditLoading] = useState(false);

  const [formData, setFormData] = useState({
    question: "",
    answer: "",
    status: "active" as "active" | "inactive",
  });

  const handleEdit = (faq: CmsBlogFaq) => {
    setEditDialog(faq);
    setFormData({
      question: faq.question,
      answer: faq.answer,
      status: faq.status,
    });
  };

  const handleAdd = async () => {
    setAddDialog(true);
    setFormData({
      question: "",
      answer: "",
      status: "active",
    });
  };

  const handleSubmitAdd = async () => {
    if (!formData.question.trim() || !formData.answer.trim()) {
      toast("All fields are required", {
        duration: 3500,
        position: "top-center",
      });
      return;
    }

    setAddLoading(true);
    try {
      const response = await fetch(FAQS_API, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
      const result = await response.json();

      if (result.success) {
        setFaqs((prev) => [...(prev || []), result.data]);

        toast.success(result.message || "FAQ added successfully", {
          duration: 3500,
          position: "top-center",
        });

        setAddDialog(false);
        setFormData({ question: "", answer: "", status: "active" });
      } else {
        toast.error(result.message || "Failed to add FAQ", {
          duration: 3500,
          position: "top-center",
        });
      }
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong while adding FAQ.", {
        duration: 3500,
        position: "top-center",
      });
    } finally {
      setAddLoading(false);
    }
  };

  const handleSubmitEdit = async () => {
    if (!formData.question.trim() && !formData.answer.trim()) {
      toast("All fields are required", {
        duration: 3500,
        position: "top-center",
      });
      return;
    }
    setEditLoading(true);
    try {
      const response = await fetch(FAQS_API + `/${editDialog?.id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
      const result = await response.json();
      if (result.success) {
        setFaqs(
          (prev) =>
            prev?.map((faq) =>
              faq.id === editDialog?.id ? result.data : faq
            ) || []
        );

        toast.success(result.message || "FAQ updated successfully", {
          duration: 3500,
          position: "top-center",
        });

        setEditDialog(null);
        setFormData({ question: "", answer: "", status: "active" });
      } else {
        toast.error(result.message || "Failed to update FAQ", {
          duration: 3500,
          position: "top-center",
        });
      }
    } catch (error) {
      toast.error("Something went wrong while updating FAQ.", {
        duration: 3500,
        position: "top-center",
      });
    } finally {
      setEditLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            FAQ Management
          </h1>
          <p className="text-gray-600">
            Create and manage frequently asked questions
          </p>
        </div>

        {/* Toolbar */}
        {(addFaq || listFaq) && (
          <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              {/* Search Bar */}
              {listFaq && (
                <div className="flex gap-5">
                  <div className="relative flex-1 max-w-md">
                    <Search
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      size={20}
                    />
                    <input
                      type="text"
                      placeholder="Search FAQs..."
                      value={filters.name}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                    />
                  </div>
                  <div>
                    <Select
                      onValueChange={(value) =>
                        setFilters((prev) => ({
                          ...prev,
                          status: value === "all" ? "" : value,
                        }))
                      }
                    >
                      <SelectTrigger className="max-w-[180px] !py- !h-full">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {/* Add Button */}
              {addFaq && (
                <button
                  onClick={handleAdd}
                  className="inline-flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-5 py-2.5 rounded-lg font-medium transition-all shadow-sm hover:shadow"
                >
                  <Plus size={20} />
                  <span>Add FAQ</span>
                </button>
              )}
            </div>

            {/* Results count */}
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-sm text-gray-600">
                Showing{" "}
                <span className="font-medium text-gray-900">
                  {faqs?.length || 0}
                </span>{" "}
                of{" "}
                <span className="font-medium text-gray-900">{totalData}</span>{" "}
                FAQs
              </p>
            </div>
          </div>
        )}

        {/* FAQ Grid */}
        {loading ? (
          <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              {/* Header Skeleton */}
              <div className="mb-8">
                <div className="h-9 w-48 bg-gray-200 rounded-lg animate-pulse mb-2"></div>
                <div className="h-4 w-64 bg-gray-200 rounded animate-pulse"></div>
              </div>

              {/* Toolbar Skeleton */}
              <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
                <div className="flex items-center justify-between gap-4">
                  <div className="h-10 w-80 bg-gray-200 rounded-lg animate-pulse"></div>
                  <div className="h-10 w-32 bg-gray-200 rounded-lg animate-pulse"></div>
                </div>
              </div>

              {/* Cards Skeleton */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="bg-white rounded-xl border border-gray-200 p-6"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="h-6 w-3/4 bg-gray-200 rounded animate-pulse"></div>
                      <div className="h-6 w-16 bg-gray-200 rounded-full animate-pulse"></div>
                    </div>
                    <div className="space-y-2 mb-4">
                      <div className="h-4 w-full bg-gray-200 rounded animate-pulse"></div>
                      <div className="h-4 w-5/6 bg-gray-200 rounded animate-pulse"></div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="h-4 w-32 bg-gray-200 rounded animate-pulse"></div>
                      <div className="flex gap-2">
                        <div className="h-8 w-8 bg-gray-200 rounded-lg animate-pulse"></div>
                        <div className="h-8 w-8 bg-gray-200 rounded-lg animate-pulse"></div>
                        <div className="h-8 w-8 bg-gray-200 rounded-lg animate-pulse"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : !listFaq ? (
          <Unauthorized requiredPermission="fag.list" />
        ) : faqs && faqs.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-16 text-center">
            <div className="max-w-sm mx-auto">
              <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-5">
                <Plus size={40} className="text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No FAQs Found
              </h3>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
              {faqs?.map((faq) => (
                <div
                  key={faq.id}
                  className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md hover:border-gray-300 transition-all group"
                >
                  {/* Card Header */}
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-lg font-semibold text-gray-900 flex-1 pr-4 line-clamp-2">
                      {faq.question}
                    </h3>
                    <span
                      className={`flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${
                        faq.status === "active"
                          ? "active-status"
                          : "inactive-status"
                      }`}
                    >
                      {faq.status === "active" ? (
                        <Check size={12} />
                      ) : (
                        <X size={12} />
                      )}
                      {faq.status}
                    </span>
                  </div>

                  {/* Card Body */}
                  <p className="text-sm text-gray-600 line-clamp-3 mb-4 leading-relaxed">
                    {faq.answer}
                  </p>

                  {/* Card Footer */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    {faq.created_at ? (
                      <div className="flex items-center gap-1.5 text-xs text-gray-500">
                        <Calendar size={14} />
                        <span>
                          {new Date(faq.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    ) : (
                      <div></div>
                    )}

                    <div className="flex gap-3 mt-1">
                      {viewFaq && (
                        <Button
                          variant="outline"
                          className="border-blue-300 text-blue-600 hover:bg-blue-50 rounded-lg px-4"
                          onClick={() => setViewDialog(faq)}
                          title="See Details"
                        >
                          <EyeIcon className="h-4 w-4" />
                        </Button>
                      )}
                      {editFaq && (
                        <Button
                          variant="outline"
                          className="border-amber-300 text-amber-600 hover:bg-amber-50 rounded-lg px-4"
                          onClick={() => handleEdit(faq)}
                          title="Edit"
                        >
                          <PenSquare className="h-4 w-4" />
                        </Button>
                      )}
                      {deleteFaq && (
                        <Button
                          variant="outline"
                          title="Delete"
                          className="border-red-300 text-red-600 hover:bg-red-50 rounded-lg px-4"
                          onClick={() => handleDelete(faq.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <CustomPagination
              page={page}
              setPage={setPage}
              totalPages={Math.ceil(totalData / perPage)}
              totalData={totalData}
            />
          </>
        )}
      </div>

      {/* View Dialog */}
      <AlertDialog open={!!viewDialog} onOpenChange={() => setViewDialog(null)}>
        <AlertDialogContent className="max-w-2xl">
          <AlertDialogHeader>
            <div className="flex items-start justify-between mb-4">
              <AlertDialogTitle className="text-2xl font-bold text-gray-900 pr-8">
                {viewDialog?.question}
              </AlertDialogTitle>
              <span
                className={`flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
                  viewDialog?.status === "active"
                    ? "active-status"
                    : "inactive-status"
                }`}
              >
                {viewDialog?.status === "active" ? (
                  <Check size={12} />
                ) : (
                  <X size={12} />
                )}
                {viewDialog?.status}
              </span>
            </div>
          </AlertDialogHeader>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Answer
              </label>
              <p className="text-gray-700 leading-relaxed">
                {viewDialog?.answer}
              </p>
            </div>

            {viewDialog?.created_at && (
              <div className="pt-4 border-t border-gray-200">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar size={16} />
                  <span>
                    Created on{" "}
                    {new Date(viewDialog.created_at).toLocaleDateString(
                      "en-US",
                      {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      }
                    )}
                  </span>
                </div>
              </div>
            )}
          </div>

          <AlertDialogFooter className="mt-6">
            <AlertDialogAction className="bg-orange-600 hover:bg-orange-700 w-full sm:w-auto">
              Close
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit Dialog */}
      <AlertDialog
        open={!!editDialog}
        onOpenChange={() => !editLoading && setEditDialog(null)}
      >
        <AlertDialogContent className="max-w-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-bold text-gray-900">
              Edit FAQ
            </AlertDialogTitle>
            <AlertDialogDescription className="text-gray-600">
              Update the question and answer below
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-5 py-2">
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Question <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.question}
                onChange={(e) =>
                  setFormData({ ...formData, question: e.target.value })
                }
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent focus:bg-white transition-all"
                placeholder="Enter FAQ question"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Answer <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.answer}
                onChange={(e) =>
                  setFormData({ ...formData, answer: e.target.value })
                }
                rows={6}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent focus:bg-white transition-all resize-none"
                placeholder="Enter FAQ answer"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Status <span className="text-red-500">*</span>
              </label>
              <CustomRadio
                options={[
                  {
                    label: "Active",
                    value: "active",
                  },
                  {
                    label: "Inactive",
                    value: "inactive",
                  },
                ]}
                value={formData.status}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    status: e as "active" | "inactive",
                  })
                }
                name="status"
              />
            </div>
          </div>

          <AlertDialogFooter className="mt-6">
            <AlertDialogCancel
              disabled={editLoading}
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </AlertDialogCancel>
            <button
              onClick={handleSubmitEdit}
              disabled={editLoading}
              className="inline-flex items-center justify-center px-6 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all min-w-[120px]"
            >
              {editLoading ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Add Dialog */}
      <AlertDialog
        open={addDialog}
        onOpenChange={(open) => {
          if (!addLoading) setAddDialog(open);
        }}
      >
        <AlertDialogContent
          className="max-w-2xl"
          onEscapeKeyDown={(e) => {
            if (addLoading) e.preventDefault();
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-bold text-gray-900">
              Add New FAQ
            </AlertDialogTitle>
            <AlertDialogDescription className="text-gray-600">
              Create a new frequently asked question
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-5 py-2">
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Question <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.question}
                onChange={(e) =>
                  setFormData({ ...formData, question: e.target.value })
                }
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent focus:bg-white transition-all"
                placeholder="Enter FAQ question"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Answer <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.answer}
                onChange={(e) =>
                  setFormData({ ...formData, answer: e.target.value })
                }
                rows={6}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent focus:bg-white transition-all resize-none"
                placeholder="Enter FAQ answer"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Status <span className="text-red-500">*</span>
              </label>
              <CustomRadio
                options={[
                  {
                    label: "Active",
                    value: "active",
                  },
                  {
                    label: "Inactive",
                    value: "inactive",
                  },
                ]}
                value={formData.status}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    status: e as "active" | "inactive",
                  })
                }
              />
              {/* <label className="block text-sm font-semibold text-gray-900 mb-2">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    status: e.target.value as "active" | "inactive",
                  })
                }
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent focus:bg-white transition-all"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select> */}
            </div>
          </div>

          <AlertDialogFooter className="mt-6">
            <AlertDialogCancel
              disabled={addLoading}
              className="border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </AlertDialogCancel>
            <button
              onClick={handleSubmitAdd}
              disabled={addLoading}
              className="inline-flex items-center justify-center bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all min-w-[120px]"
            >
              {addLoading ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Adding...
                </>
              ) : (
                "Add FAQ"
              )}
            </button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default FaqContainer;
