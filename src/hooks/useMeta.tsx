"use client";
import { METAS_API } from "@/api/api";
import { RootState } from "@/redux/rootReducer";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Swal from "sweetalert2";
export interface IMeta {
  id: number;
  meta_key: string;
  meta_value: string;
  status: "active" | "inactive";
  created_at: string; // timestamp string
  updated_at: string;
}

const useMeta = ({ hasPermission = false }: { hasPermission?: boolean }) => {
  const [meta, setMeta] = useState<IMeta[]>([]);
  const [loading, setLoading] = useState(false);
  const { token } = useSelector((state: RootState) => state.user);

  useEffect(() => {
    (async () => {
      if (!hasPermission) return;
      try {
        setLoading(true);
        const res = await fetch(`${METAS_API}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "content-type": "application/json",
            Accept: "application/json",
          },
        });
        const data = await res.json();
        setMeta(data.data || []);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    })();
  }, [token]);
  const handleDelete = async (id: number) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This will delete the meta permanently!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#EF4444",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        const res = await fetch(`${METAS_API}/${id}`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        const json = await res.json();
        if (json.success) {
          setMeta((prev) => prev.filter((p) => p.id !== id));
          Swal.fire("Deleted!", "Meta has been deleted.", "success");
        } else {
          Swal.fire("Error", json.message || "Failed to delete meta", "error");
        }
      } catch (err) {
        console.error(err);
        Swal.fire("Error", "Something went wrong.", "error");
      }
    });
  };
  return {
    meta,
    setMeta,
    loading,
    handleDelete,
  };
};

export default useMeta;
