import { type ColumnDef } from '@tanstack/react-table'
import { DotsHorizontalIcon } from '@radix-ui/react-icons'
import { getRouteApi } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { DataTableColumnHeader } from '@/components/data-table'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { type SimpleCertificate } from '../data/schema'
import { useCertificates } from './certificates-provider'
import { Trash2 } from 'lucide-react'

export const certificatesColumns: ColumnDef<SimpleCertificate & { station_name?: string; authorized_name?: string }>[] = [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && 'indeterminate')
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label='Select all'
        className='translate-y-[2px]'
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label='Select row'
        className='translate-y-[2px]'
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  { accessorKey: 'no_certificate', header: ({ column }) => <DataTableColumnHeader column={column} title='No. Sertifikat' />, cell: ({ row }) => <div className='font-medium'>{row.getValue('no_certificate')}</div>, meta: { className: '' } },
  { accessorKey: 'issue_date', header: ({ column }) => <DataTableColumnHeader column={column} title='Tanggal Terbit' />, cell: ({ row }) => <div>{row.getValue('issue_date')}</div>, meta: { className: '' } },
  { accessorKey: 'station_name', header: ({ column }) => <DataTableColumnHeader column={column} title='Stasiun' />, cell: ({ row }) => <div>{row.getValue('station_name') || '-'}</div>, meta: { className: '' } },
  { accessorKey: 'authorized_name', header: ({ column }) => <DataTableColumnHeader column={column} title='Authorized By' />, cell: ({ row }) => <div>{row.getValue('authorized_name') || '-'}</div>, meta: { className: '' } },
  {
    id: 'actions',
    header: () => <div className='text-right'>Actions</div>,
    cell: ({ row }) => <RowActions row={row.original} />, // pass full row
    meta: { className: 'w-[60px] text-right' },
    enableHiding: false,
    enableSorting: false,
  },
]

const route = getRouteApi('/_authenticated/certificates/')

function RowActions({ row }: { row: SimpleCertificate }) {
  const { setOpen, setCurrentRow } = useCertificates()
  const navigate = route.useNavigate()
  return (
    <div className='text-right'>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant='ghost' className='data-[state=open]:bg-muted h-8 w-8 p-0'>
            <DotsHorizontalIcon className='h-4 w-4' />
            <span className='sr-only'>Open menu</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='w-[160px]'>
          <DropdownMenuItem onClick={() => navigate({ to: `/certificates/${row.id}` })}>Lihat</DropdownMenuItem>
          <DropdownMenuItem onClick={() => navigate({ to: `/certificates/${row.id}/edit` })}>Edit</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => { setCurrentRow(row); setOpen('delete') }} className='text-red-500!'>Delete<DropdownMenuShortcut><Trash2 size={16} /></DropdownMenuShortcut></DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
