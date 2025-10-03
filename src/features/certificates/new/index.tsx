import { useEffect, useState } from 'react'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { ConfigDrawer } from '@/components/config-drawer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { SelectDropdown } from '@/components/select-dropdown'
import { supabase } from '@/lib/supabase'
import { CertificateSchema, type CertificateInput } from '@/lib/validators/certificate'
import { toast } from 'sonner'
import { DeleteIcon, EditIcon, PlusCircleIcon, PlusIcon, TrashIcon } from 'lucide-react'

type Option = { label: string; value: string }

export function NewCertificate() {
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
        <div className='mb-4 flex items-center justify-between'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>Buat Sertifikat</h2>
            <p className='text-muted-foreground'>Isi data sertifikat dan hasil kalibrasi.</p>
          </div>
          <Button variant='outline' onClick={() => history.back()}>Kembali</Button>
        </div>
        <div className='rounded-md border p-4'>
          <NewCertificateForm />
        </div>
      </Main>
    </>
  )
}

export function NewCertificateForm({ mode = 'create', certificateId, initial }: { mode?: 'create' | 'edit'; certificateId?: number; initial?: CertificateInput }) {
  const [submitting, setSubmitting] = useState(false)
  const [stationOptions, setStationOptions] = useState<Option[]>([])
  const [personelOptions, setPersonelOptions] = useState<Option[]>([])
  const [instrumentNameOptions, setInstrumentNameOptions] = useState<Option[]>([])

  const [input, setInput] = useState<CertificateInput>(initial || {
    no_certificate: '',
    no_order: '',
    no_identification: '',
    issue_date: new Date().toISOString().slice(0, 10),
    authorization: undefined,
    station: undefined,
    instrument: {
      manufacturer: '',
      type: '',
      serial_number: '',
      others: '',
      name: '',
    },
    instrument_sensor_results: [],
  })

  useEffect(() => {
    if (initial) setInput(initial)
    ;(async () => {
      const [{ data: stations }, { data: personels }, { data: instNames }] = await Promise.all([
        supabase.from('station').select('id,name').order('name'),
        supabase.from('personel').select('id,name').order('name'),
        supabase.from('instrument_names').select('name').order('name'),
      ])
      setStationOptions((stations || []).map((s: any) => ({ label: s.name, value: String(s.id) })))
      setPersonelOptions((personels || []).map((p: any) => ({ label: p.name, value: String(p.id) })))
      setInstrumentNameOptions((instNames || []).map((n: any) => ({ label: n.name, value: n.name })))
    })()
  }, [])

  function setField<K extends keyof CertificateInput>(key: K, value: CertificateInput[K]) {
    setInput((prev) => ({ ...prev, [key]: value }))
  }

  function setInstrumentField<K extends keyof CertificateInput['instrument']>(
    key: K,
    value: CertificateInput['instrument'][K],
  ) {
    setInput((prev) => ({ ...prev, instrument: { ...prev.instrument, [key]: value } as any }))
  }

  function addSensorResult() {
    setInput((p) => ({
      ...p,
      instrument_sensor_results: [
        ...p.instrument_sensor_results,
        {
          sensor_mode: 'pick',
          sensor_id: undefined,
          calibration_result: {
            calibration_date_start: new Date().toISOString().slice(0, 10),
            calibration_date_end: new Date().toISOString().slice(0, 10),
            calibration_place: '',
            environment: {},
            table_result: {},
            note: {
              traceable_to_si_through: '',
              reference_document: '',
              calibration_methode: '',
              others: '',
              instrumen_standard: [],
            },
          },
        },
      ],
    }))
  }

  async function onSubmit() {
    setSubmitting(true)
    const parsed = CertificateSchema.safeParse(input)
    if (!parsed.success) {
      alert('Validasi gagal. Mohon periksa isian Anda.')
      setSubmitting(false)
      return
    }

    const payload = parsed.data
    if (mode === 'edit' && certificateId) {
      try {
        const { error } = await supabase.rpc('update_full_certificate', { cert_id: certificateId, payload })
        if (error) throw error
        toast.success('Perubahan tersimpan')
        setTimeout(() => location.assign('/certificates'), 600)
      } catch (rpcErr: any) {
        console.error('RPC update_full_certificate failed:', rpcErr)
        toast.error(rpcErr?.message || 'Gagal menyimpan')
      } finally {
        setSubmitting(false)
      }
      return
    } else {
      try {
        const { data, error } = await supabase.rpc('create_full_certificate', { payload })
        if (error || data == null) throw error || new Error('RPC returned no data')
        toast.success(`Sertifikat berhasil dibuat (id: ${data as number})`)
        setTimeout(() => location.assign('/certificates'), 600)
      } catch (rpcErr: any) {
        console.error('RPC create_full_certificate failed:', rpcErr)
        toast.error(rpcErr?.message || 'Gagal menyimpan')
      } finally {
        setSubmitting(false)
      }
    }
  }

  return (
    <div className='space-y-6'>
      <section className='rounded-lg border p-4'>
        <h2 className='mb-3 text-lg font-semibold'>Data Sertifikat</h2>
        <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
          <LabeledInput label='No. Sertifikat'>
            <Input value={input.no_certificate} onChange={(e) => setField('no_certificate', e.target.value)} />
          </LabeledInput>
          <LabeledInput label='No. Order'>
            <Input value={input.no_order} onChange={(e) => setField('no_order', e.target.value)} />
          </LabeledInput>
          <LabeledInput label='No. Identifikasi'>
            <Input value={input.no_identification} onChange={(e) => setField('no_identification', e.target.value)} />
          </LabeledInput>
          <LabeledInput label='Tanggal Terbit'>
            <Input type='date' value={input.issue_date} onChange={(e) => setField('issue_date', e.target.value)} />
          </LabeledInput>
          <LabeledInput label='Stasiun'>
            <SelectDropdown
              isControlled
              defaultValue={input.station ? String(input.station) : ''}
              onValueChange={(v) => setField('station', v ? Number(v) : undefined)}
              items={stationOptions}
              placeholder='Pilih Stasiun'
              className='w-full'
            />
          </LabeledInput>
          <LabeledInput label='Authorized By'>
            <SelectDropdown
              isControlled
              defaultValue={input.authorization ? String(input.authorization) : ''}
              onValueChange={(v) => setField('authorization', v ? Number(v) : undefined)}
              items={personelOptions}
              placeholder='Pilih Personel'
              className='w-full'
            />
          </LabeledInput>
        </div>
      </section>

      <section className='space-y-3 rounded-lg border p-4'>
        <h2 className='text-lg font-semibold'>Data Instrumen</h2>
        <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
          <LabeledInput label='Nama Instrumen'>
            <SelectDropdown
              isControlled
              defaultValue={input.instrument.name || ''}
              onValueChange={(v) => setInstrumentField('name', v)}
              items={instrumentNameOptions}
              placeholder='Pilih nama'
              className='w-full'
            />
          </LabeledInput>
          <LabeledInput label='Pabrikan'>
            <Input value={input.instrument.manufacturer} onChange={(e) => setInstrumentField('manufacturer', e.target.value)} />
          </LabeledInput>
          <LabeledInput label='Tipe'>
            <Input value={input.instrument.type || ''} onChange={(e) => setInstrumentField('type', e.target.value)} />
          </LabeledInput>
          <LabeledInput label='Serial Number'>
            <Input value={input.instrument.serial_number || ''} onChange={(e) => setInstrumentField('serial_number', e.target.value)} />
          </LabeledInput>
          <LabeledInput label='Lainnya' className='sm:col-span-2'>
            <Textarea value={input.instrument.others || ''} onChange={(e) => setInstrumentField('others', e.target.value)} />
          </LabeledInput>
        </div>

        <div className='mt-4'>
          <div className='mb-2 flex items-center justify-between'>
            <h3 className='font-medium'>Hasil Kalibrasi Sensor</h3>
            <Button variant='outline' onClick={addSensorResult}><PlusCircleIcon/> Tambah Result</Button>
          </div>
          <div className='space-y-3'>
            {input.instrument_sensor_results.map((row, idx) => (
              <SensorResultItem
                key={idx}
                index={idx}
                value={row}
                onChange={(val) => {
                  setInput((p) => {
                    const copy = [...p.instrument_sensor_results]
                    copy[idx] = val
                    return { ...p, instrument_sensor_results: copy }
                  })
                }}
                onDelete={() => {
                  setInput((p) => ({ ...p, instrument_sensor_results: p.instrument_sensor_results.filter((_, i) => i !== idx) }))
                }}
              />
            ))}
          </div>
        </div>
      </section>

      <div className='flex justify-end gap-2'>
        <Button variant='outline' onClick={() => history.back()} disabled={submitting}>
          Batal
        </Button>
        <Button onClick={onSubmit} disabled={submitting}>
          {submitting ? 'Menyimpan...' : 'Simpan'}
        </Button>
      </div>
    </div>
  )
}

