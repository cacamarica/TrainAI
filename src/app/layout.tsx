import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'TrainAI — Conversational Analytics',
  description: 'Ask questions about your data and get instant visualizations.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body suppressHydrationWarning className="h-full font-sans antialiased bg-gray-50 text-gray-900">
        {children}
      </body>
    </html>
  )
}
