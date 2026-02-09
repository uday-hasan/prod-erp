"use client";
import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { ROLE_LIST_API } from "@/api/api";
import Swal from "sweetalert2";
import useFetchRoleList from "@/hooks/useFetchRoleList";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "../auth/Unauthorized";

interface Permission {
  id: number;
  name: string;
  group_name: string;
}

interface Role {
  id: number;
  name: string;
  guard_name: string;
  permissions: Record<string, Permission[]> | [];
}

const tagColors = [
  "bg-orange-100 text-orange-800 border-orange-300",
  "bg-orange-200 text-orange-900 border-orange-400",
  "bg-orange-50 text-orange-700 border-orange-200",
  "bg-amber-100 text-amber-800 border-amber-300",
  "bg-amber-200 text-amber-900 border-amber-400",
];

const Roles = () => {
  // const [roles, setRoles] = useState<Role[]>([]);
  // const [loading, setLoading] = useState<boolean>(false);
  const { checkAccess } = useCheckPermission();
  const editRole = checkAccess("role.update");
  const viewRole = checkAccess("role.view");
  const listRoles = checkAccess("role.list");
  const addRole = checkAccess("role.create");
  const deleteRole = checkAccess("role.delete");
  const [deleting, setDeleting] = useState<boolean>(false);
  const { token } = useSelector((state: RootState) => state.user);
  const {
    role: roles,
    roleNames,
    setRole: setRoles,
    loading,
  } = useFetchRoleList({ token: token as string, hasPermission: listRoles });

  const renderGroupedPermissions = (
    permissions: Record<string, Permission[]> | []
  ) => {
    if (
      !permissions ||
      Array.isArray(permissions) ||
      Object.keys(permissions).length === 0
    ) {
      return <span className="text-orange-400 italic">No permissions</span>;
    }

    return (
      <div className="space-y-3 flex flex-col md:flex-row gap-4">
        {Object.entries(permissions).map(([groupName, perms], groupIndex) => (
          <div key={groupName} className="border-l-4 border-orange-300 pl-3">
            <h4 className="text-sm font-semibold text-orange-800 mb-2 capitalize">
              {groupName.replace("-", " ")}
            </h4>
            <div className="flex flex-col gap-2">
              {perms.map((perm: Permission, permIndex) => {
                const color = tagColors[permIndex % tagColors.length];
                return (
                  <span
                    key={perm.id}
                    className={`px-2 py-1 rounded-md text-xs font-medium border ${color} capitalize`}
                  >
                    {perm.name.split(".")[1] || perm.name}
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const handleDelete = async (id: number) => {
    if (!id) return;
    setDeleting(true);
    try {
      const response = await fetch(`${ROLE_LIST_API}/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const result = await response.json();
      if (result.success) {
        setRoles((prev) => prev.filter((item) => item.id !== id));
        Swal.fire({
          title: "Deleted!",
          text: result.message || "Your file has been deleted.",
          icon: "success",
        });
      } else {
        Swal.fire({
          title: "Error",
          text: result.message || "Error deleting role.",
          icon: "error",
        });
      }
    } catch (error) {
      console.log(error);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h1 className="text-3xl font-bold text-orange-800 dark:text-orange-200">
          Roles & Permissions
        </h1>
        {addRole && (
          <Button
            asChild
            className="rounded-xl shadow-md bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700 transition-all duration-200"
          >
            <Link href={"/human-resource/roles/create"}>Add Role</Link>
          </Button>
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden sm:block rounded-2xl shadow-lg overflow-hidden border border-orange-200 dark:border-orange-700">
        {loading ? (
          <p className="p-6 text-orange-500 dark:text-orange-400 text-center">
            Loading roles...
          </p>
        ) : (
          <div className="">
            {listRoles ? (
              <div className="overflow-x-auto">
                <Table className="min-w-full table-fixed">
                  <TableHeader>
                    <TableRow className="bg-orange-50 hover:bg-orange-50 dark:bg-orange-900/20">
                      <TableHead className="w-[180px] text-orange-800 dark:text-orange-200 font-semibold">
                        Role Name
                      </TableHead>
                      <TableHead className="max-w-[600px] overflow-x-auto whitespace-nowrap text-orange-800 dark:text-orange-200 font-semibold">
                        <div className="max-w-[600px] overflow-x-auto">
                          <div className="inline-block">
                            Permissions by Group
                          </div>
                        </div>
                      </TableHead>
                      {(editRole || viewRole || deleteRole) && (
                        <TableHead className="w-[160px] text-center text-orange-800 dark:text-orange-200 font-semibold">
                          Actions
                        </TableHead>
                      )}
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {roles.map((role, idx) => (
                      <TableRow
                        key={role.id}
                        className={`${idx % 2 === 0
                          ? "bg-white dark:bg-gray-900"
                          : "bg-orange-25 dark:bg-orange-900/10"
                          } hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors`}
                      >
                        {/* Role Name */}
                        <TableCell className="font-semibold text-orange-900 dark:text-orange-100 whitespace-nowrap">
                          {role.name}
                        </TableCell>

                        {/* Permissions Grouped */}
                        <TableCell className="py-4 max-w-[600px] overflow-x-auto">
                          <div className="min-w-[600px] overflow-x-auto">
                            {renderGroupedPermissions(role.permissions)}
                          </div>
                        </TableCell>

                        {/* Actions */}
                        {(editRole || viewRole || deleteRole) && (
                          <TableCell className="text-center space-y-2">
                            {(editRole || viewRole) && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="rounded-lg shadow-sm hover:shadow-md transition-all duration-200 border-orange-300 text-orange-600 hover:bg-orange-50 w-full"
                                asChild
                              >
                                <Link
                                  href={`/human-resource/roles/update/${role.id}`}
                                >
                                  Edit
                                </Link>
                              </Button>
                            )}
                            {/* {deleteRole && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="w-full rounded-lg shadow-sm hover:shadow-md transition-all duration-200  text-orange-100 bg-red-500 hover:bg-red-400 hover:text-orange-50 cursor-pointer"
                                onClick={() => {
                                  Swal.fire({
                                    title: `Are you sure to delete ${role.name}?`,
                                    text: "You won't be able to revert this!",
                                    icon: "warning",
                                    showCancelButton: true,
                                    confirmButtonColor: "#EF4444", // red-500
                                    confirmButtonText: "Yes, delete it!",
                                    cancelButtonText: "Cancel",
                                    customClass: {
                                      cancelButton: "swal-cancel-button",
                                      confirmButton: "swal-confirm-button",
                                    },
                                  }).then((result) => {
                                    console.log(result);
                                    if (result.isConfirmed) {
                                      handleDelete(role.id);
                                    }
                                  });
                                }}
                              >
                                Delete
                              </Button>
                            )} */}
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <Unauthorized requiredPermission="role.list" />
            )}
          </div>
        )}
      </div>

      {/* Mobile Grid Layout */}
      <div className="grid sm:hidden gap-4">
        {loading ? (
          <p className="p-4 text-orange-500 dark:text-orange-400 text-center">
            Loading roles...
          </p>
        ) : roles.length > 0 ? (
          roles.map((role) => (
            <div
              key={role.id}
              className="rounded-xl border border-orange-200 dark:border-orange-700 bg-white dark:bg-gray-900 p-4 shadow-sm hover:shadow-md transition-all duration-200"
            >
              <h2 className="text-lg font-semibold text-orange-900 dark:text-orange-100 mb-3">
                {role.name}
              </h2>

              {/* Permissions Grouped */}
              <div className="mb-4">
                {renderGroupedPermissions(role.permissions)}
              </div>

              {/* Action */}
              <Button
                size="sm"
                variant="outline"
                className="w-full rounded-lg shadow-sm hover:shadow-md transition-all duration-200 border-orange-300 text-orange-600 hover:bg-orange-50 dark:text-orange-300 dark:border-orange-600 dark:hover:bg-orange-900/20"
                asChild
              >
                <Link href={`/dashboard/roles/update/${role.id}`}>Edit</Link>
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="w-full rounded-lg shadow-sm hover:shadow-md transition-all duration-200 border-orange-300 text-orange-600 hover:bg-orange-50 dark:text-orange-300 dark:border-orange-600 dark:hover:bg-orange-900/20"
              >
                Delete
              </Button>
            </div>
          ))
        ) : (
          <p className="text-center text-orange-500 dark:text-orange-400">
            No roles found
          </p>
        )}
      </div>
    </div>
  );
};

export default Roles;
