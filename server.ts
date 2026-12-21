import express from 'express';
import dotenv from 'dotenv';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '2mb' }));

// Shared server-side Gemini client
const geminiApiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: geminiApiKey,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const ALLOWED_UPLOAD_MIMES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
  'text/plain',
  'text/markdown',
  'text/csv',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB max
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const isTextExt = ext === '.txt' || ext === '.md' || ext === '.csv';
    if (ALLOWED_UPLOAD_MIMES.has(file.mimetype) || isTextExt) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type. Upload a PDF, PNG/JPG/WebP image, or TXT/MD/CSV notes file.'));
    }
  },
});

const VALID_SUBJECTS = new Set([
  'mathematics',
  'science',
  'english',
  'history',
  'geography',
  'civics',
  'computer',
  'gk',
]);

const GenerateQuizBodySchema = z.object({
  subject: z.string().default('science'),
  topic: z.string().max(180).optional().default(''),
  notes: z.string().max(25000).optional().default(''),
  difficulty: z.enum(['easy', 'medium', 'challenge']).default('medium'),
  questionCount: z.coerce.number().int().min(3).max(15).default(8),
  questionStyle: z.enum(['mixed', 'mcq', 'true-false', 'fill-blank']).default('mixed'),
});

const QuizOutputSchema = z.object({
  title: z.string().min(2).max(120),
  detectedSubject: z.string().optional(),
  topic: z.string().min(2).max(120),
  questions: z
    .array(
      z.object({
        type: z.enum(['mcq', 'true-false', 'fill-blank']),
        prompt: z.string().min(5),
        options: z.array(z.string()).default([]),
        correctAnswer: z.string().min(1),
        explanation: z.string().min(5),
        hint: z.string().optional().default('Review the key definition or rule for this chapter.'),
        topicTag: z.string().optional().default('Core Concept'),
      })
    )
    .min(1),
});

const ExplainBodySchema = z.object({
  subject: z.string().max(60).default('science'),
  question: z.string().min(3).max(800),
  correctAnswer: z.string().min(1).max(300),
  userAnswer: z.string().max(300).optional().default(''),
  existingExplanation: z.string().max(800).optional().default(''),
});

const DiagramBodySchema = z.object({
  subject: z.string().max(60).default('science'),
  topic: z.string().min(2).max(140),
  labelCount: z.coerce.number().int().min(3).max(10).default(6),
});

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err ?? 'Unknown error');
  const lower = raw.toLowerCase();
  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 503,
      message: 'The Gemini API key is not configured yet. Please check Settings > Secrets.',
    };
  }
  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
    return {
      status: 403,
      message: 'Gemini API access failed. Please verify the API key in Settings > Secrets.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429')) {
    return {
      status: 429,
      message: 'AI quota limit reached right now. Please wait a moment and try again.',
    };
  }
  if (lower.includes('unsupported file') || lower.includes('file too large')) {
    return { status: 400, message: raw };
  }
  return {
    status: 502,
    message: 'Could not reach the AI generator right now. Please try again in a moment.',
  };
}

function stripUnsafeSvgServer(rawSvg: string): string {
  // Extract first <svg ...>...</svg> block if wrapped in prose or markdown fences
  let cleaned = rawSvg.trim();
  const fenceMatch = cleaned.match(/```(?:svg|xml)?\s*([\s\S]*?)```/i);
  if (fenceMatch?.[1]) {
    cleaned = fenceMatch[1].trim();
  }
  const svgStart = cleaned.search(/<svg[\s>]/i);
  const svgEnd = cleaned.lastIndexOf('</svg>');
  if (svgStart === -1 || svgEnd === -1) {
    throw new Error('The AI response did not include a valid SVG diagram.');
  }
  cleaned = cleaned.slice(svgStart, svgEnd + 6);

  // Defense-in-depth stripping before client-side DOMPurify sanitization
  cleaned = cleaned
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/<object[\s\S]*?<\/object>/gi, '')
    .replace(/<embed[^>]*>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript\s*:/gi, '');

  return cleaned;
}

function normalizeMimeForGemini(file: Express.Multer.File): string {
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (file.mimetype === 'application/pdf' || ext === '.pdf') return 'application/pdf';
  if (file.mimetype === 'image/png' || ext === '.png') return 'image/png';
  if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/jpg' || ext === '.jpg' || ext === '.jpeg') {
    return 'image/jpeg';
  }
  if (file.mimetype === 'image/webp' || ext === '.webp') return 'image/webp';
  return 'text/plain';
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', hasApiKey: Boolean(process.env.GEMINI_API_KEY) });
});

