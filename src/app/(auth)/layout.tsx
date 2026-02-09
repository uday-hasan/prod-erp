import Image from "next/image";
import React, { ReactNode } from "react";
import { Building2, ShieldCheck, TrendingUp, Users } from "lucide-react";

const layout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="min-h-screen flex">
      {/* Left Side - Image with Overlay Content */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-3/5 relative overflow-hidden bg-gray-900">
        {/* Background Image */}
        <div className="absolute inset-0">
          <Image
            src="/images/login.jpeg"
            alt="CodexOil International"
            fill
            className="object-cover opacity-40"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-br from-orange-600/60 via-orange-500/40 to-gray-900/80" />
        </div>

        {/* Content Overlay */}
        <div className="relative z-10 flex flex-col justify-between p-12 text-white w-full">
          {/* Logo and Brand */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/30">
              <Building2 size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">CodexOil International</h1>
              <p className="text-white/80 text-sm">
                Enterprise Resource Planning
              </p>
            </div>
          </div>

          {/* Center Content */}
          <div className="space-y-8">
            <div className="max-w-lg">
              <h2 className="text-4xl xl:text-5xl font-bold mb-4 leading-tight">
                Streamline Your Business Operations
              </h2>
              <p className="text-lg text-white/90 leading-relaxed">
                Manage your entire enterprise from a single, powerful platform.
                From inventory to sales, finances to reporting - all in one
                place.
              </p>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-2 gap-4 max-w-2xl">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center mb-3">
                  <ShieldCheck size={20} className="text-white" />
                </div>
                <h3 className="font-semibold mb-1">Secure & Reliable</h3>
                <p className="text-sm text-white/80">
                  Enterprise-grade security for your data
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center mb-3">
                  <TrendingUp size={20} className="text-white" />
                </div>
                <h3 className="font-semibold mb-1">Real-time Analytics</h3>
                <p className="text-sm text-white/80">
                  Make data-driven decisions instantly
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center mb-3">
                  <Users size={20} className="text-white" />
                </div>
                <h3 className="font-semibold mb-1">Team Collaboration</h3>
                <p className="text-sm text-white/80">
                  Work together seamlessly across departments
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center mb-3">
                  <Building2 size={20} className="text-white" />
                </div>
                <h3 className="font-semibold mb-1">Complete Control</h3>
                <p className="text-sm text-white/80">
                  Manage every aspect of your business
                </p>
              </div>
            </div>
          </div>

          {/* Footer Stats */}
          <div className="flex items-center gap-8 pt-8 border-t border-white/20">
            <div>
              <div className="text-3xl font-bold">500+</div>
              <div className="text-sm text-white/80">Active Users</div>
            </div>
            <div>
              <div className="text-3xl font-bold">50K+</div>
              <div className="text-sm text-white/80">Transactions</div>
            </div>
            <div>
              <div className="text-3xl font-bold">99.9%</div>
              <div className="text-sm text-white/80">Uptime</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 xl:w-2/5 flex items-center justify-center p-6 sm:p-8 lg:p-12 bg-gray-50">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
};

export default layout;
