import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { supabase } from '@/lib/supabase'
import { SelectDropdown } from '@/components/select-dropdown'
import { toast } from 'sonner'
import { type Station, StationSchema } from '../data/schema'

const FormSchema = StationSchema.extend({
  address: z.string().min(1, 'Alamat wajib'),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
  elevation: z.number().optional().nullable(),
  time_zone: z.string().optional().nullable(),
  regency: z.string().optional().nullable(),
  station_master: z.number().optional().nullable(),
})
type FormValues = z.infer<typeof FormSchema>

export function StationsActionDialog({ open, onOpenChange, currentRow, onDone }: { open: boolean; onOpenChange: (open: boolean) => void; currentRow?: Station | null; onDone?: () => void }) {
  const isEdit = Boolean(currentRow?.id)
  const form = useForm<FormValues>({ resolver: zodResolver(FormSchema), defaultValues: { station_id: '', name: '', region: '', province: '', address: '', latitude: undefined as any, longitude: undefined as any, elevation: undefined as any, time_zone: '', regency: '', station_master: undefined as any } })
  const [personelOptions, setPersonelOptions] = useState<{ label: string; value: string }[]>([])

  useEffect(() => {
    if (open) {
      form.reset({ station_id: (currentRow?.station_id as string) ?? '', name: currentRow?.name ?? '', region: (currentRow?.region as string) ?? '', province: (currentRow?.province as string) ?? '', address: (currentRow as any)?.address ?? '', latitude: (currentRow as any)?.latitude ?? undefined, longitude: (currentRow as any)?.longitude ?? undefined, elevation: (currentRow as any)?.elevation ?? undefined, time_zone: (currentRow as any)?.time_zone ?? '', regency: (currentRow as any)?.regency ?? '', station_master: (currentRow as any)?.station_master ?? undefined })
      ;(async () => {
        const { data: ppl } = await supabase.from('personel').select('id,name').order('name')
        setPersonelOptions((ppl || []).map((p: any) => ({ label: p.name, value: String(p.id) })))
      })()
    }
  }, [open, currentRow, form])

  async function onSubmit(values: FormValues) {
    if (isEdit && currentRow?.id) {
      const { error } = await supabase
        .from('station')
        .update({ station_id: values.station_id || null, name: values.name, region: values.region || null, province: values.province || null, address: values.address, latitude: values.latitude ?? null, longitude: values.longitude ?? null, elevation: values.elevation ?? null, time_zone: values.time_zone || null, regency: values.regency || null, station_master: values.station_master ?? null })
        .eq('id', currentRow.id)
      if (error) return toast.error(error.message)
      toast.success('Stasiun diperbarui')
    } else {
      const { error } = await supabase.from('station').insert({ station_id: values.station_id || null, name: values.name, region: values.region || null, province: values.province || null, address: values.address, latitude: values.latitude ?? null, longitude: values.longitude ?? null, elevation: values.elevation ?? null, time_zone: values.time_zone || null, regency: values.regency || null, station_master: values.station_master ?? null })
      if (error) return toast.error(error.message)
      toast.success('Stasiun ditambahkan')
    }
    onDone?.()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Stasiun' : 'Tambah Stasiun'}</DialogTitle>
          <DialogDescription>{isEdit ? 'Perbarui data stasiun.' : 'Tambah stasiun baru.'}</DialogDescription>
        </DialogHeader>
        <form className='grid gap-4 py-2' onSubmit={form.handleSubmit(onSubmit)}>
          <div className='grid gap-2'>
            <Label htmlFor='station_id'>ID</Label>
            <Input id='station_id' {...form.register('station_id')} />
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='name'>Nama</Label>
            <Input id='name' {...form.register('name')} />
          </div>
          <div className='grid gap-2 sm:col-span-2'>
            <Label htmlFor='address'>Alamat</Label>
            <Input id='address' {...form.register('address')} />
          </div>
          <div className='grid gap-2'>
            <Label>Latitude</Label>
            <Input type='number' step='any' {...form.register('latitude', { valueAsNumber: true })} />
          </div>
          <div className='grid gap-2'>
            <Label>Longitude</Label>
            <Input type='number' step='any' {...form.register('longitude', { valueAsNumber: true })} />
          </div>
          <div className='grid gap-2'>
            <Label>Elevation</Label>
            <Input type='number' step='any' {...form.register('elevation', { valueAsNumber: true })} />
          </div>
          <div className='grid gap-2'>
            <Label>Time Zone</Label>
            <Input {...form.register('time_zone')} />
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='region'>Region</Label>
            <Input id='region' {...form.register('region')} />
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='province'>Provinsi</Label>
            <Input id='province' {...form.register('province')} />
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='regency'>Kabupaten/Kota</Label>
            <Input id='regency' {...form.register('regency')} />
          </div>
          <div className='grid gap-2'>
            <Label>Station Master</Label>
            <SelectDropdown
              isControlled
              defaultValue={form.watch('station_master') ? String(form.watch('station_master')) : ''}
              onValueChange={(v) => form.setValue('station_master', v ? Number(v) : undefined)}
              items={personelOptions}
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
