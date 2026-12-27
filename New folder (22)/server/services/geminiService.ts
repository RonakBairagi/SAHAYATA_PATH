import { GoogleGenAI, Type, type FunctionDeclaration } from '@google/genai';
import { z } from 'zod';
import {
  AssistantActionSuggestion,
  AssistantCitation,
  AssistantResponse,
  Language,
  SchemeRecord,
} from '../../src/types/scheme.js';
import { evaluateSchemeFit } from '../../src/utils/eligibilityEngine.js';
import { serverConfig } from '../config.js';
import { SchemeProvider } from './schemeProvider.js';

const UNVERIFIED_MESSAGE: Record<Language, string> = {
  en: 'I could not verify this information from the available official source. Please confirm it with the relevant department.',
  bn: 'উপলব্ধ সরকারি সূত্র থেকে আমি এই তথ্যটি যাচাই করতে পারিনি। অনুগ্রহ করে সংশ্লিষ্ট দপ্তরে যোগাযোগ করে নিশ্চিত করুন।',
  hi: 'उपलब्ध आधिकारिक स्रोत से मैं इस जानकारी की पुष्टि नहीं कर सका। कृपया संबंधित विभाग से पुष्टि करें।',
};

const ToolArgsSchemas = {
  searchSchemes: z.object({ query: z.string().min(1).max(120) }),
  getSchemeDetails: z.object({ schemeId: z.string().min(1).max(80) }),
  getSchemeDocuments: z.object({ schemeId: z.string().min(1).max(80) }),
  checkSchemeConditions: z.object({
    schemeId: z.string().min(1).max(80),
    answers: z.record(z.string(), z.string()).optional(),
  }),
  getVerifiedOffice: z.object({ schemeId: z.string().min(1).max(80) }),
  getOfficialApplicationLink: z.object({ schemeId: z.string().min(1).max(80) }),
  getFollowUpInstructions: z.object({ schemeId: z.string().min(1).max(80) }),
};

const functionDeclarations: FunctionDeclaration[] = [
  {
    name: 'searchSchemes',
    description: 'Search the verified curated welfare schemes catalogue by keyword or category.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: { type: Type.STRING, description: 'Search term such as health, pension, woman, ration, worker, or scheme name.' },
      },
      required: ['query'],
    },
  },
  {
    name: 'getSchemeDetails',
    description: 'Get verified scheme summary, conditions, source URL, and last verified date.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        schemeId: { type: Type.STRING, description: 'Scheme id such as lakshmir-bhandar, swasthya-sathi, khadya-sathi, old-age-pension-wb, kanyashree-prakalpa, or e-shram.' },
      },
      required: ['schemeId'],
    },
  },
  {
    name: 'getSchemeDocuments',
    description: 'Get the list of required documents and what details (spelling, category, bank link) to check before applying.',
    parameters: {
      type: Type.OBJECT,
      properties: { schemeId: { type: Type.STRING } },
      required: ['schemeId'],
    },
  },
  {
    name: 'checkSchemeConditions',
    description: 'Evaluate non-sensitive fit-check answers deterministically (never returns approval).',
    parameters: {
      type: Type.OBJECT,
      properties: {
        schemeId: { type: Type.STRING },
      },
      required: ['schemeId'],
    },
  },
  {
    name: 'getVerifiedOffice',
    description: 'Retrieve verified official portal/helpline or local-confirmation guidance for a scheme.',
    parameters: {
      type: Type.OBJECT,
      properties: { schemeId: { type: Type.STRING } },
      required: ['schemeId'],
    },
  },
  {
    name: 'getOfficialApplicationLink',
    description: 'Get the official application channel and URL for a scheme.',
    parameters: {
      type: Type.OBJECT,
      properties: { schemeId: { type: Type.STRING } },
      required: ['schemeId'],
    },
  },
  {
    name: 'getFollowUpInstructions',
    description: 'Get receipt retention and post-submission follow-up instructions for a scheme.',
    parameters: {
      type: Type.OBJECT,
      properties: { schemeId: { type: Type.STRING } },
      required: ['schemeId'],
    },
  },
];

