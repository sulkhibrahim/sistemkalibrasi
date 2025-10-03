import { z } from 'zod'

export const InstrumentSchema = z.object({
  id: z.number().int().optional(),
  name: z.string().min(1, 'Nama wajib diisi'),
  manufacturer: z.string().min(1, 'Pabrikan wajib diisi'),
  type: z.string().optional().nullable(),
  serial_number: z.string().optional().nullable(),
})

export type Instrument = z.infer<typeof InstrumentSchema>

