import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'
import { type Personnel, PersonnelSchema } from '../data/schema'

const FormSchema = PersonnelSchema.pick({ name: true, position: true, phone: true, email: true }).extend({ nip: z.string().optional().nullable() })
type FormValues = z.infer<typeof FormSchema>

export function PersonnelActionDialog({
  open,
  onOpenChange,
  currentRow,
  onDone,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentRow?: Personnel | null
  onDone?: () => void
}) {
  const isEdit = Boolean(currentRow?.id)
  const form = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: { name: '', nip: '', position: '', phone: '', email: '' },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        name: currentRow?.name ?? '',
        nip: (currentRow as any)?.nip ?? '',
        position: (currentRow?.position as string) ?? '',
        phone: (currentRow?.phone as string) ?? '',
        email: (currentRow?.email as string) ?? '',
      })
    }
  }, [open, currentRow, form])

  async function onSubmit(values: FormValues) {
    if (isEdit && currentRow?.id) {
      const { error } = await supabase
        .from('personel')
        .update({
          name: values.name,
          nip: (values as any).nip || null,
          position: values.position || null,
          phone: values.phone || null,
          email: values.email || null,
        })
        .eq('id', currentRow.id)
      if (error) return toast.error(error.message)
      toast.success('Personel diperbarui')
    } else {
      const { error } = await supabase.from('personel').insert({
        name: values.name,
        nip: (values as any).nip || null,
        position: values.position || null,
        phone: values.phone || null,
        email: values.email || null,
      })
      if (error) return toast.error(error.message)
      toast.success('Personel ditambahkan')
    }
    onDone?.()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Personel' : 'Tambah Personel'}</DialogTitle>
          <DialogDescription>
            {isEdit ? 'Perbarui data personel.' : 'Tambah personel baru.'}
          </DialogDescription>
        </DialogHeader>
        <form
          className='grid gap-4 py-2'
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <div className='grid gap-2'>
            <Label htmlFor='name'>Nama</Label>
            <Input id='name' {...form.register('name')} />
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='nip'>NIP</Label>
            <Input id='nip' {...form.register('nip' as any)} />
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='position'>Jabatan</Label>
            <Input id='position' {...form.register('position')} />
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='phone'>Telepon</Label>
            <Input id='phone' {...form.register('phone')} />
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='email'>Email</Label>
            <Input id='email' {...form.register('email')} />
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
