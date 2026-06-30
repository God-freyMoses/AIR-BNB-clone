import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import ListingCard from '../../components/listings/ListingCard'
import ListingCardSkeleton from '../../components/listings/ListingCardSkeleton'
import ErrorMessage from '../../components/common/ErrorMessage'
import listingService from '../../services/listing.service'

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filters, setFilters] = useState({
    location: searchParams.get('location') || '',
    checkIn: searchParams.get('checkIn') || '',
    checkOut: searchParams.get('checkOut') || '',
    guests: parseInt(searchParams.get('guests')) || 1,
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
  })

  useEffect(() => {
    fetchListings()
  }, [searchParams])

  const fetchListings = async () => {
    try {
      setLoading(true)
      setError(null)

      const searchFilters = {
        ...(filters.location && { location: filters.location }),
        ...(filters.minPrice && { minPrice: filters.minPrice }),
        ...(filters.maxPrice && { maxPrice: filters.maxPrice }),
        ...(filters.guests && { guests: filters.guests }),
        page: 1,
        limit: 20,
      }

      const response = await listingService.getListings(searchFilters)
      
      if (response.success) {
        setListings(response.data.listings || [])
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

  const handleFilterChange = (name, value) => {
    setFilters(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        params.set(key, value)
      }
    })
    
    setSearchParams(params)
  }

  const handleRetry = () => {
    fetchListings()
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Search Header */}
      <div className="border-b border-gray-200 bg-white py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <form onSubmit={handleSearch} className="flex flex-wrap items-end gap-4">
            {/* Location */}
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs font-bold text-gray-800 uppercase mb-1">
                Where
              </label>
              <input
                type="text"
                value={filters.location}
                onChange={(e) => handleFilterChange('location', e.target.value)}
                placeholder="Search destinations"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-airbnb-blue"
              />
            </div>

            {/* Check In */}
            <div className="flex-1 min-w-[150px]">
              <label className="block text-xs font-bold text-gray-800 uppercase mb-1">
                Check in
              </label>
              <input
                type="date"
                value={filters.checkIn}
                onChange={(e) => handleFilterChange('checkIn', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-airbnb-blue"
              />
            </div>

            {/* Check Out */}
            <div className="flex-1 min-w-[150px]">
              <label className="block text-xs font-bold text-gray-800 uppercase mb-1">
                Check out
              </label>
              <input
                type="date"
                value={filters.checkOut}
                onChange={(e) => handleFilterChange('checkOut', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-airbnb-blue"
              />
            </div>

            {/* Guests */}
            <div className="flex-1 min-w-[120px]">
              <label className="block text-xs font-bold text-gray-800 uppercase mb-1">
                Who
              </label>
              <select
                value={filters.guests}
                onChange={(e) => handleFilterChange('guests', parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-airbnb-blue"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                  <option key={num} value={num}>
                    {num} guest{num > 1 ? 's' : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Search Button */}
            <button
              type="submit"
              className="px-6 py-2 bg-airbnb-red text-white font-semibold rounded-lg hover:bg-airbnb-red/90 transition-colors"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            {loading ? 'Searching...' : `${listings.length} stays found`}
          </h1>
          {filters.location && (
            <p className="text-gray-600">
              in {filters.location}
            </p>
          )}
        </div>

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

        {/* Listings Grid */}
        {!loading && !error && listings.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {listings.map((listing) => (
              <ListingCard key={listing._id || listing.id} listing={listing} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && listings.length === 0 && (
          <div className="text-center py-12">
            <div className="mb-4 text-6xl">🏠</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No listings found
            </h3>
            <p className="text-gray-500">
              Try adjusting your search filters to find more results.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default SearchPage
