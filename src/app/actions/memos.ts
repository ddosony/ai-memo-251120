'use server'

import { createServerClient } from '@/lib/supabase/server-client'
import { Memo, MemoFormData } from '@/types/memo'
import { revalidatePath } from 'next/cache'

// Memo 타입 변환 헬퍼 함수
function dbRowToMemo(row: {
  id: string
  title: string
  content: string
  category: string
  tags: string[] | null
  created_at: string
  updated_at: string
}): Memo {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    category: row.category,
    tags: row.tags || [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

// 모든 메모 가져오기
export async function getMemos(): Promise<Memo[]> {
  try {
    const supabase = createServerClient()
    const { data, error } = await supabase
      .from('memos')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching memos:', error)
      throw error
    }

    return (data || []).map(dbRowToMemo)
  } catch (error) {
    console.error('Failed to fetch memos:', error)
    return []
  }
}

// 특정 메모 가져오기
export async function getMemoById(id: string): Promise<Memo | null> {
  try {
    const supabase = createServerClient()
    const { data, error } = await supabase
      .from('memos')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        // Not found
        return null
      }
      console.error('Error fetching memo:', error)
      throw error
    }

    return data ? dbRowToMemo(data) : null
  } catch (error) {
    console.error('Failed to fetch memo:', error)
    return null
  }
}

// 메모 생성
export async function createMemo(formData: MemoFormData): Promise<Memo> {
  try {
    const supabase = createServerClient()
    const { data, error } = await supabase
      .from('memos')
      .insert({
        title: formData.title,
        content: formData.content,
        category: formData.category,
        tags: formData.tags.length > 0 ? formData.tags : null,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating memo:', error)
      throw error
    }

    revalidatePath('/')
    return dbRowToMemo(data)
  } catch (error) {
    console.error('Failed to create memo:', error)
    throw error
  }
}

// 메모 업데이트
export async function updateMemo(
  id: string,
  formData: MemoFormData
): Promise<Memo> {
  try {
    const supabase = createServerClient()
    const { data, error } = await supabase
      .from('memos')
      .update({
        title: formData.title,
        content: formData.content,
        category: formData.category,
        tags: formData.tags.length > 0 ? formData.tags : null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating memo:', error)
      throw error
    }

    revalidatePath('/')
    return dbRowToMemo(data)
  } catch (error) {
    console.error('Failed to update memo:', error)
    throw error
  }
}

// 메모 삭제
export async function deleteMemo(id: string): Promise<void> {
  try {
    const supabase = createServerClient()
    const { error } = await supabase.from('memos').delete().eq('id', id)

    if (error) {
      console.error('Error deleting memo:', error)
      throw error
    }

    revalidatePath('/')
  } catch (error) {
    console.error('Failed to delete memo:', error)
    throw error
  }
}

