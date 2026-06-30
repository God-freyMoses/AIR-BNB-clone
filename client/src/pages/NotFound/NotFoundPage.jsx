import { Link } from 'react-router-dom'

const NotFoundPage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full text-center">
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-gray-200">404</h1>
        </div>
        
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Page not found
          </h2>
          <p className="text-gray-500 text-lg">
            Sorry, we couldn't find the page you're looking for. It might have been moved or doesn't exist.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-airbnb-red hover:bg-airbnb-red/90 transition-colors"
          >
            Go back home
          </Link>
          
          <Link
            to="/search"
            className="inline-flex items-center justify-center px-6 py-3 border border-gray-300 text-base font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 transition-colors"
          >
            Browse listings
          </Link>
        </div>

        {/* Helpful Links */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <p className="text-sm text-gray-500 mb-4">
            Looking for something else?
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm">
            <Link to="/search" className="text-airbnb-blue hover:underline">
              Search listings
            </Link>
            <span className="text-gray-300">|</span>
            <Link to="/help" className="text-airbnb-blue hover:underline">
              Help Center
            </Link>
            <span className="text-gray-300">|</span>
            <Link to="/contact" className="text-airbnb-blue hover:underline">
              Contact us
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default NotFoundPage
