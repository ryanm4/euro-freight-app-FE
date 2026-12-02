import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const isValidContainerNo = (value: string) =>
  /^[A-Za-z]{4}\d{7}$/.test(value)