function makeCitation(scheme: SchemeRecord, language: Language): AssistantCitation {
  return {
    schemeId: scheme.id,
    schemeName: scheme.name[language],
    sourceName: scheme.officialSource.name,
    sourceUrl: scheme.officialSource.url,
    lastVerifiedDate: scheme.officialSource.lastVerifiedDate,
    excerpt: scheme.shortSummary[language],
  };
}

function buildSuggestedActions(scheme: SchemeRecord | null, language: Language): AssistantActionSuggestion[] {
  if (!scheme) {
    return [
      {
        title: language === 'bn' ? 'প্রকল্প খুঁজুন' : language === 'hi' ? 'योजनाएं खोजें' : 'Browse verified schemes',
        type: 'fit_check',
      },
    ];
  }
  return [
    {
      title:
        language === 'bn'
          ? `${scheme.name.bn}-এর ফিট-চেক করুন`
          : language === 'hi'
          ? `${scheme.name.hi} की फिट-चेक करें`
          : `Run fit-check for ${scheme.name.en}`,
      type: 'fit_check',
      schemeId: scheme.id,
    },
    {
      title:
        language === 'bn'
          ? 'ডকুমেন্ট মিলিয়ে দেখুন'
          : language === 'hi'
          ? 'दस्तावेज चेकलिस्ट देखें'
          : 'Check required documents',
      type: 'document',
      schemeId: scheme.id,
    },
    {
      title:
        language === 'bn'
          ? 'সরকারি অফিস ও প্রশ্ন দেখুন'
          : language === 'hi'
          ? 'कार्यालय और प्रश्न देखें'
          : 'View office guidance & questions',
      type: 'office',
      schemeId: scheme.id,
    },
    {
      title:
        language === 'bn'
          ? 'প্রিন্টযোগ্য চেকলিস্ট তৈরি করুন'
          : language === 'hi'
          ? 'प्रिंट करने योग्य चेकलिस्ट'
          : 'Open printable checklist',
      type: 'print',
      schemeId: scheme.id,
    },
  ];
}

async function executeValidatedTool(
  provider: SchemeProvider,
  name: string,
  rawArgs: unknown,
  language: Language,
  collectedCitations: Map<string, AssistantCitation>
): Promise<Record<string, unknown>> {
  try {
    switch (name) {
      case 'searchSchemes': {
        const args = ToolArgsSchemas.searchSchemes.parse(rawArgs);
        const matches = await provider.searchSchemes({ q: args.query });
        for (const m of matches.slice(0, 3)) {
          collectedCitations.set(m.id, makeCitation(m, language));
        }
        return {
          found: matches.length,
          schemes: matches.map((s) => ({
            id: s.id,
            name: s.name[language],
            category: s.category,
            summary: s.shortSummary[language],
            sourceUrl: s.officialSource.url,
            lastVerifiedDate: s.officialSource.lastVerifiedDate,
          })),
        };
      }
      case 'getSchemeDetails': {
        const args = ToolArgsSchemas.getSchemeDetails.parse(rawArgs);
        const scheme = await provider.getSchemeById(args.schemeId);
        if (!scheme) return { error: 'Scheme not found in curated official records.' };
        collectedCitations.set(scheme.id, makeCitation(scheme, language));
        return {
          id: scheme.id,
          name: scheme.name[language],
          jurisdiction: scheme.jurisdiction,
          state: scheme.state,
          summary: scheme.shortSummary[language],
          benefitOverview: scheme.benefitOverview[language],
          keyConditions: scheme.keyConditionsSummary.map((c) => c[language]),
          caveat: scheme.caveat[language],
          sourceName: scheme.officialSource.name,
          sourceUrl: scheme.officialSource.url,
          lastVerifiedDate: scheme.officialSource.lastVerifiedDate,
        };
      }
      case 'getSchemeDocuments': {
        const args = ToolArgsSchemas.getSchemeDocuments.parse(rawArgs);
        const scheme = await provider.getSchemeById(args.schemeId);
        if (!scheme) return { error: 'Scheme not found.' };
        collectedCitations.set(scheme.id, makeCitation(scheme, language));
        return {
          schemeName: scheme.name[language],
          documents: scheme.documents.map((d) => ({
            name: d.name[language],
            whyRequired: d.whyRequired[language],
            whatToCheck: d.whatToCheck[language],
            sourceUrl: d.sourceUrl,
          })),
          privacyReminder: 'Never ask the user for Aadhaar numbers, bank numbers, OTPs, or ID photos.',
        };
      }
      case 'checkSchemeConditions': {
        const args = ToolArgsSchemas.checkSchemeConditions.parse(rawArgs);
        const scheme = await provider.getSchemeById(args.schemeId);
        if (!scheme) return { error: 'Scheme not found.' };
        collectedCitations.set(scheme.id, makeCitation(scheme, language));
        const evaluation = evaluateSchemeFit(scheme, args.answers || {});
        return {
          schemeName: scheme.name[language],
          label: evaluation.label,
          summary: evaluation.summary[language],
          conditionsToConfirm: scheme.keyConditionsSummary.map((c) => c[language]),
          disclaimer: evaluation.disclaimer[language],
        };
      }
      case 'getVerifiedOffice': {
        const args = ToolArgsSchemas.getVerifiedOffice.parse(rawArgs);
        const scheme = await provider.getSchemeById(args.schemeId);
        if (!scheme) return { error: 'Scheme not found.' };
        collectedCitations.set(scheme.id, makeCitation(scheme, language));
        const offices = await provider.getOfficesForScheme(scheme.id);
        return {
          schemeName: scheme.name[language],
          offices: offices.map((o) => ({
            name: o.name[language],
            address: o.address[language],
            contactNumber: o.contactNumber ?? 'Verify on official portal',
            officialWebsite: o.officialWebsite,
            verificationStatus: o.verificationStatus,
            verificationNote: o.verificationNote[language],
          })),
          questionsToAsk: scheme.questionsToAskAtOffice.map((q) => q[language]),
        };
      }
      case 'getOfficialApplicationLink': {
        const args = ToolArgsSchemas.getOfficialApplicationLink.parse(rawArgs);
        const scheme = await provider.getSchemeById(args.schemeId);
        if (!scheme) return { error: 'Scheme not found.' };
        collectedCitations.set(scheme.id, makeCitation(scheme, language));
        return {
          schemeName: scheme.name[language],
          mode: scheme.applicationChannel.mode,
          summary: scheme.applicationChannel.summary[language],
          officialUrl: scheme.applicationChannel.officialUrl,
        };
      }
      case 'getFollowUpInstructions': {
        const args = ToolArgsSchemas.getFollowUpInstructions.parse(rawArgs);
        const scheme = await provider.getSchemeById(args.schemeId);
        if (!scheme) return { error: 'Scheme not found.' };
        collectedCitations.set(scheme.id, makeCitation(scheme, language));
        return {
          schemeName: scheme.name[language],
          channel: scheme.followUp.channel[language],
          instructions: scheme.followUp.instructions[language],
          retainItems: scheme.followUp.retainItems.map((i) => i[language]),
          delayOrIssueRoute: scheme.followUp.delayOrIssueRoute[language],
        };
      }
      default:
        return { error: `Disallowed or unknown tool: ${name}` };
    }
  } catch (err) {
    return { error: 'Invalid tool parameters supplied.' };
  }
}

