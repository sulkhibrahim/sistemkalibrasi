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
import { type Sensor, SensorSchema } from '../data/schema'

const FormSchema = SensorSchema.extend({
  range_capacity: z.string().optional().nullable(),
  range_capacity_unit: z.string().optional().nullable(),
  graduating: z.string().optional().nullable(),
  graduating_unit: z.string().optional().nullable(),
  funnel_diameter: z.number().optional().nullable(),
  funnel_diameter_unit: z.string().optional().nullable(),
  volume_per_tip: z.string().optional().nullable(),
  volume_per_tip_unit: z.string().optional().nullable(),
  funnel_area: z.number().optional().nullable(),
  funnel_area_unit: z.string().optional().nullable(),
})
type FormValues = z.infer<typeof FormSchema>

export function SensorsActionDialog({ open, onOpenChange, currentRow, onDone }: { open: boolean; onOpenChange: (open: boolean) => void; currentRow?: Sensor | null; onDone?: () => void }) {
  const isEdit = Boolean(currentRow?.id)
  const form = useForm<FormValues>({ resolver: zodResolver(FormSchema), defaultValues: { name: '', manufacturer: '', type: '', serial_number: '', range_capacity: '', range_capacity_unit: '', graduating: '', graduating_unit: '', funnel_diameter: undefined as any, funnel_diameter_unit: '', volume_per_tip: '', volume_per_tip_unit: '', funnel_area: undefined as any, funnel_area_unit: '' } })

  useEffect(() => {
    if (open) {
      form.reset({ name: currentRow?.name ?? '', manufacturer: (currentRow?.manufacturer as string) ?? '', type: (currentRow?.type as string) ?? '', serial_number: (currentRow?.serial_number as string) ?? '', range_capacity: (currentRow as any)?.range_capacity ?? '', range_capacity_unit: (currentRow as any)?.range_capacity_unit ?? '', graduating: (currentRow as any)?.graduating ?? '', graduating_unit: (currentRow as any)?.graduating_unit ?? '', funnel_diameter: (currentRow as any)?.funnel_diameter ?? undefined, funnel_diameter_unit: (currentRow as any)?.funnel_diameter_unit ?? '', volume_per_tip: (currentRow as any)?.volume_per_tip ?? '', volume_per_tip_unit: (currentRow as any)?.volume_per_tip_unit ?? '', funnel_area: (currentRow as any)?.funnel_area ?? undefined, funnel_area_unit: (currentRow as any)?.funnel_area_unit ?? '' })
    }
  }, [open, currentRow, form])

  async function onSubmit(values: FormValues) {
    if (isEdit && currentRow?.id) {
      const { error } = await supabase
        .from('sensor')
        .update({ name: values.name, manufacturer: values.manufacturer || null, type: values.type || null, serial_number: values.serial_number || null, range_capacity: values.range_capacity || null, range_capacity_unit: values.range_capacity_unit || null, graduating: values.graduating || null, graduating_unit: values.graduating_unit || null, funnel_diameter: values.funnel_diameter ?? null, funnel_diameter_unit: values.funnel_diameter_unit || null, volume_per_tip: values.volume_per_tip || null, volume_per_tip_unit: values.volume_per_tip_unit || null, funnel_area: values.funnel_area ?? null, funnel_area_unit: values.funnel_area_unit || null })
        .eq('id', currentRow.id)
      if (error) return toast.error(error.message)
      toast.success('Sensor diperbarui')
    } else {
      const { error } = await supabase.from('sensor').insert({ name: values.name, manufacturer: values.manufacturer || null, type: values.type || null, serial_number: values.serial_number || null, range_capacity: values.range_capacity || null, range_capacity_unit: values.range_capacity_unit || null, graduating: values.graduating || null, graduating_unit: values.graduating_unit || null, funnel_diameter: values.funnel_diameter ?? null, funnel_diameter_unit: values.funnel_diameter_unit || null, volume_per_tip: values.volume_per_tip || null, volume_per_tip_unit: values.volume_per_tip_unit || null, funnel_area: values.funnel_area ?? null, funnel_area_unit: values.funnel_area_unit || null })
      if (error) return toast.error(error.message)
      toast.success('Sensor ditambahkan')
    }
    onDone?.()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Sensor' : 'Tambah Sensor'}</DialogTitle>
          <DialogDescription>{isEdit ? 'Perbarui data sensor.' : 'Tambah sensor baru.'}</DialogDescription>
        </DialogHeader>
        <form className='grid gap-4 py-2' onSubmit={form.handleSubmit(onSubmit)}>
          <div className='grid gap-2'>
            <Label htmlFor='name'>Nama</Label>
            <Input id='name' {...form.register('name')} />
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
          <div className='grid gap-2 sm:col-span-2'>
            <Label>Range Capacity</Label>
            <div className='grid grid-cols-3 gap-2'>
              <Input placeholder='nilai' {...form.register('range_capacity')} />
              <Input placeholder='unit' {...form.register('range_capacity_unit')} />
            </div>
          </div>
          <div className='grid gap-2 sm:col-span-2'>
            <Label>Graduating</Label>
            <div className='grid grid-cols-3 gap-2'>
              <Input placeholder='nilai' {...form.register('graduating')} />
              <Input placeholder='unit' {...form.register('graduating_unit')} />
            </div>
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='funnel_diameter'>Funnel Diameter</Label>
            <div className='grid grid-cols-3 gap-2'>
              <Input type='number' step='any' placeholder='nilai' {...form.register('funnel_diameter', { valueAsNumber: true })} />
              <Input placeholder='unit' {...form.register('funnel_diameter_unit')} />
            </div>
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='funnel_area'>Funnel Area</Label>
            <div className='grid grid-cols-3 gap-2'>
              <Input type='number' step='any' placeholder='nilai' {...form.register('funnel_area', { valueAsNumber: true })} />
              <Input placeholder='unit' {...form.register('funnel_area_unit')} />
            </div>
          </div>
          <div className='grid gap-2 sm:col-span-2'>
            <Label>Volume per Tip</Label>
            <div className='grid grid-cols-3 gap-2'>
              <Input placeholder='nilai' {...form.register('volume_per_tip')} />
              <Input placeholder='unit' {...form.register('volume_per_tip_unit')} />
            </div>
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
