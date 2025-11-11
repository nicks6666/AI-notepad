export interface Note {
  id: string
  user_id: string
  title?: string
  content: string
  date: string
  ai_struct?: {
    location?: string
    time?: string
    content?: string
  }
  created_at: string
  updated_at: string
}

export interface User {
  id: string
  email: string
  created_at: string
}

export interface AuthState {
  user: User | null
  loading: boolean
}