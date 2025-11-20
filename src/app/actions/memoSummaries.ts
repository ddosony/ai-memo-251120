'use server'

import { createServerClient } from '@/lib/supabase/server-client'

// 메모 요약 가져오기
export async function getMemoSummary(
  memoId: string,
  memoUpdatedAt: string
): Promise<string | null> {
  try {
    const supabase = createServerClient()
    const { data, error } = await supabase
      .from('memo_summaries')
      .select('summary, memo_updated_at')
      .eq('memo_id', memoId)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        // Not found
        return null
      }
      console.error('Error fetching memo summary:', error)
      return null
    }

    // 메모가 업데이트되었으면 요약 무효화
    if (data && data.memo_updated_at !== memoUpdatedAt) {
      // 오래된 요약 삭제
      const supabaseDelete = createServerClient()
      await supabaseDelete.from('memo_summaries').delete().eq('memo_id', memoId)
      return null
    }

    return data?.summary || null
  } catch (error) {
    console.error('Failed to fetch memo summary:', error)
    return null
  }
}

// 메모 요약 저장/업데이트
export async function saveMemoSummary(
  memoId: string,
  summary: string,
  memoUpdatedAt: string
): Promise<void> {
  try {
    const supabase = createServerClient()
    const { error } = await supabase
      .from('memo_summaries')
      .upsert(
        {
          memo_id: memoId,
          summary,
          memo_updated_at: memoUpdatedAt,
        },
        {
          onConflict: 'memo_id',
        }
      )

    if (error) {
      console.error('Error saving memo summary:', error)
      throw error
    }
  } catch (error) {
    console.error('Failed to save memo summary:', error)
    throw error
  }
}

