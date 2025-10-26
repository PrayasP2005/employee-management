import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map(part => part.charAt(0))
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function getStatusBadgeClasses(status: string): string {
  switch (status) {
    case "Present":
      return "bg-green-100 text-green-800 border-green-200";
    case "Absent":
      return "bg-red-100 text-red-800 border-red-200";
    case "Leave":
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
}