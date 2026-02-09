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
} from "@/components/ui/dialog";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { setError } from "@/redux/features/user/userSlice";
import { Plus, Save, X } from "lucide-react";
import { SUPPLIERS_API } from "@/api/api";
import Swal from "sweetalert2";
import { SupplierInfo } from "@/hooks/inventory/useSuppliers";
import FileUpload from "@/components/shared/custom/FileUpload";
import CustomRadio from "@/components/shared/custom/CustomRadio";
import { Button } from "@/components/ui/button";
import CustomInput from "@/components/shared/custom/CustomInput";
import { usePathname } from "next/navigation";

interface Props {
  setSuppliers: Dispatch<SetStateAction<SupplierInfo[] | null>>;
}
const AddSupplier = ({ setSuppliers }: Props) => {
  const pathname = usePathname();
  const [editData, setEditData] = useState({
    name: "",
    phone: "",
    email: "",
    company_name: "",
    image: null as File | null,
    address: "",
    type: "material" as "material" | "external" | "product",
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
      dispatch(setError(null));
      setOpenAddModal(true);
      setEditData({
        name: "",
        phone: "",
        email: "",
        company_name: "",
        image: null,
        address: "",
        type: "material",
      });
    }
  };

  const handleSave = async () => {
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("name", editData.name);
      formData.append("phone", editData.phone);
      formData.append("email", editData.email);
      formData.append("company_name", editData.company_name);
      formData.append("address", editData.address);

      if (editData.image) {
        formData.append("image", editData.image);
      }

      if (pathname === "/inventory/suppliers") {
        formData.append("type", "product");
      } else {
        formData.append("type", editData.type);
      }
      const response = await fetch(SUPPLIERS_API, {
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
        setSuppliers((prev) => [result.data, ...(prev || []),]);
        Swal.fire({
          icon: "success",
          title: "Success",
          text: result.message || "Suppliers created successfully",
        });
        setEditData({
          name: "",
          phone: "",
          email: "",
          company_name: "",
          image: null,
          address: "",
          type: "material",
        });
        dispatch(setError(null));
      } else {
        dispatch(
          setError(result.message || "Something went wrong when creating user")
        );
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={openAddModal} onOpenChange={setOpenAddModal}>
      <DialogTrigger asChild>
        <Button variant={"primary"} onClick={handleOpenAddModal}>
          <Plus className="h-4 w-4" />
          Add Supplier
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-orange-800">
            Add new supplier
          </DialogTitle>
          <DialogDescription>
            Add you supplier information below
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          {/* Company */}
          <div>
            <CustomInput
              required
              label="Supplier Company"
              type="text"
              value={editData.company_name || ""}
              onChange={(e) =>
                setEditData({ ...editData, company_name: e.target.value })
              }

            />
          </div>
          {/* Name */}
          <div>
            <CustomInput
              label="Supplier Name"
              type="text"
              required
              value={editData.name || ""}
              onChange={(e) =>
                setEditData({ ...editData, name: e.target.value })
              }

            />
          </div>

          {/* Phone */}
          <div>
            <CustomInput
              required
              label="Supplier Phone"
              type="tel"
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
          {/* <div>
            <CustomInput
              label="Supplier Company"
              type="text"
              value={editData.company_name || ""}
              onChange={(e) =>
                setEditData({ ...editData, company_name: e.target.value })
              }

            />
          </div> */}

          {/* Profile Picture */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Profile Picture
            </label>
            <FileUpload
              file={editData.image as File}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  image: e as File | null,
                })
              }
            />
          </div>

          {/* DOB */}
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
          {pathname !== "/inventory/suppliers" && <div>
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
          </div>}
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
                className="flex items-center space-x-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                onClick={() => {
                  setOpenAddModal(false);
                  dispatch(setError(""));
                }}
              >
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </button>
            </DialogClose>

            <Button
              disabled={loading || !editData.name || !editData.phone || !editData.company_name}
              onClick={handleSave}
              variant={"primary"}
            >
              <Save className="w-4 h-4" />
              <span>{loading ? "Saving..." : "Save Changes"}</span>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddSupplier;
