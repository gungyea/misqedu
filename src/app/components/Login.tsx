import React, { useState } from 'react';
import { User } from '../types';
import { findUserByNickname, saveUser, setCurrentUser } from '../utils/storage';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';

interface LoginProps {
  onLogin: (user: User) => void;
}

export function Login({ onLogin }: LoginProps) {
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!nickname.trim()) {
      setError('닉네임을 입력해주세요.');
      return;
    }

    if (nickname.trim().length < 2) {
      setError('닉네임은 최소 2글자 이상이어야 합니다.');
      return;
    }

    setLoading(true);

    try {
      // 기존 유저 찾기 또는 새로 생성
      let user = await findUserByNickname(nickname.trim());
      
      if (!user) {
        user = {
          id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          nickname: nickname.trim(),
          interestedTags: [],
          createdAt: new Date().toISOString(),
        };
        await saveUser(user);
      }

      setCurrentUser(user);
      onLogin(user);
    } catch (err) {
      setError('로그인 중 오류가 발생했습니다.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle>학교 Q&A 멘토링 플랫폼</CardTitle>
          <CardDescription>
            익명으로 질문하고 답변하며 서로 성장하는 공간
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nickname">닉네임</Label>
              <Input
                id="nickname"
                type="text"
                placeholder="닉네임을 입력하세요"
                value={nickname}
                onChange={(e) => {
                  setNickname(e.target.value);
                  setError('');
                }}
                className="w-full"
              />
              {error && (
                <p className="text-red-500">{error}</p>
              )}
            </div>
            
            <div className="bg-blue-50 p-3 rounded-lg space-y-1">
              <p className="text-sm">💡 안내사항</p>
              <ul className="text-xs text-gray-600 space-y-1 ml-4">
                <li>• 닉네임은 질문/답변에 노출되지 않습니다</li>
                <li>• 로그인 없이도 이용 가능합니다</li>
                <li>• 활동 기록은 교사 검토 후 봉사활동으로 인정됩니다</li>
              </ul>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? '로그인 중...' : '로그인'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}