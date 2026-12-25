export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  text: string;
  timestamp: string;
  suggestedProducts?: Array<{
    id: string;
    slug: string;
    name: string;
    price: number;
    rating: number;
    image?: string;
  }>;
}

// No API key is shipped with the bundle (H8). A user-supplied BYOK key
// is kept in memory for this tab only and sent as a header, never in a
// URL and never persisted to localStorage.
let byokKey = '';
const LEGACY_KEY_STORAGE = 'technikwelt_gemini_api_key';
const STORAGE_KEY_HISTORY = 'technikwelt_chat_history';

export const getStoredApiKey = (): string => {
  try {
    localStorage.removeItem(LEGACY_KEY_STORAGE);
  } catch {
    /* ignore */
  }
  return byokKey;
};

export const setStoredApiKey = (key: string): void => {
  byokKey = key.trim();
  try {
    localStorage.removeItem(LEGACY_KEY_STORAGE);
  } catch {
    /* ignore */
  }
};

export const getStoredChatHistory = (): ChatMessage[] => {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY_HISTORY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveStoredChatHistory = (messages: ChatMessage[]): void => {
  try {
    sessionStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(messages.slice(-30)));
  } catch {
    /* ignore */
  }
};

const SYSTEM_PROMPT = `Du bist der Kundenservice-Assistent von TechnikWelt (Deutschland, EUR).
Regeln:
- Erfinde keine Produkte, Preise, Bewertungen, Lagerbestände, Lieferzeiten, Garantien oder Versandbedingungen.
- Verweise für Produkte und Preise auf den Shop-Katalog, für Bestellungen auf das Kundenkonto, für Widerruf auf die Widerrufsseite.
- Gesetzliches Widerrufsrecht: 14 Tage (§ 355 BGB). Gesetzliche Gewährleistung bleibt unberührt.
- Wenn du etwas nicht sicher weißt, sage das ehrlich und verweise auf den Kundenservice.
- Antworte auf Deutsch, sofern der Nutzer nicht eine andere Sprache verwendet.`;

function localResponse(userText: string): string {
  const q = userText.toLowerCase();
  if (q.includes('widerruf') || q.includes('rücksend') || q.includes('retoure')) {
    return 'Informationen zum gesetzlichen Widerrufsrecht (14 Tage, § 355 BGB) finden Sie auf der Seite [Widerruf](/widerruf). Eine Rücksendung zu einer bezahlten Bestellung können Sie in Ihrem [Kundenkonto](/account) starten.';
  }
  if (q.includes('bestell') || q.includes('liefer') || q.includes('sendung') || q.includes('tracking')) {
    return 'Den Status Ihrer Bestellung sehen Sie in Ihrem [Kundenkonto](/account). Eine Sendungsnummer wird dort angezeigt, sobald Ihre Bestellung tatsächlich versendet wurde.';
  }
  if (q.includes('garantie') || q.includes('gewährleistung') || q.includes('defekt') || q.includes('reparatur')) {
    return 'Einen Gewährleistungsfall zu einer Bestellung können Sie über die Seite [Garantie](/warranty) melden. Ihre gesetzlichen Gewährleistungsrechte bleiben davon unberührt.';
  }
  if (q.includes('zahlung') || q.includes('bezahlen') || q.includes('vorkasse') || q.includes('kreditkarte')) {
    return 'Die verfügbaren Zahlungsarten werden im Checkout angezeigt. Eine Bestellung gilt erst als bezahlt, wenn die Zahlung bestätigt wurde.';
  }
  return 'Ich kann Ihnen bei Fragen zu Bestellungen, Widerruf und Gewährleistung helfen. Produkte und aktuelle Preise finden Sie im Shop-Katalog. Für alles Weitere wenden Sie sich bitte an unseren Kundenservice.';
}

export const sendChatMessage = async (
  messages: ChatMessage[],
  apiKeyOverride?: string
): Promise<{ text: string; products?: ChatMessage['suggestedProducts']; isLiveAi: boolean }> => {
  const apiKey = (apiKeyOverride || getStoredApiKey()).trim();
  const lastUserMessage = messages[messages.length - 1];

  if (!apiKey) {
    return { text: localResponse(lastUserMessage?.text || ''), isLiveAi: false };
  }

  try {
    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: messages.map((m) => ({
            role: m.sender === 'user' ? 'user' : 'model',
            parts: [{ text: m.text }],
          })),
          generationConfig: { temperature: 0.4, maxOutputTokens: 800 },
        }),
      }
    );
    if (!response.ok) {
      return {
        text: `${localResponse(lastUserMessage?.text || '')}\n\n*(Hinweis: Die KI-Anbindung war nicht verfügbar.)*`,
        isLiveAi: false,
      };
    }
    const data = await response.json();
    const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (!candidateText) {
      return { text: localResponse(lastUserMessage?.text || ''), isLiveAi: false };
    }
    return { text: candidateText, isLiveAi: true };
  } catch {
    return {
      text: `${localResponse(lastUserMessage?.text || '')}\n\n*(Hinweis: Die KI-Anbindung war nicht verfügbar.)*`,
      isLiveAi: false,
    };
  }
};