function LabeledInput({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <Label className='mb-1 block'>{label}</Label>
      {children}
    </div>
  )
}

type SensorResult = CertificateInput['instrument_sensor_results'][number]

function SensorResultItem({
  index,
  value,
  onChange,
  onDelete,
}: {
  index: number
  value: SensorResult
  onChange: (v: SensorResult) => void
  onDelete: () => void
}) {
  const [openEnv, setOpenEnv] = useState(false)
  const [openTable, setOpenTable] = useState(false)
  const [open, setOpen] = useState(false)
  const [summary, setSummary] = useState<{ name?: string | null; manufacturer?: string | null; type?: string | null; serial_number?: string | null } | null>(null)
  const [openNote, setOpenNote] = useState(false)
  const [noteSummary, setNoteSummary] = useState<{
    traceable_to_si_through?: string | null
    reference_document?: string | null
    calibration_methode?: string | null
    others?: string | null
    standards?: { id: number; name?: string | null; manufacturer?: string | null; type?: string | null; serial_number?: string | null }[]
  } | null>(null)

  // Prefill sensor summary on mount/edit if sensor_id exists
  useEffect(() => {
    if (value.sensor_id && !summary) {
      ;(async () => {
        const { data } = await supabase
          .from('sensor')
          .select('name,manufacturer,type,serial_number')
          .eq('id', value.sensor_id as any)
          .single()
        if (data) {
          setSummary({
            name: (data as any).name,
            manufacturer: (data as any).manufacturer,
            type: (data as any).type,
            serial_number: (data as any).serial_number,
          })
        }
      })()
    }
  }, [value.sensor_id, summary])

  // hydrate note summary on mount/edit
  useEffect(() => {
    const note: any = value.calibration_result?.note
    if (!note || noteSummary) return
    const ids: number[] = (note.instrumen_standard || []).map((s: any) => s.sensor_id).filter(Boolean)
    if (!ids.length) {
      setNoteSummary({
        traceable_to_si_through: note?.traceable_to_si_through ?? '',
        reference_document: note?.reference_document ?? '',
        calibration_methode: note?.calibration_methode ?? '',
        others: note?.others ?? '',
        standards: [],
      })
      return
    }
    ;(async () => {
      const { data } = await supabase
        .from('sensor')
        .select('id,name,manufacturer,type,serial_number')
        .in('id', ids as any)
      const map = new Map<number, any>((data as any || []).map((r: any) => [r.id, r]))
      setNoteSummary({
        traceable_to_si_through: note?.traceable_to_si_through ?? '',
        reference_document: note?.reference_document ?? '',
        calibration_methode: note?.calibration_methode ?? '',
        others: note?.others ?? '',
        standards: ids.map((id) => ({ id, ...(map.get(id) || {}) })),
      })
    })()
  }, [value, noteSummary])

  return (
    <div className='rounded-md border-2 border-blue-200 p-3 bg-muted/100'>
      <div className='mb-3 flex items-center justify-between'>
        <div className='font-medium text-blue-600 text-bold'>Sensor #{index + 1}</div>
        <div className='flex gap-2'>
          <Button variant='outline' size='sm' onClick={() => setOpen(true)}>
            {value.sensor_id ? 'Edit Sensor' : 'Pilih Sensor'}
          </Button>
          <Button className={index==0?'hidden':''} variant='destructive' size='sm' onClick={onDelete}>
            <TrashIcon/>
          </Button>
        </div>
      </div>

      {value.sensor_id ? (
        <div className='grid grid-cols-1 gap-2 sm:grid-cols-2 text-sm'>
          <div>
            <div className='text-muted-foreground'>Nama</div>
            <div>{summary?.name || '-'}</div>
          </div>
          <div>
            <div className='text-muted-foreground'>Pabrikan</div>
            <div>{summary?.manufacturer || '-'}</div>
          </div>
          <div>
            <div className='text-muted-foreground'>Tipe</div>
            <div>{summary?.type || '-'}</div>
          </div>
          <div>
            <div className='text-muted-foreground'>Serial</div>
            <div>{summary?.serial_number || '-'}</div>
          </div>
        </div>
      ) : (
        <div className='text-sm text-muted-foreground'>Belum ada sensor dipilih.</div>
      )}

      <div className='mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2'>
        <LabeledInput label='Tanggal Mulai'>
          <Input
            type='date'
            value={value.calibration_result.calibration_date_start}
            onChange={(e) =>
              onChange({ ...value, calibration_result: { ...value.calibration_result, calibration_date_start: e.target.value } })
            }
          />
        </LabeledInput>
        <LabeledInput label='Tanggal Selesai'>
          <Input
            type='date'
            value={value.calibration_result.calibration_date_end}
            onChange={(e) =>
              onChange({ ...value, calibration_result: { ...value.calibration_result, calibration_date_end: e.target.value } })
            }
          />
        </LabeledInput>
        <LabeledInput label='Tempat Kalibrasi' className='sm:col-span-2'>
          <Input
            value={value.calibration_result.calibration_place}
            onChange={(e) =>
              onChange({ ...value, calibration_result: { ...value.calibration_result, calibration_place: e.target.value } })
            }
          />
        </LabeledInput>

        <div className='flex gap-2 sm:col-span-2'>
          <Button variant='outline' size='sm' onClick={() => setOpenEnv(true)}>
            Isi Kondisi Lingkungan
          </Button>
          <Button variant='outline' size='sm' onClick={() => setOpenTable(true)}>
            Isi Tabel Hasil
          </Button>
          {!(value.calibration_result?.note?.traceable_to_si_through||value.calibration_result?.note?.reference_document) && (
            <Button variant='outline' size='sm' onClick={() => setOpenNote(true)}>
              Buat Catatan
            </Button>
          )}
        </div>

        {value.calibration_result?.note && (noteSummary?.traceable_to_si_through||noteSummary?.reference_document) && (
          <div className='sm:col-span-2 rounded-md border bg-muted/30 p-3 mt-2'>
            <div className='mb-2 flex items-center justify-between'>
              <div className='font-medium'>Catatan</div>
              <Button variant='outline' size='sm' onClick={() => setOpenNote(true)}>
                <EditIcon/>
              </Button>
            </div>
            <div className='grid grid-cols-1 gap-2 sm:grid-cols-2 text-sm'>
              <div>
                <div className='text-muted-foreground'>Traceable to SI Through</div>
                <div>{noteSummary.traceable_to_si_through || '-'}</div>
              </div>
              <div>
                <div className='text-muted-foreground'>Referensi Dokumen</div>
                <div>{noteSummary.reference_document || '-'}</div>
              </div>
              <div>
                <div className='text-muted-foreground'>Metode Kalibrasi</div>
                <div>{noteSummary.calibration_methode || '-'}</div>
              </div>
              <div>
                <div className='text-muted-foreground'>Lainnya</div>
                <div>{noteSummary.others || '-'}</div>
              </div>
            </div>
            <div className='mt-3'>
              <div className='font-medium text-sm mb-1'>Instrumen Standar</div>
              <ul className='list-disc pl-5 text-sm'>
                {(noteSummary.standards || []).map((s, i) => (
                  <li key={i}>
                    {(s.name || '-') + ' / ' + (s.manufacturer || '-') + ' • ' + (s.type || '-') + ' ' + (s.serial_number || '-')}
                  </li>
                ))}
                {!noteSummary.standards?.length && (
                  <li className='text-muted-foreground'>Tidak ada</li>
                )}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Dialog pilih/edit sensor */}
      <SensorPickerDialog
        open={open}
        onOpenChange={setOpen}
        initialId={value.sensor_id as number | undefined}
        onSaved={(sensor) => {
          onChange({ ...value, sensor_id: sensor.id } as any)
          setSummary({ name: sensor.name, manufacturer: sensor.manufacturer, type: sensor.type, serial_number: sensor.serial_number })
        }}
      />

      {/* Dialog GUI untuk environment */}
      <Dialog open={openEnv} onOpenChange={setOpenEnv}>
        <DialogContent className='min-w-200'>
          <DialogHeader>
            <DialogTitle>Kondisi Lingkungan</DialogTitle>
          </DialogHeader>
          <div>
            <EnvironmentEditor
              initial={Array.isArray((value.calibration_result as any)?.environment) ? ((value.calibration_result as any).environment as EnvItem[]) : []}
              onSave={(items) => {
                onChange({
                  ...value,
                  calibration_result: {
                    ...value.calibration_result,
                    environment: items as any,
                  },
                })
                setOpenEnv(false)
              }}
              onCancel={() => setOpenEnv(false)}
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog GUI untuk tabel hasil */}
      <Dialog open={openTable} onOpenChange={setOpenTable}>
        <DialogContent className='min-w-200'>
          <DialogHeader>
            <DialogTitle>Tabel Hasil</DialogTitle>
          </DialogHeader>
          <div>
            <TableResultEditor
              initial={Array.isArray((value.calibration_result as any)?.table_result) ? ((value.calibration_result as any).table_result as TableSection[]) : []}
              onSave={(sections) => {
                onChange({
                  ...value,
                  calibration_result: {
                    ...value.calibration_result,
                    table_result: sections as any,
                  },
                })
                setOpenTable(false)
              }}
              onCancel={() => setOpenTable(false)}
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog GUI untuk catatan (notes + instrumen standar) */}
      <NoteEditorDialog
        open={openNote}
        onOpenChange={setOpenNote}
        initial={value.calibration_result?.note as any}
        onSave={(note, standardSummaries) => {
          onChange({
            ...value,
            calibration_result: {
              ...value.calibration_result,
              note: note as any,
            },
          })
          setNoteSummary({
            traceable_to_si_through: note.traceable_to_si_through ?? '',
            reference_document: note.reference_document ?? '',
            calibration_methode: note.calibration_methode ?? '',
            others: note.others ?? '',
            standards: (standardSummaries || []).map((s) => ({
              id: s.id,
              name: s.name,
              manufacturer: s.manufacturer,
              type: s.type,
              serial_number: s.serial_number,
            })),
          })
          setOpenNote(false)
        }}
      />
    </div>
  )
}

