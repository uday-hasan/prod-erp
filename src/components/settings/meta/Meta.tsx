"use client";
import React, { Dispatch, SetStateAction, useMemo, useState } from "react";
import { Key, Loader2, Menu, Pencil } from "lucide-react";
import useMeta, { IMeta } from "@/hooks/useMeta";
import AddMeta from "./AddMeta";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from "@/components/ui/menubar";
import { Button } from "@/components/ui/button";
import EditMeta from "./EditMeta";
import { Input } from "@/components/ui/input";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "@/components/auth/Unauthorized";

const Meta = () => {
  const { checkAccess } = useCheckPermission();
  const metaList = checkAccess("settings.list");
  const metaAdd = checkAccess("settings.create");
  const metaEdit = checkAccess("settings.edit");
  const metaDelete = checkAccess("settings.delete");

  const [searchTerm, setSearchTerm] = useState("");
  const formatDate = (dateString: any) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };
  const { meta, loading, setMeta, handleDelete } = useMeta({
    hasPermission: true,
  });

  const getStatusColor = (status: string) => {
    return status === "active"
      ? "bg-green-100 text-green-800 border-green-300"
      : "bg-red-100 text-red-800 border-red-300";
  };

  const filteredMeta = useMemo(() => {
    if (!searchTerm) return meta;
    const term = searchTerm.toLowerCase();
    return meta.filter(
      (item) =>
        item.meta_key?.toLowerCase().includes(term) ||
        item.meta_value?.toLowerCase().includes(term)
    );
  }, [meta, searchTerm]);

  const TableView = () => (
    <div className="overflow-x-auto  rounded-xl border-4 border-orange-200 ">
      <table className="w-full min-w-full">
        <thead className="bg-orange-600 text-white">
          <tr>
            {[
              { label: "ID", field: "id", minWidth: "min-w-16" },
              { label: "Meta Key", field: "meta_key", minWidth: "min-w-24" },
              { label: "Value", field: "meta_value", minWidth: "min-w-20" },
              { label: "Status", field: "status", minWidth: "min-w-20" },
              { label: "Created", field: "created_at", minWidth: "min-w-32" },
              { label: "Action", field: "action", minWidth: "min-w-32" },
            ].map(({ label, field, minWidth }) => (
              <th
                key={label}
                className={`px-3 sm:px-6 py-3 sm:py-4 text-left font-semibold cursor-pointer  sm:text-base ${minWidth}`}
              >
                <div className="flex items-center gap-1 sm:gap-2">
                  <span className="truncate">{label}</span>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filteredMeta.length < 1 ? (
            <tr className="">
              <td colSpan={6} className=" text-orange-700 text-center py-8">
                No data found
              </td>
            </tr>
          ) : (
            filteredMeta.map((item) => (
              <tr
                key={item.id}
                className="hover:bg-orange-50 transition-colors border-b border-orange-100"
              >
                <td className="px-3 sm:px-6 py-3 sm:py-4 font-mono text-xs sm:text-sm text-orange-600 font-bold">
                  #{item.id}
                </td>
                <td className="px-3 sm:px-6 py-3 sm:py-4">
                  <div className="flex items-center gap-1 sm:gap-2">
                    <Key
                      size={12}
                      className="sm:w-4 sm:h-4 text-orange-400 flex-shrink-0"
                    />
                    <span className="font-medium text-sm sm:text-base truncate">
                      {item.meta_key}
                    </span>
                  </div>
                </td>
                <td className="px-3 sm:px-6 py-3 sm:py-4">
                  {item.meta_key === "Website Logo" ? (
                    <img src={item.meta_value} alt="" className="w-20 h-20" />
                  ) : (
                    <code
                      style={{
                        backgroundColor:
                          item.meta_key === "Invoice Base Color"
                            ? item.meta_value
                            : "",
                      }}
                      className={`${
                        item.meta_key !== "Invoice Base Color" &&
                        "bg-orange-100"
                      } text-orange-800 px-2 py-1 rounded text-xs sm:text-sm font-mono`}
                    >
                      {item.meta_value}
                    </code>
                  )}
                </td>
                <td className="px-3 sm:px-6 py-3 sm:py-4">
                  <span
                    className={`capitalize px-2 sm:px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                      item.status
                    )}`}
                  >
                    {item.status}
                  </span>
                </td>
                <td className="px-3 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm text-gray-600">
                  <div className="truncate">{formatDate(item.created_at)}</div>
                </td>
                <td className="px-3 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm text-gray-600">
                  <DropDownMenuAction
                    handleDelete={handleDelete}
                    id={item.id}
                    meta={item}
                    setMeta={setMeta}
                  />
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="rounded-2xl ">
      <div className="">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="flex items-center gap-3 text-orange-700">
              <Loader2 className="animate-spin" size={20} />
              <span className="font-medium">Loading data...</span>
            </div>
          </div>
        ) : (
          <div className="w-full overflow-hidden">
            <div className="mb-8 rounded-xl md:p-6 md:border border-orange-100">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                {(metaList || metaAdd) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {metaList && (
                      <div className="space-y-2">
                        <label className="block text-sm font-semibold text-orange-800">
                          Search Meta
                        </label>
                        <Input
                          placeholder="Enter product name..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="w-full border-2 border-orange-200 bg-white/80 px-4 py-3 text-sm font-medium text-gray-800 placeholder-gray-800 transition-all focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-200/50"
                        />
                      </div>
                    )}
                  </div>
                )}

                {metaAdd && (
                  <div className="flex items-center gap-3 ">
                    <AddMeta setMeta={setMeta} />
                  </div>
                )}
              </div>
            </div>
            {metaList ? (
              <TableView />
            ) : (
              <Unauthorized requiredPermission="settings.list" />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Meta;

const DropDownMenuAction = ({
  id,
  handleDelete,
  meta,
  setMeta,
}: {
  id: number;
  handleDelete: Function;
  meta: IMeta;
  setMeta: Dispatch<SetStateAction<IMeta[]>>;
}) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Menubar className="bg-orange-600 w-fit">
        <MenubarMenu>
          <MenubarTrigger asChild>
            <Button
              variant="outline"
              className="bg-transparent border-none text-white hover:bg-transparent"
            >
              <Menu />
            </Button>
          </MenubarTrigger>
          <MenubarContent className="w-fit bg-white" align="end">
            <MenubarItem onClick={() => setOpen(true)}>
              <button className="rounded-full p-2 bg-blue-100 text-blue-600 hover:bg-blue-200 transition">
                <Pencil className="h-4 w-4" />
              </button>
              <span>Edit</span>
            </MenubarItem>
            {/* <MenubarItem onClick={() => handleDelete(id)}>
              <button className="rounded-full p-2 bg-orange-100 text-orange-600 hover:bg-orange-200 transition">
                <Trash className="h-4 w-4" />
              </button>
              <span>Delete</span>
            </MenubarItem> */}
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
      <EditMeta meta={meta} setMeta={setMeta} open={open} setOpen={setOpen} />
    </>
  );
};
