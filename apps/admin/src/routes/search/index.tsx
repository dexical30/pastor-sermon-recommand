import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Search as SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { mockSearchResults, mockPastors, type SearchResult } from "@/shared/mock-data";

function SearchPage() {
  const [query, setQuery] = useState("");
  const [topK, setTopK] = useState("5");
  const [pastorFilter, setPastorFilter] = useState("all");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searched, setSearched] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    // Mock search: filter and limit results
    let filtered = mockSearchResults;
    if (pastorFilter !== "all") {
      const pastor = mockPastors.find((p) => p.id === Number(pastorFilter));
      if (pastor) {
        filtered = filtered.filter((r) => r.pastorName === pastor.name);
      }
    }
    setResults(filtered.slice(0, Number(topK)));
    setSearched(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">채팅 테스트</h1>
        <p className="text-muted-foreground">시맨틱 검색을 테스트합니다</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>검색</CardTitle>
          <CardDescription>설교 내용을 검색하세요</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="search-query">검색어</Label>
              <Input
                id="search-query"
                placeholder="예: 믿음이란 무엇인가?"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="flex gap-4">
              <div className="space-y-2">
                <Label>Top-K</Label>
                <Select value={topK} onValueChange={setTopK}>
                  <SelectTrigger className="w-24">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3">3</SelectItem>
                    <SelectItem value="5">5</SelectItem>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>목사님 필터</Label>
                <Select value={pastorFilter} onValueChange={setPastorFilter}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">전체</SelectItem>
                    {mockPastors.map((p) => (
                      <SelectItem key={p.id} value={String(p.id)}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button type="submit">
              <SearchIcon className="mr-2 h-4 w-4" />
              검색
            </Button>
          </form>
        </CardContent>
      </Card>

      {searched && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">
            검색 결과 ({results.length}건)
          </h2>
          {results.length === 0 ? (
            <p className="text-muted-foreground">검색 결과가 없습니다.</p>
          ) : (
            results.map((result) => (
              <Card key={result.id}>
                <CardContent className="pt-6">
                  <div className="mb-2 flex items-center gap-2">
                    <Badge variant="secondary">{result.pastorName}</Badge>
                    <span className="text-sm text-muted-foreground">
                      {result.sermonTitle}
                    </span>
                    <Badge variant="outline" className="ml-auto">
                      유사도: {(result.similarity * 100).toFixed(1)}%
                    </Badge>
                  </div>
                  <p className="text-sm leading-relaxed">{result.text}</p>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export const Route = createFileRoute("/search/")({
  component: SearchPage,
});
