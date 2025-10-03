import { useEffect, useMemo, useState } from 'react'
import { getRouteApi } from '@tanstack/react-router'
import {
  type SortingState,
  type VisibilityState,
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { cn } from '@/lib/utils'
import { useTableUrlState } from '@/hooks/use-table-url-state'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { DataTablePagination, DataTableToolbar } from '@/components/data-table'
import { supabase } from '@/lib/supabase'
import { type SimpleCertificate } from '../data/schema'
import { certificatesColumns as columns } from './certificates-columns'
import { DataTableBulkActions } from './data-table-bulk-actions'
import { useCertificates } from './certificates-provider'

const route = getRouteApi('/_authenticated/certificates/')

export function CertificatesTable() {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const [rowSelection, setRowSelection] = useState({})
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [sorting, setSorting] = useState<SortingState>([])
  const [data, setData] = useState<(SimpleCertificate & { station_name?: string; authorized_name?: string })[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const { setCurrentRow } = useCertificates()

  const { columnFilters, onColumnFiltersChange, pagination, onPaginationChange, ensurePageInRange } =
    useTableUrlState({
      search,
      navigate,
      pagination: { defaultPage: 1, defaultPageSize: 10 },
      globalFilter: { enabled: true, key: 'filter' },
      columnFilters: [
        { columnId: 'no_certificate', searchKey: 'no_certificate', type: 'string' },
      ],
    })

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    ;(async () => {
      const { data, error } = await supabase
        .from('certificate')
        .select('id, no_certificate, issue_date, station:station(name), authorization:personel(name)')
        .order('created_at', { ascending: false })
      if (!cancelled) {
        if (!error) {
          const rows = (data as any[])?.map((r) => ({
            id: r.id,
            no_certificate: r.no_certificate,
            issue_date: r.issue_date,
            station: undefined,
            station_name: r.station?.name || null,
            authorized_name: r.authorization?.name || null,
          })) || []
          setData(rows)
        }
        setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const table = useReactTable({
    data,
    columns,
    state: { sorting, pagination, rowSelection, columnFilters, columnVisibility },
    enableRowSelection: true,
    onPaginationChange,
    onColumnFiltersChange,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    getPaginationRowModel: getPaginationRowModel(),
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  })

  useEffect(() => {
    ensurePageInRange(table.getPageCount())
  }, [table, ensurePageInRange])

  useEffect(() => {
    const ids = Object.keys(rowSelection)
    if (ids.length) {
      const idx = Number(ids[0])
      const row = table.getRowModel().rows[idx]?.original
      row && setCurrentRow(row)
    }
  }, [rowSelection, table, setCurrentRow])

  const overlay = useMemo(() => {
    if (!loading) return null
    return (
      <div className='absolute inset-0 z-10 grid place-items-center bg-background/60 backdrop-blur-[1px]'>
        <div className='text-sm text-muted-foreground animate-pulse'>Memuat data…</div>
      </div>
    )
  }, [loading])

  return (
    <div className='space-y-4 max-sm:has-[div[role="toolbar"]]:mb-16 relative'>
      <DataTableToolbar table={table} searchPlaceholder='Cari sertifikat...' searchKey='no_certificate' />
      <div className='overflow-hidden rounded-md border relative'>
        {overlay}
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className='group/row'>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    colSpan={header.colSpan}
                    className={cn(
                      'bg-background group-hover/row:bg-muted group-data-[state=selected]/row:bg-muted',
                      header.column.columnDef.meta?.className ?? ''
                    )}
                  >
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => {
                return (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && 'selected'}
                    className='group/row'
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className={cn(
                          'bg-background group-hover/row:bg-muted group-data-[state=selected]/row:bg-muted',
                          cell.column.columnDef.meta?.className ?? ''
                        )}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                )
              })
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className='h-24 text-center'
                >
                  {loading ? '' : 'No results.'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <DataTablePagination table={table} />
      <DataTableBulkActions table={table} />
    </div>
  )
}