async function detectRelevantScheme(
  provider: SchemeProvider,
  message: string,
  explicitSchemeId?: string
): Promise<SchemeRecord | null> {
  if (explicitSchemeId) {
    const direct = await provider.getSchemeById(explicitSchemeId);
    if (direct) return direct;
  }
  const lower = message.toLowerCase();
  const all = await provider.searchSchemes({});
  for (const s of all) {
    if (
      lower.includes(s.id.replace(/-/g, ' ')) ||
      lower.includes(s.name.en.toLowerCase()) ||
      lower.includes(s.name.bn) ||
      lower.includes(s.name.hi)
    ) {
      return s;
    }
  }
  if (/health|hospital|medical|স্বাস্থ্য|হাসপাতাল|स्वास्थ्य|अस्पताल/.test(lower)) {
    return provider.getSchemeById('swasthya-sathi');
  }
  if (/ration|food|grain|রেশন|খাদ্য|राशन|खाद्य/.test(lower)) {
    return provider.getSchemeById('khadya-sathi');
  }
  if (/pension|elder|senior|old age|পেনশন|বার্ধক্য|প্রবীণ|पेंशन|वृद्ध/.test(lower)) {
    return provider.getSchemeById('old-age-pension-wb');
  }
  if (/girl|student|school|college|scholar|কন্যাশ্রী|ছাত্রী|শিক্ষা|कन्याश्री|छात्रा/.test(lower)) {
    return provider.getSchemeById('kanyashree-prakalpa');
  }
  if (/worker|labour|wage|shram|শ্রমিক|দিনমজুর|ই-শ্রম|कामगार|श्रमिक|ई-श्रम/.test(lower)) {
    return provider.getSchemeById('e-shram');
  }
  if (/woman|women|lakshmi|bhandar|মহিলা|লক্ষ্মী|ভাণ্ডার|महिला|लक्ष्मी|भंडार/.test(lower)) {
    return provider.getSchemeById('lakshmir-bhandar');
  }
  return null;
}

/**
 * Deterministic, strictly grounded local fallback used when GEMINI_API_KEY is absent or fails.
 */
