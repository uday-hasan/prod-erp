"use client";

import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
import CustomInput from "@/components/shared/custom/CustomInput";
import { Eye, Menu, Trash } from "lucide-react";
import {
  IRawMaterial,
  useRawMaterial,
} from "@/hooks/make-products/useRawMaterial";
import CustomPagination from "@/components/shared/custom/CustomPagination";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { Switch } from "@/components/ui/switch";
import { RAW_MATERIALS_API } from "@/api/api";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from "@/components/ui/menubar";
import AddRawMaterial from "./AddRawMaterial";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "@/components/auth/Unauthorized";
import CustomBasicSelect from "@/components/shared/custom/CustomBasicSelect";
import { MATERIAL_SUB_TYPE } from "@/constant";
const RawMaterialTable: React.FC = () => {
  const { checkAccess } = useCheckPermission();
  const editRawMaterial = checkAccess("raw-material.update");
  const viewRawMaterial = checkAccess("raw-material.view");
  const listRawMaterials = checkAccess("raw-material.list");
  const addRawMaterial = checkAccess("raw-material.create");
  const deleteRawMaterial = checkAccess("raw-material.delete");
  const {
    data: rawMaterials,
    setData: setRawMaterials,
    handleDelete,
    perPage,
    page,
    setPage,

    total,
    loading,
    filters,
    setFilters,
  } = useRawMaterial({ hasPermission: listRawMaterials });

  return (
    <div className=" bg-amber-50/30 p-3 md:p-6 rounded-2xl  border border-orange-100">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Raw Materials</h1>
        <p className="text-sm text-gray-600">
          Manage raw materials inventory and track usage in production.
        </p>
      </div>

      {/* Header Section with Filters (SalesHistory style) */}
      {(listRawMaterials || addRawMaterial) && (
        <div className="mb-2 md:bg-white/70 backdrop-blur-sm rounded-xl md:p-6 md:shadow-lg md:border border-orange-100 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          {listRawMaterials && (
            <div className="flex items-end gap-3  min-w-sm">
              <div className="flex-1">
                <CustomInput
                  placeholder="Search by name..."
                  value={filters.name}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, name: e.target.value }))
                  }
                />
              </div>
              <div className="">
                <CustomBasicSelect
                  placeholder="Select Type"
                  label="Select Material Type"
                  value={filters.type || "-1"}
                  onChange={(value) => {
                    setFilters((prev) => ({
                      ...prev,
                      type: value === "-1" ? "" : value,
                      sub_type: value === "material" ? "" : prev.sub_type,
                    }));
                  }}
                  data={[
                    { value: "-1", label: "All" },
                    { value: "external", label: "External" },
                    { value: "material", label: "Material" },
                  ]}
                  className="py-5"
                />
              </div>
              {filters.type !== "material" && (
                <div className="">
                  <CustomBasicSelect
                    placeholder="Select Sub External Type"
                    label="Select Sub External Type"
                    value={filters.sub_type || "-1"}
                    onChange={(value) => {
                      setFilters((prev) => ({
                        ...prev,
                        sub_type: value === "-1" ? "" : value,
                        type: "-1",
                      }));
                    }}
                    data={MATERIAL_SUB_TYPE}
                    className="py-5"
                  />
                </div>
              )}
            </div>
          )}
          {addRawMaterial && (
            <div className="flex items-center gap-2">
              <AddRawMaterial setRawMaterial={setRawMaterials} />
            </div>
          )}
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-orange-200 bg-white shadow-lg">
        {listRawMaterials ? (
          <Table>
            <TableHeader>
              <TableRow className="bg-orange-600 hover:bg-orange-600 text-white">
                <TableHead className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                  Name
                </TableHead>

                <TableHead className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                  Type
                </TableHead>

                {filters.type !== "material" && (
                  <TableHead className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                    External Type
                  </TableHead>
                )}

                {editRawMaterial && (
                  <TableHead className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                    Status
                  </TableHead>
                )}
                {(editRawMaterial || deleteRawMaterial || viewRawMaterial) && (
                  <TableHead className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                    Actions
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading || rawMaterials === null ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-gray-500">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : rawMaterials.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-gray-500">
                    No data
                  </TableCell>
                </TableRow>
              ) : (
                rawMaterials.map((row) => {
                  const p = row;
                  return (
                    <TableRow
                      key={row.id}
                      className="transition-all hover:bg-amber-50/50"
                    >
                      <TableCell className="px-6 py-4">{p.name}</TableCell>
                      <TableCell className="px-6 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize
      ${
        p.type === "external"
          ? "bg-blue-100 text-blue-700"
          : "bg-emerald-100 text-emerald-700"
      }`}
                        >
                          {p.type}
                        </span>
                      </TableCell>
                      {filters.type !== "material" && (
                        <TableCell className="px-6 py-4 capitalize">
                          {p.sub_type || "--"}
                        </TableCell>
                      )}

                      {editRawMaterial && (
                        <TableCell className="px-6 py-4">
                          <UpdateMaterialStatus row={row} />
                        </TableCell>
                      )}
                      {(editRawMaterial ||
                        deleteRawMaterial ||
                        viewRawMaterial) && (
                        <TableCell className="px-6 py-4">
                          <DropDownMenuAction
                            handleDelete={handleDelete}
                            id={row.id}
                            editRawMaterial={editRawMaterial}
                            viewRawMaterial={viewRawMaterial}
                            deleteRawMaterial={deleteRawMaterial}
                          />
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        ) : (
          <Unauthorized requiredPermission="raw-material.list" />
        )}
      </div>
      {/* Pagination */}
      <CustomPagination
        page={page}
        setPage={setPage}
        totalPages={Math.ceil(total / perPage)}
        totalData={total}
      />
    </div>
  );
};

export default RawMaterialTable;

const UpdateMaterialStatus = ({ row }: { row: IRawMaterial }) => {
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
            const res = await fetch(`${RAW_MATERIALS_API}/${row.id}`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                name: row.name,
                type: row.type,
                status: checked ? "active" : "inactive",
              }),
            });
            const json = await res.json();
            if (json.success) {
              toast(`Status updated to ${checked ? "active" : "inactive"}`, {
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

const DropDownMenuAction = ({
  id,
  handleDelete,
  deleteRawMaterial,
  editRawMaterial,
  viewRawMaterial,
}: {
  id: number;
  handleDelete: Function;
  editRawMaterial: boolean;
  viewRawMaterial: boolean;
  deleteRawMaterial: boolean;
}) => {
  const router = useRouter();
  return (
    <Menubar className="bg-orange-600 w-fit">
      <MenubarMenu>
        {(viewRawMaterial || editRawMaterial || deleteRawMaterial) && (
          <MenubarTrigger asChild>
            <Button
              variant="outline"
              className="bg-transparent border-none text-white hover:bg-transparent"
            >
              <Menu />
            </Button>
          </MenubarTrigger>
        )}
        <MenubarContent className="w-fit bg-white" align="end">
          {viewRawMaterial && (
            <MenubarItem
              onClick={() => router.push(`/make-product/raw-materials/${id}`)}
            >
              <button className="rounded-full p-2 bg-blue-100 text-blue-600 hover:bg-blue-200 transition">
                <Eye className="h-4 w-4" />
              </button>
              <span>View</span>
            </MenubarItem>
          )}
          {/* {deleteRawMaterial && (
            <MenubarItem onClick={() => handleDelete(id)}>
              <button className="rounded-full p-2 bg-orange-100 text-orange-600 hover:bg-orange-200 transition">
                <Trash className="h-4 w-4" />
              </button>
              <span>Delete</span>
            </MenubarItem>
          )} */}
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
};
