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
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";

import { Plus, Save, X, Package, Settings, Info } from "lucide-react";
import Swal from "sweetalert2";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { setError } from "@/redux/features/user/userSlice";
import { RAW_MATERIALS_API } from "@/api/api";
import FileUpload from "@/components/shared/custom/FileUpload";
import CustomRadio from "@/components/shared/custom/CustomRadio";
import { IRawMaterial } from "@/hooks/make-products/useRawMaterial";
import CustomInput from "@/components/shared/custom/CustomInput";
import CustomBasicSelect from "@/components/shared/custom/CustomBasicSelect";
import { MATERIAL_SUB_TYPE } from "@/constant";

interface Props {
  setRawMaterial: Dispatch<SetStateAction<IRawMaterial[] | null>>;
}

const AddRawMaterial = ({ setRawMaterial }: Props) => {
  const [openAddModal, setOpenAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const { token, error } = useSelector((state: RootState) => state.user);

  const [editData, setEditData] = useState({
    name: "",
    type: "material",
    image: "" as File | string,
    description: "",
    status: "active" as "active" | "inactive",
    sub_type: null as string | null,
  });

  const handleOpenAddModal = () => {
    setOpenAddModal((prev) => !prev);
    dispatch(setError(null));
    setEditData({
      name: "",
      type: "material",
      image: "" as File | string,
      description: "",
      status: "active" as "active" | "inactive",
      sub_type: null,
    });
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(editData).forEach(([key, value]) => {
        formData.append(key, value as string);
      });

      if (editData.image instanceof File) {
        formData.append("image", editData.image);
      }

      if (editData.type === "material") {
        formData.delete("sub_type");
      }

      const res = await fetch(RAW_MATERIALS_API, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: formData,
      });

      const result = await res.json();
      if (result.success) {
        setRawMaterial((prev) => [result.data, ...(prev || [])]);
        setOpenAddModal(false);
        setEditData({
          description: "",
          image: "" as File | string,
          name: "",
          type: "external",
          status: "active" as "active" | "inactive",
          sub_type: null as string | null,
        });
        Swal.fire("Success", result.message || "Raw material added", "success");
        dispatch(setError(null));
      } else {
        dispatch(setError(result.message || "Failed to add raw material"));
      }
    } catch (err) {
      console.error(err);
      dispatch(setError("Something went wrong"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={openAddModal} onOpenChange={setOpenAddModal}>
      <DialogTrigger asChild>
        <Button variant={"primary"} onClick={handleOpenAddModal}>
          <Plus className="mr-2 h-4 w-4" />
          Add
        </Button>
      </DialogTrigger>
      <DialogContent className="md:min-w-2xl max-w-6xl max-h-[90vh] overflow-y-auto p-0">
        <div className="p-6">
          <DialogHeader className="mb-6">
            <DialogTitle className="text-2xl font-semibold text-gray-900 flex items-center gap-2">
              <Package className="h-6 w-6 text-orange-500" />
              Add New Material
            </DialogTitle>
            <DialogDescription className="text-gray-600 mt-2">
              Create a new material by filling in the details below
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Basic Information */}
            <Card className="border-orange-100">
              <CardContent className="">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <CustomInput
                      required
                      label="Material Name"
                      value={editData.name}
                      onChange={(e) =>
                        setEditData({ ...editData, name: e.target.value })
                      }
                      placeholder="Enter material name"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label className="text-sm font-medium text-gray-700">
                      Description
                    </Label>
                    <Textarea
                      value={editData.description}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          description: e.target.value,
                        })
                      }
                      placeholder="Enter material description"
                      rows={3}
                    />
                  </div>
                  <div className="flex flex-col gap-6">
                    <div>
                      <Label className="text-sm font-medium text-gray-700 mb-3 block">
                        Material Type
                      </Label>
                      <CustomRadio
                        onChange={(value) =>
                          setEditData({
                            ...editData,
                            type: value,
                          })
                        }
                        options={[
                          { label: "Material", value: "material" },
                          { label: "External", value: "external" },
                        ]}
                        value={editData.type}
                        name="type"
                      />
                    </div>
                    {editData.type === "external" && (
                      <div>
                        <Label className="text-sm font-medium text-gray-700 mb-3 block">
                          External Material Type
                        </Label>
                        <CustomBasicSelect
                          onChange={(value) =>
                            setEditData({
                              ...editData,
                              sub_type: value,
                            })
                          }
                          data={MATERIAL_SUB_TYPE}
                          value={editData.sub_type || ""}
                          // name="sub_type"
                        />
                      </div>
                    )}
                  </div>

                  <div className="md:col-span-2">
                    <FileUpload
                      file={editData.image}
                      onChange={(file) =>
                        setEditData({ ...editData, image: file })
                      }
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-start gap-2">
                <X className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                <span className="text-sm">{error}</span>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex justify-end mt-8 gap-3 pt-6 border-t border-gray-100">
            <DialogClose asChild>
              <Button
                variant="outline"
                onClick={() => dispatch(setError(null))}
                className="border-gray-200 text-gray-600 hover:bg-gray-50"
              >
                <X className="mr-2 h-4 w-4" /> Cancel
              </Button>
            </DialogClose>
            <Button
              onClick={handleSave}
              disabled={
                loading ||
                !editData.name ||
                !editData.type ||
                (editData.type === "external" && !editData.sub_type)
              }
              className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 border-0 min-w-[120px]"
            >
              <Save className="mr-2 h-4 w-4" />
              {loading ? "Saving..." : "Save Product"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddRawMaterial;
