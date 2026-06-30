const ListingCardSkeleton = () => {
  return (
    <div className="animate-pulse">
      {/* Image Skeleton */}
      <div className="relative aspect-square overflow-hidden rounded-xl bg-gray-200">
        <div className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200" />
      </div>

      {/* Content Skeleton */}
      <div className="mt-3 space-y-2">
        {/* Location and Rating */}
        <div className="flex items-center justify-between">
          <div className="h-4 w-2/3 rounded bg-gray-200" />
          <div className="h-4 w-12 rounded bg-gray-200" />
        </div>

        {/* Distance */}
        <div className="h-3 w-1/2 rounded bg-gray-200" />

        {/* Dates */}
        <div className="h-3 w-2/3 rounded bg-gray-200" />

        {/* Price */}
        <div className="flex items-baseline gap-1 pt-1">
          <div className="h-5 w-16 rounded bg-gray-200" />
          <div className="h-3 w-10 rounded bg-gray-200" />
        </div>
      </div>
    </div>
  )
}

export default ListingCardSkeleton
