import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

export async function POST(request: NextRequest) {
  try {
    const { title, content } = await request.json()

    // 요청 유효성 검사
    if (!content || typeof content !== 'string') {
      return NextResponse.json(
        { error: '메모 내용이 필요합니다.' },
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

    // 태그 생성 프롬프트
    const prompt = `다음 메모의 제목과 내용을 분석하여 적절한 태그를 3-5개 추천해주세요. 태그는 한글이나 영어로 작성할 수 있으며, 메모의 핵심 키워드나 주제를 반영해야 합니다.

제목: ${title || '(없음)'}
내용:
${content}

위 메모에 적합한 태그를 쉼표로 구분하여 나열해주세요. 태그만 출력하고 다른 설명은 포함하지 마세요. 예: React, 학습, 개발, 프론트엔드`

    // Gemini 모델로 태그 생성
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-001' })
    const result = await model.generateContent(prompt)
    const response = await result.response
    const tagsText = response.text()

    if (!tagsText) {
      return NextResponse.json(
        { error: '태그 생성에 실패했습니다.' },
        { status: 500 }
      )
    }

    // 태그 파싱 (쉼표로 구분된 태그를 배열로 변환)
    const tags = tagsText
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0)
      .slice(0, 5) // 최대 5개까지만

    if (tags.length === 0) {
      return NextResponse.json(
        { error: '태그를 생성할 수 없습니다.' },
        { status: 500 }
      )
    }

    return NextResponse.json({ tags })
  } catch (error) {
    console.error('태그 생성 오류:', error)
    
    // 에러 타입에 따른 처리
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        return NextResponse.json(
          { error: 'Google Gemini API 키가 유효하지 않습니다.' },
          { status: 401 }
        )
      }
      return NextResponse.json(
        { error: `태그 생성 중 오류가 발생했습니다: ${error.message}` },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { error: '알 수 없는 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}

