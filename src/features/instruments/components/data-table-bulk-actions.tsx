import { useState } from 'react'
import { type Table } from '@tanstack/react-table'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { DataTableBulkActions as BulkActionsToolbar } from '@/components/data-table'
import { InstrumentsMultiDeleteDialog } from './instruments-multi-delete-dialog'

type Props<T> = { table: Table<T> }

export function DataTableBulkActions<T>({ table }: Props<T>) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  return (
    <>
      <BulkActionsToolbar table={table} entityName='instrument'>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant='destructive'
              size='icon'
              onClick={() => setShowDeleteConfirm(true)}
              className='size-8'
              aria-label='Delete selected'
              title='Delete selected'
            >
              <Trash2 />
              <span className='sr-only'>Delete selected</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Delete selected</p>
          </TooltipContent>
        </Tooltip>
      </BulkActionsToolbar>
      <InstrumentsMultiDeleteDialog
        open={showDeleteConfirm}
        onOpenChange={setShowDeleteConfirm}
        table={table}
        onDone={() => table.resetRowSelection()}
      />
    </>
  )
}

