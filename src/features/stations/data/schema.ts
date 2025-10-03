import { z } from 'zod'

export const StationSchema = z.object({
  id: z.number().int().optional(),
  station_id: z.string().optional().nullable(),
  name: z.string().min(1, 'Nama wajib diisi'),
  region: z.string().optional().nullable(),
  province: z.string().optional().nullable(),
})

export type Station = z.infer<typeof StationSchema>

