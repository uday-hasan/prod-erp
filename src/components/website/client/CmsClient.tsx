"use client";
import CustomInput from "@/components/shared/custom/CustomInput";
import CustomPagination from "@/components/shared/custom/CustomPagination";
import { Button } from "@/components/ui/button";
import {
  CmsClientInterface,
  useCmsClient,
} from "@/hooks/cms/client/useCmsClient";
import {
  Building2,
  EyeIcon,
  Globe,
  PenSquare,
  Plus,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import AddEditClientModal from "./AddEditClient";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "@/components/auth/Unauthorized";

const CmsClient = () => {
  const { checkAccess } = useCheckPermission();
  const editClient = checkAccess("company-client.update");
  const viewClient = checkAccess("company-client.view");
  const listClient = checkAccess("company-client.list");
  const addClient = checkAccess("company-client.create");
  const deleteClient = checkAccess("company-client.delete");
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
  } = useCmsClient({ hasPermission: listClient });
  const [modalType, setModalType] = useState<"add" | "edit" | "view">("add");
  const [selectedClient, setSelectedClient] =
    useState<CmsClientInterface | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSearch = (value: string) => {
    setFilters({ ...filters, client_name: value });
  };

  const openModal = (
    type: "add" | "edit" | "view",
    client: CmsClientInterface | null = null
  ) => {
    setModalType(type);
    setSelectedClient(client);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="">
        {/* Header Section */}
        {(listClient || addClient) && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-4 mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Clients
                </h1>
                <p className="text-base text-gray-500">
                  Manage and organize your client portfolio
                </p>
              </div>
              {addClient && (
                <button
                  onClick={() => openModal("add")}
                  className="flex items-center justify-center gap-3 bg-orange-600 hover:bg-orange-700 text-white px-8 py-2 rounded-xl transition-all font-semibold text-base shadow-lg shadow-orange-600/30 w-full lg:w-auto"
                >
                  <Plus className="w-5 h-5" />
                  Add Client
                </button>
              )}
            </div>

            {/* Search */}
            {listClient && (
              <div className="relative">
                <CustomInput
                  onChange={(e: any) => handleSearch(e.target.value)}
                  type="text"
                  placeholder="Search clients by name..."
                  value={filters.client_name}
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
        ) : !listClient ? (
          <Unauthorized requiredPermission="company-client.list" />
        ) : !data || data.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 sm:p-16 text-center">
            <div className="w-28 h-28 bg-orange-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <Building2 className="w-14 h-14 text-orange-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-3">
              No Clients Found
            </h2>
            <p className="text-lg text-gray-500 mb-8 max-w-md mx-auto">
              Get started by adding your first client to the system and start
              managing your portfolio.
            </p>
            <button
              onClick={() => openModal("add")}
              className="inline-flex items-center gap-3 bg-orange-600 hover:bg-orange-700 text-white px-8 py-4 rounded-xl transition-all font-semibold text-base shadow-lg shadow-orange-600/30"
            >
              <Plus className="w-5 h-5" />
              Add Your First Client
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.map((client) => (
              <div
                key={client.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-200 hover:shadow-xl hover:border-orange-200 transition-all duration-300 overflow-hidden group"
              >
                <div className="p-4">
                  <div className="flex flex-row-reverse justify-between">
                    {/* Logo */}
                    <div className="w-36 flex items-center justify-center mb-6 rounded-xl  group-hover:border-orange-200 transition-all aspect-square">
                      {typeof client.client_logo === "string" &&
                      client.client_logo ? (
                        <img
                          src={client.client_logo}
                          alt={client.client_name}
                          className="max-h-full max-w-full object-contain "
                        />
                      ) : (
                        <div className="w-20 h-20 bg-orange-100 rounded-2xl flex items-center justify-center">
                          <span className="text-3xl font-bold text-orange-600">
                            {client.client_name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                    </div>
                    <div>
                      {/* Client Info */}
                      <h3 className="text-xl font-bold text-gray-900 mb-3 truncate">
                        {client.client_name}
                      </h3>
                      <a
                        href={client.website_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm font-medium text-orange-600 hover:text-orange-700 mb-5 truncate"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Globe className="w-4 h-4 flex-shrink-0" />
                        <span className="truncate">Website</span>
                      </a>

                      {/* Status */}
                      <div className="mb-6">
                        <span
                          className={`inline-flex items-center px-4 py-2 rounded-lg text-sm font-semibold ${
                            client.status === "active"
                              ? "active-status"
                              : "inactive-status"
                          }`}
                        >
                          {client.status === "active" ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </div>
                  </div>
                  {/* Actions */}
                  <div className="flex gap-3 mt-1">
                    {viewClient && (
                      <Button
                        variant="outline"
                        className="border-blue-300 text-blue-600 hover:bg-blue-50 rounded-lg px-4"
                        onClick={() => openModal("view", client)}
                        title="See Details"
                      >
                        <EyeIcon className="h-4 w-4" />
                      </Button>
                    )}
                    {editClient && (
                      <Button
                        variant="outline"
                        className="border-amber-300 text-amber-600 hover:bg-amber-50 rounded-lg px-4"
                        onClick={() => openModal("edit", client)}
                        title="Edit"
                      >
                        <PenSquare className="h-4 w-4" />
                      </Button>
                    )}
                    {deleteClient && (
                      <Button
                        variant="outline"
                        title="Delete"
                        className="border-red-300 text-red-600 hover:bg-red-50 rounded-lg px-4"
                        onClick={() => client.id && handleDelete(client.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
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
        <AddEditClientModal
          type={modalType}
          client={selectedClient}
          open={isModalOpen}
          setOpen={setIsModalOpen}
          setClient={setData}
        />
      )}
    </div>
  );
};

export default CmsClient;
