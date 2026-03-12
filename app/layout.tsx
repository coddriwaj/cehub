import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'CEHub — BCT081 Resource Hub',
  description: 'Free resource sharing platform for BCT081 Computer Engineering students.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  )
}