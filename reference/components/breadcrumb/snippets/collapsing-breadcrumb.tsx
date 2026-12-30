"use client"

import * as React from "react"

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export type Crumb = { label: string; href: string }

/**
 * Data-driven breadcrumb: the last crumb is the current page; when there are more than
 * `maxItems`, the middle crumbs collapse into an ellipsis dropdown that stays reachable.
 * Router links: BreadcrumbLink render={<Link href={c.href} />} (Next.js next/link,
 * React Router <Link to=…>); plain <a> is used here.
 */
export function CollapsingBreadcrumb({
  items,
  maxItems = 4,
}: {
  items: Crumb[]
  maxItems?: number
}) {
  const current = items[items.length - 1]
  const parents = items.slice(0, -1)
  const collapse = items.length > maxItems
  const head = collapse ? parents.slice(0, 1) : parents
  const keep = Math.max(1, maxItems - 2) // parent crumbs kept before the current page
  const hidden = collapse ? parents.slice(1, -keep) : []
  const tail = collapse ? parents.slice(-keep) : []

  const link = (c: Crumb) => (
    <React.Fragment key={c.href}>
      <BreadcrumbItem>
        <BreadcrumbLink render={<a href={c.href} />}>{c.label}</BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
    </React.Fragment>
  )

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {head.map(link)}
        {hidden.length > 0 && (
          <>
            <BreadcrumbItem>
              <DropdownMenu>
                {/* BreadcrumbEllipsis is aria-hidden: the trigger needs its own label. */}
                <DropdownMenuTrigger
                  aria-label={`Show ${hidden.length} more`}
                  className="rounded-sm"
                >
                  <BreadcrumbEllipsis />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  {hidden.map((c) => (
                    <DropdownMenuItem key={c.href} render={<a href={c.href} />}>
                      {c.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
          </>
        )}
        {tail.map(link)}
        {current && (
          <BreadcrumbItem>
            <BreadcrumbPage>{current.label}</BreadcrumbPage>
          </BreadcrumbItem>
        )}
      </BreadcrumbList>
    </Breadcrumb>
  )
}

export default function CollapsingBreadcrumbDemo() {
  return (
    <CollapsingBreadcrumb
      items={[
        { label: "Home", href: "/" },
        { label: "Projects", href: "/projects" },
        { label: "Acme", href: "/projects/acme" },
        { label: "Settings", href: "/projects/acme/settings" },
        { label: "Billing", href: "/projects/acme/settings/billing" },
        { label: "Invoices", href: "/projects/acme/settings/billing/invoices" },
      ]}
    />
  )
}
