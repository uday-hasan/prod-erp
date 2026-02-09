"use client";
import CustomSelect from "@/components/shared/custom/CustomSelect";
import { useInfiniteSingleMakeProductStock } from "@/hooks/make-products/useInfiniteSingleMakeProductStock";
import { useInfiniteTypedRawMaterial } from "@/hooks/make-products/useInfiniteTypedRawMaterial";
import { Plus, X, Package2, ChevronLeft, ChevronRight } from "lucide-react";
import React, { Dispatch, SetStateAction, useEffect, useState } from "react";
import { RawMaterial } from "./EditFinishedProduct";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import CustomInput from "@/components/shared/custom/CustomInput";
import Swal from "sweetalert2";

const RawMaterialForm = ({
  rawMaterials,
  setRawMaterials,
  setStep,
  quantity,
  packSize,
}: {
  rawMaterials: RawMaterial[];
  setRawMaterials: Dispatch<SetStateAction<RawMaterial[]>>;
  setStep: Dispatch<SetStateAction<number>>;
  quantity: number;
  packSize: number;
}) => {
  const totalRawQuantity = rawMaterials.reduce(
    (acc, cur) => acc + Number(cur.consumed_quantity),
    0
  );
  const expectedQuantity = quantity * packSize;
  const isQuantityMatch = totalRawQuantity === expectedQuantity;

  const handleNextStep = async () => {
    if (!isQuantityMatch) {
      const result = await Swal.fire({
        title: "Quantity Mismatch!",
        html: `
          <div class="text-left">
            <p class="text-gray-700 mb-2">The total raw material quantity doesn't match the expected quantity:</p>
            <div class="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-3">
              <p class="text-sm"><strong>Expected:</strong> ${expectedQuantity} L</p>
              <p class="text-sm"><strong>Current Total:</strong> ${totalRawQuantity} L</p>
              <p class="text-sm"><strong>Difference:</strong> ${Math.abs(
                expectedQuantity - totalRawQuantity
              )} L ${
          totalRawQuantity > expectedQuantity ? "(Excess)" : "(Shortage)"
        }</p>
            </div>
            <p class="text-gray-700">Do you want to proceed anyway?</p>
          </div>
        `,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#ea580c",
        cancelButtonColor: "#6b7280",
        confirmButtonText: "Yes, Proceed",
        cancelButtonText: "Cancel",
      });

      if (result.isConfirmed) {
        setStep((prev) => prev + 1);
      }
    } else {
      setStep((prev) => prev + 1);
    }
  };
  return (
    <div className="bg-white rounded-xl shadow-lg border border-orange-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-orange-800 mb-1">
            Raw Materials
          </h2>
          <p className="text-sm text-orange-600">
            Select and manage raw materials for production
          </p>
        </div>
        <AddRawMaterialModal
          rawMaterials={rawMaterials}
          setRawMaterials={setRawMaterials}
        />
      </div>

      {/* List of already added materials */}
      {rawMaterials.length > 0 ? (
        <div className="space-y-3 border-2 border-orange-200 rounded-lg p-4 mb-6 bg-orange-50">
          <div className="flex items-center gap-2 mb-3">
            <Package2 className="w-5 h-5 text-orange-600" />
            <span className="text-sm font-medium text-orange-700">
              Added Materials ({rawMaterials.length})
            </span>
          </div>

          {rawMaterials.map((item) => (
            <div
              key={item.material_stock_id}
              className="bg-white rounded-lg border border-orange-200 p-4 transition-all duration-200 hover:shadow-sm"
            >
              <div className="grid grid-cols-1 lg:grid-cols-8 gap-3 items-center">
                <div className="col-span-1 lg:col-span-3">
                  <p className="text-xs font-medium text-orange-600 mb-1">
                    Raw Material
                  </p>
                  <p className="font-semibold text-orange-900 truncate">
                    {item.raw_material_name}
                  </p>
                </div>

                <div className="col-span-1 lg:col-span-2">
                  <p className="text-xs font-medium text-orange-600 mb-1">
                    Stock
                  </p>
                  <p className="font-semibold text-orange-900">
                    {item.material_stock_batch}
                  </p>
                </div>

                <div className="col-span-1 lg:col-span-2">
                  <p className="text-xs font-medium text-orange-600 mb-1">
                    Quantity (L)
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="bg-orange-200 text-orange-800 px-2 py-1 rounded-full text-sm font-medium">
                      {item.consumed_quantity}
                    </span>
                  </div>
                </div>

                <div className="col-span-1 lg:col-span-1 flex justify-end">
                  <button
                    onClick={() =>
                      setRawMaterials((prev) =>
                        prev.filter(
                          (m) => m.material_stock_id !== item.material_stock_id
                        )
                      )
                    }
                    className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg transition-colors duration-200 flex items-center justify-center"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 border-2 border-dashed border-orange-200 rounded-lg mb-6 bg-orange-50">
          <Package2 className="w-12 h-12 text-orange-400 mx-auto mb-3" />
          <p className="text-orange-700 font-medium mb-1">
            No raw materials added
          </p>
          <p className="text-sm text-orange-600">
            Click "Add New Material" to get started
          </p>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between gap-3 pt-4 border-t border-orange-200">
        <button
          onClick={() => setStep((prev) => prev - 1)}
          className="flex items-center justify-center gap-2 bg-orange-200 hover:bg-orange-300 text-orange-800 font-medium py-3 px-6 rounded-lg transition-colors duration-200"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous Step
        </button>

        <button
          disabled={rawMaterials.length < 1}
          onClick={handleNextStep}
          className="flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-orange-600"
        >
          Next: External Materials
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default RawMaterialForm;

const AddRawMaterialModal = ({
  rawMaterials,
  setRawMaterials,
}: {
  rawMaterials: RawMaterial[];
  setRawMaterials: Dispatch<SetStateAction<RawMaterial[]>>;
}) => {
  const {
    materials,
    loadMore: loadMoreRawMaterial,
    hasMore: hasMoreRawMaterials,
    loading: rawMaterialLoading,
  } = useInfiniteTypedRawMaterial({ type: "material" });

  const {
    singleMakeProductStock,
    loadMore: loadMoreSingleMakeProductStock,
    hasMore: hasMoreSingleMakeProductStock,
    loading: singleMakeProductStockLoading,
    setIsFetch,
    setId,
  } = useInfiniteSingleMakeProductStock();

  // 🔹 Local modal state
  const [selectedMaterialId, setSelectedMaterialId] = useState<number | null>(
    null
  );
  const [selectedStockId, setSelectedStockId] = useState<number | null>(null);
  const [quantity, setQuantity] = useState<string>("");

  // Reset modal state when closed
  const resetModal = () => {
    setSelectedMaterialId(null);
    setSelectedStockId(null);
    setQuantity("");
  };

  const handleConfirm = () => {
    const material = materials.find((m) => m.id === selectedMaterialId);
    const stock = singleMakeProductStock.find((s) => s.id === selectedStockId);
    const quantityNum = Number(quantity);

    if (selectedMaterialId && selectedStockId && quantityNum > 0) {
      setRawMaterials((prev) => [
        ...prev,
        {
          raw_material_id: selectedMaterialId,
          raw_material_name: material?.name || "", // store name
          material_stock_id: selectedStockId,
          material_stock_batch: stock?.batch_no || "", // store batch
          consumed_quantity: quantityNum,
          stock_price: stock?.unit_price || "0",
          type: "material",
        },
      ]);
      resetModal();
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          variant="outline"
          className="flex items-center gap-2 border-2 border-orange-300 text-orange-700 hover:bg-orange-50 hover:border-orange-400"
        >
          <Plus className="w-4 h-4" /> Add New Material
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-orange-800">
            Select Raw Material
          </AlertDialogTitle>
          <AlertDialogDescription className="text-orange-600">
            Choose a raw material, stock, and quantity for production.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-4">
          {/* Raw Material */}
          <div>
            <label className="block text-sm font-medium text-orange-800 mb-2">
              Raw Material *
            </label>
            <CustomSelect
              onChange={(e) => {
                const id = Number(e);
                setSelectedMaterialId(id);
                setId(id);
                setIsFetch(true);
                setSelectedStockId(null);
                setQuantity("");
              }}
              options={materials
                // .filter(
                //   (m) => !rawMaterials.some((r) => r.raw_material_id === m.id)
                // )
                .map((m) => ({
                  label: m.name,
                  value: String(m.id),
                }))}
              value={selectedMaterialId ? String(selectedMaterialId) : ""}
              hasMore={hasMoreRawMaterials}
              loading={rawMaterialLoading}
              onLoadMore={loadMoreRawMaterial}
            />
          </div>

          {/* Stock */}
          {selectedMaterialId && (
            <div>
              <label className="block text-sm font-medium text-orange-800 mb-2">
                Stock *
              </label>
              <CustomSelect
                onChange={(e) => {
                  const id = Number(e);
                  setSelectedStockId(id);

                  const stock = singleMakeProductStock.find((s) => s.id === id);
                  if (stock) {
                    // If stock has quantity, auto-fill with max
                    setQuantity(
                      stock.available_quantity > 0
                        ? String(stock.available_quantity)
                        : ""
                    );
                  }
                }}
                options={singleMakeProductStock
                  .filter(
                    (s) =>
                      s.is_approved &&
                      !rawMaterials.some((r) => r.material_stock_id === s.id)
                  )
                  .map((s) => ({
                    label: `${s.batch_no ?? "No batch added"} - (Q: ${
                      s.available_quantity
                    })`,
                    value: String(s.id),
                  }))}
                value={selectedStockId ? String(selectedStockId) : ""}
                hasMore={hasMoreSingleMakeProductStock}
                loading={singleMakeProductStockLoading}
                onLoadMore={loadMoreSingleMakeProductStock}
              />
            </div>
          )}

          {/* Quantity */}
          {selectedStockId && (
            <div>
              <CustomInput
                label="Quantity"
                required
                // type="number"
                value={quantity}
                onChange={(e) => {
                  const inputValue = e.target.value;

                  // Allow empty string so users can clear the field
                  if (inputValue === "") {
                    setQuantity("");
                    return;
                  }

                  const value = Number(inputValue);
                  const stock = singleMakeProductStock.find(
                    (s) => s.id === selectedStockId
                  );
                  const maxQty = stock?.available_quantity ?? 0;

                  // Allow any valid number input, but cap at maxQty
                  if (!isNaN(value) && value >= 0) {
                    if (value > maxQty) {
                      setQuantity(String(maxQty));
                    } else {
                      setQuantity(inputValue);
                    }
                  }
                }}
                placeholder="Enter quantity"
                // min={0}
                // max={
                //   singleMakeProductStock.find((s) => s.id === selectedStockId)
                //     ?.available_quantity || 1
                // }
                disabled={
                  singleMakeProductStock.find((s) => s.id === selectedStockId)
                    ?.available_quantity === 0
                }
                className={`w-full px-3 py-2 border-2 rounded-lg outline-none transition-colors
    ${
      singleMakeProductStock.find((s) => s.id === selectedStockId)
        ?.available_quantity === 0
        ? "bg-gray-200 border-gray-300 cursor-not-allowed"
        : "border-orange-200 focus:ring-2 focus:ring-orange-300 focus:border-orange-500"
    }
  `}
              />
            </div>
          )}
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel
            onClick={resetModal}
            className="border-orange-300 text-orange-700 hover:bg-orange-50"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            disabled={!selectedStockId || !quantity || Number(quantity) <= 0}
            className="bg-orange-600 hover:bg-orange-700 disabled:opacity-50"
          >
            Add Material
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
