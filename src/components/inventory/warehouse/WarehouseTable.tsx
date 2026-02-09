"use client";

import React from "react";
import { useState } from "react";
import { Image } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { PRODUCTS_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import CustomPagination from "@/components/shared/custom/CustomPagination";
import { formatCurrency } from "@/lib/fotmatCurrency";
import { Product, useProducts } from "@/hooks/inventory/useProducts";
import { useInfiniteInventoryCategory } from "@/hooks/useInfiniteInventoryCategory";
import { useInfiniteInventoryColor } from "@/hooks/useInfiniteInventoryColor";
import CustomSelect from "@/components/shared/custom/CustomSelect";
import { useInfiniteBrand } from "@/hooks/useInfiniteBrand";
import AddProduct from "./AddProduct";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "@/components/auth/Unauthorized";
import CustomActionDropdown from "@/components/shared/custom/CustomActionDropdown";
import CustomInput from "@/components/shared/custom/CustomInput";
const WarehouseTable = () => {
  const router = useRouter();
  const { checkAccess } = useCheckPermission();
  const editProducts = checkAccess("product.update");
  const viewProduct = checkAccess("product.view");
  const listProducts = checkAccess("product.list");
  const addProducts = checkAccess("product.create");
  const deleteProducts = checkAccess("product.delete");
  const viewCategory = checkAccess("category.list");
  const viewColor = checkAccess("color.list");
  const viewBrand = checkAccess("brand.list");
  const { user } = useSelector((state: RootState) => state.user)
  const {
    categories: category,
    loading: categoryLoading1,
    hasMore: hasMoreCategory,
    loadMore: loadMoreCategory,
    setSearch: setCategorySearch,
  } = useInfiniteInventoryCategory({ hasPermission: viewCategory });
  const {
    color,
    loading: colorLoading1,
    hasMore: hasMoreColor,
    loadMore: loadMoreColor,
    setSearch: setColorSearch,
  } = useInfiniteInventoryColor({ hasPermission: viewColor });
  const {
    brands,
    loading: brandLoading1,
    hasMore: hasMoreBrand,
    loadMore: loadMoreBrand,
    setSearch: setBrandSearch,
  } = useInfiniteBrand({ hasPermission: viewBrand });
  const {
    loading,
    data: products,
    total: totalData,
    setData: setProducts,
    handleDelete,
    perPage,
    filters,
    setFilters,
    page,
    setPage,
  } = useProducts({ hasPermission: listProducts });

  const handleView = (id: number) => {
    router.push(`/inventory/warehouse/${id}`);
  };

  return (
    <div className=" bg-amber-50/30 p-3 md:p-6 rounded-2xl  border border-orange-100">
      {/* Header Section with Filters (match SalesHistory) */}
      {(listProducts || addProducts) && (
        <div className="mb-8 md:bg-white/70 backdrop-blur-sm rounded-xl md:p-6 md:shadow-lg md:border border-orange-100">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            {listProducts && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <div className="relative">
                    <CustomInput
                      label="Search Product"
                      // value={query}
                      value={filters.name}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      // onChange={handleChange}
                      placeholder="Enter product name..."
                      className="!py-1"
                    />
                  </div>
                </div>

                {/* Categories */}
                {viewCategory && (
                  <div className="space-y-2">
                    <CustomSelect
                      label="Category"
                      className="!py-1.5"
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
                      placeholder="Search category"
                      onLoadMore={loadMoreCategory}
                      hasMore={hasMoreCategory}
                      loading={categoryLoading1}
                      minSearchLength={2}
                      onSearchChange={setCategorySearch}
                    />
                  </div>
                )}
                {/* Colors */}
                {viewColor && (
                  <div className="space-y-2">
                    <CustomSelect
                      label="Colors"
                      className="!py-1.5"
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
                      minSearchLength={2}
                      placeholder="Search color"
                      onLoadMore={loadMoreColor}
                      hasMore={hasMoreColor}
                      loading={colorLoading1}
                      onSearchChange={setColorSearch}
                    />
                  </div>
                )}
                {/* Brands */}
                {viewBrand && (
                  <div className="space-y-2">
                    <CustomSelect
                      label="Brands"
                      className="!py-2.5"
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
                      placeholder="Search brand"
                      onLoadMore={loadMoreBrand}
                      hasMore={hasMoreBrand}
                      loading={brandLoading1}
                      onSearchChange={setBrandSearch}
                    />
                  </div>
                )}
              </div>
            )}
            {addProducts && (
              <div className="flex items-center gap-3">
                <AddProduct setProducts={setProducts} />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Table Container (match SalesHistory) */}
      {listProducts ? (
        <div className="bg-white rounded-xl shadow-lg border border-orange-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="bg-orange-600 text-white">
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                    Image
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                    Product Name
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                    Details
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                    Barcode
                  </th>
                  {editProducts && (
                    <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                      Status
                    </th>
                  )}
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                    Stock
                  </th>

                  <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                    Price
                  </th>
                  {(editProducts || deleteProducts || viewProduct) && (
                    <th className="px-6 py-4 text-center text-sm font-bold uppercase tracking-wider">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-100">
                {loading || products === null ? (
                  <tr>
                    <td colSpan={10} className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center">
                        <svg
                          className="h-16 w-16 text-orange-300 mb-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1}
                            d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.47-.881-6.08-2.33"
                          />
                        </svg>
                        <p className="text-xl font-semibold text-orange-600">
                          Loading...
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : products.length > 0 ? (
                  products.map((row, index) => {
                    const p = row;
                    const isEven = index % 2 === 0;
                    return (
                      <tr
                        key={row.id}
                        className={`transition-all hover:bg-amber-50/50 ${isEven ? "bg-orange-25/30" : "bg-white"
                          }`}
                      >
                        <td className="px-6 py-4">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          {row.image === null ? (
                            <div>
                              <Image size={36} />
                            </div>
                          ) : (
                            <img
                              src={row.image}
                              alt={p.name}
                              className="h-10 w-10 rounded object-cover border border-gray-200 bg-gray-100"
                            />
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm font-semibold text-gray-900">
                            {p.name}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <div className="space-y-1 text-sm">
                            <p className="text-orange-800">
                              <span className="font-semibold text-orange-600">
                                Category:
                              </span>{" "}
                              {p?.category?.name || "N/A"}
                            </p>
                            <p className="text-orange-800">
                              <span className="font-semibold text-orange-600">
                                Color:
                              </span>{" "}
                              {p?.color?.name || "N/A"}
                            </p>
                            <p className="text-orange-800">
                              <span className="font-semibold text-orange-600">
                                Brand:
                              </span>{" "}
                              {p?.brand?.name || "N/A"}
                            </p>
                            <p className="text-orange-800">
                              <span className="font-semibold text-orange-600">
                                Grade:
                              </span>{" "}
                              <span
                                className={`px-2 py-0.5 rounded-full text-xs font-bold uppercase
          ${p.product_grade === "monograde"
                                    ? "bg-orange-100 text-orange-700 border border-orange-300"
                                    : p.product_grade === "multigrade"
                                      ? "bg-orange-200 text-orange-800 border border-orange-400"
                                      : "bg-orange-300 text-orange-900 border border-orange-500"
                                  }`}
                              >
                                {p.product_grade}
                              </span>
                            </p>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <ShowBarcode row={row} />
                        </td>
                        {editProducts && (
                          <td className="px-6 py-4">
                            {<UpdateProductStatus row={p} />}
                          </td>
                        )}
                        <td className="px-6 py-4">
                          {Number(p.stock_available_quantity) <= (Number(p.stock_warning_qty) || 0) ? (
                            <span className="inline-flex items-center rounded-full bg-red-500 px-4 py-2 text-sm font-bold text-white shadow-lg">
                              {p.stock_available_quantity}
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full  px-4 py-2 text-sm font-bold ">
                              {p.stock_available_quantity}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          {/* Price styled like SalesHistory due badge */}
                          <div className="flex flex-col gap-2">
                            <span className="inline-flex items-center rounded-full bg-orange-500 px-4 py-2 text-sm font-bold text-white shadow-lg">
                              {formatCurrency(p.selling_price)}
                            </span>
                            {user && user.user_type === "admin" && <span className="inline-flex items-center rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-800">
                              Buy: {formatCurrency(p.purchase_price)}
                            </span>}
                          </div>
                        </td>
                        {(editProducts || viewProduct || deleteProducts) && (
                          <td className="px-6 py-4 text-center">
                            <CustomActionDropdown
                              // canDelete={deleteProducts}
                              // handleDelete={() => handleDelete(row.id)}
                              canView={viewProduct}
                              handleView={() => handleView(row.id)}
                              canEdit={editProducts}
                              handleEdit={() => handleView(row.id)}
                            />
                          </td>
                        )}
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={10} className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center">
                        <svg
                          className="h-16 w-16 text-orange-300 mb-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1}
                            d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.47-.881-6.08-2.33"
                          />
                        </svg>
                        <p className="text-xl font-semibold text-orange-600">
                          No data found
                        </p>
                        <p className="text-sm text-orange-500 mt-1">
                          Try adjusting your search filters
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <Unauthorized requiredPermission="product.list" />
      )}

      <CustomPagination
        totalPages={Math.ceil(totalData / perPage)}
        page={page}
        setPage={setPage}
        totalData={totalData}
      />
    </div>
  );
};

export default WarehouseTable;

const UpdateProductStatus = ({ row }: { row: Product }) => {
  const token = useSelector((state: RootState) => state.user.token);
  const [checked, setChecked] = useState(
    row.status === "active" ? true : false
  );
  return (
    <div className="flex items-center space-x-2">
      <Switch
        id="status"
        checked={checked}
        onCheckedChange={async (checked) => {
          try {
            const res = await fetch(`${PRODUCTS_API}/${row.id}`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                name: row.name,
                product_type: row.product_type,
                status: checked ? "active" : "inactive",
              }),
            });
            const json = await res.json();
            if (json.success) {
              toast(`Status ${checked ? "active" : "inactive"}`, {
                position: "top-right",
                duration: 2500,
                style: {
                  background: "#FFF7ED", // light orange bg
                  color: "#C2410C", // deep orange text
                  border: "1px solid #FDBA74", // orange-300 border
                  fontWeight: "600",
                },
              });
              setChecked(checked);
            } else {
              toast("Something went wrong!", {
                position: "top-right",
                duration: 3000,
                style: {
                  background: "#FEF2F2", // very light red-orange bg
                  color: "#B91C1C", // dark red-orange text
                  border: "1px solid #FCA5A5", // orange-red border
                  fontWeight: "600",
                },
              });
            }
          } catch (error) {
            console.error("Error updating product status:", error);
          }
        }}
        className="data-[state=checked]:bg-orange-500 data-[state=unchecked]:bg-gray-300"
      />
    </div>
  );
};

const ShowBarcode = ({ row }: { row: Product }) => {
  return (
    <AlertDialog>
      {/* Trigger: small preview */}
      <AlertDialogTrigger asChild>
        <div className="flex flex-col items-center gap-2 cursor-pointer">
          {row.barcode && (
            <img
              src={row.barcode}
              alt="Barcode"
              className="h-10 w-auto border rounded bg-white p-1"
            />
          )}
          <span className="text-xs font-medium text-orange-700 underline">
            {row.serial_number}
          </span>
        </div>
      </AlertDialogTrigger>

      {/* Dialog content: larger display */}
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>Product Codes</AlertDialogTitle>
          <AlertDialogDescription>
            Scan the barcode or copy the serial ID
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="flex flex-col items-center gap-6 py-4">
          {row.barcode && (
            <img
              src={row.barcode}
              alt="Barcode"
              className="h-24 w-auto border rounded bg-white p-2"
            />
          )}
          <span className="text-lg font-semibold text-orange-800">
            {row.serial_number}
          </span>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button variant="outline">Close</Button>
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
