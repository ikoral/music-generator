"use client";

import { DiscAlbum, Grid, Music } from "lucide-react";
import { usePathname } from "next/navigation";
import { SidebarMenuButton, useSidebar } from "../ui/sidebar";
import { SidebarMenuItem } from "../ui/sidebar";
import { useIsMobile } from "~/hooks/use-mobile";
import Link from "next/link";

export default function SidebarMenuItems() {
  const path = usePathname();
  const { setOpenMobile } = useSidebar();
  const isMobile = useIsMobile();

  // Menu items.
  let items = [
    {
      title: "Overview",
      url: "/dashboard",
      icon: Grid,
      active: false,
    },
    {
      title: "Create a song",
      url: "/dashboard/create-song",
      icon: Music,
      active: false,
    },
    {
      title: "Discover songs",
      url: "/dashboard/discover-song",
      icon: DiscAlbum,
      active: false,
    },
  ];

  items = items.map((item) => ({
    ...item,
    active: item.url === path,
  }));

  const handleMenuItemClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <>
      {items.map((item) => (
        <SidebarMenuItem key={item.title}>
          <SidebarMenuButton asChild isActive={item.active}>
            <Link href={item.url} onClick={handleMenuItemClick}>
              <item.icon />
              <span>{item.title}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </>
  );
}
