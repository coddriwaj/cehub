import { Suspense } from 'react'
import BrowseContent from './BrowseContent'

export default function BrowsePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center text-[#6b6b8a]">Loading...</div>}>
      <BrowseContent />
    </Suspense>
  )
}