import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const avatarUrlWithFallback = (name: string | null) => {
  return `https://ui-avatars.com/api/?background=e26c81&color=fff&bold=true&name=${name}`;
};
