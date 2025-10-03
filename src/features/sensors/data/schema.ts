import { z } from 'zod'

export const SensorSchema = z.object({
  id: z.number().int().optional(),
  name: z.string().min(1, 'Nama wajib diisi'),
  manufacturer: z.string().optional().nullable(),
  type: z.string().optional().nullable(),
  serial_number: z.string().optional().nullable(),
})

export type Sensor = z.infer<typeof SensorSchema>

