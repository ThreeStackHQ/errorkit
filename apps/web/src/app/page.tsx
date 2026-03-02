import Link from 'next/link'

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-gray-950">
      <div className="max-w-4xl mx-auto text-center">
        {/* Logo */}
        <div className="mb-8 flex justify-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
            <span className="text-3xl">⚡</span>
          </div>
        </div>

        <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent">
          ErrorKit
        </h1>
        <p className="text-2xl text-gray-300 mb-4">Sentry, but $9/mo</p>
        <p className="text-gray-400 mb-12 max-w-2xl mx-auto text-lg">
          Track, group, and resolve errors across your entire stack. JavaScript, Node.js, 
          source maps, alerts — everything you need without breaking the bank.
        </p>

        <div className="flex gap-4 justify-center mb-16">
          <Link
            href="/signup"
            className="px-8 py-3 bg-red-600 hover:bg-red-500 text-white rounded-lg font-semibold transition-colors"
          >
            Start Free →
          </Link>
          <Link
            href="/pricing"
            className="px-8 py-3 border border-gray-700 hover:border-gray-500 text-gray-300 rounded-lg font-semibold transition-colors"
          >
            View Pricing
          </Link>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {[
            { icon: '🔍', title: 'Smart Grouping', desc: 'Errors grouped by stack trace fingerprint. No duplicates.' },
            { icon: '🗺️', title: 'Source Maps', desc: 'Upload source maps and see original code, not minified garbage.' },
            { icon: '🔔', title: 'Instant Alerts', desc: 'Email + Slack alerts with cooldown to avoid alert fatigue.' },
          ].map((f) => (
            <div key={f.title} className="bg-gray-900 border border-gray-800 rounded-xl p-6 text-left">
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-gray-400 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
