// --- Types ---
export interface Pastor {
  id: number;
  name: string;
  thumbnail: string;
  description: string;
  sermonCount: number;
}

export interface Sermon {
  id: number;
  title: string;
  pastorId: number;
  pastorName: string;
  youtubeUrl: string;
  status: "pending" | "processing" | "completed" | "failed";
  createdAt: string;
}

export interface SermonTimeline {
  id: number;
  startAt: number;
  endAt: number;
  text: string;
}

export interface SermonChunk {
  id: number;
  text: string;
  summary: string;
  topic: string;
  keywords: string[];
  importance: number;
}

export interface SermonSummary {
  id: number;
  type: "overall" | "section";
  content: string;
}

export interface User {
  id: number;
  username: string;
  nickname?: string;
  createdAt: string;
}

export interface SearchResult {
  id: number;
  text: string;
  sermonTitle: string;
  pastorName: string;
  similarity: number;
}

// --- Mock Data ---
export const mockPastors: Pastor[] = [
  {
    id: 1,
    name: "김성현 목사",
    thumbnail: "",
    description: "사랑의교회 담임목사",
    sermonCount: 24,
  },
  {
    id: 2,
    name: "이찬수 목사",
    thumbnail: "",
    description: "분당우리교회 담임목사",
    sermonCount: 18,
  },
  {
    id: 3,
    name: "박영선 목사",
    thumbnail: "",
    description: "남포교회 원로목사",
    sermonCount: 32,
  },
  {
    id: 4,
    name: "조정민 목사",
    thumbnail: "",
    description: "베이직교회 담임목사",
    sermonCount: 15,
  },
  {
    id: 5,
    name: "하용조 목사",
    thumbnail: "",
    description: "온누리교회 원로목사",
    sermonCount: 42,
  },
];

export const mockSermons: Sermon[] = [
  {
    id: 1,
    title: "믿음의 여정",
    pastorId: 1,
    pastorName: "김성현 목사",
    youtubeUrl: "https://youtube.com/watch?v=abc123",
    status: "completed",
    createdAt: "2024-01-15",
  },
  {
    id: 2,
    title: "사랑의 능력",
    pastorId: 1,
    pastorName: "김성현 목사",
    youtubeUrl: "https://youtube.com/watch?v=def456",
    status: "completed",
    createdAt: "2024-01-22",
  },
  {
    id: 3,
    title: "소망의 빛",
    pastorId: 2,
    pastorName: "이찬수 목사",
    youtubeUrl: "https://youtube.com/watch?v=ghi789",
    status: "processing",
    createdAt: "2024-02-01",
  },
  {
    id: 4,
    title: "은혜의 강물",
    pastorId: 2,
    pastorName: "이찬수 목사",
    youtubeUrl: "https://youtube.com/watch?v=jkl012",
    status: "completed",
    createdAt: "2024-02-10",
  },
  {
    id: 5,
    title: "십자가의 도",
    pastorId: 3,
    pastorName: "박영선 목사",
    youtubeUrl: "https://youtube.com/watch?v=mno345",
    status: "completed",
    createdAt: "2024-02-15",
  },
  {
    id: 6,
    title: "부활의 아침",
    pastorId: 3,
    pastorName: "박영선 목사",
    youtubeUrl: "https://youtube.com/watch?v=pqr678",
    status: "failed",
    createdAt: "2024-02-20",
  },
  {
    id: 7,
    title: "성령의 열매",
    pastorId: 4,
    pastorName: "조정민 목사",
    youtubeUrl: "https://youtube.com/watch?v=stu901",
    status: "completed",
    createdAt: "2024-03-01",
  },
  {
    id: 8,
    title: "기도의 능력",
    pastorId: 4,
    pastorName: "조정민 목사",
    youtubeUrl: "https://youtube.com/watch?v=vwx234",
    status: "pending",
    createdAt: "2024-03-10",
  },
  {
    id: 9,
    title: "말씀의 능력",
    pastorId: 5,
    pastorName: "하용조 목사",
    youtubeUrl: "https://youtube.com/watch?v=yza567",
    status: "completed",
    createdAt: "2024-03-15",
  },
  {
    id: 10,
    title: "치유와 회복",
    pastorId: 5,
    pastorName: "하용조 목사",
    youtubeUrl: "https://youtube.com/watch?v=bcd890",
    status: "completed",
    createdAt: "2024-03-20",
  },
];

export const mockTimeline: SermonTimeline[] = [
  {
    id: 1,
    startAt: 0,
    endAt: 15.5,
    text: "오늘 말씀의 제목은 '믿음의 여정'입니다.",
  },
  {
    id: 2,
    startAt: 15.5,
    endAt: 32.1,
    text: "성경 히브리서 11장 1절을 보겠습니다.",
  },
  {
    id: 3,
    startAt: 32.1,
    endAt: 58.3,
    text: "믿음은 바라는 것들의 실상이요 보이지 않는 것들의 증거니",
  },
  {
    id: 4,
    startAt: 58.3,
    endAt: 85.0,
    text: "아브라함은 부르심을 받았을 때 순종하여 갈 바를 알지 못하고 나아갔으니",
  },
  {
    id: 5,
    startAt: 85.0,
    endAt: 120.5,
    text: "이처럼 믿음은 우리가 보이지 않는 것을 향해 나아가는 것입니다.",
  },
  {
    id: 6,
    startAt: 120.5,
    endAt: 155.2,
    text: "우리 삶에서 믿음의 여정은 항상 순탄하지만은 않습니다.",
  },
  {
    id: 7,
    startAt: 155.2,
    endAt: 190.8,
    text: "때로는 광야를 지나고, 때로는 깊은 골짜기를 지나야 합니다.",
  },
  {
    id: 8,
    startAt: 190.8,
    endAt: 225.0,
    text: "그러나 하나님은 그 여정의 모든 순간에 함께 하십니다.",
  },
];

