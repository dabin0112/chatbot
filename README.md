# 📰 뉴스 AI 챗봇

키워드로 뉴스를 검색하고, Google Gemini AI를 활용하여 뉴스를 요약하고 대화할 수 있는 웹 애플리케이션입니다.

## ✨ 기능

- **뉴스 검색**: 키워드를 입력하면 관련 뉴스 10개를 검색
- **AI 요약**: Google Gemini를 사용하여 검색된 뉴스를 자동 요약
- **뉴스 챗봇**: 검색된 뉴스를 기반으로 AI와 대화

## 🛠️ 기술 스택

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **AI**: Google Gemini API (gemini-1.5-flash)
- **News**: NewsAPI.org
- **Deployment**: Vercel

## 🚀 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경 변수 설정

`.env.example` 파일을 `.env.local`로 복사하고 API 키를 설정합니다:

```bash
cp .env.example .env.local
```

`.env.local` 파일을 열어 아래 값을 설정하세요:

```env
# Google Gemini API Key
# https://makersuite.google.com/app/apikey 에서 발급
GEMINI_API_KEY=your_gemini_api_key_here

# News API Key
# https://newsapi.org/ 에서 발급
NEWS_API_KEY=your_news_api_key_here
```

### 3. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 확인하세요.

## 📦 Vercel 배포

### 1. Vercel에 프로젝트 연결

1. [Vercel](https://vercel.com)에 로그인
2. "Add New Project" 클릭
3. GitHub 저장소 연결 또는 직접 배포

### 2. 환경 변수 설정 (중요!)

Vercel 대시보드에서 환경 변수를 설정해야 합니다:

1. 프로젝트 설정(Settings) → Environment Variables로 이동
2. 다음 환경 변수 추가:

| Name | Value |
|------|-------|
| `GEMINI_API_KEY` | Google Gemini API 키 |
| `NEWS_API_KEY` | NewsAPI.org API 키 |

3. "Save" 클릭
4. 프로젝트 재배포 (Deployments → Redeploy)

### 3. Vercel CLI로 배포 (선택사항)

```bash
# Vercel CLI 설치
npm i -g vercel

# 로그인
vercel login

# 배포
vercel

# 프로덕션 배포
vercel --prod
```

## 🔑 API 키 발급 방법

### Google Gemini API

1. [Google AI Studio](https://makersuite.google.com/app/apikey)에 접속
2. Google 계정으로 로그인
3. "Create API Key" 클릭
4. 생성된 API 키 복사

### NewsAPI

1. [NewsAPI.org](https://newsapi.org/)에 접속
2. "Get API Key" 클릭하여 회원가입
3. 이메일 인증 후 대시보드에서 API 키 확인

> ⚠️ **주의**: NewsAPI 무료 플랜은 개발 환경에서만 사용 가능합니다. 프로덕션 배포 시 유료 플랜이 필요할 수 있습니다.

## 📁 프로젝트 구조

```
├── app/
│   ├── api/
│   │   ├── news/        # 뉴스 검색 API
│   │   │   └── route.ts
│   │   ├── summarize/   # 뉴스 요약 API
│   │   │   └── route.ts
│   │   └── chat/        # 챗봇 API
│   │       └── route.ts
│   ├── globals.css      # 전역 스타일
│   ├── layout.tsx       # 레이아웃
│   └── page.tsx         # 메인 페이지
├── .env.example         # 환경 변수 예제
├── .gitignore
├── next.config.js
├── package.json
├── tailwind.config.js
└── tsconfig.json
```

## 🔒 보안

- API 키는 절대 클라이언트 코드에 노출되지 않습니다
- 모든 API 호출은 서버 사이드에서 처리됩니다
- 환경 변수는 Vercel에서 암호화되어 관리됩니다

## 📝 라이선스

MIT License