// ---------------- Environment editor ----------------
type EnvItem = { key: string; value: string }

function EnvironmentEditor({ initial, onSave, onCancel }: { initial: EnvItem[]; onSave: (items: EnvItem[]) => void; onCancel: () => void }) {
  const [items, setItems] = useState<EnvItem[]>(initial.length ? initial : [{ key: '', value: '' }])
  return (
    <div className='space-y-3'>
      <div className='space-y-2'>
        {items.map((it, idx) => (
          <div key={idx} className='grid grid-cols-1 gap-2 sm:grid-cols-12'>
            <div className='sm:col-span-5'>
              <Label className='mb-1 block'>Key</Label>
              <Input value={it.key} onChange={(e) => setItems((arr) => arr.map((x, i) => (i === idx ? { ...x, key: e.target.value } : x)))} />
            </div>
            <div className='sm:col-span-6'>
              <Label className='mb-1 block'>Value</Label>
              <Input value={it.value} onChange={(e) => setItems((arr) => arr.map((x, i) => (i === idx ? { ...x, value: e.target.value } : x)))} />
            </div>
            <div className={idx === 0 ? 'sm:col-span-1 flex items-end invisible' : 'sm:col-span-1 flex items-end'}>
              <Button variant='destructive' size='sm' onClick={() => setItems((arr) => arr.filter((_, i) => i !== idx))}><TrashIcon/></Button>
            </div>
          </div>
        ))}
      </div>
      <div className='flex justify-between'>
        <Button variant='outline' onClick={() => setItems((arr) => [...arr, { key: '', value: '' }])}><PlusIcon/> Tambah Baris</Button>
        <div className='space-x-2'>
          <Button variant='outline' onClick={onCancel}>Batal</Button>
          <Button onClick={() => onSave(items)}>Simpan</Button>
        </div>
      </div>
    </div>
  )
}

