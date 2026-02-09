"use client";

import React, { useState, useTransition } from "react";
import { Mail, Lock, Eye, EyeOff, LogIn, Building2 } from "lucide-react";
import Image from "next/image";
import { LOGIN_API } from "@/api/api";
import { useDispatch, useSelector } from "react-redux";
import { setError, setUser } from "@/redux/features/user/userSlice";
import { useRouter } from "next/navigation";
import { RootState } from "@/redux/rootReducer";
import Link from "next/link";

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const router = useRouter();
  const { error } = useSelector((state: RootState) => state.user);
  const [isPending, startTransition] = useTransition();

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
    try {
      const response = await fetch(LOGIN_API, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          username: formData.email,
          password: formData.password,
        }),
      });
      const result = await response.json();
      if (result.token) {
        startTransition(() => {
          dispatch(
            setUser({
              user: result.user,
              token: result.token,
              roles: result.user.roles,
            })
          );
          dispatch(setError(""));
          router.push("/");
        });
      } else {
        dispatch(setError(result.message));
      }
      console.log(result);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  if (isPending) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-white">
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="relative">
            <div className="h-16 w-16 rounded-full border-4 border-gray-200"></div>
            <div className="absolute inset-0 h-16 w-16 rounded-full border-4 border-t-orange-500 animate-spin"></div>
          </div>
          <h1 className="text-2xl font-bold text-gray-800">Login Successful</h1>
          <p className="text-gray-600 text-sm">
            Redirecting to your{" "}
            <span className="text-orange-600 font-medium">dashboard</span>...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md">
      {/* Mobile Logo */}
      <div className="lg:hidden text-center mb-8">
        <div className="w-16 h-16 bg-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
          <Building2 size={32} className="text-white" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">
          CodexOil International
        </h1>
        <p className="text-gray-600 mt-1">ERP Management System</p>
      </div>

      {/* Desktop Header */}
      <div className="hidden lg:block mb-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-14 h-14 bg-orange-500 rounded-xl flex items-center justify-center shadow-md">
            <Building2 size={28} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              CodexOil International
            </h1>
            <p className="text-sm text-gray-600">ERP Management System</p>
          </div>
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back</h2>
        <p className="text-gray-600">
          Sign in to access your dashboard and manage operations
        </p>
        {error && (
          <div className="w-full rounded-xl border border-orange-400 bg-orange-50 text-orange-700 px-4 py-3 mt-4 text-sm flex items-start gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 text-orange-500 mt-0.5 flex-shrink-0"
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

      {/* Error Message for Mobile */}
      {error && (
        <div className="lg:hidden w-full rounded-xl border border-orange-400 bg-orange-50 text-orange-700 px-4 py-3 mb-6 text-sm flex items-start gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 text-orange-500 mt-0.5 flex-shrink-0"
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

      {/* Login Form */}
      <div>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email Field */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Enter Email / Username *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Mail size={20} className="text-gray-400" />
              </div>
              <input
                id="email"
                name="email"
                required
                value={formData.email}
                onChange={handleInputChange}
                placeholder="Enter your email / username"
                className="w-full rounded-xl border-2 border-gray-200 bg-white pl-12 pr-6 py-3.5 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-300"
              />
            </div>
          </div>

          {/* Password Field */}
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
                className="w-full rounded-xl border-2 border-gray-200 bg-white pl-12 pr-12 py-3.5 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-300"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center"
              >
                {showPassword ? (
                  <EyeOff
                    size={20}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  />
                ) : (
                  <Eye
                    size={20}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  />
                )}
              </button>
            </div>
          </div>

          {/* Remember Me & Forgot Password */}
          <div className="flex items-center justify-between">
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="w-4 h-4 accent-orange-500 text-white rounded"
              />
              <span className="ml-2 text-sm text-gray-600">Remember me</span>
            </label>
            <Link
              href="/forgot-password"
              className="text-sm text-orange-600 hover:text-orange-700 font-medium transition-colors"
            >
              Forgot password?
            </Link>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              disabled={loading}
              type="submit"
              className="group w-full bg-orange-500 hover:bg-orange-600 text-white px-8 py-3.5 rounded-xl text-base font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
            >
              <LogIn
                size={20}
                className="group-hover:translate-x-1 transition-transform duration-300"
              />
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </div>
        </form>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} CodexOil International. All rights
            reserved.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
