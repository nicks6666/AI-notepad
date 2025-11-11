'use client'

import { AppLayout } from '@/components/layout/AppLayout'
import { Plus, Calendar, Bot } from 'lucide-react'
import Link from 'next/link'

export default function HomePage() {
  return (
    <AppLayout>
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">
          欢迎使用 Glass Notes
        </h1>
        <p className="text-muted-foreground">
          选择您想要使用的功能
        </p>
      </div>

      {/* 功能卡片网格 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Link href="/notes">
          <div className="glass-card rounded-2xl p-8 text-center hover:scale-105 transition-transform cursor-pointer h-full flex flex-col items-center justify-center">
            <Plus className="h-16 w-16 text-primary mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-3">记事本</h3>
            <p className="text-muted-foreground">创建和管理您的笔记</p>
          </div>
        </Link>

        <Link href="/calendar">
          <div className="glass-card rounded-2xl p-8 text-center hover:scale-105 transition-transform cursor-pointer h-full flex flex-col items-center justify-center">
            <Calendar className="h-16 w-16 text-primary mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-3">日历视图</h3>
            <p className="text-muted-foreground">按日期查看您的笔记</p>
          </div>
        </Link>

        <Link href="/ai">
          <div className="glass-card rounded-2xl p-8 text-center hover:scale-105 transition-transform cursor-pointer h-full flex flex-col items-center justify-center">
            <Bot className="h-16 w-16 text-primary mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-3">AI助手</h3>
            <p className="text-muted-foreground">智能生成结构化笔记</p>
          </div>
        </Link>
      </div>
    </AppLayout>
  )
}