import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-b108d253/health", (c) => {
  return c.json({ status: "ok" });
});

// ============ 유저 관리 ============
app.get("/make-server-b108d253/users", async (c) => {
  try {
    const allData = await kv.getByPrefix("user_");
    // user_nickname_ 키는 제외하고 실제 유저 객체만 필터링
    const users = allData.filter((item: any) => {
      // kv_store에서 반환된 값이 객체이고, nickname 필드가 있으면 실제 유저
      return item && typeof item === 'object' && item.nickname && item.id;
    });
    return c.json({ users });
  } catch (error) {
    console.error("Error getting users:", error);
    return c.json({ error: "Failed to get users" }, 500);
  }
});

app.post("/make-server-b108d253/users", async (c) => {
  try {
    const user = await c.req.json();
    await kv.set(`user_${user.id}`, user);
    await kv.set(`user_nickname_${user.nickname}`, user.id);
    return c.json({ success: true, user });
  } catch (error) {
    console.error("Error creating user:", error);
    return c.json({ error: "Failed to create user" }, 500);
  }
});

app.get("/make-server-b108d253/users/by-nickname/:nickname", async (c) => {
  try {
    const nickname = c.req.param("nickname");
    const userId = await kv.get(`user_nickname_${nickname}`);
    if (!userId) {
      return c.json({ user: null });
    }
    const user = await kv.get(`user_${userId}`);
    return c.json({ user });
  } catch (error) {
    console.error("Error finding user by nickname:", error);
    return c.json({ error: "Failed to find user" }, 500);
  }
});

app.get("/make-server-b108d253/users/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const user = await kv.get(`user_${id}`);
    return c.json({ user });
  } catch (error) {
    console.error("Error getting user:", error);
    return c.json({ error: "Failed to get user" }, 500);
  }
});

// ============ 질문 관리 ============
app.get("/make-server-b108d253/questions", async (c) => {
  try {
    const questions = await kv.getByPrefix("question_");
    // 최신순 정렬
    questions.sort((a: any, b: any) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return c.json({ questions });
  } catch (error) {
    console.error("Error getting questions:", error);
    return c.json({ error: "Failed to get questions" }, 500);
  }
});

app.post("/make-server-b108d253/questions", async (c) => {
  try {
    const question = await c.req.json();
    await kv.set(`question_${question.id}`, question);
    return c.json({ success: true, question });
  } catch (error) {
    console.error("Error creating question:", error);
    return c.json({ error: "Failed to create question" }, 500);
  }
});

app.put("/make-server-b108d253/questions/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const question = await c.req.json();
    await kv.set(`question_${id}`, question);
    return c.json({ success: true, question });
  } catch (error) {
    console.error("Error updating question:", error);
    return c.json({ error: "Failed to update question" }, 500);
  }
});

app.get("/make-server-b108d253/questions/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const question = await kv.get(`question_${id}`);
    return c.json({ question });
  } catch (error) {
    console.error("Error getting question:", error);
    return c.json({ error: "Failed to get question" }, 500);
  }
});

// ============ 답변 관리 ============
app.get("/make-server-b108d253/answers/by-question/:questionId", async (c) => {
  try {
    const questionId = c.req.param("questionId");
    const allAnswers = await kv.getByPrefix("answer_");
    const answers = allAnswers.filter((a: any) => a.questionId === questionId);
    return c.json({ answers });
  } catch (error) {
    console.error("Error getting answers:", error);
    return c.json({ error: "Failed to get answers" }, 500);
  }
});

app.post("/make-server-b108d253/answers", async (c) => {
  try {
    const answer = await c.req.json();
    await kv.set(`answer_${answer.id}`, answer);
    return c.json({ success: true, answer });
  } catch (error) {
    console.error("Error creating answer:", error);
    return c.json({ error: "Failed to create answer" }, 500);
  }
});

app.put("/make-server-b108d253/answers/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const answer = await c.req.json();
    await kv.set(`answer_${id}`, answer);
    return c.json({ success: true, answer });
  } catch (error) {
    console.error("Error updating answer:", error);
    return c.json({ error: "Failed to update answer" }, 500);
  }
});

// ============ 알림 관리 ============
app.get("/make-server-b108d253/notifications/by-user/:userId", async (c) => {
  try {
    const userId = c.req.param("userId");
    const allNotifications = await kv.getByPrefix("notification_");
    const notifications = allNotifications.filter((n: any) => n.userId === userId);
    // 최신순 정렬
    notifications.sort((a: any, b: any) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return c.json({ notifications });
  } catch (error) {
    console.error("Error getting notifications:", error);
    return c.json({ error: "Failed to get notifications" }, 500);
  }
});

app.post("/make-server-b108d253/notifications", async (c) => {
  try {
    const notification = await c.req.json();
    await kv.set(`notification_${notification.id}`, notification);
    return c.json({ success: true, notification });
  } catch (error) {
    console.error("Error creating notification:", error);
    return c.json({ error: "Failed to create notification" }, 500);
  }
});

app.put("/make-server-b108d253/notifications/:id/read", async (c) => {
  try {
    const id = c.req.param("id");
    const notification = await kv.get(`notification_${id}`);
    if (notification) {
      notification.isRead = true;
      await kv.set(`notification_${id}`, notification);
    }
    return c.json({ success: true });
  } catch (error) {
    console.error("Error marking notification as read:", error);
    return c.json({ error: "Failed to mark notification as read" }, 500);
  }
});

app.put("/make-server-b108d253/notifications/user/:userId/read-all", async (c) => {
  try {
    const userId = c.req.param("userId");
    const allNotifications = await kv.getByPrefix("notification_");
    const userNotifications = allNotifications.filter((n: any) => n.userId === userId);
    
    for (const notification of userNotifications) {
      notification.isRead = true;
      await kv.set(`notification_${notification.id}`, notification);
    }
    
    return c.json({ success: true });
  } catch (error) {
    console.error("Error marking all notifications as read:", error);
    return c.json({ error: "Failed to mark all notifications as read" }, 500);
  }
});

// ============ 활동 로그 관리 ============
app.get("/make-server-b108d253/activity-logs/by-user/:userId", async (c) => {
  try {
    const userId = c.req.param("userId");
    const allLogs = await kv.getByPrefix("activitylog_");
    const logs = allLogs.filter((log: any) => log.userId === userId);
    // 최신순 정렬
    logs.sort((a: any, b: any) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return c.json({ logs });
  } catch (error) {
    console.error("Error getting activity logs:", error);
    return c.json({ error: "Failed to get activity logs" }, 500);
  }
});

app.post("/make-server-b108d253/activity-logs", async (c) => {
  try {
    const log = await c.req.json();
    await kv.set(`activitylog_${log.id}`, log);
    return c.json({ success: true, log });
  } catch (error) {
    console.error("Error creating activity log:", error);
    return c.json({ error: "Failed to create activity log" }, 500);
  }
});

Deno.serve(app.fetch);