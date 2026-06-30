import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { StarIcon, HeartIcon, ShareIcon, MapPinIcon, ChevronLeftIcon } from '@heroicons/react/24/solid'
import { useAuth } from '../../context/AuthContext'
import listingService from '../../services/listing.service'
import bookingService from '../../services/booking.service'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import ErrorMessage from '../../components/common/ErrorMessage'

const ListingPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  
  const [listing, setListing] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isLiked, setIsLiked] = useState(false)
  const [bookingData, setBookingData] = useState({
    checkIn: '',
    checkOut: '',
    guests: 1,
  })

  useEffect(() => {
    fetchListing()
  }, [id])

  const fetchListing = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await listingService.getListing(id)
      
      if (response.success) {
        setListing(response.data)
        // Check if user has liked this listing
        // This would come from the API or user data
      } else {
        throw new Error(response.message || 'Failed to fetch listing')
      }
    } catch (err) {
      console.error('Error fetching listing:', err)
      setError(err.message || 'Failed to load listing. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleWishlistToggle = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/listing/${id}` } })
      return
    }

    try {
      setIsLiked(!isLiked)
      // TODO: Call API to add/remove from wishlist
    } catch (err) {
      console.error('Error updating wishlist:', err)
    }
  }

  const handleBookingChange = (field, value) => {
    setBookingData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const calculateTotalPrice = () => {
    if (!listing || !bookingData.checkIn || !bookingData.checkOut) {
      return null
    }

    const checkIn = new Date(bookingData.checkIn)
    const checkOut = new Date(bookingData.checkOut)
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24))

    if (nights <= 0) return null

    const pricing = bookingService.calculatePrice(
      listing.price?.perNight || 0,
      nights,
      listing.price?.cleaningFee || 0
    )

    return pricing
  }

  const handleBooking = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/listing/${id}` } })
      return
    }

    // TODO: Implement booking logic
    console.log('Booking:', bookingData)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen py-12 px-4">
        <ErrorMessage
          message={error}
          onRetry={fetchListing}
        />
        <div className="text-center mt-4">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center text-airbnb-blue hover:underline"
          >
            <ChevronLeftIcon className="h-5 w-5 mr-1" />
            Go back
          </button>
        </div>
      </div>
    )
  }

  if (!listing) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Listing not found</p>
      </div>
    )
  }

  const pricing = calculateTotalPrice()

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation Bar */}
      <div className="sticky top-0 z-40 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            type="button"
            className="flex items-center text-gray-700 hover:text-gray-900"
          >
            <ChevronLeftIcon className="h-5 w-5 mr-1" />
            Back
          </button>
          
          <div className="flex items-center gap-4">
            <button
              onClick={handleWishlistToggle}
              type="button"
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <HeartIcon className={`h-5 w-5 ${isLiked ? 'fill-airbnb-red text-airbnb-red' : 'text-gray-600'}`} />
              <span className="text-gray-700">Save</span>
            </button>
            
            <button type="button" className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
              <ShareIcon className="h-5 w-5 text-gray-600" />
              <span className="text-gray-700">Share</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Title */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {listing.title}
          </h1>
          <div className="flex items-center gap-4 text-gray-600">
            <div className="flex items-center gap-1">
              <StarIcon className="h-4 w-4 fill-current text-airbnb-red" />
              <span className="font-medium">{listing.rating?.average?.toFixed(2) || 'New'}</span>
              <span>({listing.rating?.count || 0} reviews)</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1">
              <MapPinIcon className="h-4 w-4" />
              <span>{listing.location?.city}, {listing.location?.country}</span>
            </div>
          </div>
        </div>

        {/* Image Gallery - Placeholder */}
        <div className="mb-8">
          <div className="grid grid-cols-4 grid-rows-2 gap-2 rounded-xl overflow-hidden h-[400px]">
            <div className="col-span-2 row-span-2 bg-gray-200">
              {listing.images?.[0] ? (
                <img
                  src={listing.images[0].url}
                  alt={listing.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  No Image
                </div>
              )}
            </div>
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-gray-200">
                {listing.images?.[i] ? (
                  <img
                    src={listing.images[i].url}
                    alt={`${listing.title} ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    No Image
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Details */}
          <div className="lg:col-span-2">
            {/* Host Info */}
            <div className="flex items-center gap-4 pb-6 border-b border-gray-200">
              <div className="w-14 h-14 rounded-full bg-gray-200 overflow-hidden">
                {listing.host?.avatar ? (
                  <img
                    src={listing.host.avatar}
                    alt={`${listing.host.firstName} ${listing.host.lastName}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 text-xl font-bold">
                    {listing.host?.firstName?.[0] || 'H'}
                  </div>
                )}
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Hosted by {listing.host?.firstName || 'Host'}
                </h2>
                <p className="text-gray-600">
                  Superhost • {listing.host?.createdAt ? new Date(listing.host.createdAt).getFullYear() : '2024'}
                </p>
              </div>
            </div>

            {/* Description */}
            <div className="py-6 border-b border-gray-200">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                About this place
              </h3>
              <p className="text-gray-700 leading-relaxed">
                {listing.description}
              </p>
            </div>

            {/* Amenities */}
            <div className="py-6 border-b border-gray-200">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                What this place offers
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {listing.amenities?.map((amenity, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <span className="text-2xl">
                      {amenity === 'Wifi' && '📶'}
                      {amenity === 'Kitchen' && '🍳'}
                      {amenity === 'Washer' && '🧺'}
                      {amenity === 'Dryer' && '🌀'}
                      {amenity === 'Air conditioning' && '❄️'}
                      {amenity === 'Heating' && '🔥'}
                      {amenity === 'TV' && '📺'}
                      {amenity === 'Pool' && '🏊'}
                      {amenity === 'Free parking' && '🚗'}
                      {!['Wifi', 'Kitchen', 'Washer', 'Dryer', 'Air conditioning', 'Heating', 'TV', 'Pool', 'Free parking'].includes(amenity) && '✨'}
                    </span>
                    <span className="text-gray-700">{amenity}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Booking Card */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-white rounded-xl border border-gray-200 shadow-lg p-6">
              {/* Price */}
              <div className="flex items-baseline gap-1 mb-6">
                <span className="text-2xl font-bold text-gray-900">
                  ${listing.price?.perNight || 0}
                </span>
                <span className="text-gray-600">night</span>
              </div>

              {/* Booking Form */}
              <div className="border border-gray-300 rounded-lg mb-4">
                <div className="grid grid-cols-2 border-b border-gray-300">
                  <div className="p-3 border-r border-gray-300">
                    <label htmlFor="check-in" className="block text-xs font-bold text-gray-800 uppercase">
                      CHECK-IN
                    </label>
                    <input
                      id="check-in"
                      name="checkIn"
                      type="date"
                      value={bookingData.checkIn}
                      onChange={(e) => handleBookingChange('checkIn', e.target.value)}
                      className="w-full text-gray-600 focus:outline-none"
                    />
                  </div>
                  <div className="p-3">
                    <label htmlFor="check-out" className="block text-xs font-bold text-gray-800 uppercase">
                      CHECKOUT
                    </label>
                    <input
                      id="check-out"
                      name="checkOut"
                      type="date"
                      value={bookingData.checkOut}
                      onChange={(e) => handleBookingChange('checkOut', e.target.value)}
                      className="w-full text-gray-600 focus:outline-none"
                    />
                  </div>
                </div>
                <div className="p-3">
                  <label htmlFor="guest-count" className="block text-xs font-bold text-gray-800 uppercase">
                    GUESTS
                  </label>
                  <select
                    id="guest-count"
                    name="guests"
                    value={bookingData.guests}
                    onChange={(e) => handleBookingChange('guests', parseInt(e.target.value, 10))}
                    className="w-full text-gray-600 focus:outline-none bg-transparent"
                  >
                    {Array.from({ length: listing.capacity?.maxGuests || 16 }, (_, i) => i + 1).map(num => (
                      <option key={num} value={num}>
                        {num} guest{num > 1 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Reserve Button */}
              <button
                type="button"
                onClick={handleBooking}
                className="w-full bg-airbnb-red text-white font-bold py-3 rounded-lg hover:bg-airbnb-red/90 transition-colors mb-4"
              >
                Reserve
              </button>

              <p className="text-center text-gray-500 text-sm mb-6">
                You won't be charged yet
              </p>

              {/* Price Breakdown */}
              {pricing && (
                <div className="border-t border-gray-200 pt-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600 underline">
                      ${pricing.breakdown.nightlyRate} x {pricing.breakdown.nights} nights
                    </span>
                    <span className="text-gray-800">${pricing.subtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 underline">Cleaning fee</span>
                    <span className="text-gray-800">${pricing.cleaningFee}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 underline">Service fee</span>
                    <span className="text-gray-800">${pricing.serviceFee}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 underline">Taxes</span>
                    <span className="text-gray-800">${pricing.taxes}</span>
                  </div>
                  <div className="flex justify-between border-t border-gray-200 pt-2 font-bold">
                    <span>Total</span>
                    <span>${pricing.total}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ListingPage
