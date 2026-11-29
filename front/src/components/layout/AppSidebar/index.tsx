"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { BiImage } from "react-icons/bi";
import { FiChevronRight, FiHome, FiSettings, FiVideo } from "react-icons/fi";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
} from "@/components/ui/sidebar";

import type { IconType } from "react-icons";

type NavSubItem = {
  href: string;
  label: string;
};

type NavItem =
  | {
      type: "link";
      href: string;
      label: string;
      icon: IconType;
    }
  | {
      type: "group";
      label: string;
      icon: IconType;
      basePath: string;
      children: NavSubItem[];
    };

const navItems: NavItem[] = [
  { type: "link", href: "/", label: "Início", icon: FiHome },
  // { type: "link", href: "/historico", label: "Histórico", icon: FiHome },
  {
    type: "group",
    label: "Vídeos",
    icon: FiVideo,
    basePath: "/videos",
    children: [
      // { href: "/videos", label: "Listagem dos vídeos" },
      { href: "/videos/compressao", label: "Comprimir" },
    ],
  },
  {
    type: "group",
    label: "Imagens",
    icon: BiImage,
    basePath: "/imagens",
    children: [
      // { href: "/imagens", label: "Listagem das imagens" },
      { href: "/imagens/compressao", label: "Comprimir" },
    ],
  },
  {
    type: "link",
    href: "/configuracoes",
    label: "Configurações",
    icon: FiSettings,
  },
];

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href;
}

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="offcanvas" side="left">
      <SidebarHeader>
        <div className="flex items-center gap-3 px-2 py-1">
          <Image
            src="/images/logo/logo-white.svg"
            alt="Logo"
            width={146}
            height={35}
          />
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                if (item.type === "link") {
                  const Icon = item.icon;
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActivePath(pathname, item.href)}
                        tooltip={item.label}
                        size="lg"
                      >
                        <Link href={item.href}>
                          <Icon aria-hidden />
                          <span>{item.label}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                }

                const Icon = item.icon;
                const groupOpen = pathname.startsWith(item.basePath);

                return (
                  <Collapsible
                    key={item.basePath}
                    asChild
                    defaultOpen={groupOpen}
                    className="group/collapsible"
                  >
                    <SidebarMenuItem>
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton size="lg" tooltip={item.label}>
                          <Icon aria-hidden />
                          <span>{item.label}</span>
                          <FiChevronRight
                            aria-hidden
                            className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90"
                          />
                        </SidebarMenuButton>
                      </CollapsibleTrigger>

                      <CollapsibleContent>
                        <SidebarMenuSub className="mx-0 translate-x-0 gap-2 border-none px-0 py-2 pl-4">
                          {item.children.map((child) => (
                            <SidebarMenuSubItem key={child.href}>
                              <SidebarMenuSubButton
                                asChild
                                isActive={isActivePath(pathname, child.href)}
                                size="md"
                                className="h-12 gap-4 px-4 text-base"
                              >
                                <Link href={child.href}>
                                  <span>{child.label}</span>
                                </Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </SidebarMenuItem>
                  </Collapsible>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="z-1 h-15 md:flex hidden items-center justify-center p-2 text-xs text-sidebar-foreground/70 group-data-[collapsible=icon]:hidden">
        Ctrl+B para alternar o menu
      </SidebarFooter>
      <SidebarRail />

      <div className="absolute bottom-0 md:flex hidden">
        <div className="h-87.25">
          <Image
          src="/images/sidebar/sidebar-bottom.svg"
          alt="Sidebar Bottom"
          width={255}
          height={345}
          />
        </div>
      </div>
    </Sidebar>
  );
}
