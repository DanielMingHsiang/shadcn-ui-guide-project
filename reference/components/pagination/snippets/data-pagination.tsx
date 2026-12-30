"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

/** 1 … 4 5 6 … 20 — always first, last, and `siblings` pages around the current one. */
export function getPageRange(page: number, pageCount: number, siblings = 1) {
  const range: (number | "ellipsis")[] = []
  const start = Math.max(2, page - siblings)
  const end = Math.min(pageCount - 1, page + siblings)
  range.push(1)
  if (start > 2) range.push("ellipsis")
  for (let p = start; p <= end; p++) range.push(p)
  if (end < pageCount - 1) range.push("ellipsis")
  if (pageCount > 1) range.push(pageCount)
  return range
}

/**
 * Data-driven pagination. Every link keeps a real `href` (?page=N) so it stays focusable,
 * shareable and works without JS; onClick upgrades it to client state.
 * PaginationLink always renders <a> and has no `disabled`: fake it on the edges.
 */
export function DataPagination({
  page,
  pageCount,
  onPageChange,
}: {
  page: number
  pageCount: number
  onPageChange: (page: number) => void
}) {
  const go = (target: number) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    if (target >= 1 && target <= pageCount && target !== page) onPageChange(target)
  }
  const edge = (disabled: boolean) =>
    disabled
      ? { "aria-disabled": true, tabIndex: -1, className: "pointer-events-none opacity-50" }
      : {}

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href={`?page=${page - 1}`}
            onClick={go(page - 1)}
            {...edge(page <= 1)}
          />
        </PaginationItem>
        {getPageRange(page, pageCount).map((p, i) =>
          p === "ellipsis" ? (
            <PaginationItem key={`e${i}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={p}>
              <PaginationLink
                href={`?page=${p}`}
                isActive={p === page}
                onClick={go(p)}
                className={cn(p === page && "pointer-events-none")}
              >
                {p}
              </PaginationLink>
            </PaginationItem>
          )
        )}
        <PaginationItem>
          <PaginationNext
            href={`?page=${page + 1}`}
            onClick={go(page + 1)}
            {...edge(page >= pageCount)}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

export default function DataPaginationDemo() {
  const [page, setPage] = React.useState(5)
  return (
    <div className="flex flex-col items-center gap-2">
      <DataPagination page={page} pageCount={20} onPageChange={setPage} />
      <span className="text-xs text-muted-foreground">page {page} of 20</span>
    </div>
  )
}
