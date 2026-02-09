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
} from "../../components/ui/dialog";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { setError } from "@/redux/features/user/userSlice";
import { Pencil, Plus, Save, X } from "lucide-react";
import {
  BRAND_API,
  CATEGORY_API,
  COLOR_API,
  MEASUREMENT_UNITS_API,
  STAFF_LIST_API,
} from "@/api/api";
import Swal from "sweetalert2";
import { IBrand } from "@/hooks/inventory/useInventoryBrands";
import { IUnitItem } from "@/hooks/settings/useUnits";

interface Props {
  setUnits: Dispatch<SetStateAction<IUnitItem[] | null>>;
  units: IUnitItem;
  canEdit: boolean;
  canView: boolean;
}
const EditUnit = ({ setUnits, units, canEdit, canView }: Props) => {
  const [editData, setEditData] = useState({
    name: units.name || "",
    full_name: units.full_name || "",
  });
  const [openAddModal, setOpenAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const { error, token } = useSelector((state: RootState) => state.user);
  const dispatch = useDispatch();
  const handleSave = async () => {
    setLoading(true);
    dispatch(setError(null));
    try {
      const response = await fetch(MEASUREMENT_UNITS_API + "/" + units.id, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
          "content-type": "application/json",
        },

        body: JSON.stringify({ ...editData }),
      });

      const result = await response.json();
      if (result.success) {
        setOpenAddModal(false);
        setUnits(
          (prev) =>
            prev?.map((item) => (item.id === units.id ? result.data : item)) ||
            []
        );
        Swal.fire({
          icon: "success",
          title: "Success",
          text: result.message || "Unit updated successfully",
        });
        dispatch(setError(null));
      } else {
        dispatch(
          setError(result.message || "Something went wrong when updating unit")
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
            full_name: "",
          });
        } else {
          setOpenAddModal(true);
        }
      }}
    >
      <DialogTrigger asChild>
        <button
          onClick={() => {}}
          className="rounded-full p-2 bg-blue-100 text-blue-600 hover:bg-blue-200 transition"
        >
          <Pencil className="h-4 w-4" />
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-orange-800">
            Update unit {units.name}
          </DialogTitle>
          <DialogDescription>Update unit</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Unit Name
            </label>
            <input
              type="text"
              value={editData.name || ""}
              onChange={(e) =>
                setEditData({ ...editData, name: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-colors"
            />
          </div>

          {/* Profile Picture */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Unit full name
            </label>
            <input
              type="text"
              value={editData.full_name || ""}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  full_name: e.target.value,
                })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-colors file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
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

export default EditUnit;
