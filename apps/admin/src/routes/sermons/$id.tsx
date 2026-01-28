import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Check, Pencil, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  mockSermons,
  mockTimeline,
  mockChunks,
  mockSummaries,
  type SermonTimeline,
} from "@/shared/mock-data";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function SermonDetailPage() {
  const { id } = Route.useParams();
  const sermon = mockSermons.find((s) => s.id === Number(id));
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [timeline, setTimeline] = useState<SermonTimeline[]>(mockTimeline);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState("");

  if (!sermon) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <p className="text-muted-foreground">설교를 찾을 수 없습니다.</p>
        <Button variant="outline" asChild>
          <Link to="/sermons" search={{ pastorId: undefined }}>목록으로 돌아가기</Link>
        </Button>
      </div>
    );
  }

  const handleChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMessage: ChatMessage = { role: "user", content: chatInput };
    const assistantMessage: ChatMessage = {
      role: "assistant",
      content: `"${chatInput}"에 대한 답변입니다.\n\n이 설교에서 관련 내용을 찾았습니다: "${mockChunks[0]?.text ?? ""}"`,
    };

    setChatMessages((prev) => [...prev, userMessage, assistantMessage]);
    setChatInput("");
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge variant="default">완료</Badge>;
      case "processing":
        return <Badge variant="secondary">처리중</Badge>;
      case "pending":
        return <Badge variant="outline">대기</Badge>;
      case "failed":
        return <Badge variant="destructive">실패</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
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
            {sermon.pastorName} &middot; {sermon.createdAt}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>설교 정보</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-sm text-muted-foreground">목사님</p>
              <p className="font-medium">{sermon.pastorName}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">YouTube</p>
              <p className="truncate text-sm text-primary">{sermon.youtubeUrl}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">상태</p>
              <div className="mt-1">{statusBadge(sermon.status)}</div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">등록일</p>
              <p className="font-medium">{sermon.createdAt}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="timeline">
        <TabsList>
          <TabsTrigger value="timeline">타임라인</TabsTrigger>
          <TabsTrigger value="chunks">청크</TabsTrigger>
          <TabsTrigger value="summary">요약</TabsTrigger>
          <TabsTrigger value="chat">채팅</TabsTrigger>
        </TabsList>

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
                      <TableRow key={t.id}>
                        <TableCell className="font-mono text-sm">
                          {formatTime(t.startAt)}
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          {formatTime(t.endAt)}
                        </TableCell>
                        <TableCell>
                          {editingId === t.id ? (
                            <Input
                              value={editingText}
                              onChange={(e) => setEditingText(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  setTimeline((prev) =>
                                    prev.map((item) =>
                                      item.id === t.id ? { ...item, text: editingText } : item,
                                    ),
                                  );
                                  setEditingId(null);
                                  toast.success("타임라인 텍스트가 수정되었습니다.");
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
                          {editingId === t.id ? (
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setTimeline((prev) =>
                                    prev.map((item) =>
                                      item.id === t.id ? { ...item, text: editingText } : item,
                                    ),
                                  );
                                  setEditingId(null);
                                  toast.success("타임라인 텍스트가 수정되었습니다.");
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
                                setEditingId(t.id);
                                setEditingText(t.text);
                              }}
                            >
                              <Pencil className="h-4 w-4 text-muted-foreground" />
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="chunks" className="mt-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {mockChunks.map((chunk) => (
              <Card key={chunk.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{chunk.topic}</CardTitle>
                    <Badge variant="outline">중요도: {chunk.importance}</Badge>
                  </div>
                  <CardDescription>{chunk.summary}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="mb-3 text-sm">{chunk.text}</p>
                  <div className="flex flex-wrap gap-1">
                    {chunk.keywords.map((kw) => (
                      <Badge key={kw} variant="secondary" className="text-xs">
                        {kw}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="summary" className="mt-4">
          <div className="space-y-4">
            {mockSummaries.map((summary) => (
              <Card key={summary.id}>
                <CardHeader>
                  <CardTitle className="text-base">
                    {summary.type === "overall" ? "전체 요약" : "섹션 요약"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed">{summary.content}</p>
                </CardContent>
              </Card>
            ))}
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
                        <p className="whitespace-pre-wrap text-sm">{msg.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
              <Separator />
              <form onSubmit={handleChat} className="flex items-center gap-2 p-4">
                <Input
                  placeholder="질문을 입력하세요..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1"
                />
                <Button type="submit" size="icon">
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
