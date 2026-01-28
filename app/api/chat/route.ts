import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

export async function POST(request: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY

  if (!apiKey) {
    return NextResponse.json(
      { error: 'GEMINI_API_KEY가 설정되지 않았습니다' },
      { status: 500 }
    )
  }

  try {
    const { message, articles, chatHistory } = await request.json()

    if (!message) {
      return NextResponse.json(
        { error: '메시지를 입력해주세요' },
        { status: 400 }
      )
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

    // 뉴스 컨텍스트 생성
    const newsContext = articles
      ? articles
          .map(
            (article: any, index: number) =>
              `[뉴스 ${index + 1}] ${article.title}\n출처: ${article.source}\n날짜: ${article.publishedAt}\n내용: ${article.description || article.content || '내용 없음'}\nURL: ${article.url}`
          )
          .join('\n\n')
      : ''

    // 이전 대화 기록 포맷팅
    const historyContext = chatHistory
      ? chatHistory
          .map(
            (msg: { role: string; content: string }) =>
              `${msg.role === 'user' ? '사용자' : 'AI'}: ${msg.content}`
          )
          .join('\n')
      : ''

    const systemPrompt = `당신은 뉴스 기반 AI 어시스턴트입니다. 사용자가 검색한 뉴스 기사를 기반으로 질문에 답변하고 대화를 나눕니다.

다음은 현재 세션에서 검색된 뉴스 기사들입니다:
${newsContext || '(검색된 뉴스 없음)'}

대화 규칙:
1. 항상 한국어로 답변하세요.
2. 뉴스 내용을 기반으로 정확하고 유용한 정보를 제공하세요.
3. 뉴스에 없는 내용을 추측하거나 지어내지 마세요.
4. 사용자가 뉴스와 관련 없는 질문을 하면, 뉴스 내용과 연관지어 답변하거나 뉴스 관련 질문을 유도하세요.
5. 친근하고 전문적인 톤을 유지하세요.
6. 필요시 특정 뉴스 기사의 URL을 참조로 제공하세요.

${historyContext ? `이전 대화 기록:\n${historyContext}\n` : ''}`

    const result = await model.generateContent([
      { text: systemPrompt },
      { text: `사용자: ${message}` },
    ])

    const response = result.response.text()

    return NextResponse.json({ response })
  } catch (error) {
    console.error('Chat Error:', error)
    return NextResponse.json(
      { error: '채팅 중 오류가 발생했습니다' },
      { status: 500 }
    )
  }
}
