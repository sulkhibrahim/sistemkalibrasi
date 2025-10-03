import { CertificatesDeleteDialog } from './certificates-delete-dialog'
import { useCertificates } from './certificates-provider'

export function CertificatesDialogs({ onDone }: { onDone: () => void }) {
  const { open, setOpen, currentRow, setCurrentRow } = useCertificates()
  return (
    <>
      {currentRow && (
        <CertificatesDeleteDialog
          key={`c-del-${currentRow.id}`}
          open={open === 'delete'}
          onOpenChange={(v) => {
            setOpen(v ? 'delete' : null)
            if (!v) setTimeout(() => setCurrentRow(null), 300)
          }}
          currentRow={currentRow}
          onDone={onDone}
        />
      )}
    </>
  )
}
