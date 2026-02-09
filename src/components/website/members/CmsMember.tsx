// "use client";
// import React, { useState } from "react";
// import { Search, Edit2, Trash2, Globe, Eye, Plus } from "lucide-react";
// import { useCmsMembers } from "@/hooks/cms/members/useCmsMembers";
// import AddEditMember from "./AddEditMembers";
// import { CmsMemberInterface } from "@/hooks/cms/members/useCmsMembers";

// const CmsMembers = () => {
//   const { data, filters, handleDelete, loading, setFilters, setData } =
//     useCmsMembers({ hasPermission: true });

//   const [modalType, setModalType] = useState<"add" | "edit" | "view">("add");
//   const [selectedMember, setSelectedMember] =
//     useState<CmsMemberInterface | null>(null);
//   const [isModalOpen, setIsModalOpen] = useState(false);

//   const handleSearch = (value: string) => {
//     setFilters({ ...filters, name: value });
//   };

//   const openModal = (
//     type: "add" | "edit" | "view",
//     member: CmsMemberInterface | null = null
//   ) => {
//     setModalType(type);
//     setSelectedMember(member);
//     setIsModalOpen(true);
//   };

//   const closeModal = () => {
//     setIsModalOpen(false);
//     setSelectedMember(null);
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 p-6">
//       <div className="">
//         {/* Header */}
//         <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
//           <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
//             <h1 className="text-2xl font-bold text-gray-800">Team Members</h1>
//             <button
//               onClick={() => openModal("add")}
//               className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg transition-colors w-fit"
//             >
//               <Plus size={20} />
//               Add Member
//             </button>
//           </div>

//           {/* Search */}
//           <div className="flex-1 relative">
//             <Search
//               className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
//               size={20}
//             />
//             <input
//               type="text"
//               placeholder="Search members..."
//               value={filters.name || ""}
//               onChange={(e) => handleSearch(e.target.value)}
//               className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
//             />
//           </div>
//         </div>

//         {/* Body */}
//         {loading ? (
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//             {[1, 2, 3, 4, 5, 6].map((i) => (
//               <div key={i} className="bg-white rounded-lg shadow-sm p-6">
//                 <div className="h-24 bg-gray-200 rounded mb-4 animate-pulse"></div>
//                 <div className="h-6 bg-gray-200 rounded w-3/4 mb-2 animate-pulse"></div>
//                 <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse"></div>
//               </div>
//             ))}
//           </div>
//         ) : !data || data.length === 0 ? (
//           <div className="bg-white rounded-lg shadow-sm p-12 text-center">
//             <div className="w-24 h-24 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
//               <Globe size={48} className="text-orange-500" />
//             </div>
//             <h2 className="text-2xl font-bold text-gray-800 mb-2">
//               No Members Found
//             </h2>
//             <p className="text-gray-500 mb-6">
//               Get started by adding your first team member.
//             </p>
//             <button
//               onClick={() => openModal("add")}
//               className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg transition-colors"
//             >
//               <Plus size={20} />
//               Add Your First Member
//             </button>
//           </div>
//         ) : (
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//             {data.map((member) => (
//               <div
//                 key={member.id}
//                 className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden"
//               >
//                 <div className="p-6">
//                   <div className="h-24 flex items-center justify-center mb-4 bg-gray-50 rounded-lg">
//                     {typeof member.profile === "string" ? (
//                       <img
//                         src={member.profile}
//                         alt={member.name}
//                         className="max-h-20 max-w-full object-contain"
//                       />
//                     ) : (
//                       <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center">
//                         <span className="text-2xl font-bold text-orange-500">
//                           {member.name?.charAt(0)?.toUpperCase() || "U"}
//                         </span>
//                       </div>
//                     )}
//                   </div>

//                   <h3 className="text-lg font-semibold text-gray-800 mb-2 truncate">
//                     {member.name}
//                   </h3>
//                   <p className="text-sm text-gray-600 mb-3 truncate">
//                     {member.designation}
//                   </p>

//                   <div className="mb-4">
//                     <span
//                       className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
//                         member.status === "active"
//                           ? "bg-green-100 text-green-700"
//                           : "bg-gray-100 text-gray-600"
//                       }`}
//                     >
//                       {member.status?.charAt(0)?.toUpperCase() +
//                         member.status?.slice(1)}
//                     </span>
//                   </div>

//                   <div className="flex gap-2 pt-4 border-t border-gray-100">
//                     <button
//                       onClick={() => openModal("view", member)}
//                       className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
//                     >
//                       <Eye size={16} />
//                       View
//                     </button>
//                     <button
//                       onClick={() => openModal("edit", member)}
//                       className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-orange-50 text-orange-600 hover:bg-orange-100 rounded-lg transition-colors"
//                     >
//                       <Edit2 size={16} />
//                       Edit
//                     </button>
//                     <button
//                       onClick={() => member.id && handleDelete(member.id)}
//                       className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
//                     >
//                       <Trash2 size={16} />
//                       Delete
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </div>
//         )}
//       </div>

//       {/* Controlled modal */}
//       <AddEditMember
//         isOpen={isModalOpen}
//         onClose={closeModal}
//         setMember={setData as any}
//         type={modalType}
//         member={selectedMember}
//       />
//     </div>
//   );
// };

// export default CmsMembers;

"use client";
import React, { useState } from "react";
import {
  Search,
  Edit2,
  Trash2,
  Globe,
  Eye,
  Plus,
  Building2,
} from "lucide-react";
import { useCmsMembers } from "@/hooks/cms/members/useCmsMembers";
import AddEditMember from "./AddEditMembers";
import { CmsMemberInterface } from "@/hooks/cms/members/useCmsMembers";
import CustomInput from "@/components/shared/custom/CustomInput";
import CustomPagination from "@/components/shared/custom/CustomPagination";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "@/components/auth/Unauthorized";

