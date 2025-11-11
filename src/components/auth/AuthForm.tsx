'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { supabase } from '@/lib/supabase'

interface AuthFormProps {
  mode: 'login' | 'signup'
}

export function AuthForm({ mode }: AuthFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        })
        if (error) throw error
        alert('注册成功！请检查您的邮箱确认邮件。')
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) throw error
        // 登录成功后跳转到首页
        router.push('/')
      }
    } catch (error: any) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="glass-card rounded-2xl p-8 max-w-md w-full mx-4">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">
          {mode === 'login' ? '欢迎回来' : '创建账户'}
        </h1>
        <p className="text-muted-foreground">
          {mode === 'login' ? '登录您的账户' : '开始使用Glass Notes'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Input
            type="email"
            placeholder="邮箱地址"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="glass-input w-full"
          />
        </div>
        
        <div>
          <Input
            type="password"
            placeholder="密码"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="glass-input w-full"
          />
        </div>

        {error && (
          <div className="text-destructive text-sm text-center">
            {error}
          </div>
        )}

        <Button 
          type="submit" 
          variant="glass" 
          className="w-full"
          disabled={loading}
        >
          {loading ? '处理中...' : mode === 'login' ? '登录' : '注册'}
        </Button>
      </form>

      <div className="mt-6 text-center text-sm text-muted-foreground">
        {mode === 'login' ? (
          <p>
            还没有账户？{' '}
            <a href="/signup" className="text-primary hover:underline">
              立即注册
            </a>
          </p>
        ) : (
          <p>
            已有账户？{' '}
            <a href="/login" className="text-primary hover:underline">
              立即登录
            </a>
          </p>
        )}
      </div>
    </div>
  )
}