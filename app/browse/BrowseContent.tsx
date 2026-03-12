'use client'
import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import Navbar from '@/components/Navbar'
import Toast from '@/components/Toast'
import { supabase, FOLDERS, Resource, FILE_TYPE_META, FileType } from '@/lib/supabase'
import { Search, Grid3X3, List, Download, Trash2, Share2, Loader2 } from 'lucide-react'

const TYPE_FILTERS: { type: FileType | 'all'; label: string; icon: string }[] = [
  { type: 'all',   label: 'All',    icon: '🗂️' },
  { type: 'pdf',   label: 'PDFs',   icon: '📄' },
  { type: 'image', label: 'Images', icon: '🖼️' },
  { type: 'code',  label: 'Code',   icon: '💾' },
  { type: 'video', label: 'Videos', icon: '🎬' },
]

export default function BrowseContent() {
  const searchParams = useSearchParams()
  const [resources, setResources] = useState<Resource[]>([])
  const [loading, setLoading] = useState(true)
  const [activeFolder, setActiveFolder] = useState(searchParams.get('folder') || 'all')
  const [activeType, setActiveType] = useState<FileType | 'all'>('all')
  const [query, setQuery] = useState('')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [deleting, setDeleting] = useState<string | null>(null)
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' as 'success' | 'error' | 'info' })

  function showToast(message: string, type: 'success' | 'error' | 'info' = 'success') {
    setToast({ show: true, message, type })
  }

  const fetchResources = useCallback(async () => {
    setLoading(true)
    try {
      let q = supabase.from('resources').select('*').order('uploaded_at', { ascending: false })
      if (activeFolder !== 'all') q = q.eq('folder_id', activeFolder)
      const { data, error } = await q
      if (error) throw error
      setResources(data || [])
    } catch {
      showToast('Failed to load resources', 'error')
    } finally {
      setLoading(false)
    }
  }, [activeFolder])

  useEffect(() => { fetchResources() }, [fetchResources])

  const filtered = resources.filter(r => {
    const matchType = activeType === 'all' || r.file_type === activeType
    const matchQuery = r.name.toLowerCase().includes(query.toLowerCase())
    return matchType && matchQuery
  })

  async function handleDownload(resource: Resource) {
    try {
      await supabase.from('resources').update({ downloads: resource.downloads + 1 }).eq('id', resource.id)
      setResources(prev => prev.map(r => r.id === resource.id ? { ...r, downloads: r.downloads + 1 } : r))
      const link = document.createElement('a')
      link.href = resource.public_url
      link.download = resource.name
      link.target = '_blank'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      showToast(`⬇ Downloading "${resource.name}"`)
    } catch {
      showToast('Download failed', 'error')
    }
  }

  async function handleDelete(resource: Resource) {
    if (!confirm(`Delete "${resource.name}"? This cannot be undone.`)) return
    setDeleting(resource.id)
    try {
      const { error: storageError } = await supabase.storage.from('resources').remove([resource.file_path])
      if (storageError) throw storageError
      const { error: dbError } = await supabase.from('resources').delete().eq('id', resource.id)
      if (dbError) throw dbError
      setResources(prev => prev.filter(r => r.id !== resource.id))
      showToast(`🗑 "${resource.name}" deleted`)
    } catch {
      showToast('Delete failed. Try again.', 'error')
    } finally {
      setDeleting(null)
    }
  }

  function handleShare(resource: Resource) {
    navigator.clipboard.writeText(resource.public_url).catch(() => {})
    showToast('🔗 File link copied!')
  }

  const currentFolder = FOLDERS.find(f => f.id === activeFolder)

  return (
    <div className="relative z-10 min-h-screen">
      <Navbar />
      <div className="border-b border-[#2a2a3d] bg-[#13131a]/40 px-6 py-4">
        <div className="max-w-xl mx-auto relative">
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6b6b8a]" />
          <input value={query} onChange={e => setQuery(e.target.value)}
            placeholder="Search notes, books, code, diagrams..."
            className="input pl-10 py-3" />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8 flex gap-8">
        <aside className="hidden lg:block w-56 flex-shrink-0">
          <div className="card p-3 mb-4 border-dashed text-center">
            <p className="text-[10px] text-[#6b6b8a] uppercase tracking-widest mb-1">Advertisement</p>
            <div className="bg-[#1c1c28] rounded h-20 flex items-center justify-center text-xs text-[#6b6b8a] flex-col gap-1">
              Google AdSense
              <span className="opacity-40 text-[10px]">Earn from traffic</span>
            </div>
          </div>
          <div className="card p-2">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b8a] px-2 py-1.5">📚 Subjects</p>
            {[{ id: 'all', name: 'All Resources', icon: '🏠' }, ...FOLDERS].map(f => (
              <button key={f.id} onClick={() => setActiveFolder(f.id)}
                className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold transition-all mt-0.5 ${activeFolder === f.id ? 'bg-[#00f5a0]/10 text-[#00f5a0]' : 'text-[#e8e8f0] hover:bg-[#1c1c28]'}`}>
                <span>{f.icon}</span>
                <span className="flex-1 text-left">{f.name}</span>
                <span className="font-mono text-[10px] text-[#6b6b8a] bg-[#1c1c28] px-1.5 py-0.5 rounded-full">
                  {f.id === 'all' ? resources.length : resources.filter(r => r.folder_id === f.id).length}
                </span>
              </button>
            ))}
          </div>
        </aside>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div>
              <h1 className="text-xl font-black">{activeFolder === 'all' ? 'All Resources' : currentFolder?.name}</h1>
              <p className="text-xs text-[#6b6b8a] font-mono mt-0.5">{filtered.length} resource{filtered.length !== 1 ? 's' : ''}</p>
            </div>
            <div className="flex gap-2 bg-[#13131a] border border-[#2a2a3d] rounded-lg p-1">
              <button onClick={() => setView('grid')} className={`p-1.5 rounded ${view === 'grid' ? 'bg-[#1c1c28] text-[#e8e8f0]' : 'text-[#6b6b8a]'}`}><Grid3X3 size={14} /></button>
              <button onClick={() => setView('list')} className={`p-1.5 rounded ${view === 'list' ? 'bg-[#1c1c28] text-[#e8e8f0]' : 'text-[#6b6b8a]'}`}><List size={14} /></button>
            </div>
          </div>

          <div className="flex gap-2 flex-wrap mb-5">
            {TYPE_FILTERS.map(({ type, label, icon }) => (
              <button key={type} onClick={() => setActiveType(type)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${activeType === type ? 'border-[#00f5a0] text-[#00f5a0] bg-[#00f5a0]/10' : 'border-[#2a2a3d] text-[#6b6b8a] hover:border-[#00f5a0]/40'}`}>
                {icon} {label}
              </button>
            ))}
          </div>

          <select className="input lg:hidden mb-4" value={activeFolder} onChange={e => setActiveFolder(e.target.value)}>
            <option value="all">🏠 All Resources</option>
            {FOLDERS.map(f => <option key={f.id} value={f.id}>{f.icon} {f.name}</option>)}
          </select>

          {loading && (
            <div className="flex items-center justify-center py-20 gap-3 text-[#6b6b8a]">
              <Loader2 size={20} className="animate-spin" />
              <span className="text-sm">Loading resources...</span>
            </div>
          )}

          {!loading && filtered.length === 0 && (
            <div className="text-center py-20 text-[#6b6b8a]">
              <p className="text-5xl mb-4">📭</p>
              <p className="font-semibold">No resources yet</p>
              <p className="text-sm mt-1">Be the first to upload for BCT081!</p>
            </div>
          )}

          {!loading && filtered.length > 0 && view === 'grid' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map(r => {
                const meta = FILE_TYPE_META[r.file_type] || FILE_TYPE_META.other
                return (
                  <div key={r.id} className="card p-4 hover:border-[#00f5a0]/50 hover:-translate-y-1 transition-all group">
                    <div className={`w-full aspect-square rounded-lg ${meta.bg} flex items-center justify-center text-4xl mb-3`}>{meta.icon}</div>
                    <p className="font-semibold text-xs truncate mb-1 group-hover:text-[#00f5a0] transition-colors" title={r.name}>{r.name}</p>
                    <p className="text-[10px] text-[#6b6b8a] font-mono">{r.size_label} · {r.downloads} dl</p>
                    <div className="flex gap-1.5 mt-3">
                      <button onClick={() => handleDownload(r)} className="btn-primary flex-1 text-xs py-1.5 flex items-center justify-center gap-1">
                        <Download size={11} /> Download
                      </button>
                      <button onClick={() => handleShare(r)} className="p-1.5 rounded-lg border border-[#2a2a3d] text-[#6b6b8a] hover:border-[#00f5a0] hover:text-[#00f5a0] transition-all"><Share2 size={12} /></button>
                      <button onClick={() => handleDelete(r)} disabled={deleting === r.id} className="p-1.5 rounded-lg border border-[#2a2a3d] text-[#6b6b8a] hover:border-red-400 hover:text-red-400 transition-all disabled:opacity-40">
                        {deleting === r.id ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {!loading && filtered.length > 0 && view === 'list' && (
            <div className="flex flex-col gap-2">
              {filtered.map(r => {
                const meta = FILE_TYPE_META[r.file_type] || FILE_TYPE_META.other
                return (
                  <div key={r.id} className="card flex items-center gap-4 px-4 py-3 hover:border-[#00f5a0]/40 transition-all group">
                    <div className={`w-10 h-10 rounded-lg ${meta.bg} flex items-center justify-center text-xl flex-shrink-0`}>{meta.icon}</div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate group-hover:text-[#00f5a0] transition-colors">{r.name}</p>
                      <p className="text-[11px] text-[#6b6b8a] font-mono mt-0.5">{r.size_label} · {new Date(r.uploaded_at).toLocaleDateString()} · {r.downloads} downloads</p>
                    </div>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${meta.color} border-current bg-current/10 hidden sm:block`}>{meta.label}</span>
                    <div className="flex gap-2">
                      <button onClick={() => handleDownload(r)} className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1"><Download size={11} /> Download</button>
                      <button onClick={() => handleShare(r)} className="p-2 rounded-lg border border-[#2a2a3d] text-[#6b6b8a] hover:border-[#00f5a0] hover:text-[#00f5a0] transition-all"><Share2 size={13} /></button>
                      <button onClick={() => handleDelete(r)} disabled={deleting === r.id} className="p-2 rounded-lg border border-[#2a2a3d] text-[#6b6b8a] hover:border-red-400 hover:text-red-400 transition-all disabled:opacity-40">
                        {deleting === r.id ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
      <Toast message={toast.message} type={toast.type} show={toast.show} onHide={() => setToast(t => ({ ...t, show: false }))} />
    </div>
  )
}