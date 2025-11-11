'use client'

import { Note } from '@/types'
import { Button } from '@/components/ui/button'
import { Edit, Trash2, Calendar } from 'lucide-react'

interface NoteCardProps {
  note: Note
  onEdit: (note: Note) => void
  onDelete: (noteId: string) => void
}

export function NoteCard({ note, onEdit, onDelete }: NoteCardProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const truncateContent = (content: string, maxLength: number = 100) => {
    if (content.length <= maxLength) return content
    return content.substring(0, maxLength) + '...'
  }

  return (
    <div className="glass-card rounded-2xl p-4 hover:shadow-xl transition-all duration-300">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          {note.title && (
            <h3 className="text-lg font-semibold text-foreground mb-2 line-clamp-1">
              {note.title}
            </h3>
          )}
          <p className="text-muted-foreground text-sm mb-3 line-clamp-3">
            {truncateContent(note.content)}
          </p>
        </div>
        
        <div className="flex gap-1 ml-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit(note)}
            className="h-8 w-8 text-muted-foreground hover:text-primary"
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(note.id)}
            className="h-8 w-8 text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
      
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-1">
          <Calendar className="h-3 w-3" />
          <span>{formatDate(note.date)}</span>
        </div>
        {note.ai_struct && (
          <span className="px-2 py-1 bg-primary/10 text-primary rounded-full text-xs">
            AI生成
          </span>
        )}
      </div>
    </div>
  )
}