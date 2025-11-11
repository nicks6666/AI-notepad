'use client'

import { useState } from 'react'
import { Note } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Calendar, Save, X } from 'lucide-react'

interface NoteEditorProps {
  note?: Note
  onSave: (note: Partial<Note>) => void
  onCancel: () => void
}

export function NoteEditor({ note, onSave, onCancel }: NoteEditorProps) {
  const [title, setTitle] = useState(note?.title || '')
  const [content, setContent] = useState(note?.content || '')
  const [date, setDate] = useState(note?.date || new Date().toISOString())

  const handleSave = () => {
    if (!content.trim()) {
      alert('请输入笔记内容')
      return
    }

    onSave({
      ...note,
      title: title.trim() || undefined,
      content: content.trim(),
      date: date
    })
  }

  return (
    <div className="glass-card rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground">
          {note ? '编辑笔记' : '新建笔记'}
        </h3>
        <Button variant="ghost" size="icon" onClick={onCancel}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium text-foreground mb-2 block">
            标题（可选）
          </label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="输入笔记标题..."
            className="glass-input"
          />
        </div>

        <div>
          <label className="text-sm font-medium text-foreground mb-2 block">
            内容 *
          </label>
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="输入笔记内容..."
            rows={6}
            className="glass-input resize-none"
          />
        </div>

        <div>
          <label className="text-sm font-medium text-foreground mb-2 block">
            <Calendar className="h-4 w-4 inline mr-2" />
            日期
          </label>
          <Input
            type="datetime-local"
            value={date.slice(0, 16)}
            onChange={(e) => setDate(new Date(e.target.value).toISOString())}
            className="glass-input"
          />
        </div>

        <div className="flex gap-3 pt-4">
          <Button variant="glass" onClick={handleSave} className="flex-1">
            <Save className="h-4 w-4 mr-2" />
            保存
          </Button>
          <Button variant="outline" onClick={onCancel} className="flex-1">
            取消
          </Button>
        </div>
      </div>
    </div>
  )
}