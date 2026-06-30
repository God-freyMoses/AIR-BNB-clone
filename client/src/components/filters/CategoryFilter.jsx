import { useState, useRef, useEffect } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline'

const categories = [
  { id: 'all', label: 'All', icon: '🏠' },
  { id: 'beachfront', label: 'Beachfront', icon: '🏖️' },
  { id: 'cabins', label: 'Cabins', icon: '🏕️' },
  { id: 'trending', label: 'Trending', icon: '🔥' },
  { id: 'islands', label: 'Islands', icon: '🏝️' },
  { id: 'lakefront', label: 'Lakefront', icon: '🌊' },
  { id: 'tiny-homes', label: 'Tiny homes', icon: '🏠' },
  { id: 'amazing-views', label: 'Amazing views', icon: '🏔️' },
  { id: 'design', label: 'Design', icon: '🎨' },
  { id: 'camping', label: 'Camping', icon: '⛺' },
  { id: 'castles', label: 'Castles', icon: '🏰' },
  { id: 'arctic', label: 'Arctic', icon: '❄️' },
  { id: 'farms', label: 'Farms', icon: '🚜' },
  { id: 'luxe', label: 'Luxe', icon: '💎' },
  { id: 'treehouses', label: 'Treehouses', icon: '🌳' },
  { id: 'mansions', label: 'Mansions', icon: '🏛️' },
  { id: 'caves', label: 'Caves', icon: '⛰️' },
  { id: 'houseboats', label: 'Houseboats', icon: '⛵' },
  { id: 'barns', label: 'Barns', icon: '🌾' },
  { id: 'containers', label: 'Containers', icon: '📦' },
  { id: 'windmills', label: 'Windmills', icon: '💨' },
]

const CategoryFilter = ({ activeCategory, onCategoryChange }) => {
  const scrollContainerRef = useRef(null)
  const [showLeftArrow, setShowLeftArrow] = useState(false)
  const [showRightArrow, setShowRightArrow] = useState(true)

  // Check scroll position and update arrow visibility
  const checkScrollPosition = () => {
    const container = scrollContainerRef.current
    if (container) {
      const { scrollLeft, scrollWidth, clientWidth } = container
      setShowLeftArrow(scrollLeft > 0)
      setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10)
    }
  }

  // Scroll handlers
  const scrollLeft = () => {
    const container = scrollContainerRef.current
    if (container) {
      container.scrollBy({ left: -200, behavior: 'smooth' })
    }
  }

  const scrollRight = () => {
    const container = scrollContainerRef.current
    if (container) {
      container.scrollBy({ left: 200, behavior: 'smooth' })
    }
  }

  // Add scroll event listener
  useEffect(() => {
    const container = scrollContainerRef.current
    if (container) {
      container.addEventListener('scroll', checkScrollPosition)
      // Initial check
      checkScrollPosition()
      
      return () => {
        container.removeEventListener('scroll', checkScrollPosition)
      }
    }
  }, [])

  return (
    <div className="relative">
      {/* Left Arrow */}
      {showLeftArrow && (
        <button
          onClick={scrollLeft}
          className="absolute left-0 top-1/2 z-10 -translate-y-1/2 rounded-full border border-gray-200 bg-white p-2 shadow-md transition-all hover:scale-110 hover:shadow-lg"
          aria-label="Scroll left"
        >
          <ChevronLeftIcon className="h-4 w-4 text-gray-600" />
        </button>
      )}

      {/* Scrollable Container */}
      <div
        ref={scrollContainerRef}
        className="scrollbar-hide flex gap-6 overflow-x-auto py-4 px-1"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => onCategoryChange(category.id)}
            className={`group flex flex-col items-center gap-2 min-w-[64px] transition-all ${
              activeCategory === category.id
                ? 'opacity-100'
                : 'opacity-60 hover:opacity-100'
            }`}
          >
            <span
              className={`text-2xl transition-transform duration-200 group-hover:scale-110 ${
                activeCategory === category.id ? 'scale-110' : ''
              }`}
            >
              {category.icon}
            </span>
            <span
              className={`whitespace-nowrap text-xs font-medium transition-colors ${
                activeCategory === category.id
                  ? 'text-gray-900'
                  : 'text-gray-600 group-hover:text-gray-900'
              }`}
            >
              {category.label}
            </span>
            {/* Active indicator */}
            <div
              className={`h-0.5 w-full rounded-full transition-all duration-200 ${
                activeCategory === category.id
                  ? 'bg-gray-900'
                  : 'bg-transparent group-hover:bg-gray-300'
              }`}
            />
          </button>
        ))}
      </div>

      {/* Right Arrow */}
      {showRightArrow && (
        <button
          onClick={scrollRight}
          className="absolute right-0 top-1/2 z-10 -translate-y-1/2 rounded-full border border-gray-200 bg-white p-2 shadow-md transition-all hover:scale-110 hover:shadow-lg"
          aria-label="Scroll right"
        >
          <ChevronRightIcon className="h-4 w-4 text-gray-600" />
        </button>
      )}
    </div>
  )
}

export default CategoryFilter
