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
} from "../ui/dialog";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { setError } from "@/redux/features/user/userSlice";
import { Plus, Save, X } from "lucide-react";
import { CUSTOMERS_API } from "@/api/api";
import Swal from "sweetalert2";
import { ICustomer } from "@/hooks/useCustomers";
import FileUpload from "../shared/custom/FileUpload";
import CustomInput from "../shared/custom/CustomInput";
import CustomRadio from "../shared/custom/CustomRadio";

interface Props {
  setCustomer: Dispatch<SetStateAction<ICustomer[] | null>>;
  onlyIcon?: boolean;
  setSelectedCustomer?: Dispatch<SetStateAction<ICustomer | null>>;
}
const AddCustomer = ({
  setCustomer,
  onlyIcon = false,
  setSelectedCustomer,
}: Props) => {
  const [editData, setEditData] = useState({
    name: "",
    phone: "",
    email: "",
    company_name: "",
    profile_photo: null as File | null,
    state: "",
    address: "",
    city: "",
    type: "wholesaler" as "wholesaler" | "dealer",
    date_of_birth: "",
    gender: "male" as "male" | "female" | "other",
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
      setEditData({
        name: "",
        phone: "",
        email: "",
        company_name: "",
        profile_photo: null,
        state: "",
        address: "",
        city: "",
        type: "wholesaler" as "wholesaler" | "dealer",
        date_of_birth: "",
        gender: "male" as "male" | "female" | "other",
      });
    }
  };

  const handleSave = async () => {
    setLoading(true);

    try {
      if (!editData.name || !editData.phone || !editData.company_name) {
        dispatch(setError("Name, phone number and company name are required."));
        return;
      }
      dispatch(setError(""));
      const formData = new FormData();
      formData.append("name", editData.name);
      formData.append("phone", editData.phone);
      formData.append("email", editData.email);
      formData.append("company_name", editData.company_name);
      formData.append("state", editData.state);
      formData.append("address", editData.address);
      formData.append("city", editData.city);
      formData.append("type", editData.type);
      formData.append("date_of_birth", editData.date_of_birth);
      formData.append("gender", editData.gender);

      if (editData.profile_photo) {
        formData.append("profile_photo", editData.profile_photo);
      }

      const response = await fetch(CUSTOMERS_API, {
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
        setCustomer((prev) => [result.data, ...(prev || [])]);
        if (setSelectedCustomer) {
          setSelectedCustomer(result.data);
        }
        Swal.fire({
          icon: "success",
          title: "Success",
          text: result.message || "User created successfully",
        });
        dispatch(setError(null));
        setEditData({
          name: "",
          phone: "",
          email: "",
          company_name: "",
          profile_photo: null,
          state: "",
          address: "",
          city: "",
          type: "wholesaler" as "wholesaler" | "dealer",
          date_of_birth: "",
          gender: "male" as "male" | "female" | "other",
        });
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
        <button
          onClick={handleOpenAddModal}
          className={`flex items-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 to-orange-600 px-6 ${onlyIcon ? "py-2" : "py-2"
            } text-sm font-semibold text-white shadow-lg transition-all hover:from-orange-600 hover:to-orange-700 hover:shadow-xl active:scale-95`}
        >
          <Plus className="h-4 w-4" />
          {!onlyIcon && "Add Customer"}
        </button>
      </DialogTrigger>
      <DialogContent autoFocus={false} className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-orange-800">
            Create new customer
          </DialogTitle>
          <DialogDescription>
            Add you customer information below
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          {/* Company Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Company Name *
            </label>
            <CustomInput
              type="text"
              value={editData.company_name || ""}
              onChange={(e) =>
                setEditData({ ...editData, company_name: e.target.value })
              }
            />
          </div>
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Name *
            </label>
            <CustomInput
              type="text"
              value={editData.name || ""}
              onChange={(e) =>
                setEditData({ ...editData, name: e.target.value })
              }

            />
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone *
            </label>
            <CustomInput
              type="tel"
              value={editData.phone || ""}
              onChange={(e) =>
                setEditData({ ...editData, phone: e.target.value })
              }

            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <CustomInput
              type="email"
              value={editData.email || ""}
              onChange={(e) =>
                setEditData({ ...editData, email: e.target.value })
              }
            />
          </div>


          {/* State */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              State
            </label>
            <CustomInput
              type="text"
              value={editData.state || ""}
              onChange={(e) =>
                setEditData({ ...editData, state: e.target.value })
              }
            />
          </div>
          {/* Company Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Address
            </label>
            <CustomInput
              type="text"
              value={editData.address || ""}
              onChange={(e) =>
                setEditData({ ...editData, address: e.target.value })
              }
            />
          </div>
          {/* City */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              City
            </label>
            <CustomInput
              type="text"
              value={editData.city || ""}
              onChange={(e) =>
                setEditData({ ...editData, city: e.target.value })
              }
            />
          </div>

          {/* Profile Picture */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Profile Picture
            </label>
            <FileUpload
              file={editData.profile_photo as File | string}
              onChange={(file: File | string) =>
                setEditData({ ...editData, profile_photo: file as File | null })
              }
            />
          </div>

          {/* DOB */}
          {/* <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date of Birth
            </label>
            <CustomInput
              type="date"
              value={editData.date_of_birth || ""}
              onChange={(e) =>
                setEditData({ ...editData, date_of_birth: e.target.value })
              }
            />
          </div> */}

          {/* Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Customer Type
            </label>
            <div className="flex space-x-4">
              <CustomRadio options={[
                {
                  value: "wholesaler",
                  label: "Wholesaler",
                },
                {
                  value: "dealer",
                  label: "Dealer",
                },
              ]} value={editData.type} onChange={(e) => setEditData({ ...editData, type: e as "wholesaler" | "dealer" })} />

            </div>
          </div>

          {/* Gender */}
          {/* <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Gender
            </label>
            <div className="flex space-x-4">
              <CustomRadio options={[
                {
                  value: "male",
                  label: "Male",
                },
                {
                  value: "female",
                  label: "Female",
                },
                {
                  value: "other",
                  label: "Other",
                },
              ]} value={editData.gender} onChange={(e) => setEditData({ ...editData, gender: e as "male" | "female" | "other" })} />


            </div>
          </div> */}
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

export default AddCustomer;
