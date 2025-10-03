import { createFileRoute } from '@tanstack/react-router'
import { Instruments } from '@/features/instruments'

export const Route = createFileRoute('/_authenticated/instruments/')({
  component: Instruments,
})

