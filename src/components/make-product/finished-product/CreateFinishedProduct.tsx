"use client";
import React, { useEffect, useState } from "react";
import { Calendar, Search } from "lucide-react";
import CustomSelect from "@/components/shared/custom/CustomSelect";
import { useInfiniteUnit } from "@/hooks/useInfiniteUnit";
import { useInfiniteSuppliers } from "@/hooks/useInfiniteSuppliers";
import RawMaterialForm from "./RawMaterialForm";
import ExternalForm from "./ExternalForm";
import Calculation from "./Calculation";
import { Product, useProducts } from "@/hooks/inventory/useProducts";
import CustomPagination from "@/components/shared/custom/CustomPagination";
import useCheckPermission from "@/hooks/useCheckPermission";
import { useInfiniteInventoryColor } from "@/hooks/useInfiniteInventoryColor";
import { generateInvoiceNumber, toYMD } from "@/lib/utils";
import { formatCurrency } from "@/lib/fotmatCurrency";
import CustomBasicSelect from "@/components/shared/custom/CustomBasicSelect";
import CustomInput from "@/components/shared/custom/CustomInput";
import { Textarea } from "@/components/ui/textarea";
import Link from "next/link";

// Update RawMaterial interface
export interface RawMaterial {
  raw_material_id: number;
  raw_material_name: string;
  material_stock_id: number;
  material_stock_batch?: string;
  consumed_quantity: number;
  stock_price: string;
  type: string;
}

export interface External {
  raw_material_id: number;
  raw_material_name: string;
  material_stock_id: number;
  material_stock_batch?: string;
  consumed_quantity: number;
  stock_price: string;
  type: string;
}

const CreateFinishedProduct: React.FC = () => {
  const [step, setStep] = useState(1);
  const { checkAccess } = useCheckPermission();
  const listProducts = checkAccess("product.list");
  const listUnit = checkAccess("measurement-unit.list");
  // const listSupplier = checkAccess("supplier.list");
  const {
    data: products,
    total,
    perPage,
    loading,
    setLoading,
    filters,
    setFilters,
    page,
    setPage,
  } = useProducts({ hasPermission: listProducts });

  const {
    units,
    loadMore: loadMoreUnit,
    hasMore: hasMoreUnits,
    loading: unitLoading,
  } = useInfiniteUnit({ hasPermission: listUnit });
  const {
    color,
    loadMore: loadMoreColor,
    hasMore: hasMoreColors,
    loading: colorLoading,
  } = useInfiniteInventoryColor({ hasPermission: listUnit });

  // const {
  //   suppliers,
  //   loadMore: loadMoreSupplier,
  //   hasMore: hasMoreSuppliers,
  //   loading: supplierLoading,
  // } = useInfiniteSuppliers({ hasPermission: listSupplier });

  const [selectedFinishedProduct, setSelectedFinishedProduct] =
    useState<Product | null>(null);
  const today = toYMD(new Date());
  const [unit, setUnit] = useState<{ name: string; id: string } | null>(null);
  const [selectedColor, setSelectedColor] = useState<{
    name: string;
    id: string;
  } | null>(null);
  const [batch, setBatch] = useState<string>(generateInvoiceNumber("batch"));
  const [itemQuantity, setItemQuantity] = useState<string>("");
  const [extraNote, setExtraNote] = useState<string>("");
  const [supplier, setSupplier] = useState<{ name: string; id: string } | null>(
    null
  );
  const [date, setDate] = useState(today);

  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>([]);
  const [externals, setExternals] = useState<External[]>([]);

  useEffect(() => {
    if (selectedFinishedProduct && selectedFinishedProduct.id) {
      if (selectedFinishedProduct.measurementUnit) {
        setUnit({
          name: selectedFinishedProduct.measurementUnit.name,
          id: selectedFinishedProduct.measurementUnit.id.toString(),
        });
      }
      if (selectedFinishedProduct.color) {
        setSelectedColor({
          name: selectedFinishedProduct.color.name,
          id: selectedFinishedProduct.color.id.toString(),
        });
      }
    }
  }, [selectedFinishedProduct]);

  const disableStep1 =
    !selectedFinishedProduct ||
    !unit ||
    !itemQuantity ||
    !batch ||
    !date ||
    isNaN(Number(itemQuantity)) ||
    Number(selectedFinishedProduct.pack_size) <= 0;
  const reset = () => {
    setStep(1);
    setSelectedFinishedProduct(null);
    setUnit(null);
    setBatch(generateInvoiceNumber("batch"));
    setItemQuantity("");
    setExtraNote("");
    setDate(today);
    setRawMaterials([]);
    setExternals([]);
  };

  return (
    <div className="min-h-screen">
      <div className={`${step === 1 ? "max-w-full" : "max-w-full"} mx-auto`}>
        {/* STEP 1 */}
        {step === 1 && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6 max-h-[calc(100vh-150px)] overflow-y-auto overflow-x-hidden">
            <div className="mb-1">
              <h1 className="text-2xl md:text-3xl font-bold text-orange-800 mb-2">
                Create Finished Product
              </h1>
            </div>
            <div className="flex  max-w-lg mb-3 gap-2">
              <div className="">
                <CustomInput
                  value={filters.name}
                  onChange={(e) =>
                    setFilters({ ...filters, name: e.target.value })
                  }
                  placeholder="Search Product"
                />
              </div>
              <div>
                <CustomBasicSelect
                  data={[
                    { label: "All", value: "-1" },
                    { label: "Monograde", value: "monograde" },
                    { label: "Multigrade", value: "multigrade" },
                  ]}
                  value={filters.product_grade}
                  onChange={(value) => {
                    if (value === "-1") {
                      setFilters({ ...filters, product_grade: "" });
                    } else {
                      setFilters({ ...filters, product_grade: value });
                    }
                  }}
                  placeholder="Product Grade"
                  className="py-5"
                />
              </div>
            </div>

            {loading || products === null ? (
              <div className="flex items-center justify-center py-20">
                <div className="flex flex-col items-center">
                  <svg
                    className="animate-spin h-8 w-8 text-orange-500 mb-3"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                    />
                  </svg>
                  <p className="text-orange-600 font-medium">
                    Loading products...
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col lg:flex-row gap-8">
                {/* Left Side - Products Grid */}
                <div className="w-full lg:w-1/2 space-y-4">
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                    {products.map((product) => {
                      return (
                        <div
                          key={product.id}
                          onClick={() => setSelectedFinishedProduct(product)}
                          className={`rounded-lg border cursor-pointer transition-all duration-200 p-4 ${
                            selectedFinishedProduct?.id === product.id
                              ? "border-orange-500 bg-orange-50 shadow-md"
                              : "border-orange-200 bg-white hover:border-orange-400 hover:shadow-sm"
                          }`}
                        >
                          <div className="mb-3 flex justify-between">
                            <h3 className="font-semibold text-base text-orange-900 truncate">
                              {product.name}
                            </h3>
                            <p className="text-xs text-orange-700 flex">
                              <span className="font-medium">Grade:</span>{" "}
                              <span className="capitalize">
                                {product.product_grade}
                              </span>
                            </p>
                          </div>

                          {product.image ? (
                            <div className="flex items-start gap-3">
                              <div
                                style={{
                                  backgroundImage: `url(${product.image})`,
                                }}
                                className="w-20 h-16 bg-cover bg-center rounded border border-orange-100 flex-shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-xs bg-orange-200 text-orange-800 px-2 py-1 rounded-full font-medium">
                                    {product.serial_number}
                                  </span>
                                  <span className="text-sm font-semibold text-orange-700">
                                    {formatCurrency(product.selling_price)}
                                  </span>
                                </div>

                                <div className="space-y-1">
                                  <div className="flex justify-between">
                                    <p className="text-xs text-orange-700">
                                      <span className="font-medium">
                                        Category:
                                      </span>{" "}
                                      {product?.category?.name || "N/A"}
                                    </p>
                                    <p className="text-xs text-orange-700">
                                      <span className="font-medium">
                                        Pack Size:
                                      </span>{" "}
                                      {product.pack_size || "--"}
                                    </p>
                                  </div>
                                  <div className="flex justify-between">
                                    <p className="text-xs text-orange-700">
                                      <span className="font-medium">
                                        Color:
                                      </span>{" "}
                                      {product?.color?.name || "N/A"}
                                    </p>
                                    <p className="text-xs text-orange-700">
                                      <span className="font-medium">Unit:</span>{" "}
                                      {product?.measurementUnit?.name}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-start gap-3">
                              <div className="w-20 h-16 bg-orange-100 flex items-center justify-center rounded border border-orange-200 flex-shrink-0">
                                <span className="text-xs text-orange-600 text-center">
                                  No Image
                                </span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-xs bg-orange-200 text-orange-800 px-2 py-1 rounded-full font-medium">
                                    {product.serial_number}
                                  </span>
                                  <span className="text-sm font-semibold text-orange-700">
                                    {formatCurrency(product.selling_price)}
                                  </span>
                                </div>

                                <div className="space-y-1">
                                  <div className="flex justify-between">
                                    <p className="text-xs text-orange-700">
                                      <span className="font-medium">
                                        Category:
                                      </span>{" "}
                                      {product?.category?.name || "N/A"}
                                    </p>
                                    <p className="text-xs text-orange-700">
                                      <span className="font-medium">
                                        Pack Size:
                                      </span>{" "}
                                      {product.pack_size || "--"} Liter
                                    </p>
                                  </div>
                                  <div className="flex justify-between">
                                    <p className="text-xs text-orange-700">
                                      <span className="font-medium">
                                        Color:
                                      </span>{" "}
                                      {product.color.name}
                                    </p>
                                    <p className="text-xs text-orange-700">
                                      <span className="font-medium">Unit:</span>{" "}
                                      {product?.measurementUnit?.name}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <CustomPagination
                    page={page}
                    setPage={setPage}
                    totalPages={Math.ceil(total / perPage)}
                    totalData={total}
                  />
                </div>

                {/* Right Side - Details Form */}
                <div
                  className={`w-full lg:w-1/2 rounded-xl shadow-lg p-6 bg-white border-2 border-orange-200 lg:sticky lg:top-4 h-fit transition-all duration-500 ${
                    selectedFinishedProduct
                      ? "translate-x-0 opacity-100"
                      : "translate-x-10 opacity-0 pointer-events-none"
                  }`}
                >
                  {selectedFinishedProduct && (
                    <>
                      <div className="mb-6">
                        <h2 className="text-xl font-bold text-orange-800 mb-1">
                          Configure Manufacturing
                        </h2>
                        <p className="text-sm text-orange-600">
                          for {selectedFinishedProduct.name}
                        </p>
                      </div>

                      <div className="space-y-5">
                        {/* Measurement Unit */}
                        <div>
                          <label className="block text-sm font-medium text-orange-800 mb-2">
                            Measurement Unit *
                          </label>
                          <CustomSelect
                            onChange={(e) => {
                              const getUnit = units.find(
                                (item) => String(item.id) === e
                              );
                              setUnit({
                                name: getUnit?.name || "",
                                id: String(e),
                              });
                            }}
                            options={units.map((item) => ({
                              label: item.name,
                              value: String(item.id),
                            }))}
                            value={unit?.id ? unit?.id : ""}
                            hasMore={hasMoreUnits}
                            loading={unitLoading}
                            onLoadMore={loadMoreUnit}
                            className="py-5"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-orange-800 mb-2">
                            Color *
                          </label>
                          <CustomSelect
                            onChange={(e) => {
                              const getColor = color.find(
                                (item) => String(item.id) === e
                              );
                              setUnit({
                                name: getColor?.name || "",
                                id: String(e),
                              });
                            }}
                            options={color.map((item) => ({
                              label: item.name,
                              value: String(item.id),
                            }))}
                            value={selectedColor?.id ? selectedColor?.id : ""}
                            hasMore={hasMoreColors}
                            loading={colorLoading}
                            onLoadMore={loadMoreColor}
                            className="py-5"
                          />
                        </div>

                        {/* Supplier */}
                        {/* <div>
                          <label className="block text-sm font-medium text-orange-800 mb-2">
                            Supplier *
                          </label>
                          <CustomSelect
                            onChange={(e) => {
                              const getSupplier = suppliers.find(
                                (item) => String(item.id) === e
                              );
                              setSupplier({
                                name: getSupplier?.name || "",
                                id: String(getSupplier?.id || ""),
                              });
                            }}
                            options={suppliers.map((item) => ({
                              label: item.name,
                              value: String(item.id),
                            }))}
                            value={supplier?.id ? supplier.id : ""}
                            hasMore={hasMoreSuppliers}
                            onLoadMore={loadMoreSupplier}
                            loading={supplierLoading}
                          />
                        </div> */}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {/* Pack Size */}
                          <div>
                            <CustomInput
                              type="number"
                              disabled
                              value={
                                selectedFinishedProduct.pack_size.toString() ||
                                ""
                              }
                              onChange={(e) => {
                                const num = parseInt(e.target.value);
                                setItemQuantity(num.toString());
                              }}
                              placeholder="Enter quantity"
                              label="Pack Size (in Liter)"
                            />
                            {Number(selectedFinishedProduct.pack_size) <= 0 && (
                              <Link
                                className="text-sm text-blue-500"
                                href={
                                  "/inventory/warehouse/" +
                                  selectedFinishedProduct.id
                                }
                              >
                                Please update packsize from here
                              </Link>
                            )}
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {/* Quantity */}
                          <div>
                            <CustomInput
                              type="number"
                              value={itemQuantity}
                              onChange={(e) => {
                                const num = parseInt(e.target.value);
                                setItemQuantity(num.toString());
                              }}
                              placeholder="Enter quantity"
                              label="Quantity"
                            />
                          </div>

                          {/* Batch */}
                          <div>
                            <CustomInput
                              type="text"
                              value={batch}
                              onChange={(e) => setBatch(e.target.value)}
                              placeholder="Enter batch no"
                              label="Batch"
                            />
                          </div>
                        </div>

                        {/* Date */}
                        <div>
                          <CustomInput
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            placeholder="Enter production date"
                            label="Production Date"
                          />
                        </div>

                        {/* Extra Note */}
                        <div>
                          <label className="block text-sm font-medium text-orange-800 mb-2">
                            Extra Notes
                          </label>
                          <Textarea
                            value={extraNote}
                            onChange={(e) => setExtraNote(e.target.value)}
                            placeholder="Add extra notes if needed"
                            rows={3}
                            className="w-full p-3 border-2 border-orange-200 rounded-lg focus:ring-2 focus:ring-orange-300 focus:border-orange-500 outline-none resize-none transition-colors"
                          />
                        </div>

                        <div className="pt-4 border-t border-orange-200">
                          <button
                            disabled={disableStep1}
                            onClick={() => setStep((prev) => prev + 1)}
                            className="w-full bg-orange-600 hover:bg-orange-700 text-white font-medium py-3 px-8 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-orange-600"
                          >
                            Next: Add Raw Materials
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {step === 2 && selectedFinishedProduct && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
            <RawMaterialForm
              rawMaterials={rawMaterials}
              setRawMaterials={setRawMaterials}
              setStep={setStep}
              quantity={Number(itemQuantity)}
              packSize={Number(selectedFinishedProduct.pack_size)}
            />
          </div>
        )}

        {step === 3 && selectedFinishedProduct && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
            <ExternalForm
              externals={externals}
              setExternals={setExternals}
              setStep={setStep}
              quantity={Number(itemQuantity)}
              packSize={Number(selectedFinishedProduct.pack_size)}
            />
          </div>
        )}

        {step === 4 && selectedFinishedProduct && (
          <div>
            <Calculation
              externals={externals}
              rawMaterials={rawMaterials}
              selectedProduct={selectedFinishedProduct}
              quantity={Number(itemQuantity)}
              batch={batch}
              date={date}
              note={extraNote}
              unit={unit!}
              setStep={setStep}
              step={step}
              supplier={supplier!}
              reset={reset}
              produceQuantity={Number(itemQuantity)}
              packSize={Number(selectedFinishedProduct.pack_size)}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default CreateFinishedProduct;