app.post('/api/quiz/generate', (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      const message =
        err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE'
          ? 'File is too large. Please upload a file smaller than 10 MB.'
          : err instanceof Error
            ? err.message
            : 'Invalid file upload.';
      return res.status(400).json({ error: message });
    }
    return next();
  });
}, async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: 'The Gemini API key is not configured yet. Please check Settings > Secrets.',
      });
    }

    const parsedBody = GenerateQuizBodySchema.safeParse(req.body);
    if (!parsedBody.success) {
      return res.status(400).json({ error: 'Please check your quiz settings and try again.' });
    }

    const { subject, topic, notes, difficulty, questionCount, questionStyle } = parsedBody.data;
    const uploadedFile = req.file;

    if (!topic.trim() && !notes.trim() && !uploadedFile) {
      return res.status(400).json({
        error: 'Enter a chapter/topic, paste study notes, or upload a PDF/image/text file.',
      });
    }

    const styleInstruction =
      questionStyle === 'mixed'
        ? 'Mix question types naturally: roughly 60% "mcq" (4 distinct options), 20% "true-false" (options exactly ["True", "False"]), and 20% "fill-blank" (empty options array, short 1-3 word answer).'
        : questionStyle === 'mcq'
          ? 'Make EVERY question type "mcq" with exactly 4 clear, distinct options.'
          : questionStyle === 'true-false'
            ? 'Make EVERY question type "true-false" with options exactly ["True", "False"] and correctAnswer either "True" or "False".'
            : 'Make EVERY question type "fill-blank" with empty options array [] and a concise 1-3 word exact correctAnswer.';

    const difficultyGuide =
      difficulty === 'easy'
        ? 'Easy / Foundation: straightforward recall, definitions, and simple single-step problems ideal for warm-up revision.'
        : difficulty === 'challenge'
          ? 'Exam Challenge: multi-step reasoning, application, comparison, and tricky distractors modeled on Class 7 final exams.'
          : 'Medium / Standard Exam: balanced conceptual understanding, short calculations, and textbook application for Class 7.';

    const subjectPrompt =
      subject === 'auto'
        ? 'Detect the closest Class 7 school subject from the content (one of: mathematics, science, english, history, geography, civics, computer, gk).'
        : `Subject: ${subject}.`;

    const instructionText = [
      `Create an engaging, accurate Class 7 (Grade 7, ages 12-13) exam quiz with exactly ${questionCount} questions.`,
      subjectPrompt,
      topic.trim() ? `Requested topic/chapter: ${topic.trim()}` : 'Derive a clear chapter/topic title from the attached material.',
      `Difficulty: ${difficultyGuide}`,
      `Question format: ${styleInstruction}`,
      uploadedFile
        ? `Base your questions strictly on the attached file (${uploadedFile.originalname}). Pull concrete facts, definitions, numbers, diagrams, or passages directly from the file.`
        : '',
      notes.trim() ? `Student study notes:\n"""\n${notes.trim()}\n"""` : '',
      'Ensure every correctAnswer matches one of the options verbatim for mcq and true-false questions. Explanations must be warm, clear, concise (1-2 sentences), and easy for a 7th grader to understand. Hints must nudge thinking without giving away the answer.',
    ]
      .filter(Boolean)
      .join('\n\n');

    const inputBlocks: Array<
      | { type: 'text'; text: string }
      | { type: 'document'; mime_type: string; data: string }
      | { type: 'image'; mime_type: string; data: string }
    > = [];

    if (uploadedFile) {
      const mime = normalizeMimeForGemini(uploadedFile);
      if (mime === 'application/pdf') {
        inputBlocks.push({
          type: 'document',
          mime_type: 'application/pdf',
          data: uploadedFile.buffer.toString('base64'),
        });
      } else if (mime.startsWith('image/')) {
        inputBlocks.push({
          type: 'image',
          mime_type: mime,
          data: uploadedFile.buffer.toString('base64'),
        });
      } else {
        const textContent = uploadedFile.buffer.toString('utf-8').slice(0, 28000);
        inputBlocks.push({
          type: 'text',
          text: `Attached text file (${uploadedFile.originalname}):\n"""\n${textContent}\n"""`,
        });
      }
    }

    inputBlocks.push({ type: 'text', text: instructionText });

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are a friendly, accurate Class 7 school teacher who creates interactive, curriculum-aligned exam quizzes. Never invent fake citations. Respond strictly in the requested JSON format.',
      input: inputBlocks,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string', description: 'Short engaging quiz title for a Class 7 student.' },
            detectedSubject: {
              type: 'string',
              description:
                'One of: mathematics, science, english, history, geography, civics, computer, gk',
            },
            topic: { type: 'string', description: 'Chapter or topic name.' },
            questions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  type: { type: 'string', enum: ['mcq', 'true-false', 'fill-blank'] },
                  prompt: { type: 'string' },
                  options: { type: 'array', items: { type: 'string' } },
                  correctAnswer: { type: 'string' },
                  explanation: { type: 'string' },
                  hint: { type: 'string' },
                  topicTag: { type: 'string' },
                },
                required: ['type', 'prompt', 'options', 'correctAnswer', 'explanation', 'hint', 'topicTag'],
              },
            },
          },
          required: ['title', 'topic', 'questions'],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      throw new Error('Empty response received from Gemini.');
    }

    const rawJson = JSON.parse(rawText);
    const validated = QuizOutputSchema.parse(rawJson);

    const detected = (validated.detectedSubject || '').toLowerCase();
    const resolvedSubject =
      subject !== 'auto' && VALID_SUBJECTS.has(subject)
        ? subject
        : VALID_SUBJECTS.has(detected)
          ? detected
          : 'science';

    const quizId = `quiz-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const normalizedQuestions = validated.questions.map((q, idx) => {
      let options = q.options ?? [];
      if (q.type === 'true-false') {
        options = ['True', 'False'];
      }
      if (q.type === 'fill-blank') {
        options = [];
      }
      return {
        id: `${quizId}-q${idx + 1}`,
        type: q.type,
        prompt: q.prompt.trim(),
        options: options.map((o) => o.trim()).filter(Boolean),
        correctAnswer: q.correctAnswer.trim(),
        explanation: q.explanation.trim(),
        hint: (q.hint || 'Think about the core rule from this chapter.').trim(),
        topicTag: (q.topicTag || validated.topic).trim(),
      };
    });

    const sourceLabel = uploadedFile
      ? uploadedFile.originalname
      : notes.trim()
        ? 'Pasted Notes'
        : 'AI Topic Quiz';

    res.json({
      quiz: {
        id: quizId,
        title: validated.title.trim(),
        subject: resolvedSubject,
        topic: validated.topic.trim(),
        difficulty,
        sourceLabel,
        createdAt: new Date().toISOString(),
        isBuiltIn: false,
        questions: normalizedQuestions,
      },
    });
  } catch (err) {
    console.error('[quiz/generate error]', err);
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

app.post('/api/quiz/explain', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: 'The Gemini API key is not configured yet. Please check Settings > Secrets.',
      });
    }

    const parsed = ExplainBodySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please provide a valid question to explain.' });
    }

    const { subject, question, correctAnswer, userAnswer, existingExplanation } = parsed.data;

    const prompt = [
      `A Class 7 student is practicing ${subject} and wants a clearer, friendlier explanation.`,
      `Question: ${question}`,
      userAnswer ? `Student answered: ${userAnswer}` : '',
      `Correct answer: ${correctAnswer}`,
      existingExplanation ? `Short explanation already shown: ${existingExplanation}` : '',
      'Give a warm, step-by-step explanation (3-4 short lines) using a simple real-life example or memory trick suited for a 12-13 year old. Use plain text with no markdown headers.',
    ]
      .filter(Boolean)
      .join('\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: 'You are an encouraging Class 7 tutor who explains concepts clearly with simple everyday analogies.',
      input: prompt,
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const explanation = interaction.output_text?.trim();
    if (!explanation) {
      throw new Error('Empty explanation returned.');
    }

    res.json({ explanation });
  } catch (err) {
    console.error('[quiz/explain error]', err);
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

app.post('/api/diagram/generate', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: 'The Gemini API key is not configured yet. Please check Settings > Secrets.',
      });
    }

    const parsed = DiagramBodySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Enter a topic between 2 and 140 characters.' });
    }

    const { subject, topic, labelCount } = parsed.data;

    const svgPrompt = [
      `Design a clean, crisp, textbook-quality educational SVG diagram for a Class 7 ${subject} student about: "${topic}".`,
      'Requirements (follow strictly):',
      '1. Root element: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">',
      '2. Organize the entire illustration into 4 to 6 distinct semantic top-level <g> layer groups so the student can toggle, reorder, and recolor each layer independently. Every top-level <g> must have a unique id (like id="layer-backdrop", id="layer-main-structure", id="layer-details", id="layer-arrows", id="layer-labels") AND a human-readable data-layer-name attribute (like data-layer-name="Background Grid").',
      '3. Include a clean soft background rectangle inside the first <g> layer (never pure black or neon).',
      `4. Include exactly ${labelCount} clear, well-spaced, non-overlapping <text> labels (font-family="DM Sans, sans-serif", readable font-size 13-16px, crisp high-contrast dark fill) inside the "layer-labels" group, connected cleanly to diagram parts with subtle leader lines.`,
      '5. Use flat, clean textbook vector shapes (<rect>, <circle>, <ellipse>, <path>, <polygon>, <line>, <polyline>). Use harmonious colors matching the subject. Keep all shapes neatly centered inside the 800x500 frame with at least 40px padding.',
      '6. Do NOT include <script>, <foreignObject>, external image links, event handlers, or markdown commentary. Return raw SVG only.',
    ].join('\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are an expert educational vector illustrator creating clean, well-proportioned, multi-layer SVG textbook diagrams for middle school students.',
      input: svgPrompt,
      store: false,
    });

    const rawText = interaction.output_text ?? '';
    const sanitizedSvg = stripUnsafeSvgServer(rawText);
    const resolvedSubject = VALID_SUBJECTS.has(subject) ? subject : 'science';

    res.json({
      diagram: {
        id: `diag-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: topic.trim(),
        subject: resolvedSubject,
        topic: topic.trim(),
        description: `Editable layered ${resolvedSubject} diagram for "${topic.trim()}".`,
        svg: sanitizedSvg,
        originalSvg: sanitizedSvg,
        createdAt: new Date().toISOString(),
        isBuiltIn: false,
      },
    });
  } catch (err) {
    console.error('[diagram/generate error]', err);
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`vedanshhh quizzerr server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