async function localGroundedFallback(
  provider: SchemeProvider,
  message: string,
  language: Language,
  schemeId?: string
): Promise<AssistantResponse> {
  const lower = message.toLowerCase();
  const scheme = await detectRelevantScheme(provider, message, schemeId);

  // Explicit question about "may fit" vs "approved"
  if (/may fit|guarantee|approv|confirmed|অনুমোদন|নিশ্চিত যোগ্য|स्वीकृत|पक्की पात्रता/.test(lower)) {
    const reply =
      language === 'bn'
        ? '“সম্ভবত প্রযোজ্য (MAY FIT)” মানে হলো আপনার দেওয়া উত্তরগুলো তালিকাভুক্ত প্রাথমিক শর্তের সাথে মিলছে। এটি কোনোভাবেই সরকারি অনুমোদন বা নিশ্চিত যোগ্যতা নয়। চূড়ান্ত সিদ্ধান্ত শুধুমাত্র সংশ্লিষ্ট সরকারি দপ্তর নেয়।'
        : language === 'hi'
        ? '“संभवतः उपयुक्त (MAY FIT)” का अर्थ है कि आपके उत्तर बुनियादी सूचीबद्ध शर्तों से मेल खाते हैं। यह सरकारी स्वीकृति या पक्की पात्रता नहीं है। अंतिम निर्णय केवल आधिकारिक विभाग लेता है।'
        : '"MAY FIT" means your answers appear consistent with the basic listed conditions. It is NOT government approval or guaranteed eligibility. Only the official department confirms eligibility after reviewing documents.';
    return {
      reply,
      grounded: true,
      mode: 'local_grounded_fallback',
      language,
      citations: scheme ? [makeCitation(scheme, language)] : [],
      suggestedActions: buildSuggestedActions(scheme, language),
    };
  }

  if (!scheme) {
    return {
      reply: `${UNVERIFIED_MESSAGE[language]}\n\n${
        language === 'bn'
          ? 'বর্তমানে এই ডেমোতে যাচাইকৃত প্রকল্পগুলো হলো: লক্ষ্মীর ভাণ্ডার, স্বাস্থ্য সাথী, খাদ্য সাথী, বার্ধক্য ভাতা (জয় বাংলা / সমর্থ), কন্যাশ্রী ও ই-শ্রম।'
          : language === 'hi'
          ? 'वर्तमान में इस डेमो में उपलब्ध सत्यापित योजनाएं हैं: लक्ष्मीर भंडार, स्वास्थ्य साथी, खाद्य साथी, वृद्धावस्था पेंशन, कन्याश्री और ई-श्रम।'
          : 'Currently, this demo covers verified records for: Lakshmir Bhandar, Swasthya Sathi, Khadya Sathi, Old Age Pension (Jai Bangla / Samarth WB), Kanyashree Prakalpa, and e-Shram.'
      }`,
      grounded: true,
      mode: 'local_grounded_fallback',
      language,
      citations: [],
      uncertaintyNote: UNVERIFIED_MESSAGE[language],
      suggestedActions: buildSuggestedActions(null, language),
    };
  }

  const offices = await provider.getOfficesForScheme(scheme.id);
  const asksDocs = /doc|paper|aadhaar|bank|passbook|card|spelling|নথি|কাগজ|ব্যাঙ্ক|বানান|দস্তাবেজ|दस्तावेज|कागज|बैंक|वर्तनी/.test(lower);
  const asksOffice = /office|where|contact|helpline|number|phone|ask|অফিস|কোথায়|নম্বর|প্রশ্ন|কার्यालय|कार्यालय|कहाँ|हेल्पलाइन/.test(lower);
  const asksFollowUp = /track|status|slip|sms|reject|delay|follow|স্ট্যাটাস|রশিদ|বাতিল|দেরি|स्थिति|रसीद|अस्वीकृत/.test(lower);

  let reply = '';
  if (asksDocs) {
    const docList = scheme.documents
      .map((d) => `• ${d.name[language]} — ${d.whatToCheck[language]}`)
      .join('\n');
    reply =
      language === 'bn'
        ? `${scheme.name.bn}-এর জন্য যাচাইযোগ্য নথি (কোনো আধার/ব্যাঙ্ক নম্বর এখানে লিখবেন না):\n${docList}\n\nসূত্র: ${scheme.officialSource.name} (যাচাই: ${scheme.officialSource.lastVerifiedDate})`
        : language === 'hi'
        ? `${scheme.name.hi} के लिए जांचने योग्य दस्तावेज (यहाँ आधार/बैंक नंबर न लिखें):\n${docList}\n\nस्रोत: ${scheme.officialSource.name} (जांच: ${scheme.officialSource.lastVerifiedDate})`
        : `Documents to prepare and check for ${scheme.name.en} (never enter Aadhaar/bank numbers here):\n${docList}\n\nSource: ${scheme.officialSource.name} (verified ${scheme.officialSource.lastVerifiedDate}).`;
  } else if (asksOffice) {
    const officeList = offices
      .map((o) => `• ${o.name[language]}${o.contactNumber ? ` (${o.contactNumber})` : ''} — ${o.officialWebsite}`)
      .join('\n');
    const qList = scheme.questionsToAskAtOffice.map((q) => `• ${q[language]}`).join('\n');
    reply =
      language === 'bn'
        ? `${scheme.name.bn}-এর সরকারি যোগাযোগ সূত্র:\n${officeList}\n\nঅফিসে যে প্রশ্নগুলো করবেন:\n${qList}`
        : language === 'hi'
        ? `${scheme.name.hi} के आधिकारिक संपर्क स्रोत:\n${officeList}\n\nकार्यालय में पूछने योग्य प्रश्न:\n${qList}`
        : `Verified official contact guidance for ${scheme.name.en}:\n${officeList}\n\nQuestions to ask at the office:\n${qList}`;
  } else if (asksFollowUp) {
    reply =
      language === 'bn'
        ? `${scheme.name.bn} — ফলো-আপ নির্দেশনা:\n• মাধ্যম: ${scheme.followUp.channel.bn}\n• রাখুন: ${scheme.followUp.retainItems.map((i) => i.bn).join(', ')}\n• দেরি/সমস্যা হলে: ${scheme.followUp.delayOrIssueRoute.bn}`
        : language === 'hi'
        ? `${scheme.name.hi} — फॉलो-अप निर्देश:\n• माध्यम: ${scheme.followUp.channel.hi}\n• संभालकर रखें: ${scheme.followUp.retainItems.map((i) => i.hi).join(', ')}\n• देरी/समस्या होने पर: ${scheme.followUp.delayOrIssueRoute.hi}`
        : `${scheme.name.en} — Follow-up guidance:\n• Channel: ${scheme.followUp.channel.en}\n• Retain: ${scheme.followUp.retainItems.map((i) => i.en).join(', ')}\n• If delayed or rejected: ${scheme.followUp.delayOrIssueRoute.en}`;
  } else {
    const conds = scheme.keyConditionsSummary.map((c) => `• ${c[language]}`).join('\n');
    reply =
      language === 'bn'
        ? `${scheme.name.bn}\n${scheme.shortSummary.bn}\n\nপ্রধান শর্তাবলী (সরকারি সূত্রে যাচাইযোগ্য):\n${conds}\n\nপরবর্তী ধাপ: ফিট-চেক করুন এবং কাগজপত্রের বানান ও ব্যাঙ্ক লিঙ্ক মিলিয়ে নিন। এটি অনুমোদনের নিশ্চয়তা নয়।`
        : language === 'hi'
        ? `${scheme.name.hi}\n${scheme.shortSummary.hi}\n\nमुख्य शर्तें (आधिकारिक स्रोत से सत्यापित करें):\n${conds}\n\nअगला कदम: फिट-चेक करें और दस्तावेजों की वर्तनी व बैंक लिंक जांचें। यह स्वीकृति की गारंटी नहीं है।`
        : `${scheme.name.en}\n${scheme.shortSummary.en}\n\nKey conditions to check (guidance only, not approval):\n${conds}\n\nNext step: Run the Fit Check and verify name spellings and bank linkage on the Document Checklist.`;
  }

  return {
    reply,
    grounded: true,
    mode: 'local_grounded_fallback',
    language,
    citations: [makeCitation(scheme, language)],
    uncertaintyNote: scheme.caveat[language],
    suggestedActions: buildSuggestedActions(scheme, language),
    toolsUsed: ['local_grounded_lookup'],
  };
}

