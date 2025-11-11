'use client'

import { useState, useEffect } from 'react'
import { Note } from '@/types'
import { supabase } from '@/lib/supabase'
import { AppLayout } from '@/components/layout/AppLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { NoteCard } from '@/components/notes/NoteCard'
import { NoteEditor } from '@/components/notes/NoteEditor'
import { Plus, Search } from 'lucide-react'

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [editingNote, setEditingNote] = useState<Note | undefined>()
  const [showEditor, setShowEditor] = useState(false)

  useEffect(() => {
    fetchNotes()
  }, [])

  const fetchNotes = async () => {
    try {
      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setNotes(data || [])
    } catch (error) {
      console.error('Error fetching notes:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveNote = async (noteData: Partial<Note>) => {
    try {
      if (editingNote) {
        // 更新笔记
        const { error } = await supabase
          .from('notes')
          .update(noteData)
          .eq('id', editingNote.id)

        if (error) throw error
      } else {
        // 创建新笔记
        const { error } = await supabase
          .from('notes')
          .insert([noteData])

        if (error) throw error
      }

      setShowEditor(false)
      setEditingNote(undefined)
      fetchNotes()
    } catch (error) {
      console.error('Error saving note:', error)
      alert('保存失败，请重试')
    }
  }

  const handleDeleteNote = async (noteId: string) => {
    if (!confirm('确定要删除这个笔记吗？')) return

    try {
      const { error } = await supabase
        .from('notes')
        .delete()
        .eq('id', noteId)

      if (error) throw error
      fetchNotes()
    } catch (error) {
      console.error('Error deleting note:', error)
      alert('删除失败，请重试')
    }
  }

  const filteredNotes = notes.filter(note =>
    note.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (note.title && note.title.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass-card rounded-2xl p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">加载中...</p>
        </div>
      </div>
    )
  }

  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground mb-2">我的笔记</h1>
        <p className="text-muted-foreground">
          共 {notes.length} 条笔记
        </p>
      </div>

      {/* 搜索和新建按钮 */}
      <div className="glass-card rounded-2xl p-4 mb-6">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="搜索笔记..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 glass-input"
            />
          </div>
          <Button 
            variant="glass" 
            onClick={() => setShowEditor(true)}
            className="whitespace-nowrap"
          >
            <Plus className="h-4 w-4 mr-2" />
            新建笔记
          </Button>
        </div>
      </div>

      {/* 笔记编辑器 */}
      {showEditor && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="max-w-2xl w-full">
            <NoteEditor
              note={editingNote}
              onSave={handleSaveNote}
              onCancel={() => {
                setShowEditor(false)
                setEditingNote(undefined)
              }}
            />
          </div>
        </div>
      )}

      {/* 笔记列表 */}
      {filteredNotes.length === 0 ? (
        <div className="glass-card rounded-2xl p-8 text-center">
          <p className="text-muted-foreground">
            {searchTerm ? '没有找到匹配的笔记' : '还没有笔记，点击"新建笔记"开始记录'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredNotes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              onEdit={(note) => {
                setEditingNote(note)
                setShowEditor(true)
              }}
              onDelete={handleDeleteNote}
            />
          ))}
        </div>
      )}
    </AppLayout>
  )
}