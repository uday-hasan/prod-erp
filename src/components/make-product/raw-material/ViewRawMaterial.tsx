"use client";
import React, { useEffect, useState } from "react";
import {
  Edit3,
  Save,
  X,
  Package,
  Calendar,
  Info,
  Tag,
  Eye,
  AlertCircle,
  Search,
  ArrowLeft,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { RAW_MATERIALS_API } from "@/api/api";
import { IRawMaterial } from "@/hooks/make-products/useRawMaterial";
import Swal from "sweetalert2";
import FileUpload from "@/components/shared/custom/FileUpload";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "@/components/auth/Unauthorized";
import CustomInput from "@/components/shared/custom/CustomInput";
import CustomRadio from "@/components/shared/custom/CustomRadio";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import CustomBasicSelect from "@/components/shared/custom/CustomBasicSelect";
import { MATERIAL_SUB_TYPE } from "@/constant";

interface MaterialViewPageProps {
  id: number;
}

const ViewRawMaterial: React.FC<MaterialViewPageProps> = ({ id }) => {
  const router = useRouter();
  const { checkAccess } = useCheckPermission();
  const editRawMaterial = checkAccess("raw-material.update");
  const viewRawMaterial = checkAccess("raw-material.view");
  const [material, setMaterial] = useState<IRawMaterial | null>(null);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editData, setEditData] = useState<IRawMaterial | null>(
    material ? { ...material } : null
  );
  const [saving, setSaving] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const { token } = useSelector((state: RootState) => state.user);

  useEffect(() => {
    if (!viewRawMaterial) {
      return;
    }
    if (!id || !token) return;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(`${RAW_MATERIALS_API}/${id}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        const json = await res.json();
        if (json.success) {
          setMaterial(json.data);
          setEditData(json.data);
        }
      } catch (error) {
      } finally {
        setLoading(false);
      }
    })();
  }, [id, token]);

  const handleEdit = (): void => {
    setIsEditing(true);
    setEditData({ ...material, image: "" } as IRawMaterial);
  };

  const handleCancel = (): void => {
    setIsEditing(false);
    setEditData(material);
  };

  const handleSave = async (): Promise<void> => {
    if (!editData || !token) return;

    setSaving(true);
    try {
      const formData = new FormData();

      // Append fields
      Object.entries(editData).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          if (key === "image" && value instanceof File) {
            formData.append("image", value); // File
          } else {
            formData.append(key, String(value)); // Convert to string for safety
          }
        }
      });

      if (editData.type === "material") {
        formData.delete("sub_type");
      }

      const res = await fetch(`${RAW_MATERIALS_API}/${id}`, {
        method: "POST", // 👈 or "PUT" if your API expects update
        headers: {
          Authorization: `Bearer ${token}`, // ❌ don't set Content-Type, browser handles it
          Accept: "application/json",
        },
        body: formData,
      });

      const json = await res.json();

      if (json.success) {
        setMaterial(json.data);
        setIsEditing(false);
        Swal.fire({
          icon: "success",
          title: "Success!",
          text: json.message || "Material updated successfully.",
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Error!",
          text: json.message || "Failed to update material.",
        });
      }
    } catch (error) {
      console.error("Error updating material:", error);
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: "Something went wrong. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusBadgeColor = (status: string): string => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800 border-green-200";
      case "inactive":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getTypeBadgeColor = (type: string): string => {
    switch (type) {
      case "external":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "material":
        return "bg-purple-100 text-purple-800 border-purple-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  // Loading Component
  const LoadingComponent = () => (
    <div className="min-h-screen bg-orange-50 py-4 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header Skeleton */}
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="animate-pulse">
              <div className="flex items-center gap-3 mb-2">
                <div className="h-8 w-8 bg-orange-200 rounded"></div>
                <div className="h-8 w-48 bg-gray-200 rounded"></div>
              </div>
              <div className="h-4 w-64 bg-gray-200 rounded"></div>
            </div>
            <div className="animate-pulse">
              <div className="h-10 w-32 bg-gray-200 rounded-lg"></div>
            </div>
          </div>
        </div>

        {/* Main Content Skeleton */}
        <div className="bg-white rounded-xl shadow-sm border border-orange-100 overflow-hidden">
          {/* Image Section Skeleton */}
          <div className="bg-orange-100 p-6 sm:p-8">
            <div className="flex justify-center">
              <div className="w-32 h-32 sm:w-48 sm:h-48 bg-orange-200 rounded-lg animate-pulse flex items-center justify-center">
                <Package className="h-16 w-16 sm:h-24 sm:w-24 text-orange-400 animate-pulse" />
              </div>
            </div>
          </div>

          {/* Details Section Skeleton */}
          <div className="p-6 sm:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-6">
                <div className="animate-pulse">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="h-5 w-5 bg-orange-200 rounded"></div>
                    <div className="h-6 w-40 bg-gray-200 rounded"></div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <div className="h-4 w-32 bg-gray-200 rounded mb-2"></div>
                      <div className="h-10 w-full bg-gray-100 rounded-lg"></div>
                    </div>
                    <div>
                      <div className="h-4 w-20 bg-gray-200 rounded mb-2"></div>
                      <div className="h-8 w-24 bg-gray-100 rounded-full"></div>
                    </div>
                    <div>
                      <div className="h-4 w-16 bg-gray-200 rounded mb-2"></div>
                      <div className="h-8 w-20 bg-gray-100 rounded-full"></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                <div className="animate-pulse">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="h-5 w-5 bg-orange-200 rounded"></div>
                    <div className="h-6 w-48 bg-gray-200 rounded"></div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <div className="h-4 w-24 bg-gray-200 rounded mb-2"></div>
                      <div className="h-20 w-full bg-gray-100 rounded-lg"></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="h-4 w-20 bg-gray-200 rounded mb-2"></div>
                        <div className="h-10 w-full bg-gray-100 rounded-lg"></div>
                      </div>
                      <div>
                        <div className="h-4 w-20 bg-gray-200 rounded mb-2"></div>
                        <div className="h-10 w-full bg-gray-100 rounded-lg"></div>
                      </div>
                    </div>
                    <div>
                      <div className="h-4 w-24 bg-gray-200 rounded mb-2"></div>
                      <div className="h-10 w-full bg-gray-100 rounded-lg"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Loading indicator */}
            <div className="flex items-center justify-center mt-8 py-6">
              <div className="flex items-center gap-3 text-orange-600">
                <div className="animate-spin rounded-full h-6 w-6 border-2 border-orange-600 border-t-transparent"></div>
                <span className="text-lg font-medium">
                  Loading material details...
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Not Found Component
  const NotFoundComponent = () => (
    <div className="min-h-screen bg-orange-50 py-4 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-orange-100 overflow-hidden">
          <div className="text-center py-16 px-6 sm:py-24 sm:px-8">
            <div className="flex justify-center mb-6">
              <div className="rounded-full bg-red-100 p-6">
                <AlertCircle className="h-16 w-16 text-red-600" />
              </div>
            </div>

            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Material Not Found
            </h1>

            <p className="text-lg text-gray-600 mb-8 max-w-md mx-auto">
              We couldn't find any material with ID #{id}. It may have been
              removed or doesn't exist.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => window.history.back()}
                className="inline-flex items-center px-6 py-3 bg-orange-600 text-white font-medium rounded-lg hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 transition-colors"
              >
                Go Back
              </button>

              <button
                onClick={() => window.location.reload()}
                className="inline-flex items-center px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
              >
                <Search className="h-4 w-4 mr-2" />
                Try Again
              </button>
            </div>

            {/* Decorative elements */}
            <div className="mt-12 grid grid-cols-3 gap-4 max-w-xs mx-auto opacity-20">
              <div className="h-2 bg-orange-200 rounded"></div>
              <div className="h-2 bg-orange-300 rounded"></div>
              <div className="h-2 bg-orange-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (!viewRawMaterial) {
    return <Unauthorized requiredPermission="raw-material.view" />;
  }

  if (loading) {
    return <LoadingComponent />;
  }

  if (!material) {
    return <NotFoundComponent />;
  }
  console.log({ editData });
  return (
    <div className="min-h-screen bg-orange-50 py-4 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push("/make-product/raw-materials")}
                className="flex items-center gap-2 text-orange-600 hover:text-orange-700 transition-colors"
                title="Back to raw materials list"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center gap-3">
                  <Package className="h-8 w-8 text-orange-600" />
                  Material Details
                </h1>
                <p className="text-gray-600 mt-1">
                  {isEditing
                    ? "Edit material information"
                    : "View material information"}
                </p>
              </div>
            </div>

            {!isEditing && editRawMaterial && (
              <button
                onClick={handleEdit}
                className="inline-flex items-center px-4 py-2 bg-orange-600 text-white text-sm font-medium rounded-lg hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 transition-colors"
              >
                <Edit3 className="h-4 w-4 mr-2" />
                Edit Material
              </button>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-xl shadow-sm border border-orange-100 overflow-hidden">
          {/* Image Section */}
          {isEditing ? (
            <div>
              {typeof material?.image === "string" && material?.image ? (
                <div className="w-full flex items-center gap-2 flex-col">
                  <img
                    src={material?.image}
                    alt={material?.name}
                    className="w-32 h-32 sm:w-48 sm:h-48 object-cover rounded-lg shadow-md"
                  />
                  <Button
                    variant={"outline"}
                    onClick={() => {
                      setEditData((prev) => ({
                        ...(prev as IRawMaterial),
                        image: "",
                      }));
                      setMaterial((prev) => ({
                        ...(prev as IRawMaterial),
                        image: "",
                      }));
                    }}
                  >
                    Remove
                  </Button>
                </div>
              ) : (
                <FileUpload
                  file={material.image as File | string}
                  onChange={(file) => {
                    setEditData({
                      ...(editData as IRawMaterial),
                      image: file,
                    });
                    setMaterial((prev) => ({
                      ...(prev as IRawMaterial),
                      image: file,
                    }));
                  }}
                />
              )}
            </div>
          ) : (
            <div className="bg-orange-100 p-6 sm:p-8">
              <div className="flex justify-center">
                {material.image ? (
                  <img
                    src={material.image}
                    alt={material.name}
                    className="w-32 h-32 sm:w-48 sm:h-48 object-cover rounded-lg shadow-md"
                  />
                ) : (
                  <div className="w-32 h-32 sm:w-48 sm:h-48 bg-orange-200 rounded-lg flex items-center justify-center">
                    <Package className="h-16 w-16 sm:h-24 sm:w-24 text-orange-600" />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Details Section */}
          <div className="p-6 sm:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Basic Information */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Info className="h-5 w-5 text-orange-600" />
                  Basic Information
                </h3>

                {/* Material Name */}
                <div>
                  {isEditing ? (
                    <CustomInput
                      label="Material Name"
                      value={editData?.name || ""}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          name: e.target.value,
                        } as IRawMaterial)
                      }
                      placeholder="Enter material name"
                    />
                  ) : (
                    <p className="text-gray-900 font-medium bg-gray-50 px-3 py-2 rounded-lg">
                      {material.name}
                    </p>
                  )}
                </div>

                {/* Material Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Type
                  </label>
                  {isEditing ? (
                    <CustomRadio
                      options={[
                        { value: "material", label: "Material" },
                        { value: "external", label: "External" },
                      ]}
                      value={editData?.type || ""}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          type: e,
                        } as IRawMaterial)
                      }
                    />
                  ) : (
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getTypeBadgeColor(
                        material.type
                      )}`}
                    >
                      <Tag className="h-3 w-3 mr-1" />
                      {material.type.charAt(0).toUpperCase() +
                        material.type.slice(1)}
                    </span>
                  )}
                </div>
                {/* Material Subtype Type */}
                {editData && editData.type === "external" && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Sub type
                    </label>
                    {isEditing ? (
                      <CustomBasicSelect
                        onChange={(value) =>
                          setEditData({
                            ...editData,
                            sub_type: value || "",
                          } as IRawMaterial)
                        }
                        data={MATERIAL_SUB_TYPE}
                        value={editData?.sub_type || ""}
                        // name="sub_type"
                      />
                    ) : (
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border capitalize ${getTypeBadgeColor(
                          material.sub_type || "--"
                        )}`}
                      >
                        <Tag className="h-3 w-3 mr-1" />
                        {(material.sub_type &&
                          material.sub_type?.charAt(0).toUpperCase() +
                            material.sub_type?.slice(1)) ||
                          "--"}
                      </span>
                    )}
                  </div>
                )}

                {/* Status */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  {isEditing ? (
                    <CustomRadio
                      options={[
                        { value: "active", label: "Active" },
                        { value: "inactive", label: "Inactive" },
                      ]}
                      value={editData?.status || ""}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          status: e,
                        } as IRawMaterial)
                      }
                    />
                  ) : (
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusBadgeColor(
                        material.status
                      )}`}
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      {material.status.charAt(0).toUpperCase() +
                        material.status.slice(1)}
                    </span>
                  )}
                </div>
              </div>

              {/* Additional Information */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-orange-600" />
                  Additional Information
                </h3>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  {isEditing ? (
                    <Textarea
                      value={editData?.description || ""}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          description: e.target.value,
                        } as IRawMaterial)
                      }
                      rows={4}
                      placeholder="Enter description"
                    />
                  ) : (
                    <p className="text-gray-700 bg-gray-50 px-3 py-2 rounded-lg leading-relaxed">
                      {material.description}
                    </p>
                  )}
                </div>

                {/* Timestamps */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Created At
                    </label>
                    <p className="text-gray-600 text-sm bg-gray-50 px-3 py-2 rounded-lg">
                      {formatDate(material.created_at)}
                    </p>
                  </div>
                  {/* <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Updated At
                    </label>
                    <p className="text-gray-600 text-sm bg-gray-50 px-3 py-2 rounded-lg">
                      {formatDate(material.updated_at)}
                    </p>
                  </div> */}
                </div>

                {/* Material ID */}
                {/* <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Material ID
                  </label>
                  <p className="text-gray-600 font-mono text-sm bg-gray-50 px-3 py-2 rounded-lg">
                    #{material.id}
                  </p>
                </div> */}
              </div>
            </div>
          </div>

          {/* Action Buttons (when editing) */}
          {isEditing && (
            <div className="bg-orange-50 px-6 py-4 sm:px-8 border-t border-orange-100">
              <div className="flex flex-col sm:flex-row justify-end gap-3">
                <button
                  onClick={handleCancel}
                  className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
                >
                  <X className="h-4 w-4 mr-2" />
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={
                    saving ||
                    (editData?.type === "external" && !editData?.sub_type)
                  }
                  className="inline-flex items-center justify-center px-4 py-2 bg-orange-600 text-white text-sm font-medium rounded-lg hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ViewRawMaterial;