export const mockChunks: SermonChunk[] = [
  {
    id: 1,
    text: "오늘 말씀의 제목은 '믿음의 여정'입니다. 성경 히브리서 11장 1절을 보겠습니다. 믿음은 바라는 것들의 실상이요 보이지 않는 것들의 증거니",
    summary: "믿음의 정의와 히브리서 11장 소개",
    topic: "믿음의 정의",
    keywords: ["믿음", "히브리서", "실상", "증거"],
    importance: 9,
  },
  {
    id: 2,
    text: "아브라함은 부르심을 받았을 때 순종하여 갈 바를 알지 못하고 나아갔으니. 이처럼 믿음은 우리가 보이지 않는 것을 향해 나아가는 것입니다.",
    summary: "아브라함의 믿음을 통한 순종의 예시",
    topic: "순종",
    keywords: ["아브라함", "순종", "부르심", "나아감"],
    importance: 8,
  },
  {
    id: 3,
    text: "우리 삶에서 믿음의 여정은 항상 순탄하지만은 않습니다. 때로는 광야를 지나고, 때로는 깊은 골짜기를 지나야 합니다. 그러나 하나님은 그 여정의 모든 순간에 함께 하십니다.",
    summary: "믿음의 여정에서의 시련과 하나님의 동행",
    topic: "시련과 동행",
    keywords: ["광야", "골짜기", "시련", "동행"],
    importance: 7,
  },
];

export const mockSummaries: SermonSummary[] = [
  {
    id: 1,
    type: "overall",
    content:
      "이 설교는 히브리서 11장을 중심으로 믿음의 본질과 여정에 대해 다룹니다. 아브라함의 순종을 예로 들어 믿음이 보이지 않는 것을 향해 나아가는 것임을 강조하며, 삶의 시련 속에서도 하나님이 함께하심을 전합니다.",
  },
  {
    id: 2,
    type: "section",
    content:
      "1부: 믿음의 정의 - 히브리서 11:1의 말씀을 통해 믿음이란 바라는 것의 실상이며 보이지 않는 것의 증거임을 설명합니다.",
  },
  {
    id: 3,
    type: "section",
    content:
      "2부: 아브라함의 모범 - 갈 바를 알지 못하면서도 순종하여 나아간 아브라함의 믿음을 통해, 진정한 믿음은 불확실함 속에서의 순종임을 보여줍니다.",
  },
  {
    id: 4,
    type: "section",
    content:
      "3부: 믿음의 여정 - 광야와 골짜기를 지나는 삶의 시련 속에서도 하나님이 함께하심을 확신하며 나아가는 것이 믿음의 여정임을 결론짓습니다.",
  },
];

export const mockUsers: User[] = [
  { id: 1, username: "admin", nickname: "관리자", createdAt: "2024-01-01" },
  { id: 2, username: "user1", nickname: "김철수", createdAt: "2024-01-10" },
  { id: 3, username: "user2", nickname: "이영희", createdAt: "2024-01-15" },
  { id: 4, username: "user3", nickname: "박민수", createdAt: "2024-02-01" },
  { id: 5, username: "user4", nickname: "정수연", createdAt: "2024-02-10" },
  { id: 6, username: "user5", nickname: "최동현", createdAt: "2024-03-01" },
  { id: 7, username: "user6", nickname: "한지민", createdAt: "2024-03-15" },
  { id: 8, username: "user7", nickname: "송민호", createdAt: "2024-04-01" },
];

export const mockSearchResults: SearchResult[] = [
  {
    id: 1,
    text: "믿음은 바라는 것들의 실상이요 보이지 않는 것들의 증거니",
    sermonTitle: "믿음의 여정",
    pastorName: "김성현 목사",
    similarity: 0.95,
  },
  {
    id: 2,
    text: "아브라함은 부르심을 받았을 때 순종하여 갈 바를 알지 못하고 나아갔으니",
    sermonTitle: "믿음의 여정",
    pastorName: "김성현 목사",
    similarity: 0.87,
  },
  {
    id: 3,
    text: "사랑은 오래 참고 사랑은 온유하며 투기하는 자가 되지 아니하며",
    sermonTitle: "사랑의 능력",
    pastorName: "김성현 목사",
    similarity: 0.82,
  },
  {
    id: 4,
    text: "소망 중에 즐거워하며 환난 중에 참으며 기도에 항상 힘쓰라",
    sermonTitle: "소망의 빛",
    pastorName: "이찬수 목사",
    similarity: 0.78,
  },
  {
    id: 5,
    text: "십자가의 도가 멸망하는 자들에게는 미련한 것이요 구원을 받는 우리에게는 하나님의 능력이라",
    sermonTitle: "십자가의 도",
    pastorName: "박영선 목사",
    similarity: 0.75,
  },
];
