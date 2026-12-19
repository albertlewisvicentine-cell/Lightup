import { GoogleGenAI } from '@google/genai';

const apiKey = process.env['GEMINI_API_KEY'];

export const geminiClient = new GoogleGenAI({
  apiKey: apiKey || '',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

export const ALLOWED_DOC_MIMES = new Set<string>([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
]);

export interface DocumentAnalysisResult {
  summary: string;
  keyPoints: string[];
  structuredData: Array<{ label: string; value: string }>;
  safetyAlerts: string[];
}

const LANG_LABEL: Record<'en' | 'es' | 'tl', string> = {
  en: 'English',
  es: 'Spanish (Español)',
  tl: 'Tagalog',
};

const INLINE_LIMIT_BYTES = 10 * 1024 * 1024; // Use Files API above 10 MB

export async function analyzeUploadedDocument(params: {
  buffer: Buffer;
  fileName: string;
  mimeType: string;
  lang: 'en' | 'es' | 'tl';
  question?: string;
}): Promise<DocumentAnalysisResult> {
  if (!process.env['GEMINI_API_KEY']) {
    throw new Error('Document analysis service is not configured yet. Please check Settings > Secrets.');
  }

  const languageName = LANG_LABEL[params.lang] || 'English';
  const userQuestion = params.question?.trim();
  const promptText = [
    `Analyze the attached document ("${params.fileName}") thoroughly and accurately.`,
    `Respond in ${languageName}.`,
    'Ground every claim, figure, date, policy rule, or extracted field strictly in the attached document.',
    'Do not invent facts or external citations that are not present in the file.',
    userQuestion
      ? `The user specifically asked: "${userQuestion}". Make sure the summary and key points directly answer this question using evidence from the document.`
      : 'Summarize the core purpose, key takeaways, structured facts/fields/tables, and any safety, compliance, deadline, or action items relevant to micro-mobility education, community safety, or retail operations.',
  ].join('\n');

  let uploadedFileName: string | null = null;

  try {
    let documentBlock:
      | { type: 'document'; mime_type: string; data: string }
      | { type: 'document'; mime_type: string; uri: string };

    if (params.buffer.byteLength > INLINE_LIMIT_BYTES) {
      const uint8 = new Uint8Array(params.buffer);
      const blob = new Blob([uint8], { type: params.mimeType });
      const uploaded = await geminiClient.files.upload({
        file: blob,
        config: {
          mimeType: params.mimeType,
          displayName: params.fileName.slice(0, 120),
        },
      });
      if (!uploaded.uri || !uploaded.name) {
        throw new Error('Failed to stage large file for analysis.');
      }
      uploadedFileName = uploaded.name;
      documentBlock = {
        type: 'document',
        mime_type: params.mimeType,
        uri: uploaded.uri,
      };
    } else {
      documentBlock = {
        type: 'document',
        mime_type: params.mimeType,
        data: params.buffer.toString('base64'),
      };
    }

    const interaction = await geminiClient.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are a careful civic safety and transportation document analyst for SouthBay ClearRide. Extract structured, verifiable facts strictly grounded in the uploaded document. Never fabricate numbers or legal citations.',
      input: [
        documentBlock,
        {
          type: 'text',
          text: promptText,
        },
      ],
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            summary: {
              type: 'string',
              description: 'Clear 2-4 sentence executive summary grounded in the document.',
            },
            keyPoints: {
              type: 'array',
              items: { type: 'string' },
              description: '4 to 8 concrete takeaways extracted from the document.',
            },
            structuredData: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  label: { type: 'string' },
                  value: { type: 'string' },
                },
                required: ['label', 'value'],
              },
              description: 'Structured facts, metrics, dates, contacts, policy rules, or table highlights.',
            },
            safetyAlerts: {
              type: 'array',
              items: { type: 'string' },
              description: 'Compliance requirements, deadlines, hazards, or recommended actions found in the file.',
            },
          },
          required: ['summary', 'keyPoints', 'structuredData', 'safetyAlerts'],
        },
      },
    });

    const raw = interaction.output_text?.trim() || '{}';
    const parsed = JSON.parse(raw) as Partial<DocumentAnalysisResult>;
    return {
      summary: typeof parsed.summary === 'string' ? parsed.summary : 'No summary could be generated.',
      keyPoints: Array.isArray(parsed.keyPoints)
        ? parsed.keyPoints.filter((item): item is string => typeof item === 'string')
        : [],
      structuredData: Array.isArray(parsed.structuredData)
        ? parsed.structuredData.filter(
            (item): item is { label: string; value: string } =>
              typeof item === 'object' &&
              item !== null &&
              typeof item.label === 'string' &&
              typeof item.value === 'string',
          )
        : [],
      safetyAlerts: Array.isArray(parsed.safetyAlerts)
        ? parsed.safetyAlerts.filter((item): item is string => typeof item === 'string')
        : [],
    };
  } finally {
    if (uploadedFileName) {
      try {
        await geminiClient.files.delete({ name: uploadedFileName });
      } catch (err) {
        console.error('Failed to clean up temporary uploaded Gemini file:', err);
      }
    }
  }
}

export async function askFollowUpAboutAnalysis(params: {
  fileName: string;
  summary: string;
  keyPoints: string[];
  structuredData: Array<{ label: string; value: string }>;
  safetyAlerts: string[];
  question: string;
  lang: 'en' | 'es' | 'tl';
}): Promise<string> {
  if (!process.env['GEMINI_API_KEY']) {
    throw new Error('Document analysis service is not configured yet. Please check Settings > Secrets.');
  }

  const languageName = LANG_LABEL[params.lang] || 'English';
  const contextText = JSON.stringify(
    {
      fileName: params.fileName,
      summary: params.summary,
      keyPoints: params.keyPoints,
      structuredData: params.structuredData,
      safetyAlerts: params.safetyAlerts,
    },
    null,
    2,
  );

  const interaction = await geminiClient.interactions.create({
    model: 'gemini-helium',
    system_instruction: `Answer the user's question in ${languageName}, strictly grounded in the extracted document summary and structured fields provided. If the extracted fields do not contain the answer, clearly say so and suggest re-uploading the file with that question.`,
    input: `Extracted Document Context:\n${contextText}\n\nQuestion: ${params.question}`,
    generation_config: { thinking_level: 'low' },
    store: false,
  });

  return interaction.output_text?.trim() || 'No answer was returned for that question.';
}
