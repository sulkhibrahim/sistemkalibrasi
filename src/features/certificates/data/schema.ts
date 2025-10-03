import { z } from 'zod'

export const SimpleCertificateSchema = z.object({
  id: z.number().int().optional(),
  no_certificate: z.string().min(1, 'No. sertifikat wajib'),
  issue_date: z.string().min(1, 'Tanggal wajib'),
  station: z.number().int().optional().nullable(),
})

export type SimpleCertificate = z.infer<typeof SimpleCertificateSchema>

