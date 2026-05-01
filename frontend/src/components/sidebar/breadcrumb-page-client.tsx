"use client";

import { usePathname } from "next/navigation";
import { BreadcrumbPage } from "../ui/breadcrumb";
import { capitalizeFirstLetter } from "~/lib/utils";

export default function BreadcrumbPageClient() {
  const path = usePathname();

  return (
    <BreadcrumbPage className="text-ncaliber1 font-semibold">
      {path === "/"
        ? "Home"
        : path === "/dashboard"
          ? "Overview"
          : capitalizeFirstLetter(path.split("/").pop())}
    </BreadcrumbPage>
  );
}
