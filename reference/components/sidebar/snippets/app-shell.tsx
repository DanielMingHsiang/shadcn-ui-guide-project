"use client"

import * as React from "react"
import {
  HomeIcon,
  InboxIcon,
  LifeBuoyIcon,
  SettingsIcon,
  UsersIcon,
} from "lucide-react"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar"

type NavItem = {
  title: string
  href: string
  icon: React.ReactNode
  badge?: string
}

const mainNav: NavItem[] = [
  { title: "Home", href: "/", icon: <HomeIcon /> },
  { title: "Inbox", href: "/inbox", icon: <InboxIcon />, badge: "12" },
  { title: "Team", href: "/team", icon: <UsersIcon /> },
]

const secondaryNav: NavItem[] = [
  { title: "Settings", href: "/settings", icon: <SettingsIcon /> },
  { title: "Support", href: "/support", icon: <LifeBuoyIcon /> },
]

/**
 * App shell: icon-collapsible sidebar + inset main area + header with trigger and breadcrumb.
 * `pathname` comes from your router (Next.js: usePathname() from next/navigation;
 * React Router: useLocation().pathname). Swap <a> for your router's Link via `render`.
 */
function AppSidebar({ pathname }: { pathname: string }) {
  const renderItems = (items: NavItem[]) =>
    items.map((item) => (
      <SidebarMenuItem key={item.href}>
        <SidebarMenuButton
          render={<a href={item.href} />}
          isActive={pathname === item.href}
          tooltip={item.title}
        >
          {item.icon}
          <span>{item.title}</span>
        </SidebarMenuButton>
        {item.badge && <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>}
      </SidebarMenuItem>
    ))

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<a href="/" />}>
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                A
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">Acme Inc</span>
                <span className="truncate text-xs">Enterprise</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{renderItems(mainNav)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        {/* mt-auto pushes this group to the bottom of the scroll area */}
        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SidebarMenu>{renderItems(secondaryNav)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <p className="px-2 text-xs text-sidebar-foreground/70 group-data-[collapsible=icon]:hidden">
          v1.0.0
        </p>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}

export default function AppShell({
  pathname = "/inbox",
  children,
}: {
  pathname?: string
  children?: React.ReactNode
}) {
  return (
    <SidebarProvider>
      <AppSidebar pathname={pathname} />
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator
            orientation="vertical"
            className="mr-2 data-vertical:h-4 data-vertical:self-auto"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink href="/">Acme</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem>
                <BreadcrumbPage>Inbox</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4">
          {children ?? <div className="min-h-96 flex-1 rounded-xl bg-muted/50" />}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
