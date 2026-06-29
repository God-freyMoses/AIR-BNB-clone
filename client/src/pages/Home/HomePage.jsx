import { useState, useEffect } from 'react'
import CategoryFilter from '../../components/filters/CategoryFilter'
import ListingCard from '../../components/listings/ListingCard'
import { mockListings } from '../../data/mockData'

const HomePage = () => {
  const [activeCategory, setActiveCategory] = useState('All')
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Simulate API call
    const fetchListings = async () => {
      setLoading(true)
      // In a real app, this would be an API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      setListings(mockListings)
      setLoading(false)
    }

    fetchListings()
  }, [])

  const filteredListings = activeCategory === 'All'
    ? listings
    : listings.filter(listing => listing.category === activeCategory)

  return (
    <div className="min-h-screen bg-white">
      {/* Category Filter */}
      <div className="sticky top-20 z-30 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <CategoryFilter
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
          />
        </div>
      </div>

      {/* Listings Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {loading ? (
          // Loading Skeleton
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-square bg-gray-200 rounded-xl" />
                <div className="mt-3 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                  <div className="h-4 bg-gray-200 rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredListings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>

            {filteredListings.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">
                  No listings found in this category.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default HomePage
