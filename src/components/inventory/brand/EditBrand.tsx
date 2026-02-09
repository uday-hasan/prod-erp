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
import { Pencil, Save, X } from "lucide-react";
import { BRAND_API } from "@/api/api";
import Swal from "sweetalert2";
import { IBrand } from "@/hooks/inventory/useInventoryBrands";
import FileUpload from "@/components/shared/custom/FileUpload";
import CustomInput from "@/components/shared/custom/CustomInput";
import { Button } from "@/components/ui/button";

interface Props {
  setBrands: Dispatch<SetStateAction<IBrand[] | null>>;
  brand: IBrand;
  canEdit: boolean;
  canView: boolean;
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
}
const EditBrand = ({ setBrands, brand, canEdit, canView, open, setOpen }: Props) => {
  const [editData, setEditData] = useState({
    name: brand.name || "",
    image: brand.image as File | string,
  });
  const [loading, setLoading] = useState(false);
  const { error, token } = useSelector((state: RootState) => state.user);
  const dispatch = useDispatch();
  const handleSave = async () => {
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("name", editData.name);

      if (editData.image && editData.image instanceof File) {
        formData.append("image", editData.image);
      }

      const response = await fetch(BRAND_API + "/" + brand.id, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },

        body: formData,
      });

      const result = await response.json();
      if (result.success) {
        setOpen(false);
        setBrands(
          (prev) =>
            prev?.map((item) => (item.id === brand.id ? result.data : item)) ||
            []
        );
        Swal.fire({
          icon: "success",
          title: "Success",
          text: result.message || "Brand updated successfully",
        });
        dispatch(setError(null));
      } else {
        dispatch(
          setError(result.message || "Something went wrong when updating brand")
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
      open={open}
      onOpenChange={(isOpen) => {
        setOpen(isOpen);
        if (!isOpen) {
          dispatch(setError(null));
          setEditData({ name: brand.name, image: "" });
        }
      }}
    >
      {(canEdit || canView) && (
        <DialogTrigger asChild>
          <div
            className="px-2 py-2 flex items-center gap-2 mb-2 hover:bg-accent transition"
            onClick={() => {
              setOpen(true);
            }}
          >
            <button className="rounded-full p-2 bg-blue-100 text-blue-600 hover:bg-blue-200 transition">
              <Pencil className="h-4 w-4" />
            </button>
            Edit
          </div>
        </DialogTrigger>
      )}
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-orange-800">
            Update brand {brand.name}
          </DialogTitle>
          <DialogDescription>Update brand</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          {/* Name */}
          <div>
            <CustomInput
              label="Brand Name"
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
              Brand Logo
            </label>
            {typeof editData.image === "string" && editData.image ? (
              <div>
                <img
                  src={editData.image}
                  alt="Brand Logo"
                  className="w-24 h-24 object-cover rounded-lg"
                />
                <Button variant={"outline"} onClick={() => setEditData(prev => ({ ...prev, image: "" }))} className="p-2  transition mt-2">
                  Remove
                </Button>
              </div>
            ) : (
              <FileUpload
                file={editData.image}
                onChange={(e) =>
                  setEditData({
                    ...editData,
                    image: e,
                  })
                }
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
                  setOpen(false);
                  dispatch(setError(""));
                }}
              >
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </button>
            </DialogClose>

            {canEdit && (
              <button
                disabled={loading}
                onClick={handleSave}
                className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>{loading ? "Saving..." : "Save Changes"}</span>
              </button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditBrand;
