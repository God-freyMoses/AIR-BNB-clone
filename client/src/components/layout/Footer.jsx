import { Link } from 'react-router-dom'

const Footer = () => {
  const currentYear = new Date().getFullYear()

  const footerLinks = {
    support: [
      { label: 'Help Center', href: '/help' },
      { label: 'AirCover', href: '/aircover' },
      { label: 'Anti-discrimination', href: '/anti-discrimination' },
      { label: 'Disability support', href: '/disability-support' },
      { label: 'Cancellation options', href: '/cancellation-options' },
      { label: 'Report neighborhood concern', href: '/report' },
    ],
    hosting: [
      { label: 'Airbnb your home', href: '/host' },
      { label: 'AirCover for Hosts', href: '/host/aircover' },
      { label: 'Hosting resources', href: '/host/resources' },
      { label: 'Community forum', href: '/community' },
      { label: 'Hosting responsibly', href: '/host/responsible' },
    ],
    airbnb: [
      { label: 'Newsroom', href: '/newsroom' },
      { label: 'New features', href: '/features' },
      { label: 'Careers', href: '/careers' },
      { label: 'Investors', href: '/investors' },
      { label: 'Gift cards', href: '/gift-cards' },
      { label: 'Airbnb.org emergency stays', href: '/emergency' },
    ],
  }

  return (
    <footer className="bg-gray-50 border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Main Footer Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {/* Support */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Support</h3>
            <ul className="space-y-3">
              {footerLinks.support.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-gray-600 hover:text-gray-900 hover:underline text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Hosting */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Hosting</h3>
            <ul className="space-y-3">
              {footerLinks.hosting.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-gray-600 hover:text-gray-900 hover:underline text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Airbnb */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Airbnb</h3>
            <ul className="space-y-3">
              {footerLinks.airbnb.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-gray-600 hover:text-gray-900 hover:underline text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            {/* Copyright */}
            <div className="flex flex-wrap items-center gap-x-2 text-sm text-gray-600">
              <span>&copy; {currentYear} Airbnb, Inc.</span>
              <span className="hidden sm:inline">·</span>
              <Link to="/privacy" className="hover:underline">Privacy</Link>
              <span>·</span>
              <Link to="/terms" className="hover:underline">Terms</Link>
              <span>·</span>
              <Link to="/sitemap" className="hover:underline">Sitemap</Link>
            </div>

            {/* Language & Currency */}
            <div className="flex items-center gap-4 text-sm font-semibold text-gray-900">
              <button className="flex items-center gap-2 hover:underline">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                </svg>
                English (US)
              </button>
              <button className="hover:underline">
                $ USD
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
