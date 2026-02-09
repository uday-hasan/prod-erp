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
} from "../../ui/dialog";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { setError } from "@/redux/features/user/userSlice";
import { Plus, Save, X } from "lucide-react";
import { CATEGORY_API } from "@/api/api";
import Swal from "sweetalert2";
import FileUpload from "@/components/shared/custom/FileUpload";
import { CategoryItem } from "@/hooks/inventory/useInventoryCategory";
import { Button } from "@/components/ui/button";
import CustomInput from "@/components/shared/custom/CustomInput";

interface Props {
  setCategories: Dispatch<SetStateAction<CategoryItem[]>>;
}
const AddCategory = ({ setCategories }: Props) => {
  const [editData, setEditData] = useState({
    name: "",
    icon: "" as File | string,
    icon_type: "image" as string,
  });
  const [openAddModal, setOpenAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const { error, token } = useSelector((state: RootState) => state.user);
  const dispatch = useDispatch();

  const handleOpenAddModal = () => {
    if (openAddModal) {
      dispatch(setError(null));
      setOpenAddModal(false);
    } else {
      setOpenAddModal(true);
    }
  };

  const handleSave = async () => {
    console.log(editData);
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("name", editData.name);
      formData.append("icon_type", editData.icon_type);

      if (editData.icon) {
        formData.append("icon", editData.icon);
      }

      const response = await fetch(CATEGORY_API, {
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
        setCategories((prev) => [result.data, ...prev]);
        Swal.fire({
          icon: "success",
          title: "Success",
          text: result.message || "Category added successfully",
        });
        dispatch(setError(null));
      } else {
        dispatch(
          setError(
            result.message || "Something went wrong when adding category"
          )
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
            name: "",
            icon: "",
            icon_type: "image",
          });
        } else {
          setOpenAddModal(true);
        }
      }}
    >
      <DialogTrigger asChild>
        <Button onClick={handleOpenAddModal} variant={"primary"}>
          <Plus className="h-4 w-4" />
          Add Category
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-orange-800">Add Category</DialogTitle>
          <DialogDescription>
            Add your category information below
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          {/* Name */}
          <div>
            <CustomInput
              label="Category Name"
              type="text"
              value={editData.name || ""}
              onChange={(e) =>
                setEditData({ ...editData, name: e.target.value })
              }
            />
          </div>

          {/* Profile Picture */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category Icon
            </label>
            <FileUpload

              file={editData.icon}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  icon: e,
                })
              }
            />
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

export default AddCategory;
