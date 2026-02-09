"use client";
import { RootState } from "@/redux/rootReducer";
import { useSelector } from "react-redux";

const useCheckPermission = () => {
  const { roles } = useSelector((state: RootState) => state.user);
  const permissions = roles[0]?.permissions;
  const checkAccess = (permission: string) => {
    return permissions?.includes(permission);
  };
  return { permissions, checkAccess };
};

export default useCheckPermission;
