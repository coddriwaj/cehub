import Link from 'next/link'
import Navbar from '@/components/Navbar'
import { FOLDERS } from '@/lib/supabase'
import { createClient } from '@supabase/supabase-js'

async function getStats() {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
    const { count } = await supabase.from('resources').select('*', { count: 'exact', head: true })
    const { data: dlData } = await supabase.from('resources').select('downloads')
    const totalDl = dlData?.reduce((a, r) => a + (r.downloads || 0), 0) || 0
    return { count: count || 0, downloads: totalDl }
  } catch { return { count: 0, downloads: 0 } }
}

export default async function HomePage() {
  const stats = await getStats()

  return (
    <div className="relative z-10 min-h-screen">
      <Navbar />

      <section className="text-center px-6 pt-20 pb-14">
        <div className="flex gap-2 justify-center flex-wrap mb-5">
          <span className="inline-flex items-center gap-1.5 bg-[#00f5a0]/10 border border-[#00f5a0]/30 text-[#00f5a0] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest">
            🎓 Computer Engineering
          </span>
          <span className="inline-flex items-center gap-1.5 bg-amber-400/10 border border-amber-400/30 text-amber-400 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest">
            🏫 Class BCT081
          </span>
        </div>
        <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-[1.05] mb-5">
          Share. Learn.<br /><span className="text-[#00f5a0]">Build Together.</span>
        </h1>
        <p className="text-[#6b6b8a] text-lg max-w-md mx-auto mb-8 leading-relaxed">
          Free, open resource hub for BCT081 students. Upload, download, and share — no login needed.
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <Link href="/browse" className="btn-primary text-base px-7 py-3">Browse Resources →</Link>
          <Link href="/upload" className="btn-ghost text-base px-7 py-3">↑ Upload</Link>
        </div>
      </section>

      <section className="max-w-xl mx-auto px-6 mb-16">
        <div className="card p-6 grid grid-cols-3 gap-4 text-center">
          {[
            { num: stats.count + '+', label: 'Resources' },
            { num: FOLDERS.length.toString(), label: 'Subjects' },
            { num: stats.downloads > 0 ? stats.downloads.toLocaleString() + '+' : '0', label: 'Downloads' },
          ].map(({ num, label }) => (
            <div key={label}>
              <p className="text-3xl font-black font-mono text-[#00f5a0]">{num}</p>
              <p className="text-xs text-[#6b6b8a] mt-1 uppercase tracking-wider">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 mb-20">
        <h2 className="text-2xl font-black mb-6">Browse by Subject</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {FOLDERS.map(f => (
            <Link key={f.id} href={`/browse?folder=${f.id}`}
              className="card p-5 hover:border-[#00f5a0]/50 hover:-translate-y-1 transition-all group">
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-bold text-sm group-hover:text-[#00f5a0] transition-colors mb-1">{f.name}</h3>
              <p className="text-xs text-[#6b6b8a]">{f.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-6 mb-20">
        <div className="card p-10 text-center border-[#00f5a0]/20 bg-[#00f5a0]/5">
          <div className="text-5xl mb-4">📤</div>
          <h2 className="text-2xl font-black mb-2">Have resources to share?</h2>
          <p className="text-[#6b6b8a] mb-6 text-sm">Help fellow BCT081 students. No login required.</p>
          <Link href="/upload" className="btn-primary px-8 py-3 text-base">Upload Resources</Link>
        </div>
      </section>

      <footer className="border-t border-[#2a2a3d] px-6 py-8 text-center text-xs text-[#6b6b8a]">
        CEHub — BCT081 · Computer Engineering 🎓 · Free forever · No login required
      </footer>
    </div>
  )
}