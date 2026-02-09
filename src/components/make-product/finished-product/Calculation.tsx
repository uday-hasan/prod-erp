import React, { Dispatch, SetStateAction, useState } from "react";
import { External, RawMaterial } from "./EditFinishedProduct";
import { Product } from "@/hooks/inventory/useProducts";
import { PRODUCT_MANUFACTURE_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import Swal from "sweetalert2";
import {
  Package,
  Calculator,
  CheckCircle,
  AlertCircle,
  ChevronLeft,
  Send,
  Calendar,
  Hash,
  FileText,
  DollarSign,
} from "lucide-react";
import { formatCurrency } from "@/lib/fotmatCurrency";
import { useRouter } from "next/navigation";

interface Props {
  rawMaterials: RawMaterial[];
  externals: External[];
  selectedProduct: Product;
  quantity: number;
  batch: string;
  date: string;
  note: string;
  unit: { name: string; id: string };
  step: number;
  setStep: Dispatch<SetStateAction<number>>;
  supplier: { name: string; id: string };
  reset: () => void;
  submitType?: "add" | "edit";
  submitId?: number;
  produceQuantity: number;
  packSize: number;
}

const Calculation = ({
  externals,
  rawMaterials,
  selectedProduct,
  quantity,
  batch,
  date,
  note,
  unit,
  setStep,
  step,
  supplier,
  reset,
  submitType = "add",
  submitId,
  produceQuantity,
  packSize,
}: Props) => {
  const mix = [...rawMaterials, ...externals];

  const totalMaterialBalance = rawMaterials.reduce(
    (acc, cur) => acc + Number(cur.stock_price) * cur.consumed_quantity,
    0,
  );
  const totalExternalBalance = externals.reduce(
    (acc, cur) => acc + Number(cur.stock_price) * cur.consumed_quantity,
    0,
  );

  const totalRawQuantity = rawMaterials.reduce(
    (acc, cur) => acc + Number(cur.consumed_quantity),
    0,
  );
  const totalExternalQuantity = externals.reduce(
    (acc, cur) => acc + Number(cur.consumed_quantity),
    0,
  );
  const totalBalance = mix.reduce(
    (acc, cur) => acc + Number(cur.stock_price) * cur.consumed_quantity,
    0,
  );
  const totalQuantity = mix.reduce(
    (acc, cur) => acc + Number(cur.consumed_quantity),
    0,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { token } = useSelector((state: RootState) => state.user);
  const router = useRouter();

  const showLoadingPopup = () => {
    return Swal.fire({
      title: "Creating Product...",

      html: `<div class="flex flex-col items-center gap-6">

        <!-- Input material (falling drops) -->
        <div class="relative h-20 w-32 flex justify-center items-start overflow-hidden">
          <div class="absolute top-0 w-3 h-3 bg-orange-400 rounded-full drop"></div>
          <div class="absolute top-0 w-3 h-3 bg-orange-500 rounded-full drop delay-1"></div>
          <div class="absolute top-0 w-3 h-3 bg-orange-600 rounded-full drop delay-2"></div>
        </div>

        <!-- Manufacturing machine (spinning gear + pulsing core) -->
        <div class="relative">
          <!-- Main spinning circle -->
          <div class="w-20 h-20 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin"></div>
          <!-- Inner pulsing dot -->
          <div
            class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-5 h-5 bg-orange-600 rounded-full animate-pulse">
          </div>
        </div>

        <!-- Output (oil drops) -->
        <div class="relative h-20 w-32 flex justify-center items-start overflow-hidden">
          <div class="absolute top-0 w-3 h-3 bg-yellow-600 rounded-full oil-drop"></div>
          <div class="absolute top-0 w-3 h-3 bg-yellow-700 rounded-full oil-drop delay-1"></div>
          <div class="absolute top-0 w-3 h-3 bg-yellow-800 rounded-full oil-drop delay-2"></div>
        </div>

        <!-- Status text -->
        <div class="text-center mt-2">
          <p class="text-orange-800 font-medium">Manufacturing oil...</p>
          <p class="text-orange-600 text-sm mt-1">Transforming raw material into oil</p>
        </div>

        <!-- Progress bar -->
        <div class="w-64 bg-orange-200 rounded-full h-2 mt-2 overflow-hidden">
          <div class="h-full bg-gradient-to-r from-orange-400 to-orange-600 rounded-full animate-pulse"
            style="width: 100%; animation: progressBar 6s ease-in-out forwards;"></div>
        </div>
      </div>

      <style>
      @keyframes progressBar {
        0% { width: 0%; }
        25% { width: 25%; }
        50% { width: 50%; }
        75% { width: 75%; }
        100% { width: 100%; }
      }

      /* Falling raw material */
      @keyframes dropAnim {
        0% { transform: translateY(-20px); opacity: 0; }
        20% { opacity: 1; }
        100% { transform: translateY(80px); opacity: 0; }
      }

      .drop {
        animation: dropAnim 2s infinite;
      }
      .drop.delay-1 {
        animation-delay: 0.5s;
      }<button id="hideBtn" class="px-4 py-2 rounded-lg bg-gray-300 text-black hover:bg-gray-400">Close</button>
      .drop.delay-2 {
        animation-delay: 1s;
      }

      /* Oil drop output */
      @keyframes oilDropAnim {
        0% { transform: translateY(0); opacity: 0; }
        20% { opacity: 1; }
        100% { transform: translateY(80px); opacity: 0; }
      }

      .oil-drop {
        animation: oilDropAnim 2s infinite;
      }
      .oil-drop.delay-1 {
        animation-delay: 0.7s;
      }
      .oil-drop.delay-2 {
        animation-delay: 1.4s;
      }
      </style>
      `,
      allowOutsideClick: false,
      allowEscapeKey: false,
      showConfirmButton: false,
      background: "#fff8f0",
      customClass: {
        popup: "rounded-xl border-2 border-orange-300",
      },
    });
  };

  const handleMakeProduct = async () => {
    const expectedRawQuantity = quantity * packSize;
    const totalRawQty = rawMaterials.reduce(
      (acc, cur) => acc + Number(cur.consumed_quantity),
      0,
    );
    const totalExtQty = externals.reduce(
      (acc, cur) => acc + Number(cur.consumed_quantity),
      0,
    );

    const isRawQuantityMatch = totalRawQty === expectedRawQuantity;
    const isExternalQuantityMatch =
      externals.length === 0 || totalExtQty === quantity;
    const hasAnyMismatch = !isRawQuantityMatch || !isExternalQuantityMatch;

    if (hasAnyMismatch) {
      let mismatchDetails = "";

      if (!isRawQuantityMatch) {
        mismatchDetails += `
          <div class="bg-red-50 border border-red-200 rounded-lg p-3 mb-2">
            <p class="text-sm font-semibold text-red-700 mb-1">Raw Materials Mismatch:</p>
            <p class="text-sm"><strong>Expected:</strong> ${expectedRawQuantity} L</p>
            <p class="text-sm"><strong>Current Total:</strong> ${totalRawQty} L</p>
            <p class="text-sm text-red-600"><strong>Difference:</strong> ${Math.abs(
              expectedRawQuantity - totalRawQty,
            )} L ${
              totalRawQty > expectedRawQuantity ? "(Excess)" : "(Shortage)"
            }</p>
          </div>
        `;
      }

      if (!isExternalQuantityMatch && externals.length > 0) {
        mismatchDetails += `
          <div class="bg-red-50 border border-red-200 rounded-lg p-3 mb-2">
            <p class="text-sm font-semibold text-red-700 mb-1">External Materials Mismatch:</p>
            <p class="text-sm"><strong>Expected:</strong> ${quantity} Pc</p>
            <p class="text-sm"><strong>Current Total:</strong> ${totalExtQty} Pc</p>
            <p class="text-sm text-red-600"><strong>Difference:</strong> ${Math.abs(
              quantity - totalExtQty,
            )} Pc ${totalExtQty > quantity ? "(Excess)" : "(Shortage)"}</p>
          </div>
        `;
      }

      const result = await Swal.fire({
        title: "Quantity Mismatch Detected!",
        html: `
          <div class="text-left">
            <p class="text-gray-700 mb-3">The following materials have quantity mismatches:</p>
            ${mismatchDetails}
            <p class="text-gray-700 font-semibold mt-3">Do you want to submit anyway?</p>
          </div>
        `,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#ea580c",
        cancelButtonColor: "#6b7280",
        confirmButtonText: "Yes, Submit",
        cancelButtonText: "Cancel",
      });

      if (!result.isConfirmed) {
        return;
      }
    }

    const payload = {
      product_id: Number(selectedProduct?.id),
      // supplier_id: Number(supplier.id),
      measurement_unit_id: unit.id,
      produce_quantity: Number(quantity),
      production_cost: Number(totalBalance),
      batch_no: batch,
      produced_at: date,
      manufacture_materials: rawMaterials,
      manufacture_external_materials: externals,
      extra_note: note,
    };

    setLoading(true);
    setError("");

    // Show loading popup
    const loadingPopup = showLoadingPopup();

    try {
      // Add 4 second delay
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const url =
        submitType === "add"
          ? PRODUCT_MANUFACTURE_API
          : `${PRODUCT_MANUFACTURE_API}/${submitId}`;
      const method = submitType === "add" ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await res.json();

      // Close loading popup
      Swal.close();

      if (result?.success) {
        reset();
        Swal.fire({
          title: result.message || "Product made successfully",
          icon: "success",
          background: "#fff8f0", // light orange shade background
          iconColor: "#f97316", // orange shade for icon
          showConfirmButton: false, // we'll use custom buttons instead
          html: `
      <div class="flex gap-3 items-center justify-center">
        <button id="viewBtn" class="px-4 py-2 rounded-lg bg-orange-500 text-white hover:bg-orange-600">View Manufactured</button>
        <button id="createBtn" class="px-4 py-2 rounded-lg bg-orange-400 text-white hover:bg-orange-500">Continue Manufacturing</button>
      </div>
    `,
          didOpen: () => {
            const viewBtn = Swal.getHtmlContainer()?.querySelector("#viewBtn");
            const createBtn =
              Swal.getHtmlContainer()?.querySelector("#createBtn");
            const hideBtn = Swal.getHtmlContainer()?.querySelector("#hideBtn");

            if (viewBtn) {
              viewBtn.addEventListener("click", () => {
                router.push("/make-product/finished-product");
                Swal.close();
              });
            }

            if (createBtn) {
              createBtn.addEventListener("click", () => {
                router.push("/make-product/finished-product/create");
                Swal.close();
              });
            }

            if (hideBtn) {
              hideBtn.addEventListener("click", () => {
                Swal.close();
              });
            }
          },
        });
      } else {
        setError(result.message || "Some error when making product");
      }
    } catch (error) {
      // Close loading popup in case of error
      Swal.close();
      console.log(error);
      setError("An error occurred while processing the request");
    } finally {
      setLoading(false);
      window.dispatchEvent(new Event("refresh-sidebar-counts"));
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg border border-orange-200 p-6 md:p-8">
        {/* Header */}
        <div className="border-b border-orange-200 pb-6 mb-6">
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle className="w-6 h-6 text-orange-600" />
            <h2 className="text-2xl font-bold text-orange-800">
              Final Review & Submission
            </h2>
          </div>
          <p className="text-orange-600">
            Review all manufacturing details before submitting your request
          </p>
        </div>

        {/* Product Info */}
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Package className="w-5 h-5 text-orange-600" />
            <h3 className="text-lg font-semibold text-orange-800">
              Product Information
            </h3>
          </div>

          <div className="bg-white rounded-lg border border-orange-200 p-4 mb-4">
            <h4 className="font-semibold text-orange-900 text-lg mb-3">
              {selectedProduct?.name}
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="flex items-center gap-3">
                <div className="bg-orange-100 p-2 rounded-lg">
                  <Hash className="w-4 h-4 text-orange-600" />
                </div>
                <div>
                  <p className="text-xs font-medium text-orange-600">
                    Buy price
                  </p>
                  <p className="font-semibold text-orange-900">
                    {formatCurrency(selectedProduct.purchase_price)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-orange-100 p-2 rounded-lg">
                  <Hash className="w-4 h-4 text-orange-600" />
                </div>
                <div>
                  <p className="text-xs font-medium text-orange-600">
                    Quantity
                  </p>
                  <p className="font-semibold text-orange-900">
                    {quantity} {unit?.name}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="bg-orange-100 p-2 rounded-lg">
                  <Package className="w-4 h-4 text-orange-600" />
                </div>
                <div>
                  <p className="text-xs font-medium text-orange-600">
                    Batch No.
                  </p>
                  <p className="font-semibold text-orange-900">{batch}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="bg-orange-100 p-2 rounded-lg">
                  <Calendar className="w-4 h-4 text-orange-600" />
                </div>
                <div>
                  <p className="text-xs font-medium text-orange-600">
                    Production Date
                  </p>
                  <p className="font-semibold text-orange-900">
                    {date || "Not specified"}
                  </p>
                </div>
              </div>
            </div>

            {note && (
              <div className="mt-4 pt-4 border-t border-orange-200">
                <div className="flex items-start gap-3">
                  <div className="bg-orange-100 p-2 rounded-lg mt-1">
                    <FileText className="w-4 h-4 text-orange-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-medium text-orange-600 mb-1">
                      Notes
                    </p>
                    <p className="text-sm text-orange-900">{note}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Materials Summary */}
        {mix.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-4">
              <Calculator className="w-5 h-5 text-orange-600" />
              <h3 className="text-lg font-semibold text-orange-800">
                Materials Used ({mix.length} items)
              </h3>
            </div>

            <div className="space-y-3">
              {mix.map((item, index) => (
                <div
                  key={`${item.raw_material_id}-${index}`}
                  className="bg-orange-50 border border-orange-200 rounded-lg p-4"
                >
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                    <div>
                      <p className="text-xs font-medium text-orange-600 mb-1">
                        Material Name
                      </p>
                      <p className="font-semibold text-orange-900 text-sm">
                        {item.raw_material_name}({item.type})
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-orange-600 mb-1">
                        Stock Batch
                      </p>
                      <p className="font-semibold text-orange-900 text-sm">
                        {item.material_stock_batch}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-orange-600 mb-1">
                        Quantity
                      </p>
                      <span className="bg-orange-200 text-orange-800 px-2 py-1 rounded-full text-xs font-medium">
                        {item.consumed_quantity} L
                      </span>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-orange-600 mb-1">
                        Unit Price
                      </p>
                      <span className="bg-orange-200 text-orange-800 px-2 py-1 rounded-full text-xs font-medium">
                        {formatCurrency(item.stock_price)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Cost Summary */}
        <div className="bg-orange-100 border-2 border-orange-300 rounded-lg p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <DollarSign className="w-5 h-5 text-orange-700" />
            <h3 className="text-lg font-semibold text-orange-800">
              Cost Summary
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg border border-orange-200 p-4">
              <p className="text-sm font-medium text-orange-600 mb-2">
                Total Raw Material Quantity
              </p>
              <p className="text-2xl font-bold text-orange-800">
                {totalRawQuantity} L
              </p>
            </div>

            <div className="bg-white rounded-lg border border-orange-200 p-4">
              <p className="text-sm font-medium text-orange-600 mb-2">
                Total Raw Material Production Cost
              </p>
              <p className="text-2xl font-bold text-orange-800">
                {formatCurrency(totalMaterialBalance.toFixed(2))}
              </p>
            </div>
            <div className="bg-white rounded-lg border border-orange-200 p-4">
              <p className="text-sm font-medium text-orange-600 mb-2">
                Total External Quantity
              </p>
              <p className="text-2xl font-bold text-orange-800">
                {totalExternalQuantity} Pc
              </p>
            </div>
            <div className="bg-white rounded-lg border border-orange-200 p-4">
              <p className="text-sm font-medium text-orange-600 mb-2">
                Total External Production Cost
              </p>
              <p className="text-2xl font-bold text-orange-800">
                {formatCurrency(totalExternalBalance.toFixed(2))}
              </p>
            </div>
            {/* <div className="bg-white rounded-lg border border-orange-200 p-4">
              <p className="text-sm font-medium text-orange-600 mb-2">
                Total Material Quantity
              </p>
              <p className="text-2xl font-bold text-orange-800">
                {totalQuantity} L
              </p>
            </div> */}
            <div className="bg-white rounded-lg border border-orange-200 p-4">
              <p className="text-sm font-medium text-orange-600 mb-2">
                Unit Price
              </p>
              <p className="text-2xl font-bold text-orange-800">
                {formatCurrency((totalBalance / produceQuantity).toFixed(2))}
              </p>
            </div>
            <div className="bg-white rounded-lg border border-orange-200 p-4">
              <p className="text-sm font-medium text-orange-600 mb-2">
                Total Production Cost
              </p>
              <p className="text-2xl font-bold text-orange-800">
                {formatCurrency(totalBalance.toFixed(2))}
              </p>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-red-800">Error</p>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row justify-between gap-4 pt-6 border-t border-orange-200">
          <button
            onClick={() => setStep((prev) => prev - 1)}
            className="flex items-center justify-center gap-2 bg-orange-200 hover:bg-orange-300 text-orange-800 font-medium py-3 px-6 rounded-lg transition-colors duration-200"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous Step
          </button>

          <button
            disabled={loading}
            onClick={handleMakeProduct}
            className="flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-medium py-3 px-8 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Processing...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                {submitType === "add"
                  ? "Submit Manufacturing Request"
                  : "Update Manufacturing Request"}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Calculation;
