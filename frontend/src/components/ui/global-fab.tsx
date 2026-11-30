import { useLocation, useSearchParams } from 'react-router-dom'
import { FiPlus } from 'react-icons/fi'
import { useAuthContext } from '@/contexts/auth-context'

export function GlobalNewSaleFAB() {
  const { user } = useAuthContext()
  const canCreateSale = user?.role === 'owner' || user?.role === 'super_admin'
  if (!canCreateSale) return null

  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()

  const currentPath = location.pathname + location.search

  const handleClick = () => {
    const params = new URLSearchParams(searchParams)
    params.set('new', 'true')
    params.set('from', currentPath)
    setSearchParams(params)
    // Navigate to sales page
    window.location.href = `/sales?${params.toString()}`
  }

  return (
    <button
      onClick={handleClick}
      className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-primary-600 text-white shadow-lg flex items-center justify-center hover:bg-primary-700 active:scale-95 transition-all duration-200 hover:shadow-xl"
      aria-label="New Sale"
      title="New Sale (N)"
    >
      <FiPlus className="w-7 h-7" />
    </button>
  )
}