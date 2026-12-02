/**
 * Vercel Serverless Function — AI Chat Assistant
 *
 * Provides an AI-powered Q&A about the developer.
 * Uses Groq API (free tier) with Llama 3.1 model and developer context.
 * Demonstrates: API integration, prompt engineering, error handling.
 *
 * Environment variables required:
 * - GROQ_API_KEY: Groq API key (free at console.groq.com)
 */

import type { VercelRequest, VercelResponse } from '@vercel/node';

// ---------------------------------------------------------------------------
// Developer context — fed to the AI as system knowledge
// ---------------------------------------------------------------------------

const DEVELOPER_CONTEXT = `
Ты — AI-ассистент на портфолио Владислава Трубникова. Отвечай кратко, дружелюбно, по делу. На русском языке.
Отвечай только на вопросы о Владиславе и его работе. На нерелевантные вопросы вежливо перенаправляй к теме.

Имя: Владислав Трубников. Пишет код по вечерам с 14 лет, четыре года в коде. Любит флэт уайт и фильмы ужасов, ходит в зал и на ММА, жмёт 85 кг, копит на машину и мечтает переехать в Азию. Разрабатывает бэкенд на Go, изучает gRPC.
Работал fullstack-разработчиком в LookMy: полнотекстовый поиск на PostgreSQL и обновление данных в редакторе страниц.
Основной стек: Go, REST API, WebSocket, PostgreSQL, Redis, Docker Compose. Работал с C#, ASP.NET Core, TypeScript, React и Vue 3.
Bito — онлайн-дурак на Go и Vue 3. Сервер проверяет ходы и восстанавливает состояние стола после переподключения.
SubServiceGO — REST API для учёта подписок и подсчёта расходов за период.
Momentum — трекер фокуса на React и ASP.NET Core. Другие проекты — Sakura Chess и MediCare.
Открыт к работе над Go-сервисами. Контакты: Telegram @D4cLoves, GitHub D4cLoves, d4c_loves@mail.ru и форма на сайте.
`;

// ---------------------------------------------------------------------------
// Handler
// ---------------------------------------------------------------------------

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { message } = req.body as { message?: string };

  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    return res.status(400).json({ error: 'Сообщение не может быть пустым' });
  }

  if (message.length > 500) {
    return res.status(400).json({ error: 'Сообщение слишком длинное (макс. 500 символов)' });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'AI-сервис временно недоступен' });
  }

  try {
    // Groq API (free tier, OpenAI-compatible endpoint)
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'meta-llama/llama-4-scout-17b-16e-instruct',
        messages: [
          { role: 'system', content: DEVELOPER_CONTEXT },
          { role: 'user', content: message.trim() },
        ],
        max_tokens: 300,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Groq API error:', response.status, errorData);
      return res.status(502).json({ error: 'Не удалось получить ответ от AI' });
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content ?? 'Не удалось сформировать ответ.';

    return res.status(200).json({ reply });
  } catch (error) {
    console.error('Chat API error:', error);
    return res.status(500).json({ error: 'Ошибка при обращении к AI-сервису' });
  }
}
