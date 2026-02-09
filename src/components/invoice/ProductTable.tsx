import { ImageIcon, Package, Search, Eye, Plus } from "lucide-react";
import React, { Dispatch, SetStateAction, useState } from "react";
import CustomSelect from "../shared/custom/CustomSelect";
import { useInfiniteInventoryCategory } from "@/hooks/useInfiniteInventoryCategory";
import { useInfiniteInventoryColor } from "@/hooks/useInfiniteInventoryColor";
import { useInfiniteBrand } from "@/hooks/useInfiniteBrand";
import { Product, useProducts } from "@/hooks/inventory/useProducts";
import { InvoiceItem } from "@/app/(dashboard)/invoice/page";
import useCheckPermission from "@/hooks/useCheckPermission";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
} from "@/components/ui/alert-dialog";
import { formatCurrency } from "@/lib/fotmatCurrency";
import CustomPagination from "../shared/custom/CustomPagination";
import StockSelectionModal from "./StockSelectionModal";
import { IStock } from "@/hooks/inventory/useStokes";
import CustomBasicSelect from "../shared/custom/CustomBasicSelect";

const ProductTable = ({
  setQuantity,
  invoiceItems,
  addToInvoice,
  products,
  filters,
  page,
  perPage,
  productLoading,
  setFilters,
  setPage,
  total,
}: {
  setQuantity: Dispatch<SetStateAction<number>>;
  invoiceItems: InvoiceItem[];
  addToInvoice: (product: Product, stock: IStock, quantity: number) => void;
  products: Product[] | null;
  productLoading: boolean;
  filters: any;
  setFilters: any;
  page: number;
  setPage: Dispatch<SetStateAction<number>>;
  perPage: number;
  total: number;
}) => {
  const { checkAccess } = useCheckPermission();
  const listProducts = checkAccess("product.list");
  const listCategory = checkAccess("category.list");
  const listColor = checkAccess("color.list");
  const listBrand = checkAccess("brand.list");

  // const {
  // loading: productLoading,
  // data: products,
  // filters,
  // setFilters,
  // page,
  // setPage,
  // perPage,
  // total,
  // } = useProducts({ hasPermission: listProducts });
  const {
    categories: category,
    loading: categoryLoading1,
    hasMore: hasMoreCategory,
    loadMore: loadMoreCategory,
  } = useInfiniteInventoryCategory({ hasPermission: listCategory });
  const {
    color,
    loading: colorLoading1,
    hasMore: hasMoreColor,
    loadMore: loadMoreColor,
  } = useInfiniteInventoryColor({ hasPermission: listColor });
  const {
    brands,
    loading: brandLoading1,
    hasMore: hasMoreBrand,
    loadMore: loadMoreBrand,
  } = useInfiniteBrand({ hasPermission: listBrand });

  const [viewProduct, setViewProduct] = useState<Product | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const handleAddClick = (product: Product) => {
    setQuantity(1);
    setSelectedProduct(product);
  };

  const isProductInInvoice = (productId: number) => {
    return invoiceItems.some((item) => item.id === productId);
  };

  return (
    <div className="xl:col-span-2 print:hidden h-full">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 h-full flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-gray-100 bg-gray-50">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-orange-500 rounded-xl flex items-center justify-center shadow-sm">
                <Package className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">Products</h2>
                <p className="text-sm text-gray-600 mt-0.5">
                  Select items to add
                </p>
              </div>
            </div>
            <div className="bg-orange-50 px-4 py-2 rounded-lg border border-orange-100">
              <span className="text-orange-600 font-bold text-sm">
                {total || 0} items
              </span>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="px-4 sm:px-6 py-4 border-b border-gray-100 space-y-3 bg-white">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search products..."
              value={filters.name || ""}
              onChange={(e) => setFilters({ ...filters, name: e.target.value })}
              className="pl-10 pr-4 py-2.5 w-full border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
            />
          </div>

          {/* Filters Row */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <CustomSelect
              label="Category"
              options={[
                { label: "All Categories", value: "-1" },
                ...category.map((p) => ({
                  label: p.name,
                  value: String(p.id),
                })),
              ]}
              value={String(filters.category_id)}
              onChange={(value) =>
                setFilters({ ...filters, category_id: Number(value) })
              }
              placeholder="Category"
              onLoadMore={loadMoreCategory}
              hasMore={hasMoreCategory}
              loading={categoryLoading1}
            />

            <CustomSelect
              label="Colors"
              options={[
                { label: "All Colors", value: "-1" },
                ...color.map((p) => ({
                  label: p.name,
                  value: String(p.id),
                })),
              ]}
              value={String(filters.color_id)}
              onChange={(value) =>
                setFilters({ ...filters, color_id: Number(value) })
              }
              placeholder="Color"
              onLoadMore={loadMoreColor}
              hasMore={hasMoreColor}
              loading={colorLoading1}
            />

            <CustomSelect
              label="Brands"
              options={[
                { label: "All Brands", value: "-1" },
                ...brands.map((p) => ({
                  label: p.name,
                  value: String(p.id),
                })),
              ]}
              value={String(filters.brand_id)}
              onChange={(value) =>
                setFilters({ ...filters, brand_id: Number(value) })
              }
              placeholder="Brand"
              onLoadMore={loadMoreBrand}
              hasMore={hasMoreBrand}
              loading={brandLoading1}
            />
            <CustomBasicSelect
              data={[
                { label: "All", value: "-1" },
                { label: "Monograde", value: "monograde" },
                { label: "Multigrade", value: "multigrade" },

              ]}
              value={filters.product_grade}
              onChange={(value) => {
                if (value === "-1") {
                  setFilters({ ...filters, product_grade: "" })
                } else {
                  setFilters({ ...filters, product_grade: value })
                }
              }
              }
              placeholder="Product Grade"
              label="Product Grade"
            />
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-gray-50">
          {productLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="bg-white border border-gray-200 rounded-xl overflow-hidden animate-pulse"
                >
                  <div className="w-full h-36 bg-gray-200" />
                  <div className="p-3 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="flex justify-between items-center mt-3">
                      <div className="h-5 bg-gray-200 rounded w-1/3"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                      <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {products?.map((product) => (
                <div
                  key={product.id}
                  className={`relative bg-white border rounded-xl overflow-hidden hover:shadow-lg transition-all duration-200 ${isProductInInvoice(product.id)
                    ? "border-orange-500 ring-2 ring-orange-100 shadow-md"
                    : "border-gray-200 hover:border-orange-200"
                    }`}
                >
                  {isProductInInvoice(product.id) && (
                    <div className="absolute top-3 left-3 bg-orange-500 text-white text-xs font-bold px-2.5 py-1 rounded-md z-10 shadow-sm">
                      Added ✓
                    </div>
                  )}

                  {/* Product Image */}
                  <div className="relative w-full h-36 bg-gray-50 flex items-center justify-center overflow-hidden">
                    {product.image ? (
                      <img
                        src={
                          typeof product.image === "string"
                            ? product.image
                            : URL.createObjectURL(product.image)
                        }
                        alt={product.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                      />
                    ) : (
                      <div className="text-gray-300 flex flex-col items-center">
                        <ImageIcon className="h-12 w-12 mb-2" />
                        <span className="text-xs">No Image</span>
                      </div>
                    )}
                  </div>

                  {/* Product Info */}
                  <div className="p-3">
                    <h3 className="font-bold text-sm text-gray-900 truncate">
                      {product.name}
                    </h3>
                    <h3 className="text-sm text-gray-900 truncate mb-1 capitalize">
                      {product.product_grade}(Q: {" "}{product.stock_available_quantity})
                    </h3>

                    <div className="flex items-center justify-between mb-1">
                      <span className="text-lg font-bold text-orange-600">
                        {formatCurrency(product.selling_price)}
                      </span>
                      {/* <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                        Quantity: {product.stock_available_quantity}
                      </span> */}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => setViewProduct(product)}
                        className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg text-xs font-semibold hover:bg-gray-200 transition-colors flex items-center justify-center gap-1.5"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </button>
                      <button
                        onClick={() => handleAddClick(product)}
                        className="flex-1 bg-orange-500 text-white py-2 rounded-lg text-xs font-semibold hover:bg-orange-600 transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          <CustomPagination
            page={page}
            setPage={setPage}
            totalPages={Math.ceil(total / perPage)}
            totalData={total}
          />
        </div>
      </div>

      {/* View Product Dialog */}
      <AlertDialog
        open={!!viewProduct}
        onOpenChange={() => setViewProduct(null)}
      >
        <AlertDialogContent className="max-w-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-bold">
              Product Details
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-4 mt-4">
                {viewProduct && (
                  <>
                    <div className="flex gap-6">
                      <div className="w-40 h-40 rounded-xl overflow-hidden bg-gray-100 flex items-center justify-center flex-shrink-0 border border-gray-200">
                        {viewProduct.image ? (
                          <img
                            src={
                              typeof viewProduct.image === "string"
                                ? viewProduct.image
                                : URL.createObjectURL(viewProduct.image)
                            }
                            alt={viewProduct.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="h-16 w-16 text-gray-300" />
                        )}
                      </div>
                      <div className="flex-1 space-y-3">
                        <div>
                          <h3 className="text-lg font-bold text-gray-900">
                            {viewProduct.name}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">
                            {viewProduct.description}
                          </p>
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div>
                            <span className="text-gray-500">SKU:</span>
                            <p className="font-semibold text-gray-900">
                              {viewProduct.sku}
                            </p>
                          </div>
                          <div>
                            <span className="text-gray-500">Category:</span>
                            <p className="font-semibold text-gray-900">
                              {viewProduct.category?.name || "N/A"}
                            </p>
                          </div>
                          <div>
                            <span className="text-gray-500">Price:</span>
                            <p className="font-bold text-orange-600 text-base">
                              {formatCurrency(viewProduct.selling_price)}
                            </p>
                          </div>
                          <div>
                            <span className="text-gray-500">Tax:</span>
                            <p className="font-semibold text-gray-900">
                              {viewProduct.tax_percent}% ({viewProduct.tax_type}
                              )
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-3 mt-6">
                      <button
                        onClick={() => {
                          handleAddClick(viewProduct);
                          setViewProduct(null);
                        }}
                        className="flex-1 bg-orange-500 text-white py-3 rounded-lg hover:bg-orange-600 transition-colors font-semibold"
                      >
                        Add to Invoice
                      </button>
                      <button
                        onClick={() => setViewProduct(null)}
                        className="px-6 bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300 transition-colors font-semibold"
                      >
                        Close
                      </button>
                    </div>
                  </>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
        </AlertDialogContent>
      </AlertDialog>

      {/* Stock Selection Modal */}
      {selectedProduct && (
        <StockSelectionModal
          invoiceItems={invoiceItems}
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToInvoice={addToInvoice}
        />
      )}
    </div>
  );
};

export default ProductTable;