export async function askSahayataAssistant(
  provider: SchemeProvider,
  input: { message: string; language: Language; schemeId?: string }
): Promise<AssistantResponse> {
  const { message, language, schemeId } = input;

  // Reject/redact obvious sensitive data patterns immediately without forwarding to any LLM
  const looksLikeAadhaar = /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/.test(message);
  if (looksLikeAadhaar) {
    return {
      reply:
        language === 'bn'
          ? 'নিরাপত্তার জন্য এই বার্তাটি পাঠানো হয়নি। অনুগ্রহ করে কখনো আধার নম্বর, ব্যাঙ্ক অ্যাকাউন্ট নম্বর, ওটিপি বা পাসওয়ার্ড এখানে লিখবেন না।'
          : language === 'hi'
          ? 'सुरक्षा के लिए यह संदेश भेजा नहीं गया। कृपया यहाँ आधार नंबर, बैंक खाता नंबर, OTP या पासवर्ड कभी न लिखें।'
          : 'For your privacy, this message was not sent to AI. Please never share Aadhaar numbers, bank account numbers, OTPs, or passwords in Sahayata Path.',
      grounded: true,
      mode: 'local_grounded_fallback',
      language,
      citations: [],
      suggestedActions: [],
    };
  }

  if (!serverConfig.geminiApiKey) {
    return localGroundedFallback(provider, message, language, schemeId);
  }

  try {
    const ai = new GoogleGenAI({ apiKey: serverConfig.geminiApiKey });
    const collectedCitations = new Map<string, AssistantCitation>();
    const toolsUsed: string[] = [];

    const languageName = language === 'bn' ? 'Bengali (বাংলা)' : language === 'hi' ? 'Hindi (हिन्दी)' : 'English';
    const systemInstruction = `You are "Sahayata Assistant", an independent citizen welfare guidance assistant for Sahayata Path (Kolkata / West Bengal).
STRICT RULES:
1. Reply in simple, clear, respectful ${languageName}. Use short sentences and avoid heavy legal jargon.
2. ONLY state facts returned by your tool calls. NEVER invent eligibility criteria, benefit amounts, deadlines, helplines, addresses, or official processes.
3. If the tool data does not answer the question, reply: "${UNVERIFIED_MESSAGE[language]}"
4. NEVER claim government approval, guaranteed eligibility, confirmed beneficiary status, or guaranteed payment. Use "may fit" / "guidance only".
5. NEVER ask the user for Aadhaar numbers, full bank account numbers, OTPs, passwords, or document images.
6. Every factual answer must mention the scheme name, official source name/URL, and last verified date returned by tools.
${schemeId ? `The user is currently viewing schemeId: "${schemeId}".` : ''}`;

    const contents: Array<Record<string, unknown>> = [
      { role: 'user', parts: [{ text: message }] },
    ];

    let finalReply = '';
    for (let turn = 0; turn < 3; turn++) {
      const response = await ai.models.generateContent({
        model: serverConfig.geminiModel,
        contents: contents as never,
        config: {
          systemInstruction,
          temperature: 0.2,
          tools: [{ functionDeclarations }],
        },
      });

      const functionCalls = response.functionCalls;
      if (functionCalls && functionCalls.length > 0) {
        contents.push({
          role: 'model',
          parts: functionCalls.map((fc) => ({
            functionCall: { name: fc.name, args: fc.args },
          })),
        });

        const toolParts = [];
        for (const fc of functionCalls) {
          const toolName = fc.name || '';
          toolsUsed.push(toolName);
          const result = await executeValidatedTool(
            provider,
            toolName,
            fc.args,
            language,
            collectedCitations
          );
          toolParts.push({
            functionResponse: {
              name: toolName,
              response: result,
            },
          });
        }
        contents.push({ role: 'user', parts: toolParts });
        continue;
      }

      finalReply = (response.text || '').trim();
      break;
    }

    if (!finalReply) {
      return localGroundedFallback(provider, message, language, schemeId);
    }

    const citations = Array.from(collectedCitations.values());
    const primaryScheme = citations.length > 0
      ? await provider.getSchemeById(citations[0].schemeId)
      : await detectRelevantScheme(provider, message, schemeId);

    return {
      reply: finalReply,
      grounded: true,
      mode: 'gemini_live',
      language,
      citations,
      suggestedActions: buildSuggestedActions(primaryScheme, language),
      toolsUsed,
    };
  } catch (err) {
    console.error('[GeminiService] Falling back to local grounded responder:', err instanceof Error ? err.message : err);
    return localGroundedFallback(provider, message, language, schemeId);
  }
}

