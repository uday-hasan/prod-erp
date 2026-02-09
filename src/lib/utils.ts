import { User } from "@/redux/features/user/userTypes";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatDate = (isoString: string) => {
  const date = new Date(isoString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long", // e.g., September
    day: "numeric", // e.g., 13
  });
};

export function generateInvoiceNumber(prefix: string = "inv") {
  const unique = (Date.now() + Math.floor(Math.random() * 10000))
    .toString()
    .slice(-5); // always 5 digits

  return `${prefix}-${unique}`;
}

export const toYMD = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;

export const toUIDate = (date: string | Date) => {
  if(date instanceof Date){
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "2-digit",
    });
  }
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "2-digit",
  });
};

  
export const checkUserType = (user: User | null, userType: string[]) => {
  if(user === null) return false;
    return userType.includes(user?.user_type);
  };