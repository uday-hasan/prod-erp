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
import { Plus, Save, X } from "lucide-react";
import { BRAND_API, MEASUREMENT_UNITS_API, METAS_API } from "@/api/api";
import Swal from "sweetalert2";
import { IBrand } from "@/hooks/inventory/useInventoryBrands";
import { IUnitItem } from "@/hooks/settings/useUnits";
import { IMeta } from "@/hooks/useMeta";
import { Button } from "@/components/ui/button";

interface Props {
  setMeta: Dispatch<SetStateAction<IMeta[]>>;
}
const AddMeta = ({ setMeta }: Props) => {
  const [editData, setEditData] = useState({
    meta_key: "",
    meta_value: "",
  });
  const [openAddModal, setOpenAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isFileValue, setIsFileValue] = useState(false);
  const [metaFile, setMetaFile] = useState<File | null>(null);
  const { error, token } = useSelector((state: RootState) => state.user);
  const dispatch = useDispatch();

  const resetForm = () => {
    setEditData({
      meta_key: "",
      meta_value: "",
    });
    setIsFileValue(false);
    setMetaFile(null);
  };

  const handleOpenAddModal = () => {
    if (openAddModal) {
      dispatch(setError(null));
      setOpenAddModal(false);
      resetForm();
    } else {
      setOpenAddModal(true);
    }
  };

  const handleSave = async () => {
    if (isFileValue && !metaFile) {
      dispatch(setError("Please select a file for meta value."));
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("meta_key", editData.meta_key);
      if (isFileValue && metaFile) {
        formData.append("meta_value", metaFile);
        formData.append("meta_type", "file");
      } else {
        formData.append("meta_value", editData.meta_value);
      }

      const response = await fetch(METAS_API, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },

        body: formData,
      });

      const result = await response.json();
      if (result.success) {
        setOpenAddModal(false);
        setMeta((prev) => [...prev, result.data]);
        Swal.fire({
          icon: "success",
          title: "Success",
          text: result.message || "Meta added successfully",
        });
        resetForm();
        dispatch(setError(null));
      } else {
        dispatch(
          setError(result.message || "Something went wrong when adding meta")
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
          resetForm();
        } else {
          setOpenAddModal(true);
        }
      }}
      modal={false}
    >
      <DialogTrigger asChild className="">
        <Button
          variant={"primary"}
          onClick={handleOpenAddModal}
          className=""
        >
          <Plus className="h-4 w-4" />
          Add Meta
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-orange-800">Add Meta</DialogTitle>
          <DialogDescription>Add your meta information below</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Meta Key
            </label>
            <input
              type="text"
              value={editData.meta_key || ""}
              onChange={(e) =>
                setEditData({ ...editData, meta_key: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-colors"
            />
          </div>

          {/* Value */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Meta Value
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-gray-600">
                <input
                  type="checkbox"
                  checked={isFileValue}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setIsFileValue(checked);
                    dispatch(setError(null));
                    if (!checked) {
                      setMetaFile(null);
                    }
                  }}
                  className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                />
                <span>Use file upload</span>
              </label>
            </div>

            {isFileValue ? (
              <input
                key="meta-value-file"
                type="file"
                onChange={(e) => {
                  setMetaFile(e.target.files?.[0] ?? null);
                  dispatch(setError(null));
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-colors file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
              />
            ) : (
              <input
                key="meta-value-text"
                type="text"
                value={editData.meta_value || ""}
                onChange={(e) =>
                  setEditData({
                    ...editData,
                    meta_value: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-colors"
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
                  resetForm();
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

export default AddMeta;
