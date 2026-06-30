import { useState } from 'react'
import { Link } from 'react-router-dom'
import { HeartIcon, StarIcon } from '@heroicons/react/24/solid'
import { useAuth } from '../../context/AuthContext'

const ListingCard = ({ listing }) => {
  const [isLiked, setIsLiked] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const { isAuthenticated } = useAuth()

  // Handle wishlist toggle
  const handleWishlistToggle = (e) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (!isAuthenticated) {
      // Redirect to login or show login modal
      return
    }
    
    setIsLiked(!isLiked)
    // TODO: Call API to add/remove from wishlist
  }

  // Format price with currency
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: listing.price?.currency || 'USD',
      minimumFractionDigits: 0,
    }).format(price)
  }

  // Get primary image or fallback
  const getPrimaryImage = () => {
    if (listing.images && listing.images.length > 0) {
      const primaryImage = listing.images.find(img => img.isPrimary)
      return primaryImage?.url || listing.images[0].url
    }
    // Fallback placeholder
    return '/placeholder-listing.jpg'
  }

  // Calculate distance (mock for now)
  const getDistance = () => {
    // In a real app, this would calculate based on user's location
    return Math.floor(Math.random() * 500) + 10
  }

  // Format dates
  const getRandomDates = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const startMonth = months[Math.floor(Math.random() * 12)]
    const startDay = Math.floor(Math.random() * 20) + 1
    const endDay = startDay + Math.floor(Math.random() * 5) + 2
    return `${startMonth} ${startDay} - ${endDay}`
  }

  return (
    <Link to={`/listing/${listing._id || listing.id}`} className="group">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-gray-200">
        {/* Image */}
        <img
          src={getPrimaryImage()}
          alt={listing.title}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />

        {/* Wishlist Button */}
        <button
          onClick={handleWishlistToggle}
          className="absolute right-3 top-3 p-2 transition-transform hover:scale-110"
          aria-label={isLiked ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <HeartIcon
            className={`h-6 w-6 transition-colors ${
              isLiked ? 'fill-airbnb-red stroke-airbnb-red' : 'fill-black/50 stroke-white'
            }`}
          />
        </button>

        {/* Guest Favorite Badge */}
        {listing.rating?.average >= 4.8 && (
          <div className="absolute left-3 top-3">
            <span className="rounded bg-white/90 px-2 py-1 text-xs font-semibold text-gray-900 backdrop-blur-sm">
              Guest favorite
            </span>
          </div>
        )}

        {/* Image Navigation Dots (if multiple images) */}
        {listing.images && listing.images.length > 1 && (
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1">
            {listing.images.slice(0, 5).map((_, index) => (
              <div
                key={index}
                className={`h-1.5 w-1.5 rounded-full transition-colors ${
                  index === currentImageIndex ? 'bg-white' : 'bg-white/50'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="mt-3 space-y-1">
        {/* Location and Rating */}
        <div className="flex items-start justify-between">
          <h3 className="line-clamp-1 font-semibold text-gray-900">
            {listing.location?.city || 'Unknown location'}, {listing.location?.country || ''}
          </h3>
          <div className="flex items-center gap-1">
            <StarIcon className="h-4 w-4 fill-current" />
            <span className="text-sm">{listing.rating?.average?.toFixed(2) || 'New'}</span>
          </div>
        </div>

        {/* Distance */}
        <p className="text-sm text-gray-500">{getDistance()} kilometers away</p>

        {/* Dates */}
        <p className="text-sm text-gray-500">{getRandomDates()}</p>

        {/* Price */}
        <div className="flex items-baseline gap-1 pt-1">
          <span className="font-semibold text-gray-900">
            {formatPrice(listing.price?.perNight || 0)}
          </span>
          <span className="text-gray-900">night</span>
        </div>
      </div>
    </Link>
  )
}

export default ListingCard