const CmsMembers = () => {
  const { checkAccess } = useCheckPermission();
  const editTeam = checkAccess("company-team.update");
  const viewTeam = checkAccess("company-team.view");
  const listTeam = checkAccess("company-team.list");
  const addTeam = checkAccess("company-team.create");
  const deleteTeam = checkAccess("company-team.delete");
  const {
    data,
    filters,
    handleDelete,
    loading,
    setFilters,
    setData,
    page,
    perPage,
    setPage,
    total: totalData,
  } = useCmsMembers({ hasPermission: listTeam });

  const [modalType, setModalType] = useState<"add" | "edit" | "view">("add");
  const [selectedMember, setSelectedMember] =
    useState<CmsMemberInterface | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSearch = (value: string) => {
    setFilters({ ...filters, name: value });
  };

  const openModal = (
    type: "add" | "edit" | "view",
    member: CmsMemberInterface | null = null
  ) => {
    setModalType(type);
    setSelectedMember(member);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedMember(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="">
        {/* Header Section */}
        {(listTeam || addTeam) && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8 mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8">
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-2">
                  Team Members
                </h1>
                <p className="text-base text-gray-500">
                  Manage and organize your team members
                </p>
              </div>
              {addTeam && (
                <button
                  onClick={() => openModal("add")}
                  className="flex items-center justify-center gap-3 bg-orange-600 hover:bg-orange-700 text-white px-8 py-4 rounded-xl transition-all font-semibold text-base shadow-lg shadow-orange-600/30 w-full lg:w-auto"
                >
                  <Plus className="w-5 h-5" />
                  Add Member
                </button>
              )}
            </div>

            {/* Search */}
            {listTeam && (
              <div className="relative">
                <CustomInput
                  type="text"
                  placeholder="Search members by name..."
                  value={filters.name || ""}
                  onChange={(e) => handleSearch(e.target.value)}
                />
              </div>
            )}
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8"
              >
                <div className="h-32 bg-gray-200 rounded-xl mb-6 animate-pulse"></div>
                <div className="h-7 bg-gray-200 rounded-lg w-3/4 mb-3 animate-pulse"></div>
                <div className="h-5 bg-gray-200 rounded-lg w-1/2 mb-6 animate-pulse"></div>
                <div className="h-12 bg-gray-200 rounded-lg animate-pulse"></div>
              </div>
            ))}
          </div>
        ) : !viewTeam ? (
          <Unauthorized requiredPermission="company-team.list" />
        ) : !data || data.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 sm:p-16 text-center">
            <div className="w-28 h-28 bg-orange-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <Building2 className="w-14 h-14 text-orange-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-3">
              No Members Found
            </h2>
            <p className="text-lg text-gray-500 mb-8 max-w-md mx-auto">
              Get started by adding your first team member.
            </p>
            <button
              onClick={() => openModal("add")}
              className="inline-flex items-center gap-3 bg-orange-600 hover:bg-orange-700 text-white px-8 py-4 rounded-xl transition-all font-semibold text-base shadow-lg shadow-orange-600/30"
            >
              <Plus className="w-5 h-5" />
              Add Your First Member
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.map((member) => (
              <div
                key={member.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-200 hover:shadow-xl hover:border-orange-200 transition-all duration-300 overflow-hidden group"
              >
                <div className="p-4">
                  <div className="flex flex-row-reverse justify-between">
                    {/* Profile (left visual) */}
                    <div className="w-36 flex items-center justify-center mb-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border border-gray-200 group-hover:border-orange-200 transition-all">
                      {typeof member.profile === "string" && member.profile ? (
                        <img
                          src={member.profile}
                          alt={member.name}
                          className="max-h-full max-w-full object-contain"
                        />
                      ) : (
                        <div className="w-20 h-20 bg-orange-100 rounded-2xl flex items-center justify-center">
                          <span className="text-3xl font-bold text-orange-600">
                            {member.name?.charAt(0).toUpperCase() || "U"}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex-1 pr-4">
                      {/* Member Info */}
                      <h3 className="text-xl font-bold text-gray-900 mb-3 truncate">
                        {member.name}
                      </h3>
                      <p className="text-sm text-gray-600 mb-5 truncate">
                        {member.designation}
                      </p>

                      {/* Status */}
                      <div className="mb-6">
                        <span
                          className={`inline-flex items-center px-4 py-2 rounded-lg text-sm font-semibold ${
                            member.status === "active"
                              ? "active-status"
                              : "inactive-status"
                          }`}
                        >
                          {member.status === "active" ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 mt-1">
                    {viewTeam && (
                      <button
                        className="border border-blue-300 text-blue-600 hover:bg-blue-50 rounded-lg px-4 py-2 flex items-center gap-2"
                        onClick={() => openModal("view", member)}
                        title="See Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    )}

                    {editTeam && (
                      <button
                        className="border border-amber-300 text-amber-600 hover:bg-amber-50 rounded-lg px-4 py-2 flex items-center gap-2"
                        onClick={() => openModal("edit", member)}
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    )}

                    {deleteTeam && (
                      <button
                        className="border border-red-300 text-red-600 hover:bg-red-50 rounded-lg px-4 py-2 flex items-center gap-2"
                        onClick={() => member.id && handleDelete(member.id)}
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <CustomPagination
        page={page}
        setPage={setPage}
        totalPages={Math.ceil(totalData / perPage)}
        totalData={totalData}
      />

      {/* Modal */}
      {isModalOpen && (
        <AddEditMember
          isOpen={isModalOpen}
          onClose={closeModal}
          setMember={setData as any}
          type={modalType}
          member={selectedMember}
        />
      )}
    </div>
  );
};

export default CmsMembers;
