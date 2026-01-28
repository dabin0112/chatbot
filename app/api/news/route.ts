import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const keyword = searchParams.get('keyword')

  if (!keyword) {
    return NextResponse.json(
      { error: '키워드를 입력해주세요' },
      { status: 400 }
    )
  }

  const apiKey = process.env.NEWS_API_KEY

  if (!apiKey) {
    return NextResponse.json(
      { error: 'NEWS_API_KEY가 설정되지 않았습니다' },
      { status: 500 }
    )
  }

  try {
    // NewsAPI.org를 사용하여 뉴스 검색
    const response = await fetch(
      `https://newsapi.org/v2/everything?q=${encodeURIComponent(keyword)}&pageSize=10&sortBy=publishedAt&language=ko`,
      {
        headers: {
          'X-Api-Key': apiKey,
        },
      }
    )

    if (!response.ok) {
      // 한국어 뉴스가 없으면 영어로 재시도
      const fallbackResponse = await fetch(
        `https://newsapi.org/v2/everything?q=${encodeURIComponent(keyword)}&pageSize=10&sortBy=publishedAt`,
        {
          headers: {
            'X-Api-Key': apiKey,
          },
        }
      )

      if (!fallbackResponse.ok) {
        throw new Error('뉴스를 가져오는데 실패했습니다')
      }

      const fallbackData = await fallbackResponse.json()
      return NextResponse.json({
        articles: fallbackData.articles.map((article: any) => ({
          title: article.title,
          description: article.description,
          url: article.url,
          source: article.source.name,
          publishedAt: article.publishedAt,
          content: article.content,
          urlToImage: article.urlToImage,
        })),
      })
    }

    const data = await response.json()

    return NextResponse.json({
      articles: data.articles.map((article: any) => ({
        title: article.title,
        description: article.description,
        url: article.url,
        source: article.source.name,
        publishedAt: article.publishedAt,
        content: article.content,
        urlToImage: article.urlToImage,
      })),
    })
  } catch (error) {
    console.error('News API Error:', error)
    return NextResponse.json(
      { error: '뉴스를 가져오는 중 오류가 발생했습니다' },
      { status: 500 }
    )
  }
}
