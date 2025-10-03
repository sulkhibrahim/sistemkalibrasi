import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { ConfigDrawer } from '@/components/config-drawer'
import { supabase } from '@/lib/supabase'
import { type CertificateInput } from '@/lib/validators/certificate'
import { NewCertificateForm as FormComponent } from '@/features/certificates/new'
import { ArrowLeft } from 'lucide-react'

export const Route = createFileRoute('/_authenticated/certificates/$id/edit')({
  component: EditCertificate,
})

function EditCertificate() {
  const { id } = Route.useParams()
  const [initial, setInitial] = useState<CertificateInput | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancel = false
    ;(async () => {
      setLoading(true)
      // Requires SQL function get_full_certificate(cert_id) returning payload matching CertificateInput
      const { data, error } = await supabase.rpc('get_full_certificate', { cert_id: Number(id) })
      if (!cancel) {
        if (!error && data) setInitial(data as CertificateInput)
        setLoading(false)
      }
    })()
    return () => {
      cancel = true
    }
  }, [id])

  return (
    <>
      <Header fixed>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </Header>
      <Main>
        <div className='mb-4 flex items-center gap-4'>
          <button className='inline-flex h-9 items-center rounded-md border px-3 text-sm' onClick={() => history.back()}><ArrowLeft/></button>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>Edit Sertifikat #{id}</h2>
            <p className='text-muted-foreground'>Perbarui data sertifikat dan hasil kalibrasi.</p>
          </div>
        </div>
        <div className='rounded-md border p-4'>
          {loading ? (
            <div className='text-sm text-muted-foreground'>Memuat data…</div>
          ) : initial ? (
            <FormComponent mode='edit' certificateId={Number(id)} initial={initial} />
          ) : (
            <div className='text-sm text-destructive'>Gagal memuat data awal. Pastikan RPC get_full_certificate sudah tersedia.</div>
          )}
        </div>
      </Main>
    </>
  )
}
