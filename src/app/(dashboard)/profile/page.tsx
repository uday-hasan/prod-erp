"use client";
import React, { useState } from "react";
import {
  User,
  Mail,
  Phone,
  Calendar,
  Shield,
  Edit,
  Save,
  X,
  UserCheck,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog"; // shadcn dialog
import Swal from "sweetalert2";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { PROFILE_UPDATE_API } from "@/api/api";
import { setError, setUser } from "@/redux/features/user/userSlice";
import ChangePassword from "@/components/auth/ChangePassword";
import FileUpload from "@/components/shared/custom/FileUpload";
import CustomInput from "@/components/shared/custom/CustomInput";
import CustomBasicSelect from "@/components/shared/custom/CustomBasicSelect";
import { Button } from "@/components/ui/button";
// format date util
const formatDate = (iso: string) => {
  if (!iso) return "N/A";
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export default function UserProfile() {
  const { user, token, error, roles } = useSelector((state: RootState) => state.user);
  const [profileData, setProfileData] = useState({ ...user });
  const [loading, setLoading] = useState(false);
  const [editData, setEditData] = useState({ ...profileData });
  const dispatch = useDispatch();
  const [openEdit, setOpenEdit] = useState(false);
  const handleSave = async () => {
    setLoading(true);
    try {
      const formData = new FormData();

      // Append editData fields
      Object.entries(editData || {}).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          if (value instanceof File) {
            formData.append(key, value); // file
          } else {
            formData.append(key, String(value)); // convert everything else to string
          }
        }
      });

      // Add/override city field
      formData.set("city", "2");
      formData.get("profile_picture");
      if (typeof formData.get("profile_picture") === "string") {
        formData.delete("profile_picture");
      }

      const response = await fetch(PROFILE_UPDATE_API, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`, // don't set Content-Type manually
          Accept: "application/json",
        },
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setProfileData({ ...data.data });
        dispatch(
          setUser({
            user: { ...data.data },
            token,
            roles

          })
        );
        Swal.fire({
          icon: "success",
          title: "Success",
          text: data.message || "Profile updated successfully",
        });
        setOpenEdit(false);
        dispatch(setError(""));
      } else {
        dispatch(
          setError(data.message || "Something went wrong when updating profile")
        );
      }
    } catch (error) {
      console.error("Profile update error:", error);
      dispatch(setError("Unexpected error occurred."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 p-4 md:p-8">
      <div className="max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-orange-800 mb-2">
            User Profile
          </h1>
          <p className="text-orange-600">Manage your account information</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-orange-100">
              <div className="text-center mb-6">
                <div className="w-24 h-24 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full mx-auto mb-4 flex items-center justify-center">
                  {user?.profile_picture ? (
                    <img
                      src={user.profile_picture}
                      alt={user.email}
                      className="w-24 h-24 object-cover rounded-full"
                    />
                  ) : (
                    <User className="w-12 h-12 text-white" />
                  )}
                </div>
                <h2 className="text-2xl font-bold text-gray-800">
                  {profileData.name}
                </h2>
                <p className="text-orange-600 font-medium">
                  {profileData.designation || "N/A"}
                </p>

                {/* Status */}
                <div
                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm mt-2 ${profileData.status === "active"
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                    }`}
                >
                  <div
                    className={`w-2 h-2 rounded-full mr-2 ${profileData.status === "active"
                      ? "bg-green-500"
                      : "bg-red-500"
                      }`}
                  ></div>
                  {profileData.status}
                </div>
              </div>

              {/* Contact + Roles */}
              <div className="space-y-3">
                <div className="flex items-center text-gray-600">
                  <UserCheck className="w-4 h-4 mr-3 text-orange-500" />
                  <span className="text-sm">{profileData.username}</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <Mail className="w-4 h-4 mr-3 text-orange-500" />
                  <span className="text-sm">{profileData.email}</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <Phone className="w-4 h-4 mr-3 text-orange-500" />
                  <span className="text-sm">{profileData.phone || "N/A"}</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <Calendar className="w-4 h-4 mr-3 text-orange-500" />
                  <span className="text-sm">
                    Joined{" "}
                    {profileData.created_at
                      ? formatDate(profileData.created_at)
                      : "N/A"}
                  </span>
                </div>
              </div>

              {/* Edit Dialog */}
              <div className="flex gap-2 mt-2">


                <Dialog open={openEdit} onOpenChange={setOpenEdit}>
                  <DialogTrigger asChild>
                    <Button
                      variant={"primary"}
                      onClick={() => setOpenEdit(true)}
                    >
                      <Edit className="w-4 h-4" />
                      <span>Edit Profile</span>
                    </Button>
                  </DialogTrigger>

                  <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle className="text-orange-800">
                        Edit Profile
                      </DialogTitle>
                      <DialogDescription>
                        Make changes to your profile information below.
                      </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 mt-4">
                      {/* Name */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Name
                        </label>
                        <CustomInput
                          type="text"
                          value={editData.name || ""}
                          onChange={(e) =>
                            setEditData({ ...editData, name: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-colors"
                        />
                      </div>

                      {/* Designation */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Designation
                        </label>
                        <CustomInput
                          type="text"
                          value={editData.designation || ""}
                          onChange={(e) =>
                            setEditData({
                              ...editData,
                              designation: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-colors"
                        />
                      </div>

                      {/* Email */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Email
                        </label>
                        <CustomInput
                          type="email"
                          value={editData.email || ""}
                          onChange={(e) =>
                            setEditData({ ...editData, email: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-colors"
                        />
                      </div>

                      {/* Phone */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Phone
                        </label>
                        <CustomInput
                          type="tel"
                          value={editData.phone || ""}
                          onChange={(e) =>
                            setEditData({ ...editData, phone: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-colors"
                        />
                      </div>

                      {/* DOB */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Date of Birth
                        </label>
                        <CustomInput
                          type="date"
                          value={editData.dob || ""}
                          onChange={(e) =>
                            setEditData({ ...editData, dob: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-colors"
                        />
                      </div>

                      {/* Gender */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Gender
                        </label>
                        <CustomBasicSelect
                          value={editData.gender || ""}
                          onChange={(e) =>
                            setEditData({
                              ...editData,
                              gender: e as
                                | "male"
                                | "female"
                                | "other",
                            })
                          }
                          data={[
                            { value: "male", label: "Male" },
                            { value: "female", label: "Female" },
                            { value: "other", label: "Other" },
                          ]}
                        />
                      </div>

                      {/* Address */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Street Address
                        </label>
                        <CustomInput
                          type="text"
                          value={editData.street_address || ""}
                          onChange={(e) =>
                            setEditData({
                              ...editData,
                              street_address: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-colors"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            City
                          </label>
                          <CustomInput
                            type="text"
                            value={editData.city || ""}
                            onChange={(e) =>
                              setEditData({ ...editData, city: e.target.value })
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-colors"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Post Code
                          </label>
                          <CustomInput
                            type="text"
                            value={editData.post_code || ""}
                            onChange={(e) =>
                              setEditData({
                                ...editData,
                                post_code: e.target.value,
                              })
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-colors"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Country
                        </label>
                        <CustomInput
                          type="text"
                          value={editData.country || ""}
                          onChange={(e) =>
                            setEditData({ ...editData, country: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Profile Photo
                        </label>
                        {typeof editData.profile_picture === "string" && editData.profile_picture ? <div>
                          <img src={editData.profile_picture} alt="" />
                          <button onClick={() => setEditData({ ...editData, profile_picture: "" })} className="mt-2 text-orange-500">Remove</button>
                        </div> : <FileUpload
                          file={editData.profile_picture || ""}
                          onChange={(e) =>
                            setEditData({
                              ...editData,
                              profile_picture: e as File | string,
                            })
                          }
                        />}
                      </div>
                    </div>

                    <div className="mt-2 w-full flex flex-col">
                      {error && (
                        <div className="bg-red-50 border border-red-300 text-red-800 px-4 py-2 rounded-lg mb-2 flex items-center space-x-1">
                          <svg
                            className="w-4 h-4 flex-shrink-0"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                          <span className="text-sm">{error}</span>
                        </div>
                      )}

                      <div className="flex gap-3 justify-end">
                        <DialogClose asChild>
                          <Button
                            variant={"outline"}
                            onClick={() => {
                              setOpenEdit(false);
                              dispatch(setError(""));
                            }}
                          >
                            <X className="w-4 h-4" />
                            <span>Cancel</span>
                          </Button>
                        </DialogClose>

                        <Button
                          variant={"primary"}
                          disabled={loading}
                          onClick={handleSave}
                          className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                        >
                          <Save className="w-4 h-4" />
                          <span>{loading ? "Saving..." : "Save Changes"}</span>
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
                <ChangePassword />
              </div>
            </div>
          </div>

          {/* Details Panel */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-orange-100">
              <h3 className="text-xl font-semibold text-orange-800 mb-4">
                Account Details
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Personal Info */}
                <div>
                  <h4 className="text-orange-600 font-medium mb-2">
                    Personal Information
                  </h4>
                  <p className="text-sm text-gray-600">Name</p>
                  <p className="font-medium text-gray-800">
                    {profileData.name}
                  </p>
                  <p className="text-sm text-gray-600 mt-2">Designation</p>
                  <p className="font-medium text-gray-800">
                    {profileData.designation || "N/A"}
                  </p>
                  <p className="text-sm text-gray-600 mt-2">Date of Birth</p>
                  <p className="font-medium text-gray-800">
                    {profileData.dob ? formatDate(profileData.dob) : "N/A"}
                  </p>
                  <p className="text-sm text-gray-600 mt-2">Gender</p>
                  <p className="font-medium text-gray-800 capitalize">
                    {profileData.gender || "N/A"}
                  </p>
                </div>

                {/* Contact Info */}
                <div>
                  <h4 className="text-orange-600 font-medium mb-2">
                    Contact Information
                  </h4>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-medium text-gray-800">
                    {profileData.email}
                  </p>
                  <p className="text-sm text-gray-600 mt-2">Phone</p>
                  <p className="font-medium text-gray-800">
                    {profileData.phone || "N/A"}
                  </p>
                  <p className="text-sm text-gray-600 mt-2">Address</p>
                  <p className="font-medium text-gray-800">
                    {[
                      profileData.street_address,
                      profileData.city,
                      profileData.post_code,
                      profileData.country,
                    ]
                      .filter(Boolean)
                      .join(", ") || "N/A"}
                  </p>
                </div>

                {/* Account Status */}
                <div>
                  <h4 className="text-orange-600 font-medium mb-2">
                    Account Status
                  </h4>
                  <span
                    className={`inline-block px-2 py-1 rounded text-sm font-medium ${profileData.status === "active"
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                      }`}
                  >
                    {profileData.status}
                  </span>
                </div>

                {/* Registration */}
                <div>
                  <h4 className="text-orange-600 font-medium mb-2">
                    Registration Details
                  </h4>
                  <p className="text-sm text-gray-600">Joined On</p>
                  <p className="font-medium text-gray-800">
                    {profileData.created_at
                      ? formatDate(profileData.created_at)
                      : "N/A"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
