import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const hotKeywordsByCountry = [
  { country: "한국", keywords: ["총선", "K-반도체", "AI 교육"], sentiment: "+14%" },
  { country: "중국", keywords: ["신에너지차", "소비진작", "AI 칩"], sentiment: "+9%" },
  { country: "일본", keywords: ["엔화", "관광 회복", "반도체"], sentiment: "+7%" },
  { country: "미국", keywords: ["금리", "대선", "생성형 AI"], sentiment: "+18%" },
  { country: "영국", keywords: ["인플레이션", "총선", "녹색산업"], sentiment: "+6%" },
  { country: "유럽", keywords: ["ECB", "에너지", "방산"], sentiment: "+11%" },
];

const latestNews = [
  {
    region: "미국",
    title: "연준 발언 이후 기술주 반등, AI 관련 검색량 급증",
    source: "Global Finance Times",
    time: "10분 전",
  },
  {
    region: "한국",
    title: "K-반도체 투자 확대 발표... 산업 키워드 관심 집중",
    source: "서울 이코노미",
    time: "22분 전",
  },
  {
    region: "일본",
    title: "관광 수요 회복으로 소비 키워드 트래픽 증가",
    source: "Tokyo Business Daily",
    time: "35분 전",
  },
  {
    region: "유럽",
    title: "에너지 전환 정책 발표 후 친환경 키워드 확산",
    source: "EU Market Watch",
    time: "51분 전",
  },
];

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 px-4 py-8 md:px-8">
      <section className="grid gap-4 md:grid-cols-4">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardDescription className="flex items-center gap-2">
              🌐
              Keyword Metrix Overview
            </CardDescription>
            <CardTitle className="text-2xl">글로벌 키워드 대시보드</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-sm">
            한국, 중국, 일본, 미국, 영국, 유럽 기준의 최신 키워드 반응과 뉴스를 한눈에
            확인합니다.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>오늘의 급상승 키워드</CardDescription>
            <CardTitle className="flex items-center gap-2 text-2xl">
              🔥
              124개
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>실시간 뉴스 수집량</CardDescription>
            <CardTitle className="flex items-center gap-2 text-2xl">
              📰
              2,831건
            </CardTitle>
          </CardHeader>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">국가별 핫 키워드</CardTitle>
            <CardDescription>각 국가에서 반응이 높은 키워드를 보여줍니다.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {hotKeywordsByCountry.map((item) => (
              <div
                key={item.country}
                className="flex flex-col gap-3 rounded-lg border border-border p-4 md:flex-row md:items-center md:justify-between"
              >
                <div className="space-y-2">
                  <h3 className="font-semibold">{item.country}</h3>
                  <div className="flex flex-wrap gap-2">
                    {item.keywords.map((keyword) => (
                      <Badge key={keyword} variant="secondary">
                        #{keyword}
                      </Badge>
                    ))}
                  </div>
                </div>
                <Badge className="w-fit" variant="outline">
                  📈 {item.sentiment}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">최신 뉴스</CardTitle>
            <CardDescription>키워드 급등에 영향을 준 주요 뉴스입니다.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {latestNews.map((news) => (
              <article key={news.title} className="space-y-1 rounded-lg border border-border p-3">
                <div className="flex items-center justify-between text-xs">
                  <Badge variant="outline">{news.region}</Badge>
                  <span className="text-muted-foreground">{news.time}</span>
                </div>
                <h3 className="text-sm font-medium leading-snug">{news.title}</h3>
                <p className="text-muted-foreground text-xs">{news.source}</p>
              </article>
            ))}
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
