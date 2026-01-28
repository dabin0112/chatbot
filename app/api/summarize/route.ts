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
    const { articles } = await request.json()

    if (!articles || !Array.isArray(articles) || articles.length === 0) {
      return NextResponse.json(
        { error: '요약할 뉴스가 없습니다' },
        { status: 400 }
      )
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

    // 각 뉴스 기사의 내용을 정리
    const newsContent = articles
      .map(
        (article: any, index: number) =>
          `[뉴스 ${index + 1}] ${article.title}\n출처: ${article.source}\n내용: ${article.description || article.content || '내용 없음'}`
      )
      .join('\n\n')

    const prompt = `다음은 검색된 뉴스 기사들입니다. 각 뉴스를 한국어로 간결하게 요약해주세요. 
각 뉴스마다 2-3문장으로 핵심 내용을 요약하고, 마지막에 전체 뉴스의 공통 주제나 트렌드가 있다면 언급해주세요.

${newsContent}

형식:
📰 뉴스 1: [제목]
- 요약 내용

📰 뉴스 2: [제목]
- 요약 내용

...

📊 전체 요약:
- 공통 주제/트렌드`

    const result = await model.generateContent(prompt)
    const summary = result.response.text()

    return NextResponse.json({ summary })
  } catch (error) {
    console.error('Summarize Error:', error)
    return NextResponse.json(
      { error: '요약 중 오류가 발생했습니다' },
      { status: 500 }
    )
  }
}
