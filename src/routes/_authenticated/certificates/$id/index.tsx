import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { ConfigDrawer } from '@/components/config-drawer'
import { supabase } from '@/lib/supabase'
import { ArrowLeft } from 'lucide-react'

type EnvItem = { key: string; value: string }
type TableCol = { key: string; unit: string; value: string }
type TableSection = { title: string; cols: TableCol[] }

export const Route = createFileRoute('/_authenticated/certificates/$id/')({
  component: CertificateView,
})

function CertificateView() {
  const { id } = Route.useParams()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancel = false
    ;(async () => {
      setLoading(true)
      const { data, error } = await supabase.rpc('get_full_certificate', { cert_id: Number(id) })
      if (!cancel) {
        if (!error) setData(data)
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
            <h2 className='text-2xl font-bold tracking-tight leading-tight'>Detail Sertifikat #{id}</h2>
            <p className='text-muted-foreground mt-1'>Tinjau data sertifikat dan hasil kalibrasi.</p>
          </div>
        </div>
        {loading ? (
          <div className='text-sm text-muted-foreground'>Memuat data…</div>
        ) : !data ? (
          <div className='text-sm text-destructive'>Data tidak ditemukan atau RPC get_full_certificate belum tersedia.</div>
        ) : (
          <div className='space-y-6'>
            <section className='rounded-lg border p-4'>
              <h3 className='mb-2 font-semibold'>Data Sertifikat</h3>
              <dl className='grid grid-cols-1 gap-2 sm:grid-cols-2'>
                <Item label='No. Sertifikat' value={data.no_certificate} />
                <Item label='No. Order' value={data.no_order} />
                <Item label='No. Identifikasi' value={data.no_identification} />
                <Item label='Tanggal Terbit' value={data.issue_date} />
                <Item label='Station' value={String(data.station ?? '-') } />
                <Item label='Authorized By' value={String(data.authorization ?? '-') } />
              </dl>
            </section>

            <section className='rounded-lg border p-4'>
              <h3 className='mb-2 font-semibold'>Data Instrumen</h3>
              <dl className='grid grid-cols-1 gap-2 sm:grid-cols-2'>
                <Item label='Nama' value={data.instrument?.name} />
                <Item label='Pabrikan' value={data.instrument?.manufacturer} />
                <Item label='Tipe' value={data.instrument?.type ?? '-'} />
                <Item label='Serial' value={data.instrument?.serial_number ?? '-'} />
                <Item className='sm:col-span-2' label='Lainnya' value={data.instrument?.others ?? '-'} />
              </dl>
            </section>

            {(data.instrument_sensor_results as any[])?.map((row, idx) => (
              <section key={idx} className='rounded-lg border p-4'>
                <div className='mb-2 flex items-center justify-between'>
                  <h3 className='font-semibold'>Sensor #{idx + 1}</h3>
                </div>
                <dl className='grid grid-cols-1 gap-2 sm:grid-cols-2'>
                  <Item label='Sensor ID' value={String(row.sensor_id ?? '-')} />
                  <Item label='Tanggal Mulai' value={row.calibration_result?.calibration_date_start} />
                  <Item label='Tanggal Selesai' value={row.calibration_result?.calibration_date_end} />
                  <Item className='sm:col-span-2' label='Tempat' value={row.calibration_result?.calibration_place} />
                </dl>
                <div className='mt-2'>
                  <h4 className='mb-1 font-medium'>Kondisi Lingkungan</h4>
                  <ul className='list-disc pl-5'>
                    {Array.isArray(row.calibration_result?.environment) && (row.calibration_result.environment as EnvItem[]).map((e, i) => (
                      <li key={i} className='text-sm'><span className='font-medium'>{e.key}</span>: {e.value}</li>
                    ))}
                    {!Array.isArray(row.calibration_result?.environment) && (
                      <li className='text-sm text-muted-foreground'>Tidak ada data</li>
                    )}
                  </ul>
                </div>
                <div className='mt-3'>
                  <h4 className='mb-1 font-medium'>Tabel Hasil</h4>
                  <div className='space-y-3'>
                    {Array.isArray(row.calibration_result?.table_result) && (row.calibration_result.table_result as TableSection[]).map((sec, si) => (
                      <div key={si} className='rounded-md border p-3'>
                        <div className='mb-2 font-medium'>{sec.title || 'Bagian'}</div>
                        <div className='grid grid-cols-1 gap-2 sm:grid-cols-12 text-sm'>
                          {sec.cols?.map((c, ci) => (
                            <div key={ci} className='sm:col-span-4'>
                              <div className='font-medium'>{c.key}</div>
                              <div className='text-muted-foreground'>{c.value} {c.unit}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                    {!Array.isArray(row.calibration_result?.table_result) && (
                      <div className='text-sm text-muted-foreground'>Tidak ada data</div>
                    )}
                  </div>
                </div>
              </section>
            ))}
          </div>
        )}
      </Main>
    </>
  )
}

function Item({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className={className}>
      <dt className='text-sm text-muted-foreground'>{label}</dt>
      <dd className='text-sm'>{value || '-'}</dd>
    </div>
  )
}
