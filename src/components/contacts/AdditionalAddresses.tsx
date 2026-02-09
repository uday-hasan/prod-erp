"use client";
import React, { useState } from "react";
import { MapPin, Edit, X, Save, Loader2, Plus } from "lucide-react";
import { CUSTOMER_ADDRESS } from "@/api/api";
import Swal from "sweetalert2";
import AddAddressModal from "./AddAddressModal";

interface Address {
  id: number;
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postal_code: string;
}

interface AdditionalAddressesProps {
  addresses: Address[];
  customerId: number;
  token: string | null;
  onAddressUpdate: (addresses: Address[]) => void;
  canEdit: boolean;
}

const AdditionalAddresses: React.FC<AdditionalAddressesProps> = ({
  addresses,
  customerId,
  token,
  onAddressUpdate,
  canEdit,
}) => {
  const [editingAddressId, setEditingAddressId] = useState<number | null>(null);
  const [addressEditData, setAddressEditData] = useState<any>({});
  const [addressLoading, setAddressLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleEditAddress = (addressId: number, address: Address) => {
    setEditingAddressId(addressId);
    setAddressEditData({
      name: address.name || "",
      phone: address.phone || "",
      address: address.address || "",
      city: address.city || "",
      state: address.state || "",
      postal_code: address.postal_code || "",
    });
  };

  const handleCancelAddressEdit = () => {
    setEditingAddressId(null);
    setAddressEditData({});
  };

  const handleSaveAddress = async (addressId: number) => {
    setAddressLoading(true);
    try {
      const response = await fetch(`${CUSTOMER_ADDRESS}/${addressId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: JSON.stringify({
          ...addressEditData,
          contact_person: addressEditData.name || "",
          customer_id: customerId,
        }),
      });

      const result = await response.json();
      if (result.success) {
        const updatedAddresses = addresses.map((addr) =>
          addr.id === addressId ? result.data : addr
        );
        onAddressUpdate(updatedAddresses);
        setEditingAddressId(null);
        setAddressEditData({});
        Swal.fire({
          icon: "success",
          title: "Success",
          text: result.message || "Address updated successfully",
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: result.message || "Failed to update address",
        });
      }
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Something went wrong when updating address",
      });
    } finally {
      setAddressLoading(false);
    }
  };

  const handleAddressAdded = (newAddress: Address) => {
    onAddressUpdate([...addresses, newAddress]);
  };

  return (
    <>
      <div className="bg-white/70 rounded-xl p-5 border border-orange-200">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-orange-800 flex items-center space-x-2">
            <MapPin className="h-5 w-5" />
            <span>Additional Addresses</span>
          </h3>
          {canEdit && (
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-all duration-200 text-sm font-medium shadow-md hover:shadow-lg"
            >
              <Plus className="w-4 h-4" />
              <span>Add Address</span>
            </button>
          )}
        </div>

        {addresses.length === 0 ? (
          <div className="text-center py-8">
            <div className="bg-orange-100 p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <MapPin className="h-8 w-8 text-orange-600" />
            </div>
            <p className="text-orange-600 font-medium mb-4">
              No additional addresses found
            </p>
            {canEdit && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center space-x-2 px-6 py-3 bg-orange-600 text-white rounded-xl hover:bg-orange-700 transition-all duration-200 font-semibold shadow-md hover:shadow-lg"
              >
                <Plus className="w-5 h-5" />
                <span>Add Additional Address</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {addresses.map((addr, index) => (
              <div
                key={addr.id}
                className="bg-orange-50 rounded-lg p-4 border border-orange-200"
              >
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-semibold text-orange-800">
                    Address {index + 1}
                  </h4>
                  {editingAddressId === addr.id ? (
                    <div className="flex gap-2">
                      <button
                        onClick={handleCancelAddressEdit}
                        disabled={addressLoading}
                        className="flex items-center space-x-1 px-3 py-1 border border-orange-300 text-orange-700 bg-white rounded-lg hover:bg-orange-50 transition-all duration-200 text-sm font-medium disabled:opacity-50"
                      >
                        <X className="w-3 h-3" />
                        <span>Cancel</span>
                      </button>
                      <button
                        onClick={() => handleSaveAddress(addr.id)}
                        disabled={addressLoading}
                        className="flex items-center space-x-1 px-3 py-1 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-all duration-200 text-sm font-medium disabled:opacity-50"
                      >
                        {addressLoading ? (
                          <>
                            <Loader2 className="w-3 h-3 animate-spin" />
                            <span>Saving...</span>
                          </>
                        ) : (
                          <>
                            <Save className="w-3 h-3" />
                            <span>Save</span>
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    canEdit && (
                      <button
                        onClick={() => handleEditAddress(addr.id, addr)}
                        className="flex items-center space-x-1 px-3 py-1 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-all duration-200 text-sm font-medium"
                      >
                        <Edit className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                    )
                  )}
                </div>
                {editingAddressId === addr.id ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <span className="text-xs font-semibold text-orange-600">
                        Name
                      </span>
                      <input
                        type="text"
                        value={addressEditData.name || ""}
                        onChange={(e) =>
                          setAddressEditData({
                            ...addressEditData,
                            name: e.target.value,
                          })
                        }
                        className="w-full mt-1 px-2 py-1 border border-orange-200 rounded text-sm focus:ring-2 focus:ring-orange-100 focus:border-orange-500 outline-none"
                      />
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-orange-600">
                        Phone
                      </span>
                      <input
                        type="text"
                        value={addressEditData.phone || ""}
                        onChange={(e) =>
                          setAddressEditData({
                            ...addressEditData,
                            phone: e.target.value,
                          })
                        }
                        className="w-full mt-1 px-2 py-1 border border-orange-200 rounded text-sm focus:ring-2 focus:ring-orange-100 focus:border-orange-500 outline-none"
                      />
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-orange-600">
                        Address
                      </span>
                      <input
                        type="text"
                        value={addressEditData.address || ""}
                        onChange={(e) =>
                          setAddressEditData({
                            ...addressEditData,
                            address: e.target.value,
                          })
                        }
                        className="w-full mt-1 px-2 py-1 border border-orange-200 rounded text-sm focus:ring-2 focus:ring-orange-100 focus:border-orange-500 outline-none"
                      />
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-orange-600">
                        City
                      </span>
                      <input
                        type="text"
                        value={addressEditData.city || ""}
                        onChange={(e) =>
                          setAddressEditData({
                            ...addressEditData,
                            city: e.target.value,
                          })
                        }
                        className="w-full mt-1 px-2 py-1 border border-orange-200 rounded text-sm focus:ring-2 focus:ring-orange-100 focus:border-orange-500 outline-none"
                      />
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-orange-600">
                        State
                      </span>
                      <input
                        type="text"
                        value={addressEditData.state || ""}
                        onChange={(e) =>
                          setAddressEditData({
                            ...addressEditData,
                            state: e.target.value,
                          })
                        }
                        className="w-full mt-1 px-2 py-1 border border-orange-200 rounded text-sm focus:ring-2 focus:ring-orange-100 focus:border-orange-500 outline-none"
                      />
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-orange-600">
                        Postal Code
                      </span>
                      <input
                        type="text"
                        value={addressEditData.postal_code || ""}
                        onChange={(e) =>
                          setAddressEditData({
                            ...addressEditData,
                            postal_code: e.target.value,
                          })
                        }
                        className="w-full mt-1 px-2 py-1 border border-orange-200 rounded text-sm focus:ring-2 focus:ring-orange-100 focus:border-orange-500 outline-none"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <span className="text-xs font-semibold text-orange-600">
                        Name
                      </span>
                      <p className="text-orange-800 font-medium text-sm">
                        {addr.name}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-orange-600">
                        Phone
                      </span>
                      <p className="text-orange-800 font-medium text-sm">
                        {addr.phone}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-orange-600">
                        Address
                      </span>
                      <p className="text-orange-800 font-medium text-sm">
                        {addr.address}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-orange-600">
                        City
                      </span>
                      <p className="text-orange-800 font-medium text-sm">
                        {addr.city}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-orange-600">
                        State
                      </span>
                      <p className="text-orange-800 font-medium text-sm">
                        {addr.state}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-orange-600">
                        Postal Code
                      </span>
                      <p className="text-orange-800 font-medium text-sm">
                        {addr.postal_code}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Address Modal */}
      <AddAddressModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        customerId={customerId}
        token={token}
        onSuccess={handleAddressAdded}
      />
    </>
  );
};

export default AdditionalAddresses;
