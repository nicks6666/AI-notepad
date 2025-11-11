'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Note } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';

interface CalendarViewProps {
  onNoteSelect?: (note: Note) => void;
}

export default function CalendarView({ onNoteSelect }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);



  useEffect(() => {
    fetchNotes();
  }, [currentDate]);

  const fetchNotes = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .gte('date', startOfMonth.toISOString())
        .lte('date', endOfMonth.toISOString())
        .order('date', { ascending: true });

      if (error) throw error;
      setNotes(data || []);
    } catch (error) {
      console.error('Error fetching notes:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const getNotesForDay = (day: number) => {
    const dayDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    return notes.filter(note => {
      const noteDate = new Date(note.date);
      return noteDate.getDate() === dayDate.getDate() &&
             noteDate.getMonth() === dayDate.getMonth() &&
             noteDate.getFullYear() === dayDate.getFullYear();
    });
  };

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const monthNames = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
  const dayNames = ['日', '一', '二', '三', '四', '五', '六'];

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);

  const days = [];
  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }
  console.log(days, currentDate, daysInMonth, firstDay)

  if (loading) {
    return (
      <Card className="glass-card">
        <CardContent className="p-6">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="grid grid-cols-7 gap-2">
              {[...Array(35)].map((_, i) => (
                <div key={i} className="h-20 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card">
      <CardHeader className="glass-header">
        <CardTitle className="flex items-center gap-2">
          <CalendarIcon className="w-5 h-5" />
          日历视图
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-4">
          <Button variant="ghost" size="sm" onClick={prevMonth} className="glass-button">
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <h3 className="text-lg font-semibold">
            {currentDate.getFullYear()}年 {monthNames[currentDate.getMonth()]}
          </h3>
          <Button variant="ghost" size="sm" onClick={nextMonth} className="glass-button">
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-2">
          {dayNames.map(day => (
            <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {days.map((day, index) => (
            <div
              key={index}
              className={`min-h-[80px] p-1 border border-white/10 rounded-lg ${
                day ? 'glass-card-inner cursor-pointer hover:bg-white/5' : ''
              }`}
              onClick={() => day && onNoteSelect && getNotesForDay(day).length > 0 && onNoteSelect(getNotesForDay(day)[0])}
            >
              {day && (
                <>
                  <div className="text-sm font-medium mb-1">{day}</div>
                  {getNotesForDay(day).map(note => (
                    <div
                      key={note.id}
                      className="text-xs bg-blue-500/20 text-blue-300 px-1 py-0.5 rounded truncate mb-0.5"
                      title={note.title || note.content.slice(0, 50)}
                    >
                      {note.title || note.content.slice(0, 10)}...
                    </div>
                  ))}
                </>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}