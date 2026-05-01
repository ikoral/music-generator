import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const capitalizeFirstLetter = (text: string | undefined) => {
  if (!text) return "";
  return String(text).charAt(0).toUpperCase() + String(text).slice(1);
};
