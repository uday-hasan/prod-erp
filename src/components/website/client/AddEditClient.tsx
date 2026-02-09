"use client";
import React, { useState, useEffect } from "react";
import { Globe, X, Save, Building2, Calendar } from "lucide-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import FileUpload from "@/components/shared/custom/FileUpload";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { setError } from "@/redux/features/user/userSlice";
import { CLIENT_API } from "@/api/api";
import Swal from "sweetalert2";

interface CmsClientInterface {
  id?: number;
  client_name: string;
  client_logo: string | File;
  website_url: string;
  status: "active" | "inactive";
  created_at?: string;
  updated_at?: string;
}

// AddEditClient Modal Component
const AddEditClientModal = ({
  type,
  client,
  open,
  setOpen,
  setClient,
}: any) => {
  const [data, setData] = useState<CmsClientInterface>({
    client_name: "",
    client_logo: "",
    website_url: "",
    status: "active",
  });
  const [loading, setLoading] = useState(false);
  const { token, error } = useSelector((state: RootState) => state.user);
  const dispatch = useDispatch();

  useEffect(() => {
    if (client) setData(client);
    else resetForm();
  }, [client, open]);

  const resetForm = () => {
    setData({
      client_name: "",
      client_logo: "",
      website_url: "",
      status: "active",
    });
    dispatch(setError(null));
  };

  const handleSave = async () => {
    if (!data.client_name.trim()) {
      dispatch(setError("Client name is required"));
      return;
    }
    if (!data.client_logo) {
      dispatch(setError("Client logo is required"));
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("client_name", data.client_name.trim());
      formData.append(
        "website_url",
        data.website_url ? data.website_url.trim() : ""
      );
      formData.append("status", data.status);

      if (data.client_logo instanceof File) {
        formData.append("client_logo", data.client_logo);
      }

      const method = "POST";
      const url =
        type === "edit" && client?.id
          ? `${CLIENT_API}/${client.id}`
          : CLIENT_API;

      const response = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: formData,
      });

      const result = await response.json();
      if (result.success) {
        Swal.fire({
          icon: "success",
          title: "Success",
          text:
            result.message ||
            (type === "edit"
              ? "Client updated successfully"
              : "Client added successfully"),
          timer: 2000,
          showConfirmButton: false,
        });

        setClient((prev: CmsClientInterface[]) => {
          if (type === "edit") {
            return prev.map((c) => (c.id === result.data.id ? result.data : c));
          }
          return [...prev, result.data];
        });

        setOpen(false);
        resetForm();
      } else {
        dispatch(setError(result.message || "Something went wrong"));
      }
    } catch (err) {
      console.error(err);
      dispatch(setError("Failed to save client. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  const isView = type === "view";

  return (
    <AlertDialog
      open={open}
      onOpenChange={(o) => {
        if (!o) {
          resetForm();
          dispatch(setError(""));
        }
        setOpen(o);
      }}
    >
      <AlertDialogContent className="max-w-4xl max-h-[95vh] overflow-y-auto p-0">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-8 py-6 z-10">
          <div className="flex items-start justify-between">
            <AlertDialogHeader className="flex-1 space-y-2">
              <AlertDialogTitle className="text-3xl font-bold text-gray-900">
                {isView
                  ? "Client Details"
                  : type === "edit"
                  ? "Edit Client"
                  : "Add New Client"}
              </AlertDialogTitle>
              <AlertDialogDescription className="text-base text-gray-500">
                {isView
                  ? "View complete client information below"
                  : "Fill in the client information. All fields marked with * are required."}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <button
              onClick={() => setOpen(false)}
              className="ml-4 p-2 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <X className="w-6 h-6 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-8 py-6">
          {isView ? (
            <div className="space-y-8">
              {/* Logo Display */}
              <div>
                <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 block">
                  Client Logo
                </label>
                <div className="flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 rounded-2xl p-8 min-h-[200px]">
                  {typeof data.client_logo === "string" && data.client_logo ? (
                    <img
                      src={data.client_logo}
                      alt={data.client_name}
                      className="max-h-48 max-w-full object-contain"
                    />
                  ) : (
                    <div className="text-center text-gray-400">
                      <Building2 className="w-16 h-16 mx-auto mb-3 opacity-50" />
                      <span className="text-sm">No logo uploaded</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Client Name */}
              <div>
                <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 block">
                  Client Name
                </label>
                <p className="text-2xl font-bold text-gray-900">
                  {data.client_name}
                </p>
              </div>

              {/* Website URL */}
              <div>
                <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 block">
                  Website
                </label>
                {data.website_url ? (
                  <a
                    href={data.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-3 text-lg font-medium text-orange-600 hover:text-orange-700 transition-colors"
                  >
                    <Globe className="w-5 h-5" />
                    {data.website_url}
                  </a>
                ) : (
                  <p className="text-gray-400 italic">No website provided</p>
                )}
              </div>

              {/* Status */}
              <div>
                <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 block">
                  Status
                </label>
                <span
                  className={`inline-flex items-center px-4 py-2 rounded-xl text-base font-semibold ${
                    data.status === "active"
                      ? "active-status"
                      : "inactive-status"
                  }`}
                >
                  {data.status === "active" ? "Active" : "Inactive"}
                </span>
              </div>

              {/* Dates */}
              {data.created_at && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-gray-200">
                  <div>
                    <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 block">
                      Created At
                    </label>
                    <div className="flex items-center gap-2 text-gray-700">
                      <Calendar className="w-5 h-5 text-gray-400" />
                      <span className="text-base font-medium">
                        {new Date(data.created_at).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                  </div>
                  {data.updated_at && (
                    <div>
                      <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 block">
                        Last Updated
                      </label>
                      <div className="flex items-center gap-2 text-gray-700">
                        <Calendar className="w-5 h-5 text-gray-400" />
                        <span className="text-base font-medium">
                          {new Date(data.updated_at).toLocaleDateString(
                            "en-US",
                            { year: "numeric", month: "long", day: "numeric" }
                          )}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-7">
              {/* Client Name */}
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-3 block">
                  Client Name <span className="text-orange-600">*</span>
                </label>
                <input
                  type="text"
                  value={data.client_name || ""}
                  onChange={(e) =>
                    setData({ ...data, client_name: e.target.value })
                  }
                  placeholder="Enter client name"
                  className="w-full px-5 py-2 text-lg border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                />
              </div>

              {/* Logo */}
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-3 block">
                  Client Logo <span className="text-orange-600">*</span>
                </label>
                {data.client_logo && typeof data.client_logo === "string" ? (
                  <div className="relative w-fit border-2 border-orange-400 rounded-xl overflow-hidden shadow-lg">
                    <img
                      src={
                        typeof data.client_logo === "string"
                          ? data.client_logo
                          : URL.createObjectURL(data.client_logo)
                      }
                      alt="Preview"
                      className="w-64 h-64 object-cover transition-transform duration-300 hover:scale-105"
                    />
                    <button
                      className="absolute top-2 right-2 z-10 bg-orange-500/80 hover:bg-orange-600 text-white rounded-full p-1 shadow-md transition-all duration-200"
                      onClick={() => {
                        setData({ ...data, client_logo: "" });
                      }}
                    >
                      <X />
                    </button>
                  </div>
                ) : (
                  <FileUpload
                    file={data.client_logo}
                    onChange={(file) => setData({ ...data, client_logo: file })}
                  />
                )}
              </div>

              {/* Website URL */}
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-3 block">
                  Website URL
                </label>
                <div className="relative">
                  <Globe className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="url"
                    value={data.website_url || ""}
                    onChange={(e) =>
                      setData({ ...data, website_url: e.target.value })
                    }
                    placeholder="https://example.com"
                    className="w-full pl-14 pr-5 py-2 text-lg border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-3 block">
                  Status
                </label>
                <div className="flex gap-6">
                  {["active", "inactive"].map((status) => (
                    <label
                      key={status}
                      className="flex items-center cursor-pointer group"
                    >
                      <input
                        type="radio"
                        name="status"
                        value={status}
                        checked={data.status === status}
                        onChange={(e) =>
                          setData({
                            ...data,
                            status: e.target.value as "active" | "inactive",
                          })
                        }
                        className="w-5 h-5 text-orange-600 focus:ring-2 focus:ring-orange-500 cursor-pointer"
                      />
                      <span className="ml-3 text-base font-medium text-gray-700 capitalize group-hover:text-gray-900">
                        {status}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-6 bg-red-50 border-l-4 border-red-500 text-red-700 px-6 py-2 rounded-lg">
              <p className="font-medium">{error}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-8 py-6">
          <div className="flex flex-col sm:flex-row gap-4 justify-end">
            <button
              onClick={() => setOpen(false)}
              className="px-8 py-2 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-white hover:border-gray-400 transition-all font-semibold text-base"
            >
              {isView ? "Close" : "Cancel"}
            </button>

            {!isView && (
              <button
                disabled={loading}
                onClick={handleSave}
                className="px-8 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl transition-all font-semibold text-base disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-lg shadow-orange-600/30"
              >
                <Save className="w-5 h-5" />
                <span>{loading ? "Saving..." : "Save Client"}</span>
              </button>
            )}
          </div>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default AddEditClientModal;
