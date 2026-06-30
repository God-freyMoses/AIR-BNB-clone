import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bars3Icon, UserCircleIcon, GlobeAltIcon } from '@heroicons/react/24/outline'
import { useAuth } from '../../context/AuthContext'
import SearchBar from '../search/SearchBar'

const Navbar = () => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const { isAuthenticated, logout } = useAuth()

  const handleLogout = () => {
    logout()
    setIsUserMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center flex-shrink-0">
            <svg
              className="h-8 w-auto text-airbnb-red"
              viewBox="0 0 102 32"
              fill="currentColor"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M29.24 22.68c-.16-.39-.31-.8-.47-1.15l-.74-1.67-.03-.03c-2.2-4.8-4.55-9.68-7.04-14.48l-.1-.2c-.25-.47-.5-.99-.76-1.47-.32-.57-.63-1.18-1.14-1.76a5.3 5.3 0 00-8.2 0c-.47.58-.82 1.19-1.14 1.76-.25.52-.5 1.03-.76 1.5l-.1.2c-2.45 4.8-4.84 9.68-7.04 14.48l-.06.06c-.22.52-.48 1.06-.73 1.64-.16.35-.32.73-.48 1.15a6.63 6.63 0 007.2 9.23 8.38 8.38 0 003.18-1.1c1.3-.73 2.55-1.79 3.95-3.32 1.4 1.53 2.68 2.59 3.95 3.33A8.38 8.38 0 0022 32.05a6.65 6.65 0 005.21-9.1c-.18-.42-.36-.8-.52-1.21zM13.58 25.7c-1.45-1.53-2.38-2.97-2.71-4.3-.13-.55-.16-1.04-.1-1.47.04-.38.15-.73.31-1.03.42-.79 1.13-1.33 1.96-1.5.34-.07.68-.07 1.02 0 .83.17 1.54.71 1.96 1.5.16.3.27.65.31 1.03.06.43.03.92-.1 1.47-.33 1.33-1.26 2.77-2.71 4.3a.48.48 0 01-.66 0zm18.5 1.55c-.32.3-.72.5-1.18.55-.45.06-.9-.05-1.3-.3-.88-.56-1.73-1.32-2.58-2.32-.85-1-1.6-2.04-2.23-3.1-.63-1.06-1.07-2.07-1.33-3.02-.26-.95-.36-1.75-.3-2.4.06-.65.29-1.22.68-1.7.39-.48.94-.82 1.64-1.02.7-.2 1.42-.18 2.15.05.73.23 1.37.65 1.9 1.25.53.6.9 1.35 1.1 2.24.2.9.2 1.88 0 2.95-.2 1.07-.55 2.15-1.05 3.24-.5 1.1-1.1 2.15-1.8 3.17-.7 1.02-1.45 1.95-2.25 2.78.8-.83 1.55-1.76 2.25-2.78.7-1.02 1.3-2.07 1.8-3.17.5-1.1.85-2.17 1.05-3.24.2-1.07.2-2.05 0-2.95-.2-.9-.57-1.64-1.1-2.24-.53-.6-1.17-1.02-1.9-1.25-.73-.23-1.45-.25-2.15-.05-.7.2-1.25.54-1.64 1.02-.39.48-.62 1.05-.68 1.7-.06.65.04 1.45.3 2.4.26.95.7 1.96 1.33 3.02.63 1.06 1.38 2.1 2.23 3.1.85 1 1.7 1.76 2.58 2.32.4.25.85.36 1.3.3.46-.05.86-.25 1.18-.55.32-.3.52-.7.58-1.18.06-.48-.02-.97-.23-1.47z" />
            </svg>
            <span className="hidden md:block text-airbnb-red font-bold text-xl tracking-tight">airbnb</span>
          </Link>

          {/* Search Bar - Desktop */}
          <div className="hidden md:flex flex-1 max-w-2xl mx-8">
            <SearchBar />
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-2">
            {/* Become a Host - Desktop */}
            <Link
              to="/host"
              className="hidden md:block px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
            >
              Airbnb your home
            </Link>

            {/* Globe Icon */}
            <button className="hidden md:flex p-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
              <GlobeAltIcon className="h-5 w-5" />
            </button>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-2 p-2 pl-3 border border-gray-300 rounded-full hover:shadow-md transition-shadow"
              >
                <Bars3Icon className="h-5 w-5 text-gray-600" />
                <UserCircleIcon className="h-8 w-8 text-gray-400" />
              </button>

              {/* Dropdown Menu */}
              {isUserMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setIsUserMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-20">
                    {isAuthenticated ? (
                      <>
                        <div className="px-4 py-2 border-b border-gray-100">
                          <p className="font-semibold text-gray-900">{user?.name || 'User'}</p>
                          <p className="text-sm text-gray-500">{user?.email}</p>
                        </div>
                        <Link
                          to="/profile"
                          className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          Profile
                        </Link>
                        <Link
                          to="/bookings"
                          className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          Trips
                        </Link>
                        <Link
                          to="/wishlist"
                          className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          Wishlist
                        </Link>
                        <div className="border-t border-gray-100 my-1" />
                        <Link
                          to="/host"
                          className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          Airbnb your home
                        </Link>
                        <div className="border-t border-gray-100 my-1" />
                        <button
                          onClick={() => {
                            handleLogout()
                            setIsUserMenuOpen(false)
                          }}
                          className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100"
                        >
                          Log out
                        </button>
                      </>
                    ) : (
                      <>
                        <Link
                          to="/register"
                          className="block px-4 py-2 font-semibold text-gray-900 hover:bg-gray-100"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          Sign up
                        </Link>
                        <Link
                          to="/login"
                          className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          Log in
                        </Link>
                        <div className="border-t border-gray-100 my-1" />
                        <Link
                          to="/host"
                          className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          Airbnb your home
                        </Link>
                        <Link
                          to="/help"
                          className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          Help Center
                        </Link>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="md:hidden py-3 border-t border-gray-200">
          <SearchBar isMobile />
        </div>
      </div>
    </header>
  )
}

export default Navbar
