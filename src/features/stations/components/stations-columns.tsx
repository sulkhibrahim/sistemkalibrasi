import { type ColumnDef } from '@tanstack/react-table'
import { DotsHorizontalIcon } from '@radix-ui/react-icons'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { DataTableColumnHeader } from '@/components/data-table'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { type Station } from '../data/schema'
import { useStations } from './stations-provider'
import { Trash2, UserPen } from 'lucide-react'

export const stationsColumns: ColumnDef<Station>[] = [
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
  { accessorKey: 'station_id', header: ({ column }) => <DataTableColumnHeader column={column} title='ID' />, cell: ({ row }) => <div>{row.getValue('station_id') || '-'}</div>, meta: { className: '' } },
  { accessorKey: 'name', header: ({ column }) => <DataTableColumnHeader column={column} title='Nama' />, cell: ({ row }) => <div className='font-medium'>{row.getValue('name')}</div>, meta: { className: '' } },
  { accessorKey: 'region', header: ({ column }) => <DataTableColumnHeader column={column} title='Region' />, cell: ({ row }) => <div>{row.getValue('region') || '-'}</div>, meta: { className: '' } },
  { accessorKey: 'province', header: ({ column }) => <DataTableColumnHeader column={column} title='Provinsi' />, cell: ({ row }) => <div>{row.getValue('province') || '-'}</div>, meta: { className: '' } },
  {
    id: 'actions',
    header: () => <div className='text-right'>Actions</div>,
    cell: ({ row }) => <RowActions row={row.original} />, // pass full row
    meta: { className: 'w-[60px] text-right' },
    enableHiding: false,
    enableSorting: false,
  },
]

function RowActions({ row }: { row: Station }) {
  const { setOpen, setCurrentRow } = useStations()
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
          <DropdownMenuItem onClick={() => { setCurrentRow(row); setOpen('edit') }}>Edit<DropdownMenuShortcut><UserPen size={16} /></DropdownMenuShortcut></DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => { setCurrentRow(row); setOpen('delete') }} className='text-red-500!'>Delete<DropdownMenuShortcut><Trash2 size={16} /></DropdownMenuShortcut></DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
