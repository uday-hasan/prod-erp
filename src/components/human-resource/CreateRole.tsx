"use client";
import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";

import {
  Search,
  Shield,
  Users,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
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
import { useRouter } from "next/navigation";
import { CREATE_ROLE_API, PERMISSION_LIST_API } from "@/api/api";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { setError } from "@/redux/features/user/userSlice";
import Swal from "sweetalert2";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "../auth/Unauthorized";
import CustomInput from "../shared/custom/CustomInput";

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

export default function CreateRole() {
  const { checkAccess } = useCheckPermission();
  const addRole = checkAccess("role.create");
  const [groupedPermissions, setGroupedPermissions] = useState<
    Record<string, Permission[]>
  >({});
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<Role>({
    name: "",
    permissions: [],
  });
  const [searchTerm, setSearchTerm] = useState("");
  const router = useRouter();
  const { token, error } = useSelector((state: RootState) => state.user);
  const dispatch = useDispatch();
  const [isAdding, setIsAdding] = useState(false);

  const handleAddRole = async () => {
    dispatch(setError(null));
    if (!role.name.trim()) {
      dispatch(setError("Role name is required"));
      return;
    }
    try {
      if (!token) {
        dispatch(setError("Authentication token not found"));
        return;
      }
      setIsAdding(true);
      const response = await fetch(CREATE_ROLE_API, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(role),
      });

      const result = await response.json();
      if (result.success) {
        dispatch(setError(null));
        Swal.fire({
          icon: "success",
          title: "Success",
          text: "Role added successfully",
          confirmButtonColor: "#ea580c", // orange confirm button
        });
        setRole({
          name: "",
          permissions: [],
        });
        router.push("/human-resource/roles");
      } else {
        dispatch(setError(result.message || "Failed to add role"));
      }
    } catch (error) {
      dispatch(setError("Something went wrong while adding role"));
    } finally {
      setIsAdding(false);
    }
  };

  useEffect(() => {
    dispatch(setError(null));
    async function fetchPermissions() {
      try {
        if (!token) {
          dispatch(setError("Not authenticated"));
          return;
        }
        const response = await fetch(PERMISSION_LIST_API, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        });
        const result = await response.json();

        if (result.success && result.data && typeof result.data === "object") {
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
            }, {} as Record<string, Permission[]>);

          setGroupedPermissions(sorted);
        }
        else {
          dispatch(setError(result.message || "Failed to fetch permissions"));
        }
      } catch (error) {
        console.log(error);

        dispatch(setError("Failed to fetch permissions"));
      } finally {
        setLoading(false);
      }
    }
    fetchPermissions();
  }, [token, dispatch]);

  // Flatten all permissions into a single array
  const allPermissions = Object.values(groupedPermissions).flat();

  const isAllSelected = role.permissions.length === allPermissions.length;

  const toggleAll = () => {
    if (isAllSelected) {
      setRole((prev) => ({ ...prev, permissions: [] }));
    } else {
      setRole((prev) => ({
        ...prev,
        permissions: allPermissions.map((p) => p.name),
      }));
    }
  };

  const togglePermission = (permName: string) => {
    setRole((prev) => {
      const hasPerm = prev.permissions.includes(permName);
      const newPerms = hasPerm
        ? prev.permissions.filter((id) => id !== permName)
        : [...prev.permissions, permName];
      return { ...prev, permissions: newPerms };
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

        const filteredPerms =
          perms &&
          perms.filter((perm) =>
            perm.name.toLowerCase().includes(searchTerm.toLowerCase())
          );

        if (groupMatch || filteredPerms.length > 0) {
          return [groupName, groupMatch ? perms : filteredPerms];
        }
        return null;
      })
      .filter(Boolean) as [string, Permission[]][]
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-orange-100 flex items-center justify-center">
        <div className="text-center space-y-6">
          <div className="relative">
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-orange-200 border-t-orange-600 mx-auto" />
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 opacity-20 animate-pulse" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-semibold text-orange-900">
              Loading Permissions
            </h3>
            <p className="text-orange-700">
              Setting up your role management interface...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!addRole) {
    return <Unauthorized requiredPermission="role.create" />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-orange-100">
      <div className="container mx-auto px-4 py-10 space-y-10">
        {/* Header Section */}
        <div className="space-y-4 text-center md:text-left">
          <div className="inline-flex items-center gap-3 px-6 py-3 bg-white/70 backdrop-blur-sm rounded-full border border-orange-200 shadow-lg">
            <Shield className="w-6 h-6 text-orange-600" />
            <h1 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
              Create New Role
            </h1>
          </div>
          <p className="text-orange-700/80 text-base md:text-lg max-w-2xl">
            Define roles and assign permissions to control access across your
            application
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <div className="max-w-3xl mx-auto px-4">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 shadow-lg">
              <div className="absolute inset-0 bg-gradient-to-r from-red-100/50 to-orange-100/50" />
              <div className="relative flex items-start gap-4 p-6">
                <AlertCircle className="h-6 w-6 text-red-500 flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <h3 className="font-semibold text-red-900">Error Occurred</h3>
                  <p className="text-red-700 text-sm md:text-base">{error}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Role & Permission Management */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Role Info */}
          <div className="relative overflow-hidden rounded-xl border-0 ">
            <div className="absolute inset-0 bg-gradient-to-r from-orange-100/50 to-amber-100/50" />
            <div className="relative p-6 space-y-4">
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
                <CustomInput
                  value={role.name}
                  onChange={(e) =>
                    setRole((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Enter role name (e.g., Administrator, Editor, Viewer)"
                  className="h-12 text-base md:text-lg border-orange-200 focus:border-orange-400 focus:ring-orange-400/20 bg-white/70 rounded-lg"
                  required
                />
              </div>
            </div>
          </div>

          {/* Permission Management */}
          <div className="relative overflow-hidden rounded-xl border-0 ">
            <div className="absolute inset-0 bg-gradient-to-r from-orange-100/50 to-amber-100/50" />
            <div className="relative p-6 space-y-4">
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
                    <CustomInput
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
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
                            aria-label={`Toggle all permissions for ${groupName}`}
                            className="data-[state=checked]:bg-orange-500"
                          />
                          <h3 className="font-bold text-lg text-orange-900">
                            {highlightMatch(
                              groupName.charAt(0).toUpperCase() +
                              groupName.slice(1),
                              searchTerm
                            )}
                          </h3>
                        </div>
                        {groupSelected && (
                          <CheckCircle2 className="w-5 h-5 text-orange-500" />
                        )}
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-orange-700">
                          {selectedCount} of {perms.length}
                        </span>
                        <div className="bg-orange-100/80 text-orange-800 px-2 py-1 rounded-full text-xs font-medium">
                          {Math.round((selectedCount / perms.length) * 100)}%
                        </div>
                      </div>

                      {/* Progress Bar */}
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
                        const isSelected = role.permissions.includes(perm.name);

                        return (
                          <label
                            key={perm.id}
                            className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer transition hover:bg-orange-50/60 ${isSelected
                              ? "bg-orange-100/60 shadow-sm"
                              : "bg-white/40"
                              }`}
                          >
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={() =>
                                togglePermission(perm.name)
                              }
                              aria-label={`Toggle permission ${displayName}`}
                              className="data-[state=checked]:bg-orange-500 border-orange-300 mt-0.5"
                            />
                            <span
                              className={`text-sm md:text-base capitalize ${isSelected
                                ? "text-orange-900 font-medium"
                                : "text-orange-700"
                                }`}
                            >
                              {highlightMatch(displayName, searchTerm)}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Action Button */}
        <div className="max-w-3xl mx-auto text-center pt-8">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                size="lg"
                className={`w-full sm:w-auto px-10 py-4 text-lg font-semibold rounded-xl shadow-lg transition ${!role.name || role.permissions.length < 1 || isAdding
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white"
                  }`}
                disabled={!role.name || role.permissions.length < 1}
              >
                <Shield className="w-5 h-5 mr-2" />
                {isAdding ? "Creating " : "Create "} Role
                <Sparkles className="w-5 h-5 ml-2" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="border-0 shadow-2xl bg-white/95 backdrop-blur-sm">
              {" "}
              <div className="absolute inset-0 bg-gradient-to-br from-orange-50/50 to-amber-50/50 rounded-lg" />{" "}
              <div className="relative">
                {" "}
                <AlertDialogHeader className="text-center space-y-4">
                  {" "}
                  <div className="mx-auto w-16 h-16 bg-gradient-to-r from-orange-400 to-amber-400 rounded-full flex items-center justify-center">
                    {" "}
                    <Shield className="w-8 h-8 text-white" />{" "}
                  </div>{" "}
                  <AlertDialogTitle className="text-2xl font-bold text-orange-900">
                    {" "}
                    Confirm Role Creation{" "}
                  </AlertDialogTitle>{" "}
                  <AlertDialogDescription className="text-lg text-orange-700">
                    {" "}
                    You're about to create the role{" "}
                    <strong className="text-orange-900">
                      {" "}
                      "{role.name || "Unnamed Role"}"{" "}
                    </strong>{" "}
                    with{" "}
                    <strong className="text-orange-900">
                      {" "}
                      {role.permissions.length}{" "}
                    </strong>{" "}
                    permission(s).{" "}
                  </AlertDialogDescription>{" "}
                </AlertDialogHeader>{" "}
                <AlertDialogFooter className="flex gap-3 mt-8">
                  {" "}
                  <AlertDialogCancel className="flex-1 border-2 border-orange-300 text-orange-700 hover:bg-orange-50">
                    {" "}
                    Cancel{" "}
                  </AlertDialogCancel>{" "}
                  <AlertDialogAction
                    onClick={handleAddRole}
                    className="flex-1 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-semibold"
                  >
                    {" "}
                    Create Role{" "}
                  </AlertDialogAction>{" "}
                </AlertDialogFooter>{" "}
              </div>{" "}
            </AlertDialogContent>
            {/* AlertDialogContent here unchanged */}
          </AlertDialog>
        </div>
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
