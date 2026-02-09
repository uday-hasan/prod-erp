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
import { DISCOUNT_TYPES_API } from "@/api/api";
import Swal from "sweetalert2";
import { Discount, DiscountType } from "@/hooks/useDiscountType";
import CustomRadio from "@/components/shared/custom/CustomRadio";

interface Props {
  setDiscounts: Dispatch<SetStateAction<Discount[]>>;
  discount: Discount;
}
const EditDiscountType = ({ setDiscounts, discount }: Props) => {
  const [editData, setEditData] = useState({
    title: discount.title || "",
    type: discount.type || DiscountType.PRODUCT_PERCENT,
    discount_amount: discount.discount_amount || 0,
  });
  const [openAddModal, setOpenAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const { error, token } = useSelector((state: RootState) => state.user);
  const dispatch = useDispatch();
  const handleSave = async () => {
    console.log(editData);
    setLoading(true);

    try {
      const response = await fetch(DISCOUNT_TYPES_API + "/" + discount.id, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
          "Content-Type": "application/json",
        },

        body: JSON.stringify(editData),
      });

      const result = await response.json();
      if (result.success) {
        setOpenAddModal(false);
        setDiscounts(
          (prev) =>
            prev?.map((item) =>
              item.id === discount.id ? result.data : item
            ) || []
        );
        Swal.fire({
          icon: "success",
          title: "Success",
          text: result.message || "Discount type updated successfully",
        });
        dispatch(setError(null));
      } else {
        dispatch(
          setError(
            result.message || "Something went wrong when updating discount type"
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
            title: "",
            type: DiscountType.PRODUCT_PERCENT,
            discount_amount: 0,
          });
        } else {
          setOpenAddModal(true);
        }
      }}
    >
      <DialogTrigger asChild>
        <button
          onClick={() => {
            // setOpenAddModal(true);
            // router.push(`/human-resource/staffs/${row.id}`)
          }}
          className="rounded-full p-2 bg-orange-100 text-orange-600 hover:bg-orange-200 transition flex items-center gap-2"
        >
          <Pencil className="h-4 w-4" />
          Edit
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-orange-800">
            Update Discount Type {discount.title}
          </DialogTitle>
          <DialogDescription>Update discount type</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Discount Type Title
            </label>
            <input
              type="text"
              value={editData.title || ""}
              onChange={(e) =>
                setEditData({ ...editData, title: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Discount Type
            </label>
            <CustomRadio
              onChange={(e) =>
                setEditData({ ...editData, type: e as DiscountType })
              }
              name="type"
              value={editData.type}
              options={[
                {
                  label: "Product Percent",
                  value: DiscountType.PRODUCT_PERCENT,
                },
                {
                  label: "Product Flat",
                  value: DiscountType.PRODUCT_FLAT,
                },
                {
                  label: "Order Percent",
                  value: DiscountType.ORDER_PERCENT,
                },
                {
                  label: "Order Flat",
                  value: DiscountType.ORDER_FLAT,
                },
              ]}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Discount Amount
            </label>
            <input
              type="number"
              value={editData.discount_amount || ""}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  discount_amount: Number(e.target.value),
                })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-colors"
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

export default EditDiscountType;
