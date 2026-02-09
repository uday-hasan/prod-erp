"use client";
import { PASSWORD_FORGOT_API, PASSWORD_RESET_API } from "@/api/api";
import { setError } from "@/redux/features/user/userSlice";
import { RootState } from "@/redux/rootReducer";
import { ChefHat, Eye, EyeOff, Lock, LogIn, Mail, Send } from "lucide-react";
import Link from "next/link";
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Swal from "sweetalert2";

const ForgotPassword = () => {
  const { error } = useSelector((state: RootState) => state.user);
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    otp_code: "",
    password_confirmation: "",
  });
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    dispatch(setError(""));
    try {
      if (step === 1) {
        const res = await fetch(PASSWORD_FORGOT_API, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({ email: formData.email }),
        });
        const result = await res.json();
        if (result.success) {
          setStep(2);
        } else {
          dispatch(setError(result.message));
        }
        setLoading(false);
      } else if (step === 2) {
        setLoading(true);
        const res = await fetch(PASSWORD_RESET_API, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({ ...formData }),
        });
        const result = await res.json();
        if (result.success) {
          Swal.fire({
            icon: "success",
            title: "Success",
            text: result.message || "Password reset successfully",
          });
          setFormData({
            email: "",
            otp_code: "",
            password: "",
            password_confirmation: "",
          });
        } else {
          dispatch(
            setError(
              result.message || "Something went wrong when reseting password"
            )
          );
        }
        setLoading(false);
      }
    } catch (error) {
      console.log(error);
    }
  };
  return (
    <div className="w-full max-w-md">
      {/* Mobile Logo */}
      <div className="lg:hidden text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-r from-orange-600 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <ChefHat size={32} className="text-white" />
        </div>
        {step === 1 && (
          <h1 className="text-2xl font-bold text-gray-900">
            Forgot your password?
          </h1>
        )}
        {step === 2 && (
          <h1 className="text-2xl font-bold text-gray-900">Provide OTP</h1>
        )}
        {step === 1 && <p className="text-gray-600">Reset your password</p>}
        {step === 2 && (
          <p className="text-gray-600">An OTP sent to your email</p>
        )}
      </div>

      {/* Desktop Header */}
      <div className="hidden lg:block mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {step === 1 && (
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-500">
              Forgot your password?
            </span>
          )}
          {step === 2 && (
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-500">
              Provide OTP
            </span>
          )}
        </h1>
        {step === 1 && <p className="text-gray-600">Reset your password</p>}
        {step === 2 && (
          <p className="text-gray-600">An OTP sent to your email</p>
        )}
        {error && (
          <div className="w-full rounded-xl border border-orange-400 bg-orange-50 text-orange-700 px-4 py-3 mt-3 text-base flex items-start gap-2">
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
      </div>

      {/* Login Form */}
      <div>
        <form onSubmit={handleSubmit} className="space-y-2">
          {/* Email Field */}
          {step === 1 && (
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Email Address *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail size={20} className="text-gray-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter your email"
                  className="w-full rounded-2xl border-2 border-gray-200 bg-white pl-12 pr-6 py-4 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-300"
                />
              </div>
            </div>
          )}

          {/* Password Field */}
          {step === 2 && (
            <div>
              <div>
                <label
                  htmlFor="otp_code"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  OTP *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock size={20} className="text-gray-400" />
                  </div>
                  <input
                    id="otp_code"
                    name="otp_code"
                    type="text"
                    required
                    value={formData.otp_code}
                    onChange={handleInputChange}
                    placeholder="Enter your OTP"
                    className="w-full rounded-2xl border-2 border-gray-200 bg-white pl-12 pr-12 py-4 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-300"
                  />
                </div>
              </div>
              {/* ******* */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Password *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock size={20} className="text-gray-400" />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="Enter your password"
                    className="w-full rounded-2xl border-2 border-gray-200 bg-white pl-12 pr-12 py-4 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-300"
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
              {/* ******** */}
              <div>
                <label
                  htmlFor="password_confirmation"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Confirm Password *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock size={20} className="text-gray-400" />
                  </div>
                  <input
                    id="password_confirmation"
                    name="password_confirmation"
                    type={showPassword ? "text" : "password"}
                    required
                    value={formData.password_confirmation}
                    onChange={handleInputChange}
                    placeholder="Enter your confirm password"
                    className="w-full rounded-2xl border-2 border-gray-200 bg-white pl-12 pr-12 py-4 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-300"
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
          )}

          {/* Submit Button */}
          <div className="pt-4 space-y-2">
            <button
              disabled={loading}
              type="submit"
              className="group w-full bg-gradient-to-r from-orange-600 to-red-500 text-white px-8 py-3 rounded-2xl text-lg font-semibold shadow-lg hover:shadow-xl transform transition-all duration-300 flex items-center justify-center gap-3"
            >
              <Send
                size={20}
                className="group-hover:translate-x-1 transition-transform duration-300"
              />
              {step === 1 && "Send OTP"}
              {step === 2 && "Reset your password"}
            </button>
            <Link
              href={"/login"}
              type="submit"
              className="group w-full border-2 border-orange-600 text-orange-600 px-8 py-3 rounded-2xl text-lg font-semibold shadow-lg hover:shadow-xl transform transition-all duration-300 flex items-center justify-center gap-3"
            >
              <LogIn
                size={20}
                className="group-hover:translate-x-1 transition-transform duration-300"
              />
              Go to login page
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
