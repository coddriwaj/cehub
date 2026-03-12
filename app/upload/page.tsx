'use client'
import { useState, useRef } from 'react'
import Navbar from '@/components/Navbar'
import Toast from '@/components/Toast'
import { supabase, FOLDERS, BUCKET, detectFileType, formatSize, FILE_TYPE_META, FileType } from '@/lib/supabase'
import { UploadCloud, X, CheckCircle, Loader2 } from 'lucide-react'

interface QueueItem {
  file: File
  name: string
  folderId: string
  fileType: FileType
}

export default function UploadPage() {
  const [queue, setQueue] = useState<QueueItem[]>([])
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadedCount, setUploadedCount] = useState(0)
  const [done, setDone] = useState(false)
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' as 'success' | 'error' | 'info' })
  const inputRef = useRef<HTMLInputElement>(null)

  function showToast(message: string, type: 'success' | 'error' | 'info' = 'success') {
    setToast({ show: true, message, type })
  }

  function addFiles(files: FileList | File[]) {
    const arr = Array.from(files)
    setQueue(prev => [...prev, ...arr.map(f => ({
      file: f,
      name: f.name.replace(/\.[^.]+$/, ''),
      folderId: FOLDERS[0].id,
      fileType: detectFileType(f.name),
    }))])
  }

  function removeItem(i: number) { setQueue(prev => prev.filter((_, idx) => idx !== i)) }
  function updateItem(i: number, field: keyof QueueItem, value: string) {
    setQueue(prev => prev.map((item, idx) => idx === i ? { ...item, [field]: value } : item))
  }

  async function handleUpload() {
    if (!queue.length) { showToast('Add files first', 'error'); return }
    setUploading(true)
    let successCount = 0
    for (const item of queue) {
      try {
        const ext = item.file.name.split('.').pop()
        const filePath = `${item.folderId}/${Date.now()}-${item.name.replace(/\s+/g, '-')}.${ext}`
        const { error: uploadError } = await supabase.storage.from(BUCKET).upload(filePath, item.file, { cacheControl: '3600', upsert: false })
        if (uploadError) throw uploadError
        const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(filePath)
        const { error: dbError } = await supabase.from('resources').insert({
          name: item.name,
          file_path: filePath,
          file_type: item.fileType,
          folder_id: item.folderId,
          size_bytes: item.file.size,
          size_label: formatSize(item.file.size),
          public_url: urlData.publicUrl,
          downloads: 0,
        })
        if (dbError) throw dbError
        successCount++
        setUploadedCount(successCount)
      } catch (err: any) {
        showToast(`Failed: ${err.message}`, 'error')
      }
    }
    setUploading(false)
    if (successCount > 0) { setQueue([]); setDone(true) }
  }

  if (done) return (
    <div className="relative z-10 min-h-screen">
      <Navbar />
      <div className="max-w-md mx-auto px-6 py-24 text-center">
        <CheckCircle size={64} className="text-accent mx-auto mb-5" />
        <h1 className="text-3xl font-black mb-3">Shared Successfully! 🎉</h1>
        <p className="text-muted mb-8">{uploadedCount} file{uploadedCount !== 1 ? 's' : ''} uploaded. Thanks for contributing to BCT081!</p>
        <div className="flex gap-3 justify-center">
          <a href="/browse" className="btn-primary px-6 py-3">Browse Resources</a>
          <button onClick={() => { setDone(false); setUploadedCount(0) }} className="btn-ghost px-6 py-3">Upload More</button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="relative z-10 min-h-screen">
      <Navbar />
      <div className="max-w-2xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-black mb-2">Upload Resources</h1>
        <p className="text-muted mb-8">Share with <span className="text-accent font-bold">BCT081</span> students. No login required.</p>

        <div
          onClick={() => inputRef.current?.click()}
          onDrop={e => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files) }}
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all mb-8 ${dragging ? 'border-accent bg-accent/5' : 'border-border hover:border-accent/50 bg-surface'}`}>
          <UploadCloud size={40} className="mx-auto mb-3 text-muted" />
          <p className="font-bold mb-1">Drag & drop files here</p>
          <p className="text-sm text-muted">or <span className="text-accent font-semibold">click to browse</span></p>
          <p className="text-xs text-muted mt-2">PDFs · Images · Code · Videos — any format</p>
          <input ref={inputRef} type="file" multiple className="hidden" onChange={e => e.target.files && addFiles(e.target.files)} />
        </div>

        {queue.length > 0 && (
          <>
            <h2 className="text-lg font-black mb-4">Files to Upload ({queue.length})</h2>
            <div className="flex flex-col gap-4 mb-6">
              {queue.map((item, i) => {
                const meta = FILE_TYPE_META[item.fileType]
                return (
                  <div key={i} className="card p-4">
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`w-12 h-12 rounded-lg ${meta.bg} flex items-center justify-center text-2xl flex-shrink-0`}>{meta.icon}</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold truncate">{item.file.name}</p>
                        <p className="text-[11px] text-muted font-mono">{formatSize(item.file.size)}</p>
                      </div>
                      <button onClick={() => removeItem(i)} className="text-muted hover:text-red-400 transition-colors"><X size={16} /></button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="label">Display Name</label>
                        <input className="input" value={item.name} onChange={e => updateItem(i, 'name', e.target.value)} placeholder="Descriptive name" />
                      </div>
                      <div>
                        <label className="label">Subject Folder</label>
                        <select className="input" value={item.folderId} onChange={e => updateItem(i, 'folderId', e.target.value)}>
                          {FOLDERS.map(f => <option key={f.id} value={f.id}>{f.icon} {f.name}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="label">File Type</label>
                        <select className="input" value={item.fileType} onChange={e => updateItem(i, 'fileType', e.target.value as FileType)}>
                          {Object.entries(FILE_TYPE_META).map(([t, m]) => <option key={t} value={t}>{m.icon} {m.label}</option>)}
                        </select>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="flex gap-3">
              <button onClick={handleUpload} disabled={uploading} className="btn-primary px-8 py-3 text-base flex items-center gap-2">
                {uploading ? <><Loader2 size={16} className="animate-spin" /> Uploading...</> : <><UploadCloud size={16} /> Share {queue.length} File{queue.length !== 1 ? 's' : ''}</>}
              </button>
              <button onClick={() => setQueue([])} disabled={uploading} className="btn-ghost px-5 py-3">Clear All</button>
            </div>
          </>
        )}
      </div>
      <Toast message={toast.message} type={toast.type} show={toast.show} onHide={() => setToast(t => ({ ...t, show: false }))} />
    </div>
  )
}
