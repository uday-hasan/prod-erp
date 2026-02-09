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
import { SUPPLIERS_API } from "@/api/api";
import Swal from "sweetalert2";
import { SupplierInfo } from "@/hooks/inventory/useSuppliers";
import CustomRadio from "@/components/shared/custom/CustomRadio";
import FileUpload from "@/components/shared/custom/FileUpload";
import useCheckPermission from "@/hooks/useCheckPermission";
import CustomInput from "@/components/shared/custom/CustomInput";
import { Button } from "@/components/ui/button";

interface Props {
  setSuppliers: Dispatch<SetStateAction<SupplierInfo[] | null>>;
  supplier: SupplierInfo;
}
const EditSupplier = ({ setSuppliers, supplier }: Props) => {
  const { checkAccess } = useCheckPermission();
  const editSupplier = checkAccess("supplier.update");
  const [editData, setEditData] = useState({
    name: supplier.name || "",
    phone: supplier.phone || "",
    email: supplier.email || "",
    company_name: supplier.company_name || "",
    image: supplier.image as File | string,
    address: supplier.address || "",
    type: supplier.type as "material" | "external" | "raw" | "product",
  });
  const [openAddModal, setOpenAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const { error, token } = useSelector((state: RootState) => state.user);
  const dispatch = useDispatch();
  const handleSave = async () => {
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("name", editData.name);
      formData.append("phone", editData.phone);
      formData.append("email", editData.email);
      formData.append("company_name", editData.company_name);
      formData.append("address", editData.address);
      formData.append("type", editData.type);

      if (editData.image) {
        formData.append("image", editData.image);
      } else {
        formData.append("image", "");
      }

      const response = await fetch(SUPPLIERS_API + "/" + supplier.id, {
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
        setSuppliers(
          (prev) =>
            prev?.map((item) =>
              item.id === supplier.id ? result.data : item
            ) || []
        );
        Swal.fire({
          icon: "success",
          title: "Success",
          text: result.message || "Supplier updated successfully",
        });
        dispatch(setError(null));
      } else {
        dispatch(
          setError(
            result.message || "Something went wrong when updating supplier"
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
          // setEditData({
          //   name: "",
          //   phone: "",
          //   email: "",
          //   company_name: "",
          //   image: "",
          //   address: "",
          //   type: "raw" as "raw" | "product",
          // });
        } else {
          setOpenAddModal(true);
        }
      }}
    >
      <DialogTrigger asChild>
        <button
          onClick={() => { }}
          className="rounded-full p-2 bg-blue-100 text-blue-600 hover:bg-blue-200 transition"
        >
          <Pencil className="h-4 w-4" />
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-orange-800">
            Update supplier {supplier.name}
          </DialogTitle>
          <DialogDescription>Update supplier</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          {/* Name */}
          <div>
            <CustomInput
              label="Supplier Name"
              type="text"
              value={editData.name || ""}
              onChange={(e) =>
                setEditData({ ...editData, name: e.target.value })
              }

            />
          </div>
          {/* Phone */}
          <div>
            <CustomInput
              label="Supplier Phone"
              type="text"
              value={editData.phone || ""}
              onChange={(e) =>
                setEditData({ ...editData, phone: e.target.value })
              }

            />
          </div>
          {/* Email */}
          <div>
            <CustomInput
              label="Supplier Email"
              type="email"
              value={editData.email || ""}
              onChange={(e) =>
                setEditData({ ...editData, email: e.target.value })
              }

            />
          </div>
          {/* Company */}
          <div>
            <CustomInput
              label="Supplier Company"
              type="text"
              value={editData.company_name || ""}
              onChange={(e) =>
                setEditData({ ...editData, company_name: e.target.value })
              }

            />
          </div>

          {/* Profile Picture */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Profile Picture
            </label>
            {typeof editData.image === "string" && editData.image ? (
              <div>
                <img
                  src={editData.image}
                  alt="Profile Picture"
                  className="w-24 h-24 object-cover rounded-lg"
                />
                <Button variant={"outline"} onClick={() => setEditData(prev => ({ ...prev, image: "" }))} className="p-2  transition">
                  Remove
                </Button>
              </div>
            ) : (
              <FileUpload
                file={editData.image as File}
                onChange={(e) =>
                  setEditData({
                    ...editData,
                    image: e as File | string,
                  })
                }
              />
            )}
          </div>
        </div>
        {/* Company */}
        <div>
          <CustomInput
            label="Supplier Address"
            type="text"
            value={editData.address || ""}
            onChange={(e) =>
              setEditData({ ...editData, address: e.target.value })
            }

          />
        </div>
        {/* Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Type
          </label>
          <CustomRadio
            onChange={(e) =>
              setEditData({
                ...editData,
                type: e as "material" | "external",
              })
            }
            value={editData.type}
            options={[
              { value: "material", label: "Material" },
              { value: "external", label: "External" },
            ]}
          />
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

            {editSupplier && (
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

export default EditSupplier;
