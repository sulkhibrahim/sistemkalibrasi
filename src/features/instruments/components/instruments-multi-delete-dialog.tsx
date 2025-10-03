import { type Table } from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { supabase } from '@/lib/supabase'
import { type Instrument } from '../data/schema'

export function InstrumentsMultiDeleteDialog({
  open,
  onOpenChange,
  table,
  onDone,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  table: Table<any>
  onDone?: () => void
}) {
  async function onDelete() {
    const ids = table.getFilteredSelectedRowModel().rows.map((r) => (r.original as Instrument).id)
    if (!ids.length) return onOpenChange(false)
    const { error } = await supabase.from('instrument').delete().in('id', ids as number[])
    if (error) return alert(error.message)
    onDone?.()
    onOpenChange(false)
    table.resetRowSelection()
  }

  const count = table.getFilteredSelectedRowModel().rows.length
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Hapus Instrumen Terpilih</DialogTitle>
          <DialogDescription>
            Hapus {count} instrumen? Tindakan ini tidak dapat dibatalkan.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant='outline' onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button variant='destructive' onClick={onDelete}>
            Hapus
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

