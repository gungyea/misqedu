import React, { useState, useEffect } from 'react';
import { User, Question } from './types';
import { getCurrentUser, setCurrentUser, getQuestions, getNotifications, getQuestionById } from './utils/storage';
import { Login } from './components/Login';
import { Header } from './components/Header';
import { QuestionList } from './components/QuestionList';
import { QuestionDetail } from './components/QuestionDetail';
import { QuestionForm } from './components/QuestionForm';
import { NotificationPanel } from './components/NotificationPanel';
import { SettingsPanel } from './components/SettingsPanel';
import { ActivityPanel } from './components/ActivityPanel';
import { Button } from './components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Plus } from 'lucide-react';
import { Toaster } from './components/ui/sonner';

export default function App() {
  const [currentUser, setCurrentUserState] = useState<User | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [isCreatingQuestion, setIsCreatingQuestion] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('questions');
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const user = getCurrentUser();
    setCurrentUserState(user);
    loadQuestions();
    
    // 5초마다 질문 목록 자동 새로고침 (실시간 업데이트)
    const intervalId = setInterval(() => {
      loadQuestions();
      if (user) {
        updateUnreadCount();
      }
    }, 5000);
    
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (currentUser) {
      updateUnreadCount();
    }
  }, [currentUser, showNotifications]);

  const loadQuestions = async () => {
    const allQuestions = await getQuestions();
    setQuestions(allQuestions);
  };

  const updateUnreadCount = async () => {
    if (currentUser) {
      const notifications = await getNotifications(currentUser.id);
      const unread = notifications.filter(n => !n.isRead).length;
      setUnreadCount(unread);
    }
  };

  const handleLogin = (user: User) => {
    setCurrentUserState(user);
    loadQuestions();
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentUserState(null);
    setSelectedQuestion(null);
    setIsCreatingQuestion(false);
    setActiveTab('questions');
  };

  const handleSelectQuestion = (question: Question) => {
    setSelectedQuestion(question);
    setIsCreatingQuestion(false);
    setActiveTab('questions');
  };

  const handleSelectQuestionById = async (questionId: string) => {
    const question = await getQuestionById(questionId);
    if (question) {
      handleSelectQuestion(question);
    }
  };

  const handleQuestionSuccess = () => {
    setIsCreatingQuestion(false);
    loadQuestions();
    setActiveTab('questions');
  };

  const handleQuestionUpdate = async () => {
    await loadQuestions();
    if (selectedQuestion) {
      const updated = await getQuestionById(selectedQuestion.id);
      if (updated) {
        setSelectedQuestion(updated);
      }
    }
  };

  const handleUserUpdate = (user: User) => {
    setCurrentUserState(user);
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        currentUser={currentUser}
        unreadCount={unreadCount}
        onLogout={handleLogout}
        onShowNotifications={() => setShowNotifications(true)}
        onShowSettings={() => setShowSettings(true)}
      />

      <main className="container mx-auto px-4 py-6 max-w-4xl">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="questions">질문 게시판</TabsTrigger>
            <TabsTrigger value="activity">내 활동</TabsTrigger>
          </TabsList>

          <TabsContent value="questions" className="space-y-4 mt-4">
            {!selectedQuestion && !isCreatingQuestion && (
              <>
                <div className="flex justify-between items-center">
                  <h2>질문 목록</h2>
                  <Button onClick={() => setIsCreatingQuestion(true)} className="gap-2">
                    <Plus className="w-4 h-4" />
                    질문 작성
                  </Button>
                </div>
                <QuestionList
                  questions={questions}
                  onSelectQuestion={handleSelectQuestion}
                />
              </>
            )}

            {isCreatingQuestion && (
              <>
                <h2>새 질문 작성</h2>
                <QuestionForm
                  currentUser={currentUser}
                  onSuccess={handleQuestionSuccess}
                  onCancel={() => setIsCreatingQuestion(false)}
                />
              </>
            )}

            {selectedQuestion && !isCreatingQuestion && (
              <QuestionDetail
                question={selectedQuestion}
                currentUser={currentUser}
                onBack={() => setSelectedQuestion(null)}
                onQuestionUpdate={handleQuestionUpdate}
              />
            )}
          </TabsContent>

          <TabsContent value="activity" className="mt-4">
            <ActivityPanel user={currentUser} />
          </TabsContent>
        </Tabs>
      </main>

      {showNotifications && (
        <NotificationPanel
          user={currentUser}
          onClose={() => {
            setShowNotifications(false);
            updateUnreadCount();
          }}
          onSelectQuestion={handleSelectQuestionById}
        />
      )}

      {showSettings && (
        <SettingsPanel
          user={currentUser}
          onClose={() => setShowSettings(false)}
          onUpdate={handleUserUpdate}
        />
      )}

      <Toaster />
    </div>
  );
}