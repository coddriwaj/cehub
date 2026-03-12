'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Zap, Upload } from 'lucide-react'

export default function Navbar() {
  const path = usePathname()
  return (
    <header className="sticky top-0 z-50 bg-bg/90 backdrop-blur-xl border-b border-border h-16 flex items-center justify-between px-6">
      <Link href="/" className="flex items-center gap-2.5 font-black text-lg tracking-tight">
        <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
          <Zap size={16} className="text-black" fill="black" />
        </div>
        CE<span className="text-accent">Hub</span>
        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-400 hidden sm:inline">BCT081</span>
      </Link>

      <nav className="hidden md:flex gap-1">
        {[['/', 'Home'], ['/browse', 'Browse'], ['/upload', 'Upload']].map(([href, label]) => (
          <Link key={href} href={href}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${path === href ? 'bg-accent/10 text-accent' : 'text-muted hover:text-[#e8e8f0]'}`}>
            {label}
          </Link>
        ))}
      </nav>

      <Link href="/upload" className="btn-primary flex items-center gap-1.5">
        <Upload size={14} /> Upload
      </Link>
    </header>
  )
}