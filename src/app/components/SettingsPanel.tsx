import React, { useState } from 'react';
import { User } from '../types';
import { saveUser } from '../utils/storage';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { X } from 'lucide-react';
import { toast } from 'sonner';

interface SettingsPanelProps {
  user: User;
  onClose: () => void;
  onUpdate: (user: User) => void;
}

export function SettingsPanel({ user, onClose, onUpdate }: SettingsPanelProps) {
  const [interestedTags, setInterestedTags] = useState<string[]>(user.interestedTags);
  const [tagInput, setTagInput] = useState('');

  const handleAddTag = () => {
    const tag = tagInput.trim();
    if (tag && !interestedTags.includes(tag) && interestedTags.length < 10) {
      setInterestedTags([...interestedTags, tag]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setInterestedTags(interestedTags.filter(t => t !== tag));
  };

  const handleSave = async () => {
    const updatedUser = {
      ...user,
      interestedTags,
    };
    await saveUser(updatedUser);
    onUpdate(updatedUser);
    toast.success('설정이 저장되었습니다!');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle>설정</CardTitle>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>닉네임</Label>
            <Input value={user.nickname} disabled />
            <p className="text-xs text-gray-500">
              닉네임은 변경할 수 없습니다. 질문/답변에 노출되지 않습니다.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tags">관심 태그 (최대 10개)</Label>
            <p className="text-sm text-gray-600">
              관심 태그를 설정하면 해당 태그가 달린 새 질문이 올라올 때 알림을 받습니다.
            </p>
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
                placeholder="관심 태그를 입력하고 엔터"
                disabled={interestedTags.length >= 10}
              />
              <Button
                type="button"
                onClick={handleAddTag}
                disabled={interestedTags.length >= 10}
              >
                추가
              </Button>
            </div>
            {interestedTags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {interestedTags.map(tag => (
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

          <div className="bg-yellow-50 p-4 rounded-lg space-y-2">
            <p className="text-sm">⚠️ 중요 안내</p>
            <ul className="text-xs text-gray-700 space-y-1 ml-4">
              <li>• 이 시스템은 <strong>활동 기록만 제공</strong>합니다</li>
              <li>• 봉사시간을 자동으로 계산하지 않습니다</li>
              <li>• 실제 봉사시간 인정은 교사의 검토가 필요합니다</li>
              <li>• 내 ���동 탭에서 활동 기록을 확인할 수 있습니다</li>
            </ul>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              취소
            </Button>
            <Button onClick={handleSave}>
              저장
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}