// 데이터 타입 정의

export type Category = 'AP' | '공학' | '대회' | '학교생활' | '진로' | '동아리' | '기타';

export interface User {
  id: string;
  nickname: string;
  interestedTags: string[];
  createdAt: string;
}

export interface Question {
  id: string;
  title: string;
  content: string;
  category: Category;
  tags: string[];
  authorId: string | null; // null이면 익명
  views: number;
  createdAt: string;
}

export interface Answer {
  id: string;
  questionId: string;
  content: string;
  authorId: string | null; // null이면 익명
  likes: number;
  likedBy: string[]; // 좋아요 누른 유저 ID 목록
  isAccepted: boolean;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  questionId: string;
  questionTitle: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  type: 'question' | 'answer' | 'accepted' | 'like_received';
  questionId: string;
  answerId?: string;
  createdAt: string;
}
