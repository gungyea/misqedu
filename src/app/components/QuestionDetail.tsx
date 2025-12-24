import React, { useState, useEffect } from 'react';
import { Question, Answer, User, ActivityLog } from '../types';
import { 
  getAnswersByQuestionId, 
  updateAnswer, 
  saveAnswer,
  updateQuestion,
  saveActivityLog
} from '../utils/storage';
import { Card, CardContent, CardHeader } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Eye, ThumbsUp, CheckCircle2, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

interface QuestionDetailProps {
  question: Question;
  currentUser: User | null;
  onBack: () => void;
  onQuestionUpdate: () => void;
}

export function QuestionDetail({ 
  question, 
  currentUser, 
  onBack,
  onQuestionUpdate 
}: QuestionDetailProps) {
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [newAnswer, setNewAnswer] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);

  useEffect(() => {
    const initializeQuestion = async () => {
      // 조회수 증가
      const updatedQuestion = { ...question, views: question.views + 1 };
      await updateQuestion(updatedQuestion);
      
      await loadAnswers();
    };
    
    initializeQuestion();
  }, [question.id]);

  const loadAnswers = async () => {
    const loadedAnswers = await getAnswersByQuestionId(question.id);
    // 채택된 답변이 먼저, 그 다음 좋아요순
    loadedAnswers.sort((a, b) => {
      if (a.isAccepted && !b.isAccepted) return -1;
      if (!a.isAccepted && b.isAccepted) return 1;
      return b.likes - a.likes;
    });
    setAnswers(loadedAnswers);
  };

  const handleSubmitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newAnswer.trim()) {
      toast.error('답변 내용을 입력해주세요.');
      return;
    }

    const answer: Answer = {
      id: `answer_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      questionId: question.id,
      content: newAnswer.trim(),
      authorId: isAnonymous ? null : currentUser?.id || null,
      likes: 0,
      likedBy: [],
      isAccepted: false,
      createdAt: new Date().toISOString(),
    };

    await saveAnswer(answer);

    // 활동 로그
    if (currentUser) {
      const log: ActivityLog = {
        id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        userId: currentUser.id,
        type: 'answer',
        questionId: question.id,
        answerId: answer.id,
        createdAt: new Date().toISOString(),
      };
      await saveActivityLog(log);
    }

    toast.success('답변이 등록되었습니다!');
    setNewAnswer('');
    await loadAnswers();
    onQuestionUpdate();
  };

  const handleLike = async (answer: Answer) => {
    if (!currentUser) {
      toast.error('로그인이 필요합니다.');
      return;
    }

    const alreadyLiked = answer.likedBy.includes(currentUser.id);
    
    const updatedAnswer = {
      ...answer,
      likes: alreadyLiked ? answer.likes - 1 : answer.likes + 1,
      likedBy: alreadyLiked 
        ? answer.likedBy.filter(id => id !== currentUser.id)
        : [...answer.likedBy, currentUser.id]
    };

    await updateAnswer(updatedAnswer);
    
    // 좋아요 받은 활동 로그 (처음 좋아요 받을 때만)
    if (!alreadyLiked && answer.authorId) {
      const log: ActivityLog = {
        id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        userId: answer.authorId,
        type: 'like_received',
        questionId: question.id,
        answerId: answer.id,
        createdAt: new Date().toISOString(),
      };
      await saveActivityLog(log);
    }

    await loadAnswers();
    onQuestionUpdate();
  };

  const handleAccept = async (answer: Answer) => {
    if (!currentUser) {
      toast.error('로그인이 필요합니다.');
      return;
    }

    if (question.authorId !== currentUser.id) {
      toast.error('질문 작성자만 채택할 수 있습니다.');
      return;
    }

    // 이미 채택된 답변이 있는지 확인
    const hasAccepted = answers.some(a => a.isAccepted);
    if (hasAccepted) {
      toast.error('이미 채택된 답변이 있습니다.');
      return;
    }

    const updatedAnswer = { ...answer, isAccepted: true };
    await updateAnswer(updatedAnswer);

    // 채택된 활동 로그
    if (answer.authorId) {
      const log: ActivityLog = {
        id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        userId: answer.authorId,
        type: 'accepted',
        questionId: question.id,
        answerId: answer.id,
        createdAt: new Date().toISOString(),
      };
      await saveActivityLog(log);
    }

    toast.success('답변이 채택되었습니다!');
    await loadAnswers();
    onQuestionUpdate();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isQuestionAuthor = currentUser && question.authorId === currentUser.id;

  return (
    <div className="space-y-4">
      <Button variant="ghost" onClick={onBack} className="gap-2">
        <ArrowLeft className="w-4 h-4" />
        목록으로
      </Button>

      {/* 질문 */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 space-y-2">
              <h2>{question.title}</h2>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="secondary">{question.category}</Badge>
                {question.tags.map(tag => (
                  <Badge key={tag} variant="outline">#{tag}</Badge>
                ))}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="whitespace-pre-wrap">{question.content}</p>
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <Eye className="w-4 h-4" />
              <span>조회 {question.views}</span>
            </div>
            <span>{formatDate(question.createdAt)}</span>
          </div>
        </CardContent>
      </Card>

      {/* 답변 목록 */}
      <div className="space-y-3">
        <h3>답변 {answers.length}개</h3>
        
        {answers.map(answer => {
          const isLiked = currentUser ? answer.likedBy.includes(currentUser.id) : false;

          return (
            <Card key={answer.id} className={answer.isAccepted ? 'border-green-500 border-2' : ''}>
              <CardContent className="pt-6 space-y-3">
                {answer.isAccepted && (
                  <div className="flex items-center gap-2 text-green-600">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>채택된 답변</span>
                  </div>
                )}
                
                <p className="whitespace-pre-wrap">{answer.content}</p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Button
                      variant={isLiked ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handleLike(answer)}
                      className="gap-1"
                    >
                      <ThumbsUp className="w-4 h-4" />
                      <span>{answer.likes}</span>
                    </Button>

                    {isQuestionAuthor && !answer.isAccepted && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleAccept(answer)}
                        className="gap-1"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        채택하기
                      </Button>
                    )}
                  </div>
                  
                  <span className="text-sm text-gray-500">
                    {formatDate(answer.createdAt)}
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* 답변 작성 */}
      <Card>
        <CardHeader>
          <h3>답변 작성</h3>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmitAnswer} className="space-y-3">
            <Textarea
              value={newAnswer}
              onChange={(e) => setNewAnswer(e.target.value)}
              placeholder="답변을 작성해주세요"
              rows={4}
            />
            
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="answer-anonymous"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="w-4 h-4"
              />
              <label htmlFor="answer-anonymous" className="text-sm cursor-pointer">
                익명으로 작성
              </label>
            </div>

            <div className="flex justify-end">
              <Button type="submit">
                답변 등록
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}