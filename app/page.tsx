'use client'

import { useState } from 'react'
import ReactMarkdown from 'react-markdown'

interface Article {
  title: string
  description: string
  url: string
  source: string
  publishedAt: string
  content: string
  urlToImage: string
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export default function Home() {
  const [keyword, setKeyword] = useState('')
  const [articles, setArticles] = useState<Article[]>([])
  const [summary, setSummary] = useState('')
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatInput, setChatInput] = useState('')
  const [isLoadingNews, setIsLoadingNews] = useState(false)
  const [isLoadingSummary, setIsLoadingSummary] = useState(false)
  const [isLoadingChat, setIsLoadingChat] = useState(false)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState<'news' | 'summary' | 'chat'>('news')

  const searchNews = async () => {
    if (!keyword.trim()) {
      setError('키워드를 입력해주세요')
      return
    }

    setIsLoadingNews(true)
    setError('')
    setSummary('')
    setChatMessages([])

    try {
      const response = await fetch(`/api/news?keyword=${encodeURIComponent(keyword)}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || '뉴스를 가져오는데 실패했습니다')
      }

      setArticles(data.articles)
      if (data.articles.length === 0) {
        setError('검색 결과가 없습니다. 다른 키워드로 시도해보세요.')
      }
    } catch (err: any) {
      setError(err.message)
      setArticles([])
    } finally {
      setIsLoadingNews(false)
    }
  }

  const summarizeNews = async () => {
    if (articles.length === 0) {
      setError('먼저 뉴스를 검색해주세요')
      return
    }

    setIsLoadingSummary(true)
    setError('')

    try {
      const response = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ articles }),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || '요약에 실패했습니다')
      }

      setSummary(data.summary)
      setActiveTab('summary')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsLoadingSummary(false)
    }
  }

  const sendChat = async () => {
    if (!chatInput.trim()) return

    const userMessage = chatInput.trim()
    setChatInput('')
    setChatMessages((prev) => [...prev, { role: 'user', content: userMessage }])
    setIsLoadingChat(true)
    setError('')

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          articles,
          chatHistory: chatMessages,
        }),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || '채팅에 실패했습니다')
      }

      setChatMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.response },
      ])
    } catch (err: any) {
      setError(err.message)
      setChatMessages((prev) => [
        ...prev,
        { role: 'assistant', content: '죄송합니다. 오류가 발생했습니다.' },
      ])
    } finally {
      setIsLoadingChat(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent, action: () => void) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      action()
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-slate-800">
            📰 뉴스 AI 챗봇
          </h1>
          <p className="mt-2 text-slate-600">
            키워드로 뉴스를 검색하고, AI와 대화하세요
          </p>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Search Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex gap-4">
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyPress={(e) => handleKeyPress(e, searchNews)}
              placeholder="검색할 키워드를 입력하세요 (예: AI, 경제, 스포츠)"
              className="flex-1 px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
            />
            <button
              onClick={searchNews}
              disabled={isLoadingNews}
              className="px-8 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition font-medium"
            >
              {isLoadingNews ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  검색 중...
                </span>
              ) : (
                '🔍 검색'
              )}
            </button>
          </div>

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
              {error}
            </div>
          )}
        </div>

        {articles.length > 0 && (
          <>
            {/* Tab Navigation */}
            <div className="flex gap-2 mb-6">
              <button
                onClick={() => setActiveTab('news')}
                className={`px-6 py-3 rounded-xl font-medium transition ${
                  activeTab === 'news'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-100'
                }`}
              >
                📰 뉴스 목록 ({articles.length})
              </button>
              <button
                onClick={() => {
                  setActiveTab('summary')
                  if (!summary) summarizeNews()
                }}
                disabled={isLoadingSummary}
                className={`px-6 py-3 rounded-xl font-medium transition ${
                  activeTab === 'summary'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-100'
                } disabled:opacity-50`}
              >
                {isLoadingSummary ? '요약 중...' : '📝 AI 요약'}
              </button>
              <button
                onClick={() => setActiveTab('chat')}
                className={`px-6 py-3 rounded-xl font-medium transition ${
                  activeTab === 'chat'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-100'
                }`}
              >
                💬 뉴스 챗봇
              </button>
            </div>

            {/* News List Tab */}
            {activeTab === 'news' && (
              <div className="grid gap-4">
                {articles.map((article, index) => (
                  <article
                    key={index}
                    className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition"
                  >
                    <div className="flex gap-6">
                      {article.urlToImage && (
                        <img
                          src={article.urlToImage}
                          alt={article.title}
                          className="w-48 h-32 object-cover rounded-xl flex-shrink-0"
                          onError={(e) => {
                            ;(e.target as HTMLImageElement).style.display = 'none'
                          }}
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                            {article.source}
                          </span>
                          <span className="text-slate-500 text-sm">
                            {formatDate(article.publishedAt)}
                          </span>
                        </div>
                        <h2 className="text-xl font-bold text-slate-800 mb-2 line-clamp-2">
                          {article.title}
                        </h2>
                        <p className="text-slate-600 line-clamp-2 mb-4">
                          {article.description}
                        </p>
                        <a
                          href={article.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium"
                        >
                          기사 원문 보기
                          <svg
                            className="w-4 h-4 ml-1"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                            />
                          </svg>
                        </a>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Summary Tab */}
            {activeTab === 'summary' && (
              <div className="bg-white rounded-2xl shadow-lg p-8">
                {isLoadingSummary ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <svg
                      className="animate-spin h-12 w-12 text-blue-600 mb-4"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    <p className="text-slate-600">AI가 뉴스를 요약하고 있습니다...</p>
                  </div>
                ) : summary ? (
                  <div className="prose max-w-none">
                    <ReactMarkdown>{summary}</ReactMarkdown>
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-500">
                    <p>요약 버튼을 클릭하여 AI 요약을 생성하세요</p>
                  </div>
                )}
              </div>
            )}

            {/* Chat Tab */}
            {activeTab === 'chat' && (
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                {/* Chat Messages */}
                <div className="h-[500px] overflow-y-auto p-6 space-y-4">
                  {chatMessages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-slate-500">
                      <div className="text-6xl mb-4">🤖</div>
                      <p className="text-lg font-medium mb-2">
                        뉴스 AI 챗봇에 오신 것을 환영합니다!
                      </p>
                      <p className="text-sm text-center">
                        검색된 뉴스에 대해 궁금한 점을 물어보세요.
                        <br />
                        예: "이 뉴스들의 공통점은 뭐야?" 또는 "첫 번째 뉴스 더 자세히
                        설명해줘"
                      </p>
                    </div>
                  ) : (
                    chatMessages.map((msg, index) => (
                      <div
                        key={index}
                        className={`flex ${
                          msg.role === 'user' ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        <div
                          className={`max-w-[80%] rounded-2xl px-5 py-3 ${
                            msg.role === 'user'
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 text-slate-800'
                          }`}
                        >
                          {msg.role === 'assistant' ? (
                            <div className="prose prose-sm max-w-none prose-p:my-1">
                              <ReactMarkdown>{msg.content}</ReactMarkdown>
                            </div>
                          ) : (
                            <p>{msg.content}</p>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                  {isLoadingChat && (
                    <div className="flex justify-start">
                      <div className="bg-slate-100 rounded-2xl px-5 py-3">
                        <div className="flex gap-1">
                          <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" />
                          <span
                            className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
                            style={{ animationDelay: '0.1s' }}
                          />
                          <span
                            className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
                            style={{ animationDelay: '0.2s' }}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Chat Input */}
                <div className="border-t border-slate-200 p-4">
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyPress={(e) => handleKeyPress(e, sendChat)}
                      placeholder="뉴스에 대해 질문하세요..."
                      disabled={isLoadingChat}
                      className="flex-1 px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition disabled:bg-slate-100"
                    />
                    <button
                      onClick={sendChat}
                      disabled={isLoadingChat || !chatInput.trim()}
                      className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition font-medium"
                    >
                      전송
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* Empty State */}
        {articles.length === 0 && !isLoadingNews && !error && (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">🔍</div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">
              뉴스를 검색해보세요
            </h2>
            <p className="text-slate-600">
              관심있는 키워드를 입력하면 관련 뉴스를 찾아드립니다
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="mt-auto py-8 text-center text-slate-500 text-sm">
        <p>Powered by Google Gemini AI & NewsAPI</p>
      </footer>
    </main>
  )
}
