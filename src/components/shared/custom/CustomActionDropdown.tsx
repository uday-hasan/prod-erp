"use client";
import { Button } from "@/components/ui/button";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from "@/components/ui/menubar";
import {
  EyeIcon,
  MoreVertical,
  PenSquare,
  Trash2,
  RotateCcw,
  RefreshCw,
  Package,
} from "lucide-react";

const CustomActionDropdown = ({
  canEdit,
  handleEdit,
  canDelete,
  handleDelete,
  canView,
  handleView,
  canRefund,
  canReturn,
  handleRefund,
  handleReturn,
  canUpdateStatus,
  handleUpdateStatus,
  children,
}: {
  handleEdit?: Function;
  canDelete?: boolean;
  handleDelete?: Function;
  canEdit?: boolean;
  canView?: boolean;
  handleView?: Function;
  canRefund?: boolean;
  handleRefund?: Function;
  canReturn?: boolean;
  handleReturn?: Function;
  canUpdateStatus?: boolean;
  handleUpdateStatus?: Function;
  children?: React.ReactNode[];
}) => {
  return (
    <Menubar className="bg-transparent border-none w-fit shadow-none">
      <MenubarMenu>
        {(canEdit ||
          canDelete ||
          canView ||
          canRefund ||
          canReturn ||
          canUpdateStatus) && (
          <MenubarTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 border-gray-300 hover:bg-gray-100 hover:border-gray-400 transition-all"
            >
              <MoreVertical className="h-4 w-4 text-gray-600" />
            </Button>
          </MenubarTrigger>
        )}
        <MenubarContent
          className="w-48 bg-white border border-gray-200 shadow-lg"
          align="end"
        >
          {canView && (
            <MenubarItem
              onClick={() => handleView && handleView()}
              className="cursor-pointer hover:bg-blue-50 focus:bg-blue-50 transition-colors group"
            >
              <div className="flex items-center gap-3 w-full py-1">
                <div className="w-8 h-8 rounded-md bg-blue-100 flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                  <EyeIcon className="h-4 w-4 text-blue-600" />
                </div>
                <span className="text-sm font-medium text-gray-700 group-hover:text-blue-600">
                  View Details
                </span>
              </div>
            </MenubarItem>
          )}

          {canEdit && (
            <MenubarItem
              onClick={() => handleEdit && handleEdit()}
              className="cursor-pointer hover:bg-amber-50 focus:bg-amber-50 transition-colors group"
            >
              <div className="flex items-center gap-3 w-full py-1">
                <div className="w-8 h-8 rounded-md bg-amber-100 flex items-center justify-center group-hover:bg-amber-200 transition-colors">
                  <PenSquare className="h-4 w-4 text-amber-600" />
                </div>
                <span className="text-sm font-medium text-gray-700 group-hover:text-amber-600">
                  Edit
                </span>
              </div>
            </MenubarItem>
          )}
          {children &&
            children.map((item, index) => <div key={index}>{item}</div>)}

          {canUpdateStatus && (
            <MenubarItem
              onClick={() => handleUpdateStatus && handleUpdateStatus()}
              className="cursor-pointer hover:bg-green-50 focus:bg-green-50 transition-colors group"
            >
              <div className="flex items-center gap-3 w-full py-1">
                <div className="w-8 h-8 rounded-md bg-green-100 flex items-center justify-center group-hover:bg-green-200 transition-colors">
                  <Package className="h-4 w-4 text-green-600" />
                </div>
                <span className="text-sm font-medium text-gray-700 group-hover:text-green-600">
                  Update Status
                </span>
              </div>
            </MenubarItem>
          )}

          {canRefund && (
            <MenubarItem
              onClick={() => handleRefund && handleRefund()}
              className="cursor-pointer hover:bg-purple-50 focus:bg-purple-50 transition-colors group"
            >
              <div className="flex items-center gap-3 w-full py-1">
                <div className="w-8 h-8 rounded-md bg-purple-100 flex items-center justify-center group-hover:bg-purple-200 transition-colors">
                  <RefreshCw className="h-4 w-4 text-purple-600" />
                </div>
                <span className="text-sm font-medium text-gray-700 group-hover:text-purple-600">
                  Refund
                </span>
              </div>
            </MenubarItem>
          )}

          {canReturn && (
            <MenubarItem
              onClick={() => handleReturn && handleReturn()}
              className="cursor-pointer hover:bg-orange-50 focus:bg-orange-50 transition-colors group"
            >
              <div className="flex items-center gap-3 w-full py-1">
                <div className="w-8 h-8 rounded-md bg-orange-100 flex items-center justify-center group-hover:bg-orange-200 transition-colors">
                  <RotateCcw className="h-4 w-4 text-orange-600" />
                </div>
                <span className="text-sm font-medium text-gray-700 group-hover:text-orange-600">
                  Return
                </span>
              </div>
            </MenubarItem>
          )}

          {canDelete && (
            <>
              {(canEdit ||
                canView ||
                canRefund ||
                canReturn ||
                canUpdateStatus) && <div className="h-px bg-gray-200 my-1" />}
              <MenubarItem
                onClick={() => handleDelete && handleDelete()}
                className="cursor-pointer hover:bg-red-50 focus:bg-red-50 transition-colors group"
              >
                <div className="flex items-center gap-3 w-full py-1">
                  <div className="w-8 h-8 rounded-md bg-red-100 flex items-center justify-center group-hover:bg-red-200 transition-colors">
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-700 group-hover:text-red-600">
                    Delete
                  </span>
                </div>
              </MenubarItem>
            </>
          )}
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
};

export default CustomActionDropdown;
