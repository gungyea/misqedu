// Supabase API 기반 스토리지 유틸리티

import { User, Question, Answer, Notification, ActivityLog } from '../types';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-b108d253`;
const headers = {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${publicAnonKey}`,
};

// ============ 현재 로그인 유저 (localStorage 사용) ============
export const getCurrentUser = (): User | null => {
  const data = localStorage.getItem('currentUser');
  return data ? JSON.parse(data) : null;
};

export const setCurrentUser = (user: User | null): void => {
  if (user) {
    localStorage.setItem('currentUser', JSON.stringify(user));
  } else {
    localStorage.removeItem('currentUser');
  }
};

// ============ 유저 관리 (온라인) ============
export const getUsers = async (): Promise<User[]> => {
  try {
    const response = await fetch(`${API_BASE}/users`, { headers });
    const data = await response.json();
    return data.users || [];
  } catch (error) {
    console.error('Error getting users:', error);
    return [];
  }
};

export const findUserByNickname = async (nickname: string): Promise<User | undefined> => {
  try {
    const response = await fetch(`${API_BASE}/users/by-nickname/${encodeURIComponent(nickname)}`, {
      headers,
    });
    const data = await response.json();
    return data.user || undefined;
  } catch (error) {
    console.error('Error finding user by nickname:', error);
    return undefined;
  }
};

export const saveUser = async (user: User): Promise<void> => {
  try {
    await fetch(`${API_BASE}/users`, {
      method: 'POST',
      headers,
      body: JSON.stringify(user),
    });
  } catch (error) {
    console.error('Error saving user:', error);
  }
};

// ============ 질문 관리 (온라인) ============
export const getQuestions = async (): Promise<Question[]> => {
  try {
    const response = await fetch(`${API_BASE}/questions`, { headers });
    const data = await response.json();
    return data.questions || [];
  } catch (error) {
    console.error('Error getting questions:', error);
    return [];
  }
};

export const saveQuestion = async (question: Question): Promise<void> => {
  try {
    await fetch(`${API_BASE}/questions`, {
      method: 'POST',
      headers,
      body: JSON.stringify(question),
    });
  } catch (error) {
    console.error('Error saving question:', error);
  }
};

export const updateQuestion = async (question: Question): Promise<void> => {
  try {
    await fetch(`${API_BASE}/questions/${question.id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(question),
    });
  } catch (error) {
    console.error('Error updating question:', error);
  }
};

export const getQuestionById = async (id: string): Promise<Question | undefined> => {
  try {
    const response = await fetch(`${API_BASE}/questions/${id}`, { headers });
    const data = await response.json();
    return data.question || undefined;
  } catch (error) {
    console.error('Error getting question by id:', error);
    return undefined;
  }
};

// ============ 답변 관리 (온라인) ============
export const getAnswersByQuestionId = async (questionId: string): Promise<Answer[]> => {
  try {
    const response = await fetch(`${API_BASE}/answers/by-question/${questionId}`, { headers });
    const data = await response.json();
    return data.answers || [];
  } catch (error) {
    console.error('Error getting answers:', error);
    return [];
  }
};

export const saveAnswer = async (answer: Answer): Promise<void> => {
  try {
    await fetch(`${API_BASE}/answers`, {
      method: 'POST',
      headers,
      body: JSON.stringify(answer),
    });
  } catch (error) {
    console.error('Error saving answer:', error);
  }
};

export const updateAnswer = async (answer: Answer): Promise<void> => {
  try {
    await fetch(`${API_BASE}/answers/${answer.id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(answer),
    });
  } catch (error) {
    console.error('Error updating answer:', error);
  }
};

// ============ 알림 관리 (온라인) ============
export const getNotifications = async (userId: string): Promise<Notification[]> => {
  try {
    const response = await fetch(`${API_BASE}/notifications/by-user/${userId}`, { headers });
    const data = await response.json();
    return data.notifications || [];
  } catch (error) {
    console.error('Error getting notifications:', error);
    return [];
  }
};

export const saveNotification = async (notification: Notification): Promise<void> => {
  try {
    await fetch(`${API_BASE}/notifications`, {
      method: 'POST',
      headers,
      body: JSON.stringify(notification),
    });
  } catch (error) {
    console.error('Error saving notification:', error);
  }
};

export const markNotificationAsRead = async (notificationId: string): Promise<void> => {
  try {
    await fetch(`${API_BASE}/notifications/${notificationId}/read`, {
      method: 'PUT',
      headers,
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
  }
};

export const markAllNotificationsAsRead = async (userId: string): Promise<void> => {
  try {
    await fetch(`${API_BASE}/notifications/user/${userId}/read-all`, {
      method: 'PUT',
      headers,
    });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
  }
};

// ============ 활동 로그 관리 (온라인) ============
export const getActivityLogs = async (userId: string): Promise<ActivityLog[]> => {
  try {
    const response = await fetch(`${API_BASE}/activity-logs/by-user/${userId}`, { headers });
    const data = await response.json();
    return data.logs || [];
  } catch (error) {
    console.error('Error getting activity logs:', error);
    return [];
  }
};

export const saveActivityLog = async (log: ActivityLog): Promise<void> => {
  try {
    await fetch(`${API_BASE}/activity-logs`, {
      method: 'POST',
      headers,
      body: JSON.stringify(log),
    });
  } catch (error) {
    console.error('Error saving activity log:', error);
  }
};