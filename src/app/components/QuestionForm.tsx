import React, { useState } from 'react';
import { Category, Question, User, ActivityLog } from '../types';
import { saveQuestion, saveActivityLog, getUsers, saveNotification } from '../utils/storage';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { X } from 'lucide-react';
import { toast } from 'sonner';

interface QuestionFormProps {
  currentUser: User | null;
  onSuccess: () => void;
  onCancel: () => void;
}

const CATEGORIES: Category[] = ['AP', '공학', '대회', '학교생활', '진로', '동아리', '기타'];

export function QuestionForm({ currentUser, onSuccess, onCancel }: QuestionFormProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<Category>('기타');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [isAnonymous, setIsAnonymous] = useState(true);

  const handleAddTag = () => {
    const tag = tagInput.trim();
    if (tag && !tags.includes(tag) && tags.length < 5) {
      setTags([...tags, tag]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error('제목을 입력해주세요.');
      return;
    }

    if (!content.trim()) {
      toast.error('내용을 입력해주세요.');
      return;
    }

    const question: Question = {
      id: `question_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: title.trim(),
      content: content.trim(),
      category,
      tags,
      authorId: isAnonymous ? null : currentUser?.id || null,
      views: 0,
      createdAt: new Date().toISOString(),
    };

    await saveQuestion(question);

    // 활동 로그 저장 (로그인 유저만)
    if (currentUser) {
      const log: ActivityLog = {
        id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        userId: currentUser.id,
        type: 'question',
        questionId: question.id,
        createdAt: new Date().toISOString(),
      };
      await saveActivityLog(log);
    }

    // 태그 기반 알림 생성
    const allUsers = await getUsers();
    for (const user of allUsers) {
      if (user.id !== currentUser?.id) {
        const matchingTags = tags.filter(tag => 
          user.interestedTags.includes(tag)
        );
        
        if (matchingTags.length > 0) {
          await saveNotification({
            id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}_${user.id}`,
            userId: user.id,
            questionId: question.id,
            questionTitle: question.title,
            message: `관심 태그 [${matchingTags.join(', ')}]에 새 질문이 올라왔습니다!`,
            isRead: false,
            createdAt: new Date().toISOString(),
          });
        }
      }
    }

    toast.success('질문이 등록되었습니다!');
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">제목</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="질문 제목을 입력하세요"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="content">내용</Label>
        <Textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="질문 내용을 자세히 작성해주세요"
          rows={6}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">카테고리</Label>
        <Select value={category} onValueChange={(value) => setCategory(value as Category)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map(cat => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="tags">태그 (최대 5개)</Label>
        <div className="flex gap-2">
          <Input
            id="tags"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddTag();
              }
            }}
            placeholder="태그를 입력하고 엔터"
            disabled={tags.length >= 5}
          />
          <Button
            type="button"
            onClick={handleAddTag}
            disabled={tags.length >= 5}
          >
            추가
          </Button>
        </div>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {tags.map(tag => (
              <Badge key={tag} className="gap-1">
                #{tag}
                <X
                  className="w-3 h-3 cursor-pointer"
                  onClick={() => handleRemoveTag(tag)}
                />
              </Badge>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="anonymous"
          checked={isAnonymous}
          onChange={(e) => setIsAnonymous(e.target.checked)}
          className="w-4 h-4"
        />
        <Label htmlFor="anonymous" className="cursor-pointer">
          익명으로 작성
        </Label>
      </div>

      <div className="flex gap-2 justify-end">
        <Button type="button" variant="outline" onClick={onCancel}>
          취소
        </Button>
        <Button type="submit">
          질문 등록
        </Button>
      </div>
    </form>
  );
}