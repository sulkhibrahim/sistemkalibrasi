import { Wrench } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useInstruments } from './instruments-provider'

export function InstrumentsPrimaryButtons() {
  const { setOpen } = useInstruments()
  return (
    <div className='flex gap-2'>
      <Button className='space-x-1' onClick={() => setOpen('add')}>
        <span>Tambah Instrumen</span> <Wrench size={18} />
      </Button>
    </div>
  )
}

