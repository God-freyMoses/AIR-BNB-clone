import { useState, useEffect } from 'react'
import CategoryFilter from '../../components/filters/CategoryFilter'
import ListingCard from '../../components/listings/ListingCard'
import ListingCardSkeleton from '../../components/listings/ListingCardSkeleton'
import ErrorMessage from '../../components/common/ErrorMessage'
import listingService from '../../services/listing.service'

const HomePage = () => {
  const [activeCategory, setActiveCategory] = useState('all')
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    pages: 1,
    limit: 20
  })

  useEffect(() => {
    fetchListings()
  }, [activeCategory])

  const fetchListings = async () => {
    try {
      setLoading(true)
      setError(null)

      const filters = {
        page: 1,
        limit: 20,
        ...(activeCategory !== 'all' && { category: activeCategory })
      }

      const response = await listingService.getListings(filters)
      
      if (response.success) {
        setListings(response.data.listings || [])
        setPagination(response.data.pagination || {
          total: 0,
          page: 1,
          pages: 1,
          limit: 20
        })
      } else {
        throw new Error(response.message || 'Failed to fetch listings')
      }
    } catch (err) {
      console.error('Error fetching listings:', err)
      setError(err.message || 'Failed to load listings. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleCategoryChange = (categoryId) => {
    setActiveCategory(categoryId)
  }

  const handleRetry = () => {
    fetchListings()
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Category Filter */}
      <div className="sticky top-20 z-30 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <CategoryFilter
            activeCategory={activeCategory}
            onCategoryChange={handleCategoryChange}
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Error State */}
        {error && !loading && (
          <ErrorMessage
            message={error}
            onRetry={handleRetry}
          />
        )}

        {/* Loading Skeleton */}
        {loading && !error && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && listings.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="mb-4 text-6xl">🏠</div>
            <h3 className="mb-2 text-xl font-semibold text-gray-900">
              No listings found
            </h3>
            <p className="max-w-md text-gray-500">
              {activeCategory !== 'all'
                ? `No listings found in the "${activeCategory}" category. Try selecting a different category.`
                : 'No listings available at the moment. Please check back later.'}
            </p>
            {activeCategory !== 'all' && (
              <button
                onClick={() => handleCategoryChange('all')}
                className="mt-4 rounded-lg bg-airbnb-red px-4 py-2 text-white transition-colors hover:bg-airbnb-red/90"
              >
                View all listings
              </button>
            )}
          </div>
        )}

        {/* Listings Grid */}
        {!loading && !error && listings.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {listings.map((listing) => (
                <ListingCard key={listing._id || listing.id} listing={listing} />
              ))}
            </div>

            {/* Pagination Info */}
            {pagination.total > 0 && (
              <div className="mt-8 flex items-center justify-between border-t border-gray-200 pt-4">
                <p className="text-sm text-gray-500">
                  Showing {((pagination.page - 1) * pagination.limit) + 1} -{' '}
                  {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                  {pagination.total} listings
                </p>
                
                {/* Load More Button - if needed in future */}
                {pagination.page < pagination.pages && (
                  <button
                    onClick={() => {/* Load more logic */}}
                    className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
                  >
                    Load more
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default HomePage
