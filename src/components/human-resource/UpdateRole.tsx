"use client";
import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { PERMISSION_LIST_API, ROLE_LIST_API } from "@/api/api";
import { Search, Shield, Users } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { setError } from "@/redux/features/user/userSlice";
import Swal from "sweetalert2";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "../auth/Unauthorized";

interface Permission {
  id: number;
  name: string;
  guard_name?: string;
  group_name: string;
  label: string;
}

interface Role {
  name: string;
  permissions: string[];
}

function highlightMatch(text: string, query: string) {
  if (!query) return text;
  const regex = new RegExp(`(${query})`, "ig");
  const parts = text.split(regex);
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase() ? (
      <span
        key={i}
        className="bg-gradient-to-r from-orange-200 to-amber-200 px-1 rounded font-semibold text-orange-900"
      >
        {part}
      </span>
    ) : (
      part
    )
  );
}

export default function UpdateRole({ id }: { id: string }) {
  const { checkAccess } = useCheckPermission();
  const editRole = checkAccess("role.update");
  const viewRole = checkAccess("role.view");
  const [updating, setUpdating] = useState(false);
  const [groupedPermissions, setGroupedPermissions] = useState<
    Record<string, Permission[]>
  >({});
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<Role>({ name: "", permissions: [] });
  const [searchTerm, setSearchTerm] = useState("");
  const { token, error } = useSelector((state: RootState) => state.user);
  const dispatch = useDispatch();

  // Fetch all permissions
  useEffect(() => {
    async function fetchPermissions() {
      try {
        const response = await fetch(PERMISSION_LIST_API, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const result = await response.json();
        if (result.success && typeof result.data === "object") {
          const sorted = Object.entries(result.data)
            .sort(
              ([, a], [, b]) =>
                (a as Permission[]).length - (b as Permission[]).length
            )
            .reduce((acc, [, value]) => {
              const permissions = value as Permission[];

              const label = permissions[0]?.label;

              // Skip if label is null or undefined
              if (!label) return acc;

              acc[label] = permissions;

              return acc;
            }, {} as Record<string, Permission[]>)
          setGroupedPermissions(sorted);
        } else {
          dispatch(setError(result.message || "Failed to fetch permissions"));
        }
      } catch {
        dispatch(setError("Failed to fetch permissions"));
      }
    }
    fetchPermissions();
  }, [token]);

  // Fetch role detail
  useEffect(() => {
    async function fetchRoleDetail() {
      try {
        const response = await fetch(`${ROLE_LIST_API}/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const result = await response.json();
        if (result.success && result.data) {
          const { name, permissions } = result.data;
          console.log("result api", name);
          const permNames = Object.values(permissions)
            .flat()
            .map((p: any) => p.name);
          setRole({ name: name, permissions: permNames });
        }
      } catch {
        dispatch(setError("Failed to fetch role details"));
      } finally {
        setLoading(false);
      }
    }
    if (id) fetchRoleDetail();
  }, [id, token]);

  const allPermissions = Object.values(groupedPermissions).flat();
  const isAllSelected = role.permissions.length === allPermissions.length;

  const toggleAll = () => {
    setRole((prev) => ({
      ...prev,
      permissions: isAllSelected ? [] : allPermissions.map((p) => p.name),
    }));
  };

  const togglePermission = (permId: string) => {
    setRole((prev) => {
      const hasPerm = prev.permissions.includes(permId);
      return {
        ...prev,
        permissions: hasPerm
          ? prev.permissions.filter((id) => id !== permId)
          : [...prev.permissions, permId],
      };
    });
  };

  const isGroupSelected = (groupName: string) => {
    const permsInGroup = groupedPermissions[groupName] || [];
    return permsInGroup.every((perm) => role.permissions.includes(perm.name));
  };

  const toggleGroup = (groupName: string) => {
    const permsInGroup = groupedPermissions[groupName] || [];
    if (isGroupSelected(groupName)) {
      setRole((prev) => ({
        ...prev,
        permissions: prev.permissions.filter(
          (id) => !permsInGroup.some((p) => p.name === id)
        ),
      }));
    } else {
      setRole((prev) => ({
        ...prev,
        permissions: [
          ...new Set([...prev.permissions, ...permsInGroup.map((p) => p.name)]),
        ],
      }));
    }
  };

  const filteredPermissions = Object.fromEntries(
    Object.entries(groupedPermissions)
      .map(([groupName, perms]) => {
        const groupMatch = groupName
          .toLowerCase()
          .includes(searchTerm.toLowerCase());
        const filteredPerms = perms.filter((perm) =>
          perm.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
        if (groupMatch || filteredPerms.length > 0)
          return [groupName, groupMatch ? perms : filteredPerms];
        return null;
      })
      .filter(Boolean) as [string, Permission[]][]
  );

  const handleUpdateRole = async () => {
    if (!role.name.trim() || role.permissions.length < 1) {
      dispatch(setError("Role name and permissions are required"));
      return;
    }
    setUpdating(true);
    try {
      const response = await fetch(`${ROLE_LIST_API}/${id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(role),
      });
      const result = await response.json();
      if (result.success) {
        Swal.fire({
          icon: "success",
          title: "Success",
          text: result.message || "Role updated successfully",
          confirmButtonColor: "#ea580c",
        });
        // router.push("/human-resource/roles");
      } else {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: result.message || "Failed to update role",
        });
      }
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Something went wrong while updating role",
      });
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-amber-50 to-orange-100">
        <div className="animate-spin rounded-full h-20 w-20 border-4 border-t-orange-600 border-b-orange-300" />
      </div>
    );
  }

  if (!viewRole) {
    return <Unauthorized requiredPermission="role.view" />;
  }

  return (
    <div className="min-h-screen space-y-10">
      {/* Header */}
      <div className="text-center md:text-left space-y-4">
        <div className="inline-flex items-center gap-3 py-3  backdrop-blur-sm rounded ">
          {/* <Shield className="w-6 h-6 text-orange-600" /> */}
          <h1 className="text-xl md:text-4xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
            Update Role
          </h1>
        </div>
        <p className="text-orange-700/80 text-base md:text-lg max-w-2xl">
          Update role information and assign permissions across your
          application.
        </p>
      </div>

      {/* Role Name & Update Button */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="relative overflow-hidden rounded-xl border-0 p-6">
          <div className="absolute inset-0 bg-gradient-to-r from-orange-100/50 to-amber-100/50" />
          <div className="relative space-y-4">
            <div className="flex items-center gap-3">
              <Users className="w-6 h-6 text-orange-600" />
              <h2 className="text-xl font-semibold text-orange-900">
                Role Information
              </h2>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-orange-800">
                Role Name
              </label>
              <Input
                value={role.name}
                readOnly
                onChange={(e) =>
                  setRole((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Enter role name"
                className="h-12 text-base md:text-lg border-orange-200 focus:border-orange-400 focus:ring-orange-400/20 bg-white/70 rounded-lg w-full cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* Search & Select All */}
        <div className="relative overflow-hidden rounded-xl border-0 p-6">
          <div className="absolute inset-0 bg-gradient-to-r from-orange-100/50 to-amber-100/50" />
          <div className="relative space-y-4">
            <div className="flex items-center gap-3">
              <Search className="w-6 h-6 text-orange-600" />
              <h2 className="text-xl font-semibold text-orange-900">
                Permission Management
              </h2>
            </div>
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search Bar */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-orange-800">
                  Search permission by group or name
                </label>
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400 w-5 h-5" />
                  <Input
                    placeholder="Search permissions..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-12 h-12 text-base md:text-lg border-orange-200 focus:border-orange-400 focus:ring-orange-400/20 bg-white/70 rounded-xl w-full"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-orange-800">
                  {role.permissions.length} / {allPermissions.length}
                </label>
                <div className="flex items-center justify-between px-4 py-2 bg-white/70 rounded-xl border border-orange-200 flex-1 md:max-w-xs h-12">
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={isAllSelected}
                      onCheckedChange={toggleAll}
                      aria-label="Toggle all permissions"
                      className="data-[state=checked]:bg-orange-500"
                    />
                    <span className="font-medium text-orange-900 text-sm md:text-base">
                      Select All
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Permission Groups */}
      <div className="">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {Object.entries(filteredPermissions).map(([groupName, perms]) => {
            const groupSelected = isGroupSelected(groupName);
            const selectedCount = perms.filter((perm) =>
              role.permissions.includes(perm.name)
            ).length;

            return (
              <Card
                key={groupName}
                className={`relative overflow-hidden border-0 shadow-md hover:shadow-xl transition rounded-xl bg-white/80 backdrop-blur-sm ${groupSelected ? "ring-2 ring-orange-400/50" : ""
                  }`}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-orange-50/80 to-amber-50/80" />
                <div className="relative p-6 space-y-4">
                  {/* Group Header */}
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Switch
                          checked={groupSelected}
                          onCheckedChange={() => toggleGroup(groupName)}
                          className="data-[state=checked]:bg-orange-500"
                        />
                        <h3 className="font-bold text-lg text-orange-900">
                          {highlightMatch(groupName, searchTerm)}
                        </h3>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-sm text-orange-700">
                      <span>
                        {selectedCount} of {perms.length}
                      </span>
                      <div className="bg-orange-100/80 text-orange-800 px-2 py-1 rounded-full text-xs font-medium">
                        {Math.round((selectedCount / perms.length) * 100)}%
                      </div>
                    </div>
                    <div className="w-full bg-orange-100 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-orange-400 to-amber-500 h-full"
                        style={{
                          width: `${(selectedCount / perms.length) * 100}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Permissions List */}
                  <div className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar">
                    {perms.map((perm) => {
                      const displayName =
                        !perm.name.includes("report") ? perm.name.split(".").pop()?.trim() || perm.name : perm.name.split(".").shift()?.trim().split("_").join(" ") || perm.name;
                      return (
                        <label
                          key={perm.id}
                          className={`flex items-start gap-2 p-2 rounded-lg cursor-pointer transition hover:bg-orange-50/60 ${role.permissions.includes(perm.name)
                            ? "bg-orange-100/60 shadow-sm"
                            : "bg-white/40"
                            }`}
                        >
                          <Checkbox
                            checked={role.permissions.includes(perm.name)}
                            onCheckedChange={() => togglePermission(perm.name)}
                            className="data-[state=checked]:bg-orange-500 border-orange-300 mt-0.5"
                          />
                          <span
                            className={`text-sm md:text-base capitalize ${role.permissions.includes(perm.name)
                              ? "text-orange-900 font-medium"
                              : "text-orange-700"
                              }`}
                          >
                            {highlightMatch(
                              displayName,
                              searchTerm
                            )}

                          </span>
                        </label>
                      )
                    })}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Update Button */}
      <div className="flex justify-end mt-8">
        {editRole && (
          <Button
            disabled={
              updating || !role.name.trim() || role.permissions.length < 1
            }
            onClick={handleUpdateRole}
            className="h-14 px-8 font-semibold text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 rounded-xl shadow-lg"
          >
            {updating ? "Updating..." : "Update Role"}
          </Button>
        )}
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #fed7aa;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #ea580c;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #c2410c;
        }
      `}</style>
    </div>
  );
}
