import useDiscountType from "@/hooks/useDiscountType";
import { setError } from "@/redux/features/user/userSlice";
import { Dispatch, SetStateAction, useState } from "react";
import { useDispatch } from "react-redux";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { AlertDialogHeader } from "../ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Check, X } from "lucide-react";

const AddAdditionalDiscountModal = ({
  additionalDiscount,
  setAdditionalDiscount,
}: {
  setAdditionalDiscount: Dispatch<
    SetStateAction<{
      additional_discount_type: "order_percent" | "order_flat" | null;
      additional_discount_value: number;
      applied: boolean;
    }>
  >;
  additionalDiscount: {
    additional_discount_type: "order_percent" | "order_flat" | null;
    additional_discount_value: number;
  };
}) => {
  const [openAddModal, setOpenAddModal] = useState(false);
  const {
    discounts,
    loading: discountLoading,
    error: discountError,
  } = useDiscountType();
  const dispatch = useDispatch();
  const handleOpenAddModal = () => {
    if (openAddModal) {
      dispatch(setError(null));
      setOpenAddModal(false);
    } else {
      setAdditionalDiscount({
        additional_discount_type: null,
        additional_discount_value: 0,
        applied: false,
      });
      setOpenAddModal(true);
    }
  };
  return (
    <Dialog open={openAddModal} onOpenChange={setOpenAddModal}>
      <DialogTrigger asChild>
        <button
          onClick={handleOpenAddModal}
          className={`flex items-center gap-2 underline text-sm active:scale-95 cursor-pointer`}
        >
          Add Additional Discount
        </button>
      </DialogTrigger>

      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <AlertDialogHeader>
          <DialogTitle className="text-orange-800">
            Add Additional Discount
          </DialogTitle>
          <DialogDescription>
            Add you additional discount information below
          </DialogDescription>
        </AlertDialogHeader>

        {/* <div className="space-y-2"> */}
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Additional discount type
          </label>
          <Select
            value={additionalDiscount.additional_discount_type || ""}
            onValueChange={(value) => {
              const selectedItem = discounts.find(
                (item) => item.type === value
              );
              if (selectedItem) {
                setAdditionalDiscount({
                  additional_discount_type: selectedItem.type as
                    | "order_percent"
                    | "order_flat",
                  additional_discount_value: Number(
                    selectedItem.discount_amount
                  ), // <-- auto set value
                  applied: false,
                });
              }
            }}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select additional discount" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Discounts</SelectLabel>
                {discounts.slice(2).map((item) => (
                  <SelectItem key={item.id} value={item.type}>
                    {item.title}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        {additionalDiscount.additional_discount_type !== null && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Discount
            </label>
            <input
              type="tel"
              value={additionalDiscount.additional_discount_value || ""}
              onChange={(e) =>
                setAdditionalDiscount((prev) => ({
                  ...prev,
                  additional_discount_value: Number(e.target.value),
                }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-colors"
            />
          </div>
        )}

        <div className="mt-2 w-full flex flex-col">
          <div className="flex gap-3 justify-end">
            <DialogClose asChild>
              <button
                className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                onClick={() => {
                  setOpenAddModal(false);
                  // dispatch(setError(""));
                }}
              >
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </button>
            </DialogClose>

            <button
              disabled={additionalDiscount.additional_discount_type === null}
              onClick={() => {
                setAdditionalDiscount((prev) => ({
                  ...prev,
                  applied: true,
                }));
                setOpenAddModal(false);
              }}
              className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Check className="w-4 h-4" />
              <span>Apply</span>
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
export default AddAdditionalDiscountModal;
