import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { sermonAskMutationOptions } from "@/features/sermon/react-query/mutation";
import {
  sermonChunksQueryOptions,
  sermonDetailQueryOptions,
  sermonSummaryQueryOptions,
  sermonTimelineQueryOptions,
  type ChunkListItem,
} from "@/features/sermon/react-query/query";
import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Check, Pencil, Send, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const formatMs = (milliseconds: number): string => {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
};

const formatUnknown = (value: unknown): string => {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  return JSON.stringify(value);
};

const formatKeywords = (value: unknown): string[] => {
  if (!value) return [];
  if (Array.isArray(value)) return value.map((item) => String(item));
  return [formatUnknown(value)];
};

function SermonDetailPage() {
  const { id } = Route.useParams();
  const {
    data: sermon,
    isLoading,
    error,
  } = useQuery(sermonDetailQueryOptions(id));
  const { data: timelineData } = useQuery(sermonTimelineQueryOptions(id));
  const { data: summaryData } = useQuery(sermonSummaryQueryOptions(id));
  const { data: chunkData } = useQuery(sermonChunksQueryOptions(id));
  const { mutateAsync: askSermon, isPending: isAsking } = useMutation(
    sermonAskMutationOptions
  );

  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [timeline, setTimeline] = useState(timelineData?.items ?? []);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState("");

  useEffect(() => {
    if (timelineData?.items) {
      setTimeline(timelineData.items);
    }
  }, [timelineData?.items]);

  const chunks = useMemo(() => chunkData?.chunks ?? [], [chunkData?.chunks]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <p className="text-muted-foreground">설교 정보를 불러오는 중...</p>
      </div>
    );
  }

  if (error || !sermon) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <p className="text-muted-foreground">설교를 찾을 수 없습니다.</p>
        <Button variant="outline" asChild>
          <Link to="/sermons" search={{ pastorId: undefined }}>
            목록으로 돌아가기
          </Link>
        </Button>
      </div>
    );
  }

  const handleChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const question = chatInput.trim();
    const userMessage: ChatMessage = { role: "user", content: question };
    setChatMessages((prev) => [...prev, userMessage]);
    setChatInput("");

    try {
      const result = await askSermon({ id, question });
      const sourcesText = result?.sources?.length
        ? `\n\n출처:\n${result.sources
            .map(
              (source) =>
                `- ${source.sermonTitle ?? "설교"} (${formatMs(source.start)}~${formatMs(
                  source.end
                )})`
            )
            .join("\n")}`
        : "";

      const assistantMessage: ChatMessage = {
        role: "assistant",
        content: `${result?.answer ?? "답변을 불러오지 못했습니다."}${sourcesText}`,
      };
      setChatMessages((prev) => [...prev, assistantMessage]);
    } catch {
      toast.error("답변을 불러오지 못했습니다.");
    }
  };

  const renderChunkSummary = (chunk: ChunkListItem) =>
    formatUnknown(chunk.summary) || "요약이 없습니다.";

  const renderChunkTopic = (chunk: ChunkListItem) =>
    formatUnknown(chunk.topic) || "주제 없음";

  const renderChunkKeywords = (chunk: ChunkListItem) => {
    const keywords = formatKeywords(chunk.keywords);
    return keywords.length > 0 ? keywords : ["-"];
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/sermons" search={{ pastorId: undefined }}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{sermon.title}</h1>
          <p className="text-muted-foreground">
            {sermon.pastor?.name ?? "목사님"}
          </p>
        </div>
      </div>

      <Tabs defaultValue="info">
        <TabsList>
          <TabsTrigger value="info">설교정보</TabsTrigger>
          <TabsTrigger value="timeline">타임라인</TabsTrigger>
          <TabsTrigger value="chunks">청크</TabsTrigger>
          <TabsTrigger value="summary">요약</TabsTrigger>
          <TabsTrigger value="chat">채팅</TabsTrigger>
        </TabsList>

        <TabsContent value="info" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>설교 정보</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">목사님</p>
                  <p className="font-medium">{sermon.pastor?.name ?? "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">YouTube</p>
                  <p className="truncate text-sm text-primary">
                    <Link to={sermon.youtubeUrl ?? ""} target="_blank">
                      {sermon.youtubeUrl ?? "-"}
                    </Link>
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">설명</p>
                  <p className="font-medium">{sermon.description ?? "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">청크</p>
                  <p className="font-medium">{chunks.length}개</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="timeline" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>타임라인</CardTitle>
              <CardDescription>Whisper로 생성된 음성 인식 결과</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-24">시작</TableHead>
                      <TableHead className="w-24">종료</TableHead>
                      <TableHead>텍스트</TableHead>
                      <TableHead className="w-24">작업</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {timeline.map((t) => (
                      <TableRow key={t.startAt}>
                        <TableCell className="font-mono text-sm">
                          {formatMs(t.startAt)}
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          {formatMs(t.endAt)}
                        </TableCell>
                        <TableCell>
                          {editingId === t.startAt ? (
                            <Input
                              value={editingText}
                              onChange={(e) => setEditingText(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  setTimeline((prev) =>
                                    prev.map((item) =>
                                      item.startAt === t.startAt
                                        ? { ...item, text: editingText }
                                        : item
                                    )
                                  );
                                  setEditingId(null);
                                  toast.success(
                                    "타임라인 텍스트가 수정되었습니다."
                                  );
                                }
                                if (e.key === "Escape") {
                                  setEditingId(null);
                                }
                              }}
                              autoFocus
                            />
                          ) : (
                            t.text
                          )}
                        </TableCell>
                        <TableCell>
                          {editingId === t.startAt ? (
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setTimeline((prev) =>
                                    prev.map((item) =>
                                      item.startAt === t.startAt
                                        ? { ...item, text: editingText }
                                        : item
                                    )
                                  );
                                  setEditingId(null);
                                  toast.success(
                                    "타임라인 텍스트가 수정되었습니다."
                                  );
                                }}
                              >
                                <Check className="h-4 w-4 text-green-600" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setEditingId(null)}
                              >
                                <X className="h-4 w-4 text-muted-foreground" />
                              </Button>
                            </div>
                          ) : (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setEditingId(t.startAt);
                                setEditingText(t.text);
                              }}
                            >
                              <Pencil className="h-4 w-4 text-muted-foreground" />
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                    {timeline.length === 0 && (
                      <TableRow>
                        <TableCell
                          colSpan={4}
                          className="text-center text-muted-foreground"
                        >
                          타임라인 데이터가 없습니다.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="chunks" className="mt-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {chunks.map((chunk) => (
              <Card key={chunk.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">
                      {renderChunkTopic(chunk)}
                    </CardTitle>
                    <Badge variant="outline">
                      중요도: {formatUnknown(chunk.importance) || "-"}
                    </Badge>
                  </div>
                  <CardDescription>{renderChunkSummary(chunk)}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="mb-3 text-sm">{chunk.text}</p>
                  <div className="flex flex-wrap gap-1">
                    {renderChunkKeywords(chunk).map((kw) => (
                      <Badge key={kw} variant="secondary" className="text-xs">
                        {kw}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
            {chunks.length === 0 && (
              <Card>
                <CardContent className="pt-6 text-center text-muted-foreground">
                  청크 데이터가 없습니다.
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="summary" className="mt-4">
          <div className="space-y-4">
            {(summaryData?.items ?? []).map((summary) => (
              <Card key={summary.id}>
                <CardHeader>
                  <CardTitle className="text-base">
                    {summary.summaryType}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed">{summary.summary}</p>
                </CardContent>
              </Card>
            ))}
            {(summaryData?.items?.length ?? 0) === 0 && (
              <Card>
                <CardContent className="pt-6 text-center text-muted-foreground">
                  요약 데이터가 없습니다.
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="chat" className="mt-4">
          <Card className="flex h-[500px] flex-col">
            <CardHeader>
              <CardTitle>설교 채팅</CardTitle>
              <CardDescription>이 설교에 대해 질문해보세요</CardDescription>
            </CardHeader>
            <Separator />
            <CardContent className="flex flex-1 flex-col p-0">
              <ScrollArea className="flex-1 p-4">
                {chatMessages.length === 0 && (
                  <div className="flex h-full items-center justify-center py-20 text-center text-muted-foreground">
                    설교에 대해 질문을 입력해보세요.
                  </div>
                )}
                <div className="space-y-4">
                  {chatMessages.map((msg, i) => (
                    <div
                      key={i}
                      className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-lg px-4 py-2 ${
                          msg.role === "user"
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted"
                        }`}
                      >
                        <p className="whitespace-pre-wrap text-sm">
                          {msg.content}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
              <Separator />
              <form
                onSubmit={handleChat}
                className="flex items-center gap-2 p-4"
              >
                <Input
                  placeholder="질문을 입력하세요..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1"
                  disabled={isAsking}
                />
                <Button type="submit" size="icon" disabled={isAsking}>
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export const Route = createFileRoute("/sermons/$id")({
  component: SermonDetailPage,
});
