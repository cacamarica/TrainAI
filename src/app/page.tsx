import { redirect } from 'next/navigation'

/**
 * Root route — redirect to the main analytics dashboard.
 */
export default function RootPage() {
  redirect('/dashboard')
}
