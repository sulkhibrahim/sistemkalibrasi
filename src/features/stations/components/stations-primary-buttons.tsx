import { Monitor } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useStations } from './stations-provider'

export function StationsPrimaryButtons() {
  const { setOpen } = useStations()
  return (
    <div className='flex gap-2'>
      <Button className='space-x-1' onClick={() => setOpen('add')}>
        <span>Tambah Stasiun</span> <Monitor size={18} />
      </Button>
    </div>
  )
}

