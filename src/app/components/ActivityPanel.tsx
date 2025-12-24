import React, { useState, useEffect } from 'react';
import { User, ActivityLog } from '../types';
import { getActivityLogs, getQuestionById } from '../utils/storage';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { MessageSquare, MessageCircle, CheckCircle2, ThumbsUp } from 'lucide-react';

interface ActivityPanelProps {
  user: User;
}

export function ActivityPanel({ user }: ActivityPanelProps) {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [stats, setStats] = useState({
    questions: 0,
    answers: 0,
    accepted: 0,
    likesReceived: 0,
  });

  useEffect(() => {
    loadActivityLogs();
  }, [user.id]);

  const loadActivityLogs = async () => {
    const userLogs = await getActivityLogs(user.id);
    setLogs(userLogs);

    // 통계 계산
    const questions = userLogs.filter(l => l.type === 'question').length;
    const answers = userLogs.filter(l => l.type === 'answer').length;
    const accepted = userLogs.filter(l => l.type === 'accepted').length;
    const likesReceived = userLogs.filter(l => l.type === 'like_received').length;

    setStats({ questions, answers, accepted, likesReceived });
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

  const getLogDescription = (log: ActivityLog) => {
    const question = getQuestionById(log.questionId);

    switch (log.type) {
      case 'question':
        return `질문 작성: ${question?.title || '(삭제된 질문)'}`;
      case 'answer':
        return `답변 작성: ${question?.title || '(삭제된 질문)'}`;
      case 'accepted':
        return `답변 채택됨: ${question?.title || '(삭제된 질문)'}`;
      case 'like_received':
        return `답변 좋아요 받음: ${question?.title || '(삭제된 질문)'}`;
      default:
        return '활동';
    }
  };

  const getLogIcon = (type: string) => {
    switch (type) {
      case 'question':
        return <MessageSquare className="w-5 h-5 text-blue-500" />;
      case 'answer':
        return <MessageCircle className="w-5 h-5 text-green-500" />;
      case 'accepted':
        return <CheckCircle2 className="w-5 h-5 text-purple-500" />;
      case 'like_received':
        return <ThumbsUp className="w-5 h-5 text-pink-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      {/* 통계 카드 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col items-center gap-2">
              <MessageSquare className="w-8 h-8 text-blue-500" />
              <p className="text-2xl">{stats.questions}</p>
              <p className="text-sm text-gray-600">작성한 질문</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col items-center gap-2">
              <MessageCircle className="w-8 h-8 text-green-500" />
              <p className="text-2xl">{stats.answers}</p>
              <p className="text-sm text-gray-600">작성한 답변</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col items-center gap-2">
              <CheckCircle2 className="w-8 h-8 text-purple-500" />
              <p className="text-2xl">{stats.accepted}</p>
              <p className="text-sm text-gray-600">채택된 답변</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col items-center gap-2">
              <ThumbsUp className="w-8 h-8 text-pink-500" />
              <p className="text-2xl">{stats.likesReceived}</p>
              <p className="text-sm text-gray-600">받은 좋아요</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 활동 기록 안내 */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-6">
          <div className="space-y-2">
            <p className="text-sm">📋 활동 기록 증빙 안내</p>
            <ul className="text-xs text-gray-700 space-y-1 ml-4">
              <li>• 이 화면을 캡처하여 담당 교사에게 제출하세요</li>
              <li>• 봉사시간은 교사가 검토 후 결정합니다</li>
              <li>• 질/답변의 질, 채택 여부 등이 평가 기준이 될 수 있습니다</li>
              <li>• 활동 내역은 실시간으로 기록됩니다</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* 활동 내역 */}
      <Card>
        <CardHeader>
          <CardTitle>활동 내역</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {logs.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              아직 활동 내역이 없습니다.
            </div>
          ) : (
            logs.map(log => (
              <div
                key={log.id}
                className="flex items-start gap-3 p-3 rounded-lg border hover:bg-gray-50 transition-colors"
              >
                <div className="mt-0.5">{getLogIcon(log.type)}</div>
                <div className="flex-1">
                  <p className="text-sm">{getLogDescription(log)}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {formatDate(log.createdAt)}
                  </p>
                </div>
                <Badge variant="outline" className="text-xs">
                  {log.type === 'question' && '질문'}
                  {log.type === 'answer' && '답변'}
                  {log.type === 'accepted' && '채택'}
                  {log.type === 'like_received' && '좋아요'}
                </Badge>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}