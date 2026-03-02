import Link from 'next/link'

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-gray-950 py-16 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">Simple, Honest Pricing</h1>
          <p className="text-gray-400 text-lg">Stop paying Sentry prices. Same features, 3x cheaper.</p>
        </div>

        {/* Pricing cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {/* Free */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-white mb-1">Free</h2>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-bold text-white">$0</span>
                <span className="text-gray-400">/mo</span>
              </div>
            </div>
            <ul className="space-y-3 mb-8">
              {[
                '10,000 events/month',
                '7-day event retention',
                '1 project',
                'Email alerts',
                'Basic error grouping',
                'JS + Node.js SDKs',
              ].map((f) => (
                <li key={f} className="flex items-center gap-2 text-gray-300 text-sm">
                  <span className="text-green-400">✓</span>
                  {f}
                </li>
              ))}
            </ul>
            <Link
              href="/signup"
              className="block w-full text-center py-3 border border-gray-700 hover:border-gray-500 text-gray-300 rounded-lg font-medium transition-colors"
            >
              Get Started Free
            </Link>
          </div>

          {/* Pro */}
          <div className="bg-gray-900 border-2 border-red-500 rounded-2xl p-8 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <span className="bg-red-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
                MOST POPULAR
              </span>
            </div>
            <div className="mb-6">
              <h2 className="text-xl font-bold text-white mb-1">Pro</h2>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-bold text-white">$9</span>
                <span className="text-gray-400">/mo</span>
              </div>
            </div>
            <ul className="space-y-3 mb-8">
              {[
                '100,000 events/month',
                '30-day event retention',
                'Unlimited projects',
                'Email + Slack alerts',
                'Source maps support',
                'Advanced error grouping',
                'Priority support',
              ].map((f) => (
                <li key={f} className="flex items-center gap-2 text-gray-300 text-sm">
                  <span className="text-red-400">✓</span>
                  {f}
                </li>
              ))}
            </ul>
            <form action="/api/stripe/checkout" method="POST">
              <button
                type="submit"
                className="block w-full text-center py-3 bg-red-600 hover:bg-red-500 text-white rounded-lg font-semibold transition-colors"
              >
                Upgrade to Pro →
              </button>
            </form>
          </div>
        </div>

        {/* Competitor comparison */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8">
          <h2 className="text-xl font-bold text-white mb-6 text-center">How We Compare</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left text-gray-400 pb-3 pr-4">Service</th>
                  <th className="text-right text-gray-400 pb-3 pr-4">Price/mo</th>
                  <th className="text-right text-gray-400 pb-3 pr-4">Events</th>
                  <th className="text-right text-gray-400 pb-3">Verdict</th>
                </tr>
              </thead>
              <tbody className="space-y-2">
                {[
                  { name: '⚡ ErrorKit', price: '$9', events: '100K', verdict: '🏆 Best value', highlight: true },
                  { name: 'Sentry', price: '$26', events: '50K', verdict: '3x more expensive', highlight: false },
                  { name: 'Bugsnag', price: '$29', events: '~10K', verdict: '💸 Pricey', highlight: false },
                  { name: 'Rollbar', price: '$26', events: '25K', verdict: '💸 Pricey', highlight: false },
                ].map((row) => (
                  <tr
                    key={row.name}
                    className={`border-b border-gray-800/50 ${row.highlight ? 'text-white' : 'text-gray-400'}`}
                  >
                    <td className={`py-3 pr-4 font-medium ${row.highlight ? 'text-red-400' : ''}`}>{row.name}</td>
                    <td className="py-3 pr-4 text-right">{row.price}</td>
                    <td className="py-3 pr-4 text-right">{row.events}</td>
                    <td className="py-3 text-right">{row.verdict}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