// ---------------- Table result editor ----------------
type TableCol = { key: string; unit: string; value: string }
type TableSection = { title: string; cols: TableCol[] }

function TableResultEditor({ initial, onSave, onCancel }: { initial: TableSection[]; onSave: (sections: TableSection[]) => void; onCancel: () => void }) {
  const [sections, setSections] = useState<TableSection[]>(
    initial.length ? initial : [{ title: '', cols: [{ key: '', unit: '', value: '' }] }],
  )

  function updateSection(index: number, patch: Partial<TableSection>) {
    setSections((arr) => arr.map((sec, i) => (i === index ? { ...sec, ...patch } : sec)))
  }
  function updateCol(secIdx: number, colIdx: number, patch: Partial<TableCol>) {
    setSections((arr) =>
      arr.map((sec, i) =>
        i === secIdx
          ? { ...sec, cols: sec.cols.map((c, j) => (j === colIdx ? { ...c, ...patch } : c)) }
          : sec,
      ),
    )
  }

  return (
    <div className='space-y-4'>
      {sections.map((sec, sIdx) => (
        <div key={sIdx} className='rounded-md border p-3'>
          <div className='mb-2 flex items-center justify-between gap-2'>
            <div className='flex-1'>
              <Label className='mb-1 block'>Judul Bagian</Label>
              <Input value={sec.title} onChange={(e) => updateSection(sIdx, { title: e.target.value })} />
            </div>
            <Button className={sIdx==0?'mt-4 hidden':'mt-4'} variant='destructive' onClick={() => setSections((arr) => arr.filter((_, i) => i !== sIdx))}>
              <TrashIcon/>
            </Button>
          </div>

          <div className='space-y-3'>
            {sec.cols.map((col, cIdx) => (
              <div key={cIdx} className='grid grid-cols-1 gap-2 sm:grid-cols-12'>
                <div className='sm:col-span-5'>
                  <Label className='mb-1 block'>Key</Label>
                  <Input value={col.key} onChange={(e) => updateCol(sIdx, cIdx, { key: e.target.value })} />
                </div>
                <div className='sm:col-span-3'>
                  <Label className='mb-1 block'>Unit</Label>
                  <Input value={col.unit} onChange={(e) => updateCol(sIdx, cIdx, { unit: e.target.value })} />
                </div>
                <div className='sm:col-span-3'>
                  <Label className='mb-1 block'>Value</Label>
                  <Input value={col.value} onChange={(e) => updateCol(sIdx, cIdx, { value: e.target.value })} />
                </div>
                <div className={cIdx === 0 ? 'sm:col-span-1 flex items-end invisible' : 'sm:col-span-1 flex items-end'}>
                  <Button variant='destructive' size='sm' onClick={() => updateSection(sIdx, { cols: sec.cols.filter((_, i) => i !== cIdx) })}>
                    <DeleteIcon />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className='mt-2'>
            <Button variant='outline' size='sm' onClick={() => updateSection(sIdx, { cols: [...sec.cols, { key: '', unit: '', value: '' }] })}>
              <PlusIcon/> Tambah Kolom
            </Button>
          </div>
        </div>
      ))}

      <div className='flex justify-between'>
        <Button variant='outline' onClick={() => setSections((arr) => [...arr, { title: '', cols: [{ key: '', unit: '', value: '' }] }])}>
          <PlusIcon/> Tambah Bagian
        </Button>
        <div className='space-x-2'>
          <Button variant='outline' onClick={onCancel}>Batal</Button>
          <Button onClick={() => onSave(sections)}>Simpan</Button>
        </div>
      </div>
    </div>
  )
}

// ---------------- Note editor dialog ----------------
type NoteModel = {
  traceable_to_si_through?: string | null
  reference_document?: string | null
  calibration_methode?: string | null
  others?: string | null
  instrumen_standard?: { sensor_id: number }[]
}

function NoteEditorDialog({ open, onOpenChange, initial, onSave }: { open: boolean; onOpenChange: (v: boolean) => void; initial?: NoteModel | null; onSave: (note: NoteModel, standardSummaries: { id: number; name?: string | null; manufacturer?: string | null; type?: string | null; serial_number?: string | null }[]) => void }) {
  const [form, setForm] = useState<NoteModel>({ traceable_to_si_through: '', reference_document: '', calibration_methode: '', others: '', instrumen_standard: [] })
  const [standards, setStandards] = useState<{ id?: number; summary?: { name?: string | null; manufacturer?: string | null; type?: string | null; serial_number?: string | null } }[]>([])
  const [pickerIndex, setPickerIndex] = useState<number | null>(null)

  useEffect(() => {
    if (open) {
      setForm({
        traceable_to_si_through: initial?.traceable_to_si_through ?? '',
        reference_document: initial?.reference_document ?? '',
        calibration_methode: initial?.calibration_methode ?? '',
        others: initial?.others ?? '',
        instrumen_standard: initial?.instrumen_standard ?? [],
      })
      const seed = (initial?.instrumen_standard || []).map((s) => ({ id: (s as any).sensor_id, summary: {} }))
      setStandards(seed)
      const ids = seed.map((s) => s.id).filter(Boolean) as number[]
      if (ids.length) {
        ;(async () => {
          const { data } = await supabase
            .from('sensor')
            .select('id,name,manufacturer,type,serial_number')
            .in('id', ids as any)
          const map = new Map<number, any>((data as any || []).map((r: any) => [r.id, r]))
          setStandards((arr) => arr.map((x) => ({ ...x, summary: map.get(x.id!) || {} })))
        })()
      }
    }
  }, [open, initial])

  function addStandard() {
    setStandards((arr) => [...arr, { id: undefined, summary: {} }])
  }

  function save() {
    const note: NoteModel = {
      traceable_to_si_through: form.traceable_to_si_through || null,
      reference_document: form.reference_document || null,
      calibration_methode: form.calibration_methode || null,
      others: form.others || null,
      instrumen_standard: standards
        .filter((s) => s.id)
        .map((s) => ({ sensor_id: s.id! })),
    }
    const summaries = standards.filter((s) => s.id).map((s) => ({ id: s.id!, ...(s.summary || {}) }))
    onSave(note, summaries)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-[min(100vw-2rem,64rem)]'>
        <DialogHeader>
          <DialogTitle>Catatan Kalibrasi</DialogTitle>
        </DialogHeader>
        <div className='space-y-3'>
          <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
            <LabeledInput label='Traceable to SI Through'>
              <Input value={form.traceable_to_si_through || ''} onChange={(e) => setForm((f) => ({ ...f, traceable_to_si_through: e.target.value }))} />
            </LabeledInput>
            <LabeledInput label='Referensi Dokumen'>
              <Input value={form.reference_document || ''} onChange={(e) => setForm((f) => ({ ...f, reference_document: e.target.value }))} />
            </LabeledInput>
            <LabeledInput label='Metode Kalibrasi'>
              <Input value={form.calibration_methode || ''} onChange={(e) => setForm((f) => ({ ...f, calibration_methode: e.target.value }))} />
            </LabeledInput>
            <LabeledInput label='Lainnya'>
              <Input value={form.others || ''} onChange={(e) => setForm((f) => ({ ...f, others: e.target.value }))} />
            </LabeledInput>
          </div>
          <div className='mt-2'>
            <div className='mb-2 flex items-center justify-between'>
              <div className='font-medium'>Instrumen Standar</div>
              <Button variant='outline' size='sm' onClick={addStandard}>Tambah Instrumen Standar</Button>
            </div>
            <div className='space-y-3'>
              {standards.map((it, idx) => (
                <div key={idx} className='rounded-md border p-3 bg-muted/30'>
                  <div className='mb-2 flex items-center justify-between'>
                    <div className='text-sm'>Standar #{idx + 1}</div>
                    <div className='flex gap-2'>
                      <Button variant='outline' size='sm' onClick={() => setPickerIndex(idx)}>{it.id ? 'Edit Sensor' : 'Pilih Sensor'}</Button>
                      <Button variant='outline' size='sm' onClick={() => setStandards((arr) => arr.filter((_, i) => i !== idx))}>Hapus</Button>
                    </div>
                  </div>
                  {it.id ? (
                    <div className='grid grid-cols-1 gap-2 sm:grid-cols-2 text-sm'>
                      <div>
                        <div className='text-muted-foreground'>Nama</div>
                        <div>{it.summary?.name || '-'}</div>
                      </div>
                      <div>
                        <div className='text-muted-foreground'>Pabrikan</div>
                        <div>{it.summary?.manufacturer || '-'}</div>
                      </div>
                      <div>
                        <div className='text-muted-foreground'>Tipe</div>
                        <div>{it.summary?.type || '-'}</div>
                      </div>
                      <div>
                        <div className='text-muted-foreground'>Serial</div>
                        <div>{it.summary?.serial_number || '-'}</div>
                      </div>
                    </div>
                  ) : (
                    <div className='text-sm text-muted-foreground'>Belum ada sensor dipilih.</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className='flex justify-end gap-2'>
          <Button variant='outline' onClick={() => onOpenChange(false)}>Batal</Button>
          <Button onClick={save}>Simpan</Button>
        </div>

        {pickerIndex !== null && (
          <SensorPickerDialog
            open={pickerIndex !== null}
            onOpenChange={() => setPickerIndex(null)}
            onSaved={(sensor) => {
              setStandards((arr) => arr.map((x, i) => (i === pickerIndex ? { id: sensor.id, summary: { name: sensor.name, manufacturer: sensor.manufacturer, type: sensor.type, serial_number: sensor.serial_number } } : x)))
              setPickerIndex(null)
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

// ---------------- Sensor picker dialog ----------------
type SensorRecord = {
  id: number
  name: string | null
  manufacturer: string | null
  type: string | null
  serial_number: string | null
  range_capacity: string | null
  range_capacity_unit: string | null
  graduating: string | null
  graduating_unit: string | null
  funnel_diameter: number | null
  funnel_diameter_unit: string | null
  volume_per_tip: string | null
  volume_per_tip_unit: string | null
  funnel_area: number | null
  funnel_area_unit: string | null
}

function SensorPickerDialog({ open, onOpenChange, onSaved, initialId }: { open: boolean; onOpenChange: (v: boolean) => void; onSaved: (sensor: SensorRecord) => void; initialId?: number }) {
  const [options, setOptions] = useState<SensorRecord[]>([])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [form, setForm] = useState<SensorRecord>({
    id: 0,
    name: '',
    manufacturer: '',
    type: '',
    serial_number: '',
    range_capacity: '',
    range_capacity_unit: '',
    graduating: '',
    graduating_unit: '',
    funnel_diameter: null,
    funnel_diameter_unit: '',
    volume_per_tip: '',
    volume_per_tip_unit: '',
    funnel_area: null,
    funnel_area_unit: '',
  })
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const pageSize = 10
  const [total, setTotal] = useState(0)
  const [nameOptions, setNameOptions] = useState<{ label: string; value: string }[]>([])
  const [original, setOriginal] = useState<SensorRecord | null>(null)

  useEffect(() => {
    if (!open) return
    ;(async () => {
      await runSearch('')
      const { data: names } = await supabase.from('sensor_names').select('name').order('name')
      setNameOptions((names as any)?.map((n: any) => ({ label: n.name, value: n.name })) || [])
      if (initialId) {
        // Prefill selected sensor regardless of pagination
        const { data } = await supabase
          .from('sensor')
          .select('id,name,manufacturer,type,serial_number,range_capacity,range_capacity_unit,graduating,graduating_unit,funnel_diameter,funnel_diameter_unit,volume_per_tip,volume_per_tip_unit,funnel_area,funnel_area_unit')
          .eq('id', initialId as any)
          .single()
        if (data) {
          setSelectedId((data as any).id)
          setForm({ ...(data as any) })
          setOriginal({ ...(data as any) })
        }
      }
    })()
  }, [open, initialId])

  useEffect(() => {
    if (!selectedId) return
    const found = options.find((o) => o.id === selectedId)
    if (found) {
      setForm({ ...found })
      setOriginal({ ...found })
    }
  }, [selectedId, options])

  async function runSearch(q: string, p = 1) {
    setSearch(q)
    setPage(p)
    const or = `name.ilike.%${q}%,manufacturer.ilike.%${q}%,type.ilike.%${q}%,serial_number.ilike.%${q}%`
    const from = (p - 1) * pageSize
    const to = from + pageSize - 1
    const { data, count } = await supabase
      .from('sensor')
      .select('id,name,manufacturer,type,serial_number,range_capacity,range_capacity_unit,graduating,graduating_unit,funnel_diameter,funnel_diameter_unit,volume_per_tip,volume_per_tip_unit,funnel_area,funnel_area_unit', { count: 'exact' })
      .or(or)
      .order('created_at', { ascending: false })
      .range(from, to)
    setOptions((data as any) || [])
    setTotal(count || 0)
  }

  async function save() {
    // If user picked existing and made no changes, reuse existing sensor
    if (selectedId && original) {
      const eq = (a: any, b: any) => (a ?? null) === (b ?? null)
      const same =
        eq(form.name, original.name) &&
        eq(form.manufacturer, original.manufacturer) &&
        eq(form.type, original.type) &&
        eq(form.serial_number, original.serial_number) &&
        eq(form.range_capacity, original.range_capacity) &&
        eq(form.range_capacity_unit, original.range_capacity_unit) &&
        eq(form.graduating, original.graduating) &&
        eq(form.graduating_unit, original.graduating_unit) &&
        eq(form.funnel_diameter, original.funnel_diameter) &&
        eq(form.funnel_diameter_unit, original.funnel_diameter_unit) &&
        eq(form.volume_per_tip, original.volume_per_tip) &&
        eq(form.volume_per_tip_unit, original.volume_per_tip_unit) &&
        eq(form.funnel_area, original.funnel_area) &&
        eq(form.funnel_area_unit, original.funnel_area_unit)
      if (same) {
        onSaved({ ...(original as any), id: original.id })
        onOpenChange(false)
        return
      }
    }

    // Otherwise create new sensor (copy or fresh)
    const { data, error } = await supabase
      .from('sensor')
      .insert({
        name: form.name,
        manufacturer: form.manufacturer,
        type: form.type,
        serial_number: form.serial_number,
        range_capacity: form.range_capacity,
        range_capacity_unit: form.range_capacity_unit,
        graduating: form.graduating,
        graduating_unit: form.graduating_unit,
        funnel_diameter: form.funnel_diameter,
        funnel_diameter_unit: form.funnel_diameter_unit,
        volume_per_tip: form.volume_per_tip,
        volume_per_tip_unit: form.volume_per_tip_unit,
        funnel_area: form.funnel_area,
        funnel_area_unit: form.funnel_area_unit,
      })
      .select('id')
      .single()
    if (error) return alert(error.message)
    onSaved({ ...form, id: (data as any).id })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-[min(100vw-2rem,56rem)]'>
        <DialogHeader>
          <DialogTitle>Pilih / Edit Sensor</DialogTitle>
        </DialogHeader>
        <div className='space-y-3'>
          {/* search + tambah baru */}
          <div className='flex gap-2'>
            <Input
              placeholder='Cari nama / pabrikan / tipe / serial...'
              value={search}
              onChange={(e) => runSearch(e.target.value)}
            />
            <Button
              type='button'
              onClick={() => {
                setSelectedId(null)
                setForm({
                  id: 0,
                  name: '',
                  manufacturer: '',
                  type: '',
                  serial_number: '',
                  range_capacity: '',
                  range_capacity_unit: '',
                  graduating: '',
                  graduating_unit: '',
                  funnel_diameter: null,
                  funnel_diameter_unit: '',
                  volume_per_tip: '',
                  volume_per_tip_unit: '',
                  funnel_area: null,
                  funnel_area_unit: '',
                })
              }}
            >
              Tambah Baru
            </Button>
          </div>
          {/* list */}
          <div className='max-h-64 overflow-auto rounded-md border'>
            {options.map((o) => (
              <button
                key={o.id}
                type='button'
                onClick={() => setSelectedId(o.id)}
                className={`w-full p-3 text-left hover:bg-muted ${selectedId === o.id ? 'bg-muted' : ''}`}
              >
                <div className='font-medium'>{o.name || '-'}</div>
                <div className='text-muted-foreground text-xs'>
                  {(o.manufacturer || '-') + ' - ' + (o.type || '-') + ' - ' + (o.serial_number || '-')}
                </div>
              </button>
            ))}
            {!options.length && (
              <div className='p-3 text-sm text-muted-foreground'>Tidak ada data sensor.</div>
            )}
          </div>
          <div className='flex items-center justify-between'>
            <Button type='button' variant='outline' size='sm' disabled={page <= 1} onClick={() => runSearch(search, page - 1)}>
              Prev
            </Button>
            <div className='text-xs text-muted-foreground'>
              Page {page} of {Math.max(1, Math.ceil(total / pageSize))}
            </div>
            <Button type='button' variant='outline' size='sm' disabled={page >= Math.max(1, Math.ceil(total / pageSize))} onClick={() => runSearch(search, page + 1)}>
              Next
            </Button>
          </div>
          {/* detail form (name/manufacturer/type read-only) */}
          <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
            <LabeledInput label='Nama Sensor'>
              {selectedId ? (
                <Input value={form.name || ''} readOnly />
              ) : (
                <SelectDropdown
                  isControlled
                  defaultValue={form.name || ''}
                  onValueChange={(v) => setForm((f) => ({ ...f, name: v }))}
                  items={nameOptions}
                  placeholder='Pilih nama'
                  className='w-full'
                />
              )}
            </LabeledInput>
            <LabeledInput label='Pabrikan'>
              <Input value={form.manufacturer || ''} onChange={(e) => setForm((f) => ({ ...f, manufacturer: e.target.value }))} readOnly={!!selectedId} />
            </LabeledInput>
            <LabeledInput label='Tipe'>
              <Input value={form.type || ''} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))} readOnly={!!selectedId} />
            </LabeledInput>
            <LabeledInput label='Serial Number'>
              <Input value={form.serial_number || ''} onChange={(e) => setForm((f) => ({ ...f, serial_number: e.target.value }))} />
            </LabeledInput>
            <LabeledInput label='Range Capacity'>
              <div className='grid grid-cols-3 gap-2'>
                <Input placeholder='nilai' value={form.range_capacity || ''} onChange={(e) => setForm((f) => ({ ...f, range_capacity: e.target.value }))} />
                <Input placeholder='unit' value={form.range_capacity_unit || ''} onChange={(e) => setForm((f) => ({ ...f, range_capacity_unit: e.target.value }))} />
              </div>
            </LabeledInput>
            <LabeledInput label='Graduating'>
              <div className='grid grid-cols-3 gap-2'>
                <Input placeholder='nilai' value={form.graduating || ''} onChange={(e) => setForm((f) => ({ ...f, graduating: e.target.value }))} />
                <Input placeholder='unit' value={form.graduating_unit || ''} onChange={(e) => setForm((f) => ({ ...f, graduating_unit: e.target.value }))} />
              </div>
            </LabeledInput>
            <LabeledInput label='Funnel Diameter'>
              <div className='grid grid-cols-3 gap-2'>
                <Input type='number' step='any' placeholder='nilai' value={form.funnel_diameter ?? ''} onChange={(e) => setForm((f) => ({ ...f, funnel_diameter: e.target.value ? Number(e.target.value) : null }))} />
                <Input placeholder='unit' value={form.funnel_diameter_unit || ''} onChange={(e) => setForm((f) => ({ ...f, funnel_diameter_unit: e.target.value }))} />
              </div>
            </LabeledInput>
            <LabeledInput label='Funnel Area'>
              <div className='grid grid-cols-3 gap-2'>
                <Input type='number' step='any' placeholder='nilai' value={form.funnel_area ?? ''} onChange={(e) => setForm((f) => ({ ...f, funnel_area: e.target.value ? Number(e.target.value) : null }))} />
                <Input placeholder='unit' value={form.funnel_area_unit || ''} onChange={(e) => setForm((f) => ({ ...f, funnel_area_unit: e.target.value }))} />
              </div>
            </LabeledInput>
            <LabeledInput label='Volume per Tip'>
              <div className='grid grid-cols-3 gap-2'>
                <Input placeholder='nilai' value={form.volume_per_tip || ''} onChange={(e) => setForm((f) => ({ ...f, volume_per_tip: e.target.value }))} />
                <Input placeholder='unit' value={form.volume_per_tip_unit || ''} onChange={(e) => setForm((f) => ({ ...f, volume_per_tip_unit: e.target.value }))} />
              </div>
            </LabeledInput>
          </div>
        </div>
        <div className='flex justify-end gap-2'>
          <Button variant='outline' onClick={() => onOpenChange(false)}>Batal</Button>
          <Button onClick={save}>Simpan</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
