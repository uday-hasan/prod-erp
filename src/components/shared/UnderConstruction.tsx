import React from "react";
import { Construction, Wrench, HardHat } from "lucide-react";

interface UnderConstructionProps {
  title?: string;
  description?: string;
}

const UnderConstruction: React.FC<UnderConstructionProps> = ({
  title = "Under Construction",
  description = "This page is currently being built. Please check back soon!",
}) => {
  return (
    <div className="bg-gradient-to-br from-orange-50 to-orange-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        {/* Animated Icons */}
        <div className="relative mb-8">
          <div className="flex justify-center items-center space-x-4">
            <div className="animate-bounce delay-0">
              <Construction className="w-12 h-12 text-orange-500" />
            </div>
            <div className="animate-bounce delay-150">
              <Wrench className="w-10 h-10 text-orange-400" />
            </div>
            <div className="animate-bounce delay-300">
              <HardHat className="w-11 h-11 text-orange-600" />
            </div>
          </div>

          {/* Decorative elements */}
          <div className="absolute -top-2 -right-2 w-4 h-4 bg-orange-200 rounded-full animate-pulse"></div>
          <div className="absolute -bottom-2 -left-2 w-3 h-3 bg-orange-300 rounded-full animate-pulse delay-500"></div>
        </div>

        {/* Content */}
        <div className="space-y-4">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">{title}</h1>
          <div className="w-24 h-1 bg-gradient-to-r from-orange-400 to-orange-600 rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600 leading-relaxed">{description}</p>
        </div>

        {/* Progress bar animation */}
        <div className="mt-8">
          <div className="flex justify-between text-sm text-gray-500 mb-2">
            <span>Progress</span>
            <span>Coming Soon...</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div className="bg-gradient-to-r from-orange-400 to-orange-600 h-2 rounded-full animate-pulse w-3/4"></div>
          </div>
        </div>

        {/* Footer message */}
        <div className="mt-8 p-4 bg-orange-50 rounded-lg">
          <p className="text-sm text-orange-700">
            🚧 We're working hard to bring you something amazing!
          </p>
        </div>
      </div>
    </div>
  );
};

export default UnderConstruction;
