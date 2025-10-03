import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { ConfigDrawer } from '@/components/config-drawer'
import { CertificatesDialogs } from './components/certificates-dialogs'
import { CertificatesPrimaryButtons } from './components/certificates-primary-buttons'
import { CertificatesProvider } from './components/certificates-provider'
import { CertificatesTable } from './components/certificates-table'

export function Certificates() {
  return (
    <CertificatesProvider>
      <Header fixed>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </Header>
      <Main>
        <div className='mb-2 flex flex-wrap items-center justify-between space-y-2'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>Sertifikat</h2>
            <p className='text-muted-foreground'>Daftar sertifikat kalibrasi</p>
          </div>
          <CertificatesPrimaryButtons />
        </div>
        <div className='-mx-4 flex-1 overflow-auto px-4 py-1 lg:flex-row lg:space-y-0 lg:space-x-12'>
          <CertificatesTable />
        </div>
      </Main>
      <CertificatesDialogs onDone={() => location.reload()} />
    </CertificatesProvider>
  )
}
