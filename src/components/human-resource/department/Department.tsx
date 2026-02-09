"use client";
import { Department, useDepartments } from "@/hooks/human-resource/useDepartment";
import React, { useState } from "react";
import CustomInput from "@/components/shared/custom/CustomInput";
import {
  // Search,
  Plus,
  Building2,
  MoreVertical,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  Calendar,
  Users,
} from "lucide-react";
import CustomPagination from "@/components/shared/custom/CustomPagination";
import { Button } from "@/components/ui/button";
import AddDepartmentModal from "./AddDepartmentModal";
import CustomActionDropdown from "@/components/shared/custom/CustomActionDropdown";
import EditDepartmentModal from "./EditDepartmentModal";
import DepartmentMembersModal from "./DepartmentMembersModal";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "@/components/auth/Unauthorized";

const DepartmentList = () => {
  const { checkAccess } = useCheckPermission();
  const listDepartment = checkAccess("department.list");
  const {
    data,
    setData,
    filters,
    setFilters,
    page,
    setPage,
    perPage,
    total,
    loading,
  } = useDepartments({ hasPermission: listDepartment });
  const [selected, setSelected] = useState<Department | null>(null);
  const [openEdit, setOpenEdit] = useState<boolean>(false);
  const [openMembers, setOpenMembers] = useState<boolean>(false);
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusStyle = (status: string) => {
    return status === "active"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : "bg-gray-50 text-gray-700 border-gray-200";
  };
  if (!listDepartment) {
    return <Unauthorized requiredPermission="department.list" />;
  }
  return (
    <div className="min-h-screen bg-orange-50/30">
      <div className="">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2 tracking-tight">
                Departments
              </h1>
              <p className="text-gray-600 text-lg">
                Manage organizational departments and teams
              </p>
            </div>
            <AddDepartmentModal setDepartments={setData} />
          </div>
        </div>

        {/* Search and Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Search Bar */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="relative">
                <CustomInput
                  placeholder="Search departments..."
                  value={filters.name || ""}
                  onChange={(e) =>
                    setFilters({ ...filters, name: e.target.value })
                  }
                />
              </div>
            </div>
          </div>

          {/* Stats Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium mb-1">
                  Total Departments
                </p>
                <p className="text-3xl font-bold text-gray-900">{total || 0}</p>
              </div>
              <div className="p-3 bg-orange-50 rounded-xl">
                <Building2 className="w-8 h-8 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-16">
            <div className="flex flex-col items-center justify-center">
              <div className="relative">
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-orange-100"></div>
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-t-orange-600 absolute top-0"></div>
              </div>
              <p className="text-gray-600 font-medium mt-6">
                Loading departments...
              </p>
            </div>
          </div>
        ) : data && data.length > 0 ? (
          <>
            {/* Departments Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.map((department) => (
                <div
                  key={department.id}
                  className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-orange-200 transition-all duration-300 overflow-hidden"
                >
                  <div className="p-6">
                    {/* Card Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="p-2.5 bg-orange-50 rounded-lg flex-shrink-0">
                          <Building2 className="w-5 h-5 text-orange-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-semibold text-gray-900 truncate">
                            {department.name}
                          </h3>
                          <p className="text-sm text-gray-500 truncate">
                            {department.slug}
                          </p>
                        </div>
                      </div>

                      {/* Actions Menu */}
                      <div className="relative">
                        <CustomActionDropdown
                          canEdit={true}
                          handleEdit={() => {
                            setSelected(department);
                            setOpenEdit(true);
                          }}
                        />
                      </div>
                    </div>

                    {/* Status Badge */}
                    <div className="mb-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${getStatusStyle(
                          department.status
                        )}`}
                      >
                        {department.status === "active" ? (
                          <CheckCircle className="w-3.5 h-3.5" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5" />
                        )}
                        {department.status.charAt(0).toUpperCase() +
                          department.status.slice(1)}
                      </span>
                    </div>

                    {/* Footer Info */}
                    <div className="pt-4 border-t border-gray-100">
                      <div className="flex items-center justify-between text-sm text-gray-500">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDate(department.created_at)}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Users className="w-4 h-4" />
                          {department.users && department.users.length > 0 ? (
                            <button
                              onClick={() => {
                                setSelectedDepartment(department);
                                setOpenMembers(true);
                              }}
                              className="text-orange-600 hover:text-orange-700 font-medium hover:underline transition-colors"
                            >
                              {department.users.length} Members
                            </button>
                          ) : (
                            <span>{department.users?.length || 0} Members</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Orange Accent Bar */}
                  <div className="h-1 bg-orange-500"></div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-8">
              <CustomPagination
                page={page}
                setPage={setPage}
                totalPages={Math.ceil(total / perPage)}
                totalData={total}
              />
            </div>
          </>
        ) : (
          /* Empty State */
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-16">
            <div className="flex flex-col items-center justify-center text-center max-w-md mx-auto">
              <div className="relative mb-6">
                <div className="bg-orange-50 rounded-full p-8">
                  <Building2 className="w-16 h-16 text-orange-600" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                No Departments Found
              </h3>
              <p className="text-gray-600 leading-relaxed mb-6">
                Get started by creating your first department to organize your
                team structure.
              </p>
              <button className="flex items-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-xl hover:bg-orange-700 transition-all shadow-sm">
                <Plus className="w-5 h-5" />
                Create Department
              </button>
            </div>
          </div>
        )}
      </div>

      {selected && (
        <EditDepartmentModal
          open={openEdit}
          setOpen={setOpenEdit}
          selected={selected}
          setSelected={setSelected}
          setDepartments={setData}
        />
      )}

      {selectedDepartment && (
        <DepartmentMembersModal
          open={openMembers}
          setOpen={setOpenMembers}
          members={selectedDepartment.users || []}
          departmentName={selectedDepartment.name}
        />
      )}
    </div>
  );
};

export default DepartmentList;
