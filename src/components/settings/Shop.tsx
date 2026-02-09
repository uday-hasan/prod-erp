"use client";
import React, { useState } from "react";
import { Edit2 } from "lucide-react";

interface ContactInfo {
  address: string;
  email: string;
  phone: string;
  note: string;
  currency: string;
  logo: string;
}

const Shop: React.FC = () => {
  const [contactInfo, setContactInfo] = useState<ContactInfo>({
    address:
      "151/4 agargone taltola mukti housing customer ->8802226622681 01303-616299",
    email: "tanvir001@live.com tanvir@codexlube.com info@codexlube.com",
    phone: "01718-717601,01675-908571",
    note: "Thank you for your business!",
    currency: "Tk",
    logo: "CODEX Oil International",
  });

  const [editingField, setEditingField] = useState<string | null>(null);

  const handleEdit = (field: string) => {
    setEditingField(field);
  };

  const handleSave = (field: string, value: string) => {
    setContactInfo((prev) => ({
      ...prev,
      [field]: value,
    }));
    setEditingField(null);
  };

  const EditableField: React.FC<{
    label: string;
    value: string;
    field: string;
    icon?: React.ReactNode;
    multiline?: boolean;
  }> = ({ label, value, field, icon, multiline = false }) => {
    const [tempValue, setTempValue] = useState(value);

    React.useEffect(() => {
      setTempValue(value);
    }, [value]);

    const isEditing = editingField === field;

    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6 transition-all duration-200 hover:shadow-md">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              {icon && <span className="text-orange-500 text-sm">{icon}</span>}
              <label className="text-sm font-medium text-gray-600">
                {label}
              </label>
            </div>

            {isEditing ? (
              <div className="space-y-3">
                {multiline ? (
                  <textarea
                    value={tempValue}
                    onChange={(e) => setTempValue(e.target.value)}
                    className="w-full p-3 border border-orange-200 rounded-md focus:ring-2 focus:ring-orange-400 focus:border-transparent resize-none"
                    rows={3}
                    autoFocus
                  />
                ) : (
                  <input
                    type="text"
                    value={tempValue}
                    onChange={(e) => setTempValue(e.target.value)}
                    className="w-full p-3 border border-orange-200 rounded-md focus:ring-2 focus:ring-orange-400 focus:border-transparent"
                    autoFocus
                  />
                )}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleSave(field, tempValue)}
                    className="px-4 py-2 bg-orange-500 text-white rounded-md hover:bg-orange-600 transition-colors text-sm font-medium"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setEditingField(null)}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors text-sm font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-gray-800 text-sm sm:text-base leading-relaxed break-words">
                {field === "logo" ? (
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                      <span className="text-orange-600 font-bold text-xs">
                        CX
                      </span>
                    </div>
                    <span className="font-semibold text-orange-600">
                      {value}
                    </span>
                  </div>
                ) : (
                  value
                )}
              </div>
            )}
          </div>

          {!isEditing && (
            <button
              onClick={() => handleEdit(field)}
              className="flex-shrink-0 p-2 bg-orange-500 text-white rounded-md hover:bg-orange-600 transition-colors group"
              aria-label={`Edit ${label}`}
            >
              <Edit2
                size={16}
                className="group-hover:scale-110 transition-transform"
              />
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">
            Contact Information
          </h1>
          <p className="text-gray-600">Manage your business contact details</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          <EditableField
            label="Shop Address"
            value={contactInfo.address}
            field="address"
            icon="🏠"
            multiline={true}
          />

          <EditableField
            label="Shop Email"
            value={contactInfo.email}
            field="email"
            icon="📧"
            multiline={true}
          />

          <EditableField
            label="Shop Phone"
            value={contactInfo.phone}
            field="phone"
            icon="📞"
          />

          <EditableField
            label="Shop Note"
            value={contactInfo.note}
            field="note"
            icon="📝"
          />

          <EditableField
            label="Currency"
            value={contactInfo.currency}
            field="currency"
            icon="💰"
          />

          <EditableField
            label="Shop Logo"
            value={contactInfo.logo}
            field="logo"
            icon="🏢"
          />
        </div>
      </div>
    </div>
  );
};

export default Shop;
