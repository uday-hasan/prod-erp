"use client";
import React, { Dispatch, SetStateAction, useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../components/ui/dialog";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { setError } from "@/redux/features/user/userSlice";
import { Pencil, Save, X } from "lucide-react";
import { METAS_API } from "@/api/api";
import Swal from "sweetalert2";
import { IMeta } from "@/hooks/useMeta";
import FileUpload from "@/components/shared/custom/FileUpload";

interface Props {
  setMeta: Dispatch<SetStateAction<IMeta[]>>;
  meta: IMeta;
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
}
const EditMeta = ({
  setMeta,
  meta,
  open: openAddModal,
  setOpen: setOpenAddModal,
}: Props) => {
  const [editData, setEditData] = useState<{ meta_key: string; meta_value: File | string }>({
    meta_key: meta.meta_key || "",
    meta_value: meta.meta_value || "" as File | string,
  });
  const [loading, setLoading] = useState(false);
  const { error, token } = useSelector((state: RootState) => state.user);
  const dispatch = useDispatch();
  const handleSave = async () => {
    setLoading(true);
    dispatch(setError(null));
    const formData = new FormData();
    formData.append("meta_key", editData.meta_key);
    formData.append("meta_value", editData.meta_value);
    if (editData.meta_value instanceof File) {
      console.log("file");
      formData.append("meta_type", "file");
    }
    try {
      const response = await fetch(METAS_API + "/" + meta.id, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },

        body: formData,
      });
      console.log(formData.get("meta_value"), formData.get("meta_key"), formData.get("meta_type"));
      const result = await response.json();
      if (result.success) {
        setOpenAddModal(false);
        setMeta((prev) =>
          prev.map((item) => (item.id === meta.id ? result.data : item))
        );
        Swal.fire({
          icon: "success",
          title: "Success",
          text: result.message || "Meta updated successfully",
        });
        dispatch(setError(null));
      } else {
        dispatch(
          setError(result.message || "Something went wrong when updating meta")
        );
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={openAddModal}
      onOpenChange={() => {
        if (openAddModal) {
          setOpenAddModal(false);
          dispatch(setError(null));
          setEditData({
            meta_key: "",
            meta_value: "",
          });
        } else {
          setOpenAddModal(true);
        }
      }}
    >
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-orange-800">
            Update meta {meta.meta_key}
          </DialogTitle>
          <DialogDescription>Update meta</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          {/* Name */}
          <div className="hidden">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Unit Name
            </label>
            <input
              // readOnly
              type="text"
              value={editData.meta_key || ""}
              onChange={(e) =>
                setEditData({ ...editData, meta_key: e.target.value })
              }
              className="w-full px-3 py-2  border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-colors"
            />
          </div>

          {/* Profile Picture */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Unit full name
            </label>
            {meta.meta_key === "Website Logo" ? (
              <div>
                {typeof editData.meta_value === "string" && editData.meta_value !== "" ? (
                  <div>
                    <img src={editData.meta_value} alt="Logo" className="w-20 h-20 object-cover rounded" />
                    <button onClick={() => setEditData({ ...editData, meta_value: "" })} className="text-red-500">Remove</button>
                  </div>
                ) : (
                  <FileUpload
                    file={editData.meta_value}
                    onChange={(file) =>
                      setEditData({ ...editData, meta_value: file })
                    }
                  />
                )}
              </div>
            ) : (
              <input
                type={meta.meta_key === "Invoice Base Color" ? "color" : "text"}
                value={typeof editData.meta_value === "string" ? editData.meta_value : ""}
                onChange={(e) =>
                  setEditData({ ...editData, meta_value: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              />
            )}

          </div>
        </div>

        {/* Error + Actions */}
        <div className="mt-2 w-full flex flex-col">
          {error && (
            <div className="bg-red-50 border border-red-300 text-red-800 px-4 py-2 rounded-lg mb-2 flex items-center space-x-1">
              <svg
                className="w-4 h-4 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span className="text-sm">{error}</span>
            </div>
          )}

          <div className="flex gap-3 justify-end">
            <DialogClose asChild>
              <button
                className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                onClick={() => {
                  setOpenAddModal(false);
                  dispatch(setError(""));
                }}
              >
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </button>
            </DialogClose>

            <button
              disabled={loading}
              onClick={handleSave}
              className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>{loading ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditMeta;
