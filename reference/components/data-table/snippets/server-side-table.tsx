"use client"

import * as React from "react"
import {
  createColumnHelper,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type PaginationState,
  type SortingState,
} from "@tanstack/react-table"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

/**
 * Server-driven table: register the features (state + APIs) but NO sorted/paginated
 * row models. manualSorting / manualPagination tell the table the data is already
 * sorted and sliced; rowCount lets it compute page count and next/previous.
 */
const features = tableFeatures({ rowPaginationFeature, rowSortingFeature })

type Order = { id: string; customer: string; total: number }

const EMPTY: Order[] = []

// Stand-in for an API call: sorts and slices "on the server".
const ALL: Order[] = Array.from({ length: 87 }, (_, i) => ({
  id: `ORD-${1000 + i}`,
  customer: ["Acme", "Globex", "Initech", "Umbrella"][i % 4],
  total: (i * 53) % 700,
}))
async function fetchOrders(p: PaginationState, s: SortingState) {
  await new Promise((r) => setTimeout(r, 300))
  const rows = [...ALL]
  const sort = s[0]
  if (sort) {
    const key = sort.id as keyof Order
    rows.sort((a, b) => (a[key] > b[key] ? 1 : a[key] < b[key] ? -1 : 0) * (sort.desc ? -1 : 1))
  }
  const start = p.pageIndex * p.pageSize
  return { rows: rows.slice(start, start + p.pageSize), total: rows.length }
}

const helper = createColumnHelper<typeof features, Order>()
const columns = helper.columns([
  helper.accessor("id", { header: "Order" }),
  helper.accessor("customer", { header: "Customer" }),
  helper.accessor("total", {
    header: () => <div className="text-right">Total</div>,
    cell: ({ row }) => <div className="text-right tabular-nums">${row.original.total}</div>,
  }),
])

/** Domain wrapper: owns fetching; the UI stays the same Table markup. */
export default function ServerSideOrdersTable() {
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  })
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [result, setResult] = React.useState<{ rows: Order[]; total: number } | null>(null)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    let cancelled = false
    setLoading(true)
    fetchOrders(pagination, sorting).then((res) => {
      if (!cancelled) {
        setResult(res)
        setLoading(false)
      }
    })
    return () => {
      cancelled = true
    }
  }, [pagination, sorting])

  const table = useTable({
    features,
    data: result?.rows ?? EMPTY, // stable fallback: a new [] each render invalidates models
    columns,
    manualPagination: true,
    manualSorting: true,
    rowCount: result?.total ?? 0,
    state: { pagination, sorting },
    onPaginationChange: setPagination,
    onSortingChange: (updater) => {
      setSorting(updater)
      setPagination((p) => ({ ...p, pageIndex: 0 })) // new order → back to page 1
    },
  })

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="overflow-hidden rounded-md border">
        <Table aria-busy={loading}>
          <TableHeader>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                {group.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    aria-sort={
                      header.column.getIsSorted() === "asc"
                        ? "ascending"
                        : header.column.getIsSorted() === "desc"
                          ? "descending"
                          : undefined
                    }
                  >
                    <Button
                      variant="ghost"
                      size="sm"
                      className="-ml-2"
                      onClick={() => header.column.toggleSorting(header.column.getIsSorted() === "asc")}
                    >
                      <table.FlexRender header={header} />
                    </Button>
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {loading && !result
              ? Array.from({ length: 5 }, (_, i) => (
                  <TableRow key={i}>
                    {columns.map((_, j) => (
                      <TableCell key={j}>
                        <Skeleton className="h-4 w-full" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              : table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id} className={loading ? "opacity-60" : undefined}>
                    {row.getAllCells().map((cell) => (
                      <TableCell key={cell.id}>
                        <table.FlexRender cell={cell} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-end gap-2 text-sm">
        <span className="mr-auto text-muted-foreground">
          Page {pagination.pageIndex + 1} of {Math.max(table.getPageCount(), 1)}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Next
        </Button>
      </div>
    </div>
  )
}
