import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseKey)

export const BUCKET = 'resources'

export const FOLDERS = [
  { id: 'data-science',      name: 'Data Science',      icon: '📈', desc: 'Statistics, ML basics, data analysis' },
  { id: 'microprocessor',    name: 'Microprocessor',    icon: '🔧', desc: 'Assembly, 8085/8086, interfacing' },
  { id: 'computer-graphics', name: 'Computer Graphics', icon: '🎨', desc: 'Rendering, transformations, OpenGL' },
  { id: 'english',           name: 'English',           icon: '📝', desc: 'Technical writing, grammar, communication' },
  { id: 'python',            name: 'Python',            icon: '🐍', desc: 'Programming, libraries, projects' },
  { id: 'math3',             name: 'MATH III',          icon: '🔢', desc: 'Calculus, linear algebra, probability' },
  { id: 'toc',               name: 'TOC',               icon: '🤖', desc: 'Automata, grammars, Turing machines' },
]

export type FileType = 'pdf' | 'image' | 'code' | 'video' | 'other'

export interface Resource {
  id: string
  name: string
  file_path: string
  file_type: FileType
  folder_id: string
  size_bytes: number
  size_label: string
  uploaded_at: string
  downloads: number
  public_url: string
}

export const FILE_TYPE_META: Record<FileType, { icon: string; color: string; bg: string; label: string }> = {
  pdf:   { icon: '📄', color: 'text-red-400',    bg: 'bg-red-500/10',    label: 'PDF'   },
  image: { icon: '🖼️', color: 'text-purple-400', bg: 'bg-purple-500/10', label: 'Image' },
  code:  { icon: '💾', color: 'text-accent',      bg: 'bg-accent/10',     label: 'Code'  },
  video: { icon: '🎬', color: 'text-blue-400',    bg: 'bg-blue-500/10',   label: 'Video' },
  other: { icon: '📎', color: 'text-gray-400',    bg: 'bg-gray-500/10',   label: 'File'  },
}

export function detectFileType(filename: string): FileType {
  const ext = filename.split('.').pop()?.toLowerCase() || ''
  if (['jpg','jpeg','png','gif','webp','svg'].includes(ext)) return 'image'
  if (ext === 'pdf') return 'pdf'
  if (['mp4','mov','avi','mkv','webm'].includes(ext)) return 'video'
  if (['js','ts','jsx','tsx','py','c','cpp','java','go','rs','html','css','json','sh','md','txt'].includes(ext)) return 'code'
  return 'other'
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB'
  if (bytes < 1073741824) return (bytes / 1048576).toFixed(1) + ' MB'
  return (bytes / 1073741824).toFixed(1) + ' GB'
}