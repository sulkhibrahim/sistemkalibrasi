import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { ConfigDrawer } from '@/components/config-drawer'
import { InstrumentsDialogs } from './components/instruments-dialogs'
import { InstrumentsPrimaryButtons } from './components/instruments-primary-buttons'
import { InstrumentsProvider } from './components/instruments-provider'
import { InstrumentsTable } from './components/instruments-table'

export function Instruments() {
  return (
    <InstrumentsProvider>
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
            <h2 className='text-2xl font-bold tracking-tight'>Instrumen</h2>
            <p className='text-muted-foreground'>Daftar instrumen</p>
          </div>
          <InstrumentsPrimaryButtons />
        </div>
        <div className='-mx-4 flex-1 overflow-auto px-4 py-1 lg:flex-row lg:space-y-0 lg:space-x-12'>
          <InstrumentsTable />
        </div>
      </Main>
      <InstrumentsDialogs onDone={() => location.reload()} />
    </InstrumentsProvider>
  )
}
