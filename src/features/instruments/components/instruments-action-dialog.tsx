import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'
import { type Instrument, InstrumentSchema } from '../data/schema'

const FormSchema = InstrumentSchema.pick({ name: true, manufacturer: true, type: true, serial_number: true }).extend({
  others: z.string().optional().nullable(),
})
type FormValues = z.infer<typeof FormSchema>

export function InstrumentsActionDialog({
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
  const isEdit = Boolean(currentRow?.id)
  const form = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: { name: '', manufacturer: '', type: '', serial_number: '', others: '' },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        name: currentRow?.name ?? '',
        manufacturer: currentRow?.manufacturer ?? '',
        type: (currentRow?.type as string) ?? '',
        serial_number: (currentRow?.serial_number as string) ?? '',
        others: (currentRow as any)?.others ?? '',
      })
    }
  }, [open, currentRow, form])

  async function onSubmit(values: FormValues) {
    if (isEdit && currentRow?.id) {
      const { error } = await supabase
        .from('instrument')
        .update({
          name: values.name,
          manufacturer: values.manufacturer,
          type: values.type || null,
          serial_number: values.serial_number || null,
          others: values.others || null,
        })
        .eq('id', currentRow.id)
      if (error) return toast.error(error.message)
      toast.success('Instrumen diperbarui')
    } else {
      const { error } = await supabase.from('instrument').insert({
        name: values.name,
        manufacturer: values.manufacturer,
        type: values.type || null,
        serial_number: values.serial_number || null,
        others: values.others || null,
      })
      if (error) return toast.error(error.message)
      toast.success('Instrumen ditambahkan')
    }
    onDone?.()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Instrumen' : 'Tambah Instrumen'}</DialogTitle>
          <DialogDescription>
            {isEdit ? 'Perbarui data instrumen.' : 'Tambah instrumen baru.'}
          </DialogDescription>
        </DialogHeader>
        <form className='grid gap-4 py-2' onSubmit={form.handleSubmit(onSubmit)}>
          <div className='grid gap-2'>
            <Label htmlFor='name'>Nama</Label>
            <Input id='name' {...form.register('name')} />
        </div>
        <div className='grid gap-2'>
          <Label htmlFor='others'>Lainnya</Label>
          <Input id='others' {...form.register('others')} />
        </div>
          <div className='grid gap-2'>
            <Label htmlFor='manufacturer'>Pabrikan</Label>
            <Input id='manufacturer' {...form.register('manufacturer')} />
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='type'>Tipe</Label>
            <Input id='type' {...form.register('type')} />
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='serial_number'>Serial</Label>
            <Input id='serial_number' {...form.register('serial_number')} />
          </div>
          <DialogFooter className='mt-2'>
            <Button type='button' variant='outline' onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type='submit'>{isEdit ? 'Simpan' : 'Tambah'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
