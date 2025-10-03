import { Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useSensors } from './sensors-provider'

export function SensorsPrimaryButtons() {
  const { setOpen } = useSensors()
  return (
    <div className='flex gap-2'>
      <Button className='space-x-1' onClick={() => setOpen('add')}>
        <span>Tambah Sensor</span> <Package size={18} />
      </Button>
    </div>
  )
}

