import { z } from 'zod'

export const PersonnelSchema = z.object({
  id: z.number().int().optional(),
  name: z.string().min(1, 'Nama wajib diisi'),
  position: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  email: z.string().email().optional().nullable(),
})

export type Personnel = z.infer<typeof PersonnelSchema>

