'use client'

import { ReactNode, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { User } from '@/types'
import { Navigation } from './Navigation'

interface AppLayoutProps {
  children: ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email!,
          created_at: session.user.created_at
        })
      }
      setLoading(false)
    }

    checkUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email!,
            created_at: session.user.created_at
          })
        } else {
          setUser(null)
          // 如果用户未登录且当前不是登录/注册页面，则跳转到首页
          if (!window.location.pathname.includes('/login') && 
              !window.location.pathname.includes('/signup')) {
            router.push('/')
          }
        }
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [router])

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

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="glass-card rounded-2xl p-8 max-w-md w-full text-center">
          <h1 className="text-3xl font-bold text-foreground mb-4">
            Glass Notes
          </h1>
          <p className="text-muted-foreground mb-6">
            iOS风格的毛玻璃记事本应用
          </p>
          <div className="space-y-3">
            <button 
              onClick={() => router.push('/login')}
              className="w-full bg-blue-500/20 text-blue-600 border border-blue-500/30 rounded-lg py-2 px-4 hover:bg-blue-500/30 transition-colors"
            >
              登录
            </button>
            <button 
              onClick={() => router.push('/signup')}
              className="w-full border border-gray-300 rounded-lg py-2 px-4 hover:bg-gray-50 transition-colors"
            >
              注册
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4">
      <Navigation />
      <main className="max-w-7xl mx-auto">
        {children}
      </main>
    </div>
  )
}