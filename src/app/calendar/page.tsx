'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Note } from '@/types';
import { AppLayout } from '@/components/layout/AppLayout';
import CalendarView from '@/components/calendar/CalendarView';
import { NoteCard } from '@/components/notes/NoteCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, List } from 'lucide-react';

export default function CalendarPage() {
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [todaysNotes, setTodaysNotes] = useState<Note[]>([]);

  useEffect(() => {
    fetchTodaysNotes();
  }, []);

  const fetchTodaysNotes = async () => {
    try {
      const today = new Date();
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .gte('date', startOfDay.toISOString())
        .lt('date', endOfDay.toISOString())
        .order('date', { ascending: true });

      if (error) throw error;
      setTodaysNotes(data || []);
    } catch (error) {
      console.error('Error fetching today\'s notes:', error);
    }
  };

  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground mb-2">日历视图</h1>
        <p className="text-muted-foreground">
          按日期查看您的笔记安排
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 日历视图 */}
        <div className="lg:col-span-2">
          <CalendarView onNoteSelect={setSelectedNote} />
        </div>

        {/* 侧边栏 */}
        <div className="space-y-6">
          {/* 今日笔记 */}
          <Card className="glass-card">
            <CardHeader className="glass-header">
              <CardTitle className="flex items-center gap-2">
                <List className="w-5 h-5" />
                今日笔记 ({todaysNotes.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              {todaysNotes.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">今日暂无笔记</p>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {todaysNotes.map(note => (
                    <div
                      key={note.id}
                      className={`p-3 rounded-lg cursor-pointer transition-all hover:bg-white/5 ${
                        selectedNote?.id === note.id ? 'bg-blue-500/20 border border-blue-500/30' : 'bg-white/5'
                      }`}
                      onClick={() => setSelectedNote(note)}
                    >
                      <div className="font-medium text-sm truncate">
                        {note.title || '无标题'}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1 truncate">
                        {note.content.slice(0, 50)}...
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {new Date(note.date).toLocaleTimeString('zh-CN', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* 选中的笔记详情 */}
          {selectedNote && (
            <Card className="glass-card">
              <CardHeader className="glass-header">
                <CardTitle>笔记详情</CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <NoteCard 
                  note={selectedNote} 
                  onEdit={() => {}} 
                  onDelete={() => setSelectedNote(null)} 
                />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </AppLayout>
  );
}