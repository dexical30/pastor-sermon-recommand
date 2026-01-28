import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { mockPastors } from "@/shared/mock-data";

function PastorsPage() {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const filteredPastors = mockPastors.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">목사님 관리</h1>
        <p className="text-muted-foreground">등록된 목사님 목록</p>
      </div>

      <div className="flex items-center gap-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="목사님 검색..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">ID</TableHead>
              <TableHead className="w-16"></TableHead>
              <TableHead>이름</TableHead>
              <TableHead>설명</TableHead>
              <TableHead className="w-24">설교 수</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredPastors.map((pastor) => (
              <TableRow
                key={pastor.id}
                className="cursor-pointer"
                onClick={() =>
                  navigate({ to: "/sermons", search: { pastorId: pastor.id } })
                }
              >
                <TableCell>{pastor.id}</TableCell>
                <TableCell>
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>{pastor.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                </TableCell>
                <TableCell className="font-medium">{pastor.name}</TableCell>
                <TableCell className="text-muted-foreground">{pastor.description}</TableCell>
                <TableCell>{pastor.sermonCount}</TableCell>
              </TableRow>
            ))}
            {filteredPastors.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  목사님이 없습니다.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export const Route = createFileRoute("/pastors/")({
  component: PastorsPage,
});
