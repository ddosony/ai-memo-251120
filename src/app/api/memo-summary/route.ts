import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { saveMemoSummary } from '@/app/actions/memoSummaries'

export async function POST(request: NextRequest) {
  try {
    const { content, memoId, memoUpdatedAt } = await request.json()

    // 요청 유효성 검사
    if (!content || typeof content !== 'string') {
      return NextResponse.json(
        { error: '메모 내용이 필요합니다.' },
        { status: 400 }
      )
    }

    if (!memoId || !memoUpdatedAt) {
      return NextResponse.json(
        { error: '메모 ID와 업데이트 시간이 필요합니다.' },
        { status: 400 }
      )
    }

    // API 키 확인
    const apiKey = process.env.GOOGLE_GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Google Gemini API 키가 설정되지 않았습니다.' },
        { status: 500 }
      )
    }

    // Google GenAI 초기화
    const genAI = new GoogleGenerativeAI(apiKey)

    // 요약 프롬프트 생성
    const prompt = `다음 메모를 간결하고 명확하게 요약해주세요. 핵심 내용을 3-5줄로 정리해주세요.\n\n메모 내용:\n${content}`

    // Gemini 모델로 요약 생성
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-001' })
    const result = await model.generateContent(prompt)
    const response = await result.response
    const summary = response.text()

    if (!summary) {
      return NextResponse.json(
        { error: '요약 생성에 실패했습니다.' },
        { status: 500 }
      )
    }

    // 요약을 데이터베이스에 저장
    try {
      await saveMemoSummary(memoId, summary, memoUpdatedAt)
    } catch (dbError) {
      console.error('Failed to save summary to database:', dbError)
      // DB 저장 실패해도 요약은 반환
    }

    return NextResponse.json({ summary })
  } catch (error) {
    console.error('메모 요약 생성 오류:', error)
    
    // 에러 타입에 따른 처리
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        return NextResponse.json(
          { error: 'Google Gemini API 키가 유효하지 않습니다.' },
          { status: 401 }
        )
      }
      return NextResponse.json(
        { error: `요약 생성 중 오류가 발생했습니다: ${error.message}` },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { error: '알 수 없는 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}

