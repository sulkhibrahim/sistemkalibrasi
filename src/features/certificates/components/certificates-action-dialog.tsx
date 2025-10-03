import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { SelectDropdown } from '@/components/select-dropdown'
import { Label } from '@/components/ui/label'
import { supabase } from '@/lib/supabase'
import { type SimpleCertificate, SimpleCertificateSchema } from '../data/schema'

const FormSchema = SimpleCertificateSchema.extend({
  no_order: z.string().min(1, 'No. Order wajib'),
  no_identification: z.string().min(1, 'No. Identifikasi wajib'),
  authorization: z.number().int().optional().nullable(),
})
type FormValues = z.infer<typeof FormSchema>

export function CertificatesActionDialog({ open, onOpenChange, currentRow, onDone }: { open: boolean; onOpenChange: (open: boolean) => void; currentRow?: SimpleCertificate | null; onDone?: () => void }) {
  const isEdit = Boolean(currentRow?.id)
  const form = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      no_certificate: '',
      no_order: '',
      no_identification: '',
      issue_date: '',
      authorization: undefined,
      station: undefined,
    },
  })

  const [stations, setStations] = useState<{ label: string; value: string }[]>([])
  const [personels, setPersonels] = useState<{ label: string; value: string }[]>([])

  useEffect(() => {
    if (open) {
      form.reset({
        no_certificate: currentRow?.no_certificate ?? '',
        no_order: '',
        no_identification: '',
        issue_date: currentRow?.issue_date ?? '',
        authorization: undefined,
        station: (currentRow?.station as number) ?? undefined,
      })
      ;(async () => {
        const [{ data: st }, { data: pe }] = await Promise.all([
          supabase.from('station').select('id,name').order('name'),
          supabase.from('personel').select('id,name').order('name'),
        ])
        setStations((st || []).map((s: any) => ({ label: s.name, value: String(s.id) })))
        setPersonels((pe || []).map((p: any) => ({ label: p.name, value: String(p.id) })))
      })()
    }
  }, [open, currentRow, form])

  async function onSubmit(values: FormValues) {
    if (isEdit && currentRow?.id) {
      const { error } = await supabase
        .from('certificate')
        .update({
          no_certificate: values.no_certificate,
          no_order: values.no_order,
          no_identification: values.no_identification,
          authorization: values.authorization ?? null,
          issue_date: values.issue_date,
          station: values.station ?? null,
        })
        .eq('id', currentRow.id)
      if (error) return alert(error.message)
    } else {
      const { error } = await supabase.from('certificate').insert({
        no_certificate: values.no_certificate,
        no_order: values.no_order,
        no_identification: values.no_identification,
        authorization: values.authorization ?? null,
        issue_date: values.issue_date,
        station: values.station ?? null,
      })
      if (error) return alert(error.message)
    }
    onDone?.()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Sertifikat' : 'Tambah Sertifikat'}</DialogTitle>
          <DialogDescription>{isEdit ? 'Perbarui data sertifikat.' : 'Tambah sertifikat baru.'}</DialogDescription>
        </DialogHeader>
        <form className='grid gap-4 py-2' onSubmit={form.handleSubmit(onSubmit)}>
          <div className='grid gap-2'>
            <Label htmlFor='no_certificate'>No. Sertifikat</Label>
            <Input id='no_certificate' {...form.register('no_certificate')} />
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='no_order'>No. Order</Label>
            <Input id='no_order' {...form.register('no_order')} />
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='no_identification'>No. Identifikasi</Label>
            <Input id='no_identification' {...form.register('no_identification')} />
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='issue_date'>Tanggal Terbit</Label>
            <Input id='issue_date' type='date' {...form.register('issue_date')} />
          </div>
          <div className='grid gap-2'>
            <Label>Stasiun</Label>
            <SelectDropdown
              isControlled
              defaultValue={form.watch('station') ? String(form.watch('station')) : ''}
              onValueChange={(v) => form.setValue('station', v ? Number(v) : undefined)}
              items={stations}
              placeholder='Pilih Stasiun'
              className='w-full'
            />
          </div>
          <div className='grid gap-2'>
            <Label>Authorized By</Label>
            <SelectDropdown
              isControlled
              defaultValue={form.watch('authorization') ? String(form.watch('authorization')) : ''}
              onValueChange={(v) => form.setValue('authorization', v ? Number(v) : undefined)}
              items={personels}
              placeholder='Pilih Personel'
              className='w-full'
            />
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
