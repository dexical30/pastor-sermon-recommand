import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Search as SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMutation, useQuery } from "@tanstack/react-query";
import type { ChunkDto } from "@packages/api/types.gen";
import { sermonControllerFindOne } from "@packages/api/sdk.gen";
import { searchSermonMutationOptions } from "@/features/search/react-query/mutation";
import { pastorListQueryOptions } from "@/features/pastor/react-query/query";
import type { SermonWithPastor } from "@/features/sermon/react-query/query";
import { toast } from "sonner";

interface SearchResultItem extends ChunkDto {
  pastorName?: string;
  similarity: number;
}

function SearchPage() {
  const [query, setQuery] = useState("");
  const [topK, setTopK] = useState("5");
  const [pastorFilter, setPastorFilter] = useState("all");
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [searched, setSearched] = useState(false);

  const { data: pastors } = useQuery(pastorListQueryOptions);
  const { mutateAsync: searchSermons, isPending } = useMutation(
    searchSermonMutationOptions
  );

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    try {
      const response = await searchSermons({
        query,
        limit: Number(topK),
      });

      const chunks = response?.chunks ?? [];
      const sermonIds = Array.from(
        new Set(
          chunks
            .map((chunk) => chunk.sermonId)
            .filter((id): id is number => typeof id === "number")
        )
      );

      const sermons = await Promise.allSettled(
        sermonIds.map(async (sermonId) => {
          const { data } = await sermonControllerFindOne({
            path: { id: Number(sermonId) },
          });
          return [sermonId, data as SermonWithPastor | undefined] as const;
        })
      );

      const sermonMap = new Map(
        sermons
          .filter((result) => result.status === "fulfilled")
          .map((result) => result.value)
      );
      const selectedPastorId =
        pastorFilter === "all" ? undefined : Number(pastorFilter);

      const filtered = chunks.filter((chunk) => {
        if (!selectedPastorId) return true;
        const sermon = sermonMap.get(chunk.sermonId ?? -1);
        return sermon?.pastor?.id === selectedPastorId;
      });

      const mappedResults = filtered.map((chunk) => {
        const sermon = sermonMap.get(chunk.sermonId ?? -1);
        const distance = chunk.distance ?? 1;
        const similarity = 1 / (1 + Math.max(0, distance));
        return {
          ...chunk,
          pastorName: sermon?.pastor?.name ?? "-",
          similarity,
          sermonTitle: chunk.sermonTitle ?? sermon?.title,
        } as SearchResultItem;
      });

      setResults(mappedResults);
      setSearched(true);
    } catch {
      toast.error("검색에 실패했습니다.");
    }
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
                    {pastors && 'items' in pastors && pastors.items?.map((p: { id: number; name: string }) => (
                      <SelectItem key={p.id} value={String(p.id)}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button type="submit" disabled={isPending}>
              <SearchIcon className="mr-2 h-4 w-4" />
              {isPending ? "검색 중..." : "검색"}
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
                    <Badge variant="secondary">{result.pastorName ?? "-"}</Badge>
                    <span className="text-sm text-muted-foreground">
                      {result.sermonTitle ?? "설교"}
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