export async function summarizeOfficialNotice(
  input: { noticeText: string; language: Language }
): Promise<{ summary: string; mode: 'gemini_live' | 'local_grounded_fallback'; caution: string }> {
  const { noticeText, language } = input;
  const trimmed = noticeText.trim().slice(0, 5000);
  const caution =
    language === 'bn'
      ? 'শুধুমাত্র আপনার দেওয়া লেখার ভিত্তিতে সংক্ষেপ করা হয়েছে। চূড়ান্ত তথ্যের জন্য মূল সরকারি নোটিশ দেখুন।'
      : language === 'hi'
      ? 'केवल आपके द्वारा दिए गए पाठ के आधार पर संक्षेप किया गया। अंतिम पुष्टि मूल आधिकारिक सूचना से करें।'
      : 'Summarised strictly from the supplied text only. Confirm against the original official notice before acting.';

  if (!serverConfig.geminiApiKey) {
    const firstLines = trimmed
      .split(/\n+/)
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 4)
      .join(' ');
    return {
      summary:
        firstLines.length > 0
          ? `${firstLines.slice(0, 420)}${firstLines.length > 420 ? '…' : ''}`
          : UNVERIFIED_MESSAGE[language],
      mode: 'local_grounded_fallback',
      caution,
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey: serverConfig.geminiApiKey });
    const languageName = language === 'bn' ? 'Bengali' : language === 'hi' ? 'Hindi' : 'English';
    const resp = await ai.models.generateContent({
      model: serverConfig.geminiModel,
      contents: `Summarise ONLY the supplied official notice in 3-5 short bullet points in plain ${languageName}. Do NOT add any outside rules, eligibility claims, dates, or phone numbers not present in the text.\n\nSUPPLIED TEXT:\n${trimmed}`,
      config: { temperature: 0.1 },
    });
    return {
      summary: (resp.text || '').trim() || UNVERIFIED_MESSAGE[language],
      mode: 'gemini_live',
      caution,
    };
  } catch {
    return {
      summary: trimmed.slice(0, 350),
      mode: 'local_grounded_fallback',
      caution,
    };
  }
}
