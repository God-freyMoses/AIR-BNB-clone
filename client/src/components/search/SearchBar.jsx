import { useState } from 'react'
import { MagnifyingGlassIcon } from '@heroicons/react/24/solid'

const SearchBar = ({ isMobile = false }) => {
  const [isExpanded, setIsExpanded] = useState(false)

  if (isMobile) {
    return (
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center w-full px-4 py-3 bg-white border border-gray-200 rounded-full shadow-sm hover:shadow-md transition-shadow"
      >
        <MagnifyingGlassIcon className="h-5 w-5 text-gray-900" />
        <span className="ml-3 text-gray-900 font-medium">Where to?</span>
      </button>
    )
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center w-full max-w-md mx-auto bg-white border border-gray-200 rounded-full shadow-sm hover:shadow-md transition-shadow overflow-hidden"
      >
        <div className="flex-1 px-6 py-3 text-sm font-medium text-gray-900 border-r border-gray-200">
          Anywhere
        </div>
        <div className="flex-1 px-6 py-3 text-sm font-medium text-gray-900 border-r border-gray-200">
          Any week
        </div>
        <div className="flex items-center gap-3 pl-4 pr-2">
          <span className="text-sm text-gray-500">Add guests</span>
          <div className="flex items-center justify-center w-8 h-8 bg-airbnb-red rounded-full">
            <MagnifyingGlassIcon className="h-4 w-4 text-white" />
          </div>
        </div>
      </button>

      {/* Expanded Search Modal */}
      {isExpanded && (
        <>
          <div
            className="fixed inset-0 bg-black/20 z-40"
            onClick={() => setIsExpanded(false)}
          />
          <div className="absolute top-full left-0 right-0 mt-4 bg-white rounded-3xl shadow-xl z-50 p-6">
            <div className="flex items-center justify-center gap-2 p-1 bg-gray-100 rounded-full w-fit mx-auto mb-6">
              <button className="px-4 py-2 text-sm font-medium bg-white rounded-full shadow-sm">
                Stays
              </button>
              <button className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-200/50 rounded-full">
                Experiences
              </button>
            </div>

            <div className="max-w-2xl mx-auto">
              <div className="bg-white border border-gray-300 rounded-2xl shadow-sm overflow-hidden">
                <div className="p-4 border-b border-gray-200 hover:bg-gray-50 cursor-pointer">
                  <label className="block text-xs font-bold text-gray-800 uppercase">
                    Where
                  </label>
                  <input
                    type="text"
                    placeholder="Search destinations"
                    className="w-full mt-1 text-gray-600 placeholder-gray-400 bg-transparent outline-none"
                  />
                </div>

                <div className="flex border-b border-gray-200">
                  <div className="flex-1 p-4 border-r border-gray-200 hover:bg-gray-50 cursor-pointer">
                    <label className="block text-xs font-bold text-gray-800 uppercase">
                      Check in
                    </label>
                    <span className="block mt-1 text-gray-400">Add dates</span>
                  </div>
                  <div className="flex-1 p-4 hover:bg-gray-50 cursor-pointer">
                    <label className="block text-xs font-bold text-gray-800 uppercase">
                      Check out
                    </label>
                    <span className="block mt-1 text-gray-400">Add dates</span>
                  </div>
                </div>

                <div className="p-4 hover:bg-gray-50 cursor-pointer flex items-center justify-between">
                  <div>
                    <label className="block text-xs font-bold text-gray-800 uppercase">
                      Who
                    </label>
                    <span className="block mt-1 text-gray-400">Add guests</span>
                  </div>
                  <button className="flex items-center gap-2 px-6 py-3 bg-airbnb-gradient text-white font-semibold rounded-xl hover:shadow-lg transition-shadow">
                    <MagnifyingGlassIcon className="h-5 w-5" />
                    Search
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default SearchBar
