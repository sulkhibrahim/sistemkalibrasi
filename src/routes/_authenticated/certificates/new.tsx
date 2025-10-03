import { createFileRoute } from '@tanstack/react-router'
import { NewCertificate } from '@/features/certificates/new'

export const Route = createFileRoute('/_authenticated/certificates/new')({
  component: NewCertificate,
})

