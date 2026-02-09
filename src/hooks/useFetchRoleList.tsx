"use client";
import { ROLE_LIST_API } from "@/api/api";
import React, { useEffect, useState } from "react";
interface Permission {
  id: number;
  name: string;
  group_name: string;
  label: string;
}

interface Role {
  id: number;
  name: string;
  guard_name: string;
  permissions: Record<string, Permission[]> | [];
}
const useFetchRoleList = ({
  token,
  hasPermission,
}: {
  token?: string;
  hasPermission?: boolean;
}) => {
  const [role, setRole] = useState<Role[]>([]);
  const [roleNames, setRoleNames] = useState([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!hasPermission) return;
    setLoading(true);
    fetch(ROLE_LIST_API, {
      method: "GET",
      headers: {
        "content-type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        const newRoleFormate = data.data.map((item: Role) => ({
          ...item,
          permissions: Object.entries(item.permissions)
            .sort(
              ([, a], [, b]) =>
                (a as Permission[]).length - (b as Permission[]).length
            )
            .reduce((acc, [, value]) => {
              const permissions = value as Permission[];

              const label = permissions[0]?.label;

              // Skip if label is null or undefined
              if (!label) return acc;

              acc[label] = permissions;

              return acc;
            }, {} as Record<string, Permission[]>)
        }))
        setRole(newRoleFormate);
        setRoleNames(data.data.map((item: Role) => item.name));
        setLoading(false);
      });
  }, [token]);
  return {
    role,
    roleNames,
    setRole,
    loading,
  };
};

export default useFetchRoleList;
