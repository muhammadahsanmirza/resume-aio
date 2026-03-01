import { v4 as uuidv4 } from "uuid";
import { LinkPlatform } from "./types";

export function generateId(): string {
  return uuidv4();
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return "";
  const [year, month] = dateStr.split("-");
  if (!year || !month) return dateStr;
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  const monthIdx = parseInt(month, 10) - 1;
  if (monthIdx < 0 || monthIdx > 11) return dateStr;
  return `${months[monthIdx]} ${year}`;
}

export function downloadFile(content: string, filename: string, type: string): void {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function getPlatformIcon(platform: LinkPlatform): string {
  const icons: Record<LinkPlatform, string> = {
    linkedin: "Linkedin",
    github: "Github",
    portfolio: "Briefcase",
    website: "Globe",
    twitter: "Twitter",
    custom: "Link",
  };
  return icons[platform] || "Link";
}

export function getPlatformLabel(platform: LinkPlatform): string {
  const labels: Record<LinkPlatform, string> = {
    linkedin: "LinkedIn",
    github: "GitHub",
    portfolio: "Portfolio",
    website: "Website",
    twitter: "Twitter",
    custom: "Custom",
  };
  return labels[platform] || "Link";
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}
