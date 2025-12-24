import React, { useState, useEffect } from 'react';
import { Question, Category } from '../types';
import { Card, CardContent, CardHeader } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Eye, MessageSquare } from 'lucide-react';
import { getAnswersByQuestionId } from '../utils/storage';

interface QuestionListProps {
  questions: Question[];
  onSelectQuestion: (question: Question) => void;
}

const CATEGORIES: Category[] = ['AP', '공학', '대회', '학교생활', '진로', '동아리', '기타'];

export function QuestionList({ questions, onSelectQuestion }: QuestionListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'all'>('all');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [answerCounts, setAnswerCounts] = useState<Record<string, number>>({});

  // 답변 수 로드
  useEffect(() => {
    const loadAnswerCounts = async () => {
      const counts: Record<string, number> = {};
      for (const question of questions) {
        const answers = await getAnswersByQuestionId(question.id);
        counts[question.id] = answers.length;
      }
      setAnswerCounts(counts);
    };
    loadAnswerCounts();
  }, [questions]);

  // 모든 태그 추출
  const allTags = Array.from(
    new Set(questions.flatMap(q => q.tags))
  ).slice(0, 20); // 상위 20개만

  // 필터링
  const filteredQuestions = questions.filter(q => {
    const matchesSearch = 
      q.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.content.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = 
      selectedCategory === 'all' || q.category === selectedCategory;
    
    const matchesTag = 
      !selectedTag || q.tags.includes(selectedTag);

    return matchesSearch && matchesCategory && matchesTag;
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return '방금 전';
    if (diffMins < 60) return `${diffMins}분 전`;
    if (diffHours < 24) return `${diffHours}시간 전`;
    if (diffDays < 7) return `${diffDays}일 전`;
    
    return date.toLocaleDateString('ko-KR');
  };

  return (
    <div className="space-y-4">
      {/* 검색 */}
      <Input
        placeholder="질문 검색..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      {/* 카테고리 필터 */}
      <div className="flex flex-wrap gap-2">
        <Button
          variant={selectedCategory === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => {
            setSelectedCategory('all');
            setSelectedTag(null);
          }}
        >
          전체
        </Button>
        {CATEGORIES.map(cat => (
          <Button
            key={cat}
            variant={selectedCategory === cat ? 'default' : 'outline'}
            size="sm"
            onClick={() => {
              setSelectedCategory(cat);
              setSelectedTag(null);
            }}
          >
            {cat}
          </Button>
        ))}
      </div>

      {/* 인기 태그 */}
      {allTags.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm">인기 태그</p>
          <div className="flex flex-wrap gap-2">
            {allTags.map(tag => (
              <Badge
                key={tag}
                variant={selectedTag === tag ? 'default' : 'outline'}
                className="cursor-pointer"
                onClick={() => {
                  if (selectedTag === tag) {
                    setSelectedTag(null);
                  } else {
                    setSelectedTag(tag);
                    setSelectedCategory('all');
                  }
                }}
              >
                #{tag}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* 질문 목록 */}
      <div className="space-y-3">
        {filteredQuestions.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-gray-500">
              질문이 없습니다.
            </CardContent>
          </Card>
        ) : (
          filteredQuestions.map(question => {
            const answerCount = answerCounts[question.id] || 0;
            const hasAccepted = getAnswersByQuestionId(question.id).some(a => a.isAccepted);

            return (
              <Card
                key={question.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => onSelectQuestion(question)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="flex-1">{question.title}</h3>
                    {hasAccepted && (
                      <Badge className="bg-green-500">채택완료</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="secondary">{question.category}</Badge>
                    {question.tags.map(tag => (
                      <Badge key={tag} variant="outline">#{tag}</Badge>
                    ))}
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-gray-600 line-clamp-2 mb-3">
                    {question.content}
                  </p>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Eye className="w-4 h-4" />
                      <span>{question.views}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MessageSquare className="w-4 h-4" />
                      <span>{answerCount}</span>
                    </div>
                    <span className="ml-auto">{formatDate(question.createdAt)}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}