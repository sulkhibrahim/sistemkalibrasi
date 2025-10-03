import { ListTodo } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getRouteApi } from '@tanstack/react-router'

const route = getRouteApi('/_authenticated/certificates/')

export function CertificatesPrimaryButtons() {
  const navigate = route.useNavigate()
  return (
    <div className='flex gap-2'>
      <Button
        className='space-x-1'
        onClick={() => navigate({ to: '/certificates/new' })}
      >
        <span>Tambah Sertifikat</span> <ListTodo size={18} />
      </Button>
    </div>
  )
}
