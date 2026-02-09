"use client";
import React, { useState } from "react";
import { Eye, EyeOff, KeyRound, Lock, Save, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import Swal from "sweetalert2";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { PASSWORD_UPDATE_API } from "@/api/api";
import { setError } from "@/redux/features/user/userSlice";
import { Button } from "../ui/button";
import CustomInput from "../shared/custom/CustomInput";

export default function ChangePassword() {
  const { token, error } = useSelector((state: RootState) => state.user);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    old_password: "",
    password: "",
    password_confirmation: "",
  });

  const onModalClose = () => {
    if (open) {
      setOpen(false);
      dispatch(setError(""));
    } else {
      setOpen(true);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    if (form.password !== form.password_confirmation) {
      dispatch(setError("New password and confirmation do not match"));
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(PASSWORD_UPDATE_API, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();
      if (data.success) {
        Swal.fire({
          icon: "success",
          title: "Password Changed",
          text: data.message || "Your password has been updated successfully",
        });
        setOpen(false);
        setForm({
          old_password: "",
          password: "",
          password_confirmation: "",
        });
        dispatch(setError(""));
      } else {
        dispatch(
          setError(
            data.message || "Something went wrong when changing password"
          )
        );
      }
    } catch (error) {
      console.error(error);
      dispatch(setError("Something went wrong when changing password"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onModalClose}>
      <DialogTrigger asChild>
        <Button
          variant={"primary"}
          onClick={() => setOpen(true)}
        >
          <KeyRound className="w-4 h-4" />
          <span>Change Password</span>
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-orange-800">Change Password</DialogTitle>
          <DialogDescription>
            Update your account password. Please enter your old password and the
            new one.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          {/* Old Password */}
          <div>
            <label

              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Old Password *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock size={20} className="text-gray-400" />
              </div>
              <CustomInput

                name="old_password"
                type={showPassword ? "text" : "password"}
                required
                value={form.old_password}
                onChange={handleChange}
                placeholder="Enter your old password"
                className="w-full rounded-2xl border border-gray-200 bg-white pl-12 pr-12 py-4 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring focus:ring-orange-500 focus:border-orange-500 transition-all duration-300"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center"
              >
                {showPassword ? (
                  <EyeOff
                    size={20}
                    className="text-gray-400 hover:text-gray-600"
                  />
                ) : (
                  <Eye
                    size={20}
                    className="text-gray-400 hover:text-gray-600"
                  />
                )}
              </button>
            </div>
          </div>
          {/* New Password */}
          <div>
            <label

              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              New Password *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock size={20} className="text-gray-400" />
              </div>
              <CustomInput
                name="password"
                type={showPassword ? "text" : "password"}
                required
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your new password"
                className="w-full rounded-2xl border border-gray-200 bg-white pl-12 pr-12 py-4 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring focus:ring-orange-500 focus:border-orange-500 transition-all duration-300"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center"
              >
                {showPassword ? (
                  <EyeOff
                    size={20}
                    className="text-gray-400 hover:text-gray-600"
                  />
                ) : (
                  <Eye
                    size={20}
                    className="text-gray-400 hover:text-gray-600"
                  />
                )}
              </button>
            </div>
          </div>
          {/* New Password */}
          <div>
            <label
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Password Confirmation *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock size={20} className="text-gray-400" />
              </div>
              <CustomInput
                name="password_confirmation"
                type={showPassword ? "text" : "password"}
                required
                value={form.password_confirmation}
                onChange={handleChange}
                placeholder="Enter your confirm password"
                className="w-full rounded-2xl border border-gray-200 bg-white pl-12 pr-12 py-4 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring focus:ring-orange-500 focus:border-orange-500 transition-all duration-300"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center"
              >
                {showPassword ? (
                  <EyeOff
                    size={20}
                    className="text-gray-400 hover:text-gray-600"
                  />
                ) : (
                  <Eye
                    size={20}
                    className="text-gray-400 hover:text-gray-600"
                  />
                )}
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-orange-300 bg-orange-50 px-4 py-3 text-sm text-orange-700 flex items-start gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 text-orange-500 mt-0.5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M18 10A8 8 0 11 2 10a8 8 0 0116 0zm-7-4a1 1 0 00-2 0v4a1 1 0 002 0V6zm0 8a1 1 0 100-2 1 1 0 000 2z"
                clipRule="evenodd"
              />
            </svg>
            <p className="flex-1">{error}</p>
          </div>
        )}

        <DialogFooter className="mt-6">
          <DialogClose asChild>
            <Button
              variant={"outline"}
              onClick={() => setOpen(false)}
            >
              <X className="w-4 h-4" />
              <span>Cancel</span>
            </Button>
          </DialogClose>
          <Button
            disabled={loading}
            onClick={handleSave}
            variant={"primary"}
          >
            <Save className="w-4 h-4" />
            <span>{loading ? "Saving..." : "Update Password"}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
