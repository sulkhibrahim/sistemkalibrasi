import { UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { usePersonnel } from './personnel-provider'

export function PersonnelPrimaryButtons() {
  const { setOpen } = usePersonnel()
  return (
    <div className='flex gap-2'>
      <Button className='space-x-1' onClick={() => setOpen('add')}>
        <span>Tambah Personel</span> <UserPlus size={18} />
      </Button>
    </div>
  )
}

