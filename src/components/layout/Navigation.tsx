'use client'

import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { User } from '@/types'
import { Button } from '@/components/ui/button'
import { 
  Home, 
  FileText, 
  Calendar, 
  Bot, 
  LogOut, 
  Menu, 
  X,
  User as UserIcon
} from 'lucide-react'

interface NavigationProps {
  className?: string
}

export function Navigation({ className = '' }: NavigationProps) {
  const [user, setUser] = useState<User | null>(null)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email!,
          created_at: session.user.created_at
        })
      }
    }

    getSession()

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
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    setIsMenuOpen(false)
  }

  const navigationItems = [
    { href: '/', label: '首页', icon: Home },
    { href: '/notes', label: '记事本', icon: FileText },
    { href: '/calendar', label: '日历', icon: Calendar },
    { href: '/ai', label: 'AI助手', icon: Bot },
  ]

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === '/'
    }
    return pathname.startsWith(href)
  }

  if (!user) {
    return null
  }

  return (
    <>
      {/* 桌面导航栏 */}
      <nav className={`hidden md:flex items-center justify-between glass-card rounded-2xl p-4 mb-6 ${className}`}>
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <FileText className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-foreground">Glass Notes</span>
          </Link>
          
          <div className="flex items-center gap-1">
            {navigationItems.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                    isActive(item.href)
                      ? 'bg-blue-500/20 text-blue-600 border border-blue-500/30'
                      : 'text-foreground/70 hover:bg-white/10 hover:text-foreground'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              )
            })}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-foreground/70">
            <UserIcon className="h-4 w-4" />
            <span>{user.email}</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleSignOut}
            className="text-foreground/70 hover:text-foreground"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </nav>

      {/* 移动端导航栏 */}
      <nav className={`md:hidden glass-card rounded-2xl p-4 mb-6 ${className}`}>
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <FileText className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-foreground">Glass Notes</span>
          </Link>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="text-foreground/70 hover:text-foreground"
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {/* 移动端菜单 */}
        {isMenuOpen && (
          <div className="mt-4 space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all ${
                    isActive(item.href)
                      ? 'bg-blue-500/20 text-blue-600 border border-blue-500/30'
                      : 'text-foreground/70 hover:bg-white/10 hover:text-foreground'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              )
            })}
            
            <div className="pt-2 border-t border-white/10">
              <div className="flex items-center gap-2 px-3 py-2 text-sm text-foreground/70">
                <UserIcon className="h-4 w-4" />
                <span className="truncate">{user.email}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSignOut}
                className="w-full justify-start text-foreground/70 hover:text-foreground"
              >
                <LogOut className="h-4 w-4 mr-2" />
                退出登录
              </Button>
            </div>
          </div>
        )}
      </nav>
    </>
  )
}