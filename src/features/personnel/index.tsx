import { getRouteApi } from '@tanstack/react-router'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { PersonnelDialogs } from './components/personnel-dialogs'
import { PersonnelPrimaryButtons } from './components/personnel-primary-buttons'
import { PersonnelProvider } from './components/personnel-provider'
import { PersonnelTable } from './components/personnel-table'

const route = getRouteApi('/_authenticated/personnel/')

export function Personnel() {
  const search = route.useSearch()
  const navigate = route.useNavigate()

  return (
    <PersonnelProvider>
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
            <h2 className='text-2xl font-bold tracking-tight'>Personel</h2>
            <p className='text-muted-foreground'>Kelola personel BMKG</p>
          </div>
          <PersonnelPrimaryButtons />
        </div>
        <div className='-mx-4 flex-1 overflow-auto px-4 py-1 lg:flex-row lg:space-y-0 lg:space-x-12'>
          <PersonnelTable search={search} navigate={navigate} />
        </div>
      </Main>

      <PersonnelDialogs onDone={() => location.reload()} />
    </PersonnelProvider>
  )
}
