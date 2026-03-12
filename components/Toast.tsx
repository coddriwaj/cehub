'use client'
import { useEffect } from 'react'

export default function Toast({ message, type = 'success', show, onHide }:
  { message: string; type?: 'success' | 'error' | 'info'; show: boolean; onHide: () => void }) {
  useEffect(() => {
    if (show) { const t = setTimeout(onHide, 3500); return () => clearTimeout(t) }
  }, [show, onHide])

  const colors = {
    success: 'border-accent text-accent',
    error: 'border-red-400 text-red-400',
    info: 'border-blue-400 text-blue-400'
  }
  return (
    <div className={`fixed bottom-6 right-6 z-[999] bg-surface border rounded-xl px-4 py-3 font-mono text-sm transition-all duration-300 ${colors[type]} ${show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8 pointer-events-none'}`}>
      {message}
    </div>
  )
}