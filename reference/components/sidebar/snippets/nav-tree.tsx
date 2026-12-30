"use client"

import * as React from "react"
import {
  BookOpenIcon,
  ChevronRightIcon,
  FolderIcon,
  MoreHorizontalIcon,
  PencilIcon,
  SquareTerminalIcon,
  Trash2Icon,
} from "lucide-react"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  useSidebar,
} from "@/components/ui/sidebar"

export type NavSection = {
  title: string
  icon: React.ReactNode
  /** Sections with children render as a collapsible submenu. */
  items?: { title: string; href: string }[]
  href?: string
}

/** Domain wrapper: data-driven nav with collapsible submenus (pattern of registry/blocks/sidebar-07). */
export function NavMain({
  label,
  sections,
  pathname,
}: {
  label: string
  sections: NavSection[]
  pathname: string
}) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarMenu>
        {sections.map((section) => {
          if (!section.items?.length) {
            return (
              <SidebarMenuItem key={section.title}>
                <SidebarMenuButton
                  render={<a href={section.href} />}
                  isActive={pathname === section.href}
                  tooltip={section.title}
                >
                  {section.icon}
                  <span>{section.title}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          }
          const containsActive = section.items.some((i) => i.href === pathname)
          return (
            // Collapsible renders AS the <li>: no extra wrapper element inside the <ul>.
            <Collapsible
              key={section.title}
              defaultOpen={containsActive}
              className="group/collapsible"
              render={<SidebarMenuItem />}
            >
              <CollapsibleTrigger
                render={<SidebarMenuButton tooltip={section.title} />}
              >
                {section.icon}
                <span>{section.title}</span>
                <ChevronRightIcon className="ml-auto transition-transform duration-200 group-data-open/collapsible:rotate-90" />
              </CollapsibleTrigger>
              <CollapsibleContent>
                <SidebarMenuSub>
                  {section.items.map((item) => (
                    <SidebarMenuSubItem key={item.href}>
                      <SidebarMenuSubButton
                        href={item.href}
                        isActive={item.href === pathname}
                      >
                        <span>{item.title}</span>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  ))}
                </SidebarMenuSub>
              </CollapsibleContent>
            </Collapsible>
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}

/** Row with a hover-revealed "more" menu (SidebarMenuAction as the DropdownMenuTrigger). */
export function NavProjects({ projects }: { projects: { name: string; href: string }[] }) {
  const { isMobile } = useSidebar()

  return (
    // Hide the whole group in icon mode: actions cannot be reached there.
    <SidebarGroup className="group-data-[collapsible=icon]:hidden">
      <SidebarGroupLabel>Projects</SidebarGroupLabel>
      <SidebarMenu>
        {projects.map((project) => (
          <SidebarMenuItem key={project.href}>
            <SidebarMenuButton render={<a href={project.href} />}>
              <FolderIcon />
              <span>{project.name}</span>
            </SidebarMenuButton>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<SidebarMenuAction showOnHover className="aria-expanded:bg-muted" />}
              >
                <MoreHorizontalIcon />
                <span className="sr-only">More for {project.name}</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                side={isMobile ? "bottom" : "right"}
                align={isMobile ? "end" : "start"}
              >
                <DropdownMenuItem>
                  <PencilIcon />
                  Rename
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive">
                  <Trash2Icon />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}

const sections: NavSection[] = [
  { title: "Playground", icon: <SquareTerminalIcon />, href: "/playground" },
  {
    title: "Documentation",
    icon: <BookOpenIcon />,
    items: [
      { title: "Introduction", href: "/docs" },
      { title: "Get started", href: "/docs/get-started" },
      { title: "Changelog", href: "/docs/changelog" },
    ],
  },
]

export default function NavTreeDemo() {
  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarContent>
          <NavMain label="Platform" sections={sections} pathname="/docs/get-started" />
          <NavProjects
            projects={[
              { name: "Design system", href: "/projects/design" },
              { name: "Marketing site", href: "/projects/site" },
            ]}
          />
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  )
}
