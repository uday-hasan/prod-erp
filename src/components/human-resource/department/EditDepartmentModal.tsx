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
import { setError } from "@/redux/features/user/userSlice";
import { useDispatch, useSelector } from "react-redux";
import CustomRadio from "@/components/shared/custom/CustomRadio";
import { RootState } from "@/redux/rootReducer";
import { DEPARTMENT_API } from "@/api/api";
import Swal from "sweetalert2";
import { Save, X } from "lucide-react";
import { Department } from "@/hooks/human-resource/useDepartment";
interface Props {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  selected: Department;
  setSelected: Dispatch<SetStateAction<Department | null>>;
  setDepartments: Dispatch<SetStateAction<Department[] | null>>;
}
const EditDepartmentModal = ({
  open,
  setOpen,
  selected,
  setSelected,
  setDepartments,
}: Props) => {
  const dispatch = useDispatch();
  const [editData, setEditData] = useState(selected);
  const { error, token } = useSelector((state: RootState) => state.user);
  const [loading, setLoading] = useState(false);
  const handleSave = async () => {
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("name", editData.name);
      formData.append("status", editData.status);

      const response = await fetch(DEPARTMENT_API + `/${selected.id}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },

        body: formData,
      });

      const result = await response.json();
      if (result.success) {
        setDepartments((prev) =>
          (prev || []).map((item) =>
            item.id === selected.id ? result.data : item
          )
        );

        setSelected(null);
        setOpen(false);

        Swal.fire({
          icon: "success",
          title: "Success",
          text: result.message || "Department updated successfully",
        });

        dispatch(setError(null));
      } else {
        dispatch(
          setError(
            result.message || "Something went wrong when adding Department"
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
      open={open}
      onOpenChange={() => {
        if (open) {
          setOpen(false);
          dispatch(setError(null));
          setSelected(null);
        } else {
          setOpen(true);
        }
      }}
    >
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-orange-800">Edit Department</DialogTitle>
          <DialogDescription>
            Edit your department information below
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Department Name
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
          {/* <div>
            <CustomRadio
              options={[
                { label: "Active", value: "active" },
                { label: "Inactive", value: "inactive" },
              ]}
              value={editData.status}
              onChange={(e) =>
                setEditData({ ...editData, status: e as "active" | "inactive" })
              }
            />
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
                  setOpen(false);
                  dispatch(setError(""));
                  setSelected(null);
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

export default EditDepartmentModal;
