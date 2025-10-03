import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { ConfigDrawer } from '@/components/config-drawer'
import { SensorsDialogs } from './components/sensors-dialogs'
import { SensorsPrimaryButtons } from './components/sensors-primary-buttons'
import { SensorsProvider } from './components/sensors-provider'
import { SensorsTable } from './components/sensors-table'

export function Sensors() {
  return (
    <SensorsProvider>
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
            <h2 className='text-2xl font-bold tracking-tight'>Sensor</h2>
            <p className='text-muted-foreground'>Daftar sensor</p>
          </div>
          <SensorsPrimaryButtons />
        </div>
        <div className='-mx-4 flex-1 overflow-auto px-4 py-1 lg:flex-row lg:space-y-0 lg:space-x-12'>
          <SensorsTable />
        </div>
      </Main>
      <SensorsDialogs onDone={() => location.reload()} />
    </SensorsProvider>
  )
}
