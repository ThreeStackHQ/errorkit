import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ErrorKit — Error Tracking for $9/mo',
  description: 'Sentry, but $9/mo. Track, group, and resolve errors across your entire stack.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-gray-950 text-gray-100 min-h-screen">
        {children}
      </body>
    </html>
  )
}
