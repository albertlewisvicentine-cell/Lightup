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
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export type DocCategory = 'policy' | 'poster' | 'event' | 'trail';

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

function getCategoryInstructions(category: DocCategory): string {
  switch (category) {
    case 'poster':
      return [
        'This upload is a community development poster, neighborhood flyer, or public outreach notice.',
        'Extract visible text across all languages (English, Spanish, Tagalog, etc.) and structure:',
        '- Event or initiative headline, organizer/agency, target neighborhood/city',
        '- Dates, times, street address/venue, and RSVP/contact phone, email, or URL',
        '- Key programs, volunteer calls, petition/comment deadlines, or public meeting details',
        '- Any safety, accessibility, transit, or bike parking notices printed on the poster.',
      ].join('\n');
    case 'event':
      return [
        'This upload is a community event schedule, workshop flyer, bike rodeo agenda, or council hearing packet.',
        'Extract structured schedule items including:',
        '- Event titles, dates, start/end times, location/address, host organization',
        '- Registration/permit notes, age or equipment requirements, languages offered',
        '- Route, road closure, parking, or rider safety notes if listed.',
      ].join('\n');
    case 'trail':
      return [
        'This upload is an "Off the Beaten Paths" bike trail photo or rider field submission.',
        'Carefully describe what is visibly shown without inventing a specific location if no sign/landmark confirms it:',
        '- Surface type (paved, packed dirt, gravel, sand, boardwalk), trail width, and surroundings',
        '- Any visible hazards (ruts, loose gravel, flooding, sand drift, blind turns, heavy brush, shared pedestrian traffic)',
        '- Any visible signs, restrictions, shade, or lighting conditions',
        '- Practical bike/e-bike safety tips appropriate for the observed terrain.',
      ].join('\n');
    default:
      return [
        'Summarize the core purpose, key takeaways, structured facts/fields/tables, and any safety, compliance, deadline, or action items relevant to micro-mobility education, community development posters/events, or retail operations.',
        'If this file contains event dates, times, locations, or contact info, include them clearly in structuredData.',
      ].join('\n');
  }
}

export async function analyzeUploadedDocument(params: {
  buffer: Buffer;
  fileName: string;
  mimeType: string;
  lang: 'en' | 'es' | 'tl';
  question?: string;
  category?: DocCategory;
}): Promise<DocumentAnalysisResult> {
  if (!process.env['GEMINI_API_KEY']) {
    throw new Error('Document analysis service is not configured yet. Please check Settings > Secrets.');
  }

  const languageName = LANG_LABEL[params.lang] || 'English';
  const isImage = params.mimeType.startsWith('image/');
  const category: DocCategory = params.category ?? (isImage ? 'poster' : 'policy');
  const userQuestion = params.question?.trim();
  const promptText = [
    `Analyze the attached ${isImage ? 'image' : 'document'} ("${params.fileName}") thoroughly and accurately.`,
    `Respond in ${languageName}.`,
    'Ground every claim, figure, date, policy rule, location, or visual detail strictly in the attached file.',
    'Do not invent facts, locations, contact info, or external citations that are not visibly present.',
    getCategoryInstructions(category),
    userQuestion
      ? `The user specifically asked: "${userQuestion}". Make sure the summary and key points directly answer this question using evidence from the file.`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  let uploadedFileName: string | null = null;

  try {
    let mediaBlock:
      | { type: 'document'; mime_type: string; data: string }
      | { type: 'document'; mime_type: string; uri: string }
      | { type: 'image'; mime_type: string; data: string }
      | { type: 'image'; mime_type: string; uri: string };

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
      mediaBlock = isImage
        ? { type: 'image', mime_type: params.mimeType, uri: uploaded.uri }
        : { type: 'document', mime_type: params.mimeType, uri: uploaded.uri };
    } else {
      const base64Data = params.buffer.toString('base64');
      mediaBlock = isImage
        ? { type: 'image', mime_type: params.mimeType, data: base64Data }
        : { type: 'document', mime_type: params.mimeType, data: base64Data };
    }

    const interaction = await geminiClient.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        category === 'trail'
          ? 'You are a careful outdoor cycling and trail safety reviewer for SouthBay ClearRide. Describe visible trail surfaces, conditions, and hazards strictly grounded in the photo. Never fabricate street addresses or trail names that are not visible.'
          : 'You are a careful civic safety, community development, and transportation document analyst for SouthBay ClearRide. Extract structured, verifiable facts strictly grounded in the uploaded document or image poster. Never fabricate numbers, event dates, addresses, or legal citations.',
      input: [
        mediaBlock,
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
