import { createFileRoute } from '@tanstack/react-router'
import { Personnel } from '@/features/personnel'

export const Route = createFileRoute('/_authenticated/personnel/')({
  component: Personnel,
})

