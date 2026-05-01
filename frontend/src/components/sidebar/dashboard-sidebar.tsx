"use server";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarFooter,
} from "~/components/ui/sidebar";
import SidebarMenuItems from "./sidebar-menu-items";
import { Credits } from "./credits";
import { UserButton } from "@daveyplate/better-auth-ui";
import { User } from "lucide-react";
import { Separator } from "../ui/separator";
import TopUpCredit from "./top-up-credit";

export async function DashboardSidebar() {
  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-primary mt-4 mb-12 flex flex-col items-start justify-start px-2 text-lg font-bold tracking-widest uppercase md:text-2xl">
            <p>ncaliber</p>
            <p className="text-muted-foreground text-xs md:text-sm">
              content lab
            </p>
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItems />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <div className="flex w-full flex-col items-center justify-center gap-1">
          <Separator />
          <div className="mt-1 flex w-full items-center justify-center gap-8">
            <div className="flex items-center justify-center gap-2">
              <Credits />
              <TopUpCredit />
            </div>
            <UserButton
              className="cursor-pointer border border-b shadow-sm"
              size="icon"
              variant="outline"
              additionalLinks={[
                {
                  label: "Customer Portal",
                  href: "/dashboard/customer-portal",
                  icon: <User />,
                },
              ]}
            />
          </div>
        </div>

        <div className="mt-2 mb-1 flex w-full items-center justify-center gap-1 text-xs">
          <p>
            <span>By</span>{" "}
            <span className="text-ncaliber1 font-bold">
              <a href="https://smartyprox.com" target="_blank">
                SmartyProX
              </a>
            </span>
            {" | "}
            <span>{new Date().getFullYear()}</span>
          </p>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
