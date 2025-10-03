import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'
import { type Instrument } from '../data/schema'

export function InstrumentsDeleteDialog({
  open,
  onOpenChange,
  currentRow,
  onDone,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentRow?: Instrument | null
  onDone?: () => void
}) {
  async function onDelete() {
    if (!currentRow?.id) return onOpenChange(false)
    const { error } = await supabase.from('instrument').delete().eq('id', currentRow.id)
    if (error) return toast.error(error.message)
    toast.success('Instrumen dihapus')
    onDone?.()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Hapus Instrumen</DialogTitle>
          <DialogDescription>
            Anda yakin ingin menghapus {currentRow?.name}? Tindakan ini tidak dapat dibatalkan.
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
