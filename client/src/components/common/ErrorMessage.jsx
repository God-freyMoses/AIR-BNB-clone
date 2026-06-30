import { ExclamationTriangleIcon, ArrowPathIcon } from '@heroicons/react/24/outline'

const ErrorMessage = ({ 
  message = 'Something went wrong. Please try again.', 
  onRetry,
  className = '' 
}) => {
  return (
    <div className={`flex flex-col items-center justify-center p-8 text-center ${className}`}>
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
        <ExclamationTriangleIcon className="h-8 w-8 text-red-600" />
      </div>
      
      <h3 className="mb-2 text-lg font-semibold text-gray-900">
        Oops! Something went wrong
      </h3>
      
      <p className="mb-6 max-w-md text-gray-600">
        {message}
      </p>
      
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-lg bg-airbnb-red px-4 py-2 text-white transition-colors hover:bg-airbnb-red/90"
        >
          <ArrowPathIcon className="h-4 w-4" />
          Try Again
        </button>
      )}
    </div>
  )
}

export default ErrorMessage
