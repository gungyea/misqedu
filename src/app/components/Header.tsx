import React from 'react';
import { User } from '../types';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Bell, User as UserIcon, LogOut, Settings } from 'lucide-react';

interface HeaderProps {
  currentUser: User | null;
  unreadCount: number;
  onLogout: () => void;
  onShowNotifications: () => void;
  onShowSettings: () => void;
}

export function Header({ 
  currentUser, 
  unreadCount, 
  onLogout, 
  onShowNotifications,
  onShowSettings 
}: HeaderProps) {
  return (
    <header className="bg-white border-b sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
            <span className="text-white">Q</span>
          </div>
          <h1>학교 Q&A</h1>
        </div>

        {currentUser && (
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={onShowNotifications}
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <Badge 
                  className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 bg-red-500"
                >
                  {unreadCount}
                </Badge>
              )}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={onShowSettings}
            >
              <Settings className="w-5 h-5" />
            </Button>

            <div className="flex items-center gap-2 px-3 py-1 bg-gray-100 rounded-full">
              <UserIcon className="w-4 h-4" />
              <span className="text-sm">{currentUser.nickname}</span>
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={onLogout}
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
