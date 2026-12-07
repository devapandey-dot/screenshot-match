const DEVANAGARI_MAP: Record<string, string> = {
  अ: "a", आ: "aa", इ: "i", ई: "ee", उ: "u", ऊ: "oo", ऋ: "ri", ए: "e", ऐ: "ai", ओ: "o", औ: "au",
  क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "n",
  च: "ch", छ: "chh", ज: "j", झ: "jh", ञ: "n",
  ट: "t", ठ: "th", ड: "d", ढ: "dh", ण: "n",
  त: "t", थ: "th", द: "d", ध: "dh", न: "n",
  प: "p", फ: "ph", ब: "b", भ: "bh", म: "m",
  य: "y", र: "r", ल: "l", व: "v", श: "sh", ष: "sh", स: "s", ह: "h",
  "ा": "a", "ि": "i", "ी": "ee", "ु": "u", "ू": "oo", "ृ": "ri", "े": "e", "ै": "ai", "ो": "o", "ौ": "au",
  "ं": "n", "ँ": "n", "ः": "h", "्": "", "़": "",
  "०": "0", "१": "1", "२": "2", "३": "3", "४": "4", "५": "5", "६": "6", "७": "7", "८": "8", "९": "9",
};

const WORD_HINTS: Record<string, string> = {
  "जबलपुर": "jabalpur",
  "मदन": "madan",
  "महल": "mahal",
  "फ्लाईओवर": "flyover",
  "ट्रैफिक": "traffic",
  "यातायात": "traffic",
  "अपराध": "crime",
  "खेल": "sports",
  "राजनीति": "politics",
  "ट्रेंडिंग": "trending",
  "शिक्षा": "education",
  "व्यापार": "business",
  "पुलिस": "police",
  "नगर": "nagar",
  "निगम": "nigam",
  "ब्रेकिंग": "breaking",
  "समाचार": "news",
  "खबर": "news",
  "वीडियो": "video",
  "गोरखपुर": "gorakhpur",
  "विजय": "vijay",
  "रांझी": "ranjhi",
  "सदर": "sadar",
};

export function hindiToEnglishSlug(input: string): string {
  const words = input.trim().split(/\s+/).filter(Boolean);
  const translated = words.map((word) => {
    const clean = word.replace(/[।,.;:!?'"()[\]{}]/g, "");
    if (WORD_HINTS[clean]) return WORD_HINTS[clean];
    let out = "";
    for (const ch of clean) {
      if (DEVANAGARI_MAP[ch] !== undefined) {
        out += DEVANAGARI_MAP[ch];
      } else if (/[a-zA-Z0-9-]/.test(ch)) {
        out += ch.toLowerCase();
      }
    }
    return out;
  });

  const slug = translated
    .join("-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 72);

  return slug || "jabalpur-news-story";
}

export function countDevanagariWords(htmlOrText: string): number {
  const plain = htmlOrText.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").trim();
  if (!plain) return 0;
  return plain.split(/[\s।,.;:!?'"()[\]{}]+/).filter(Boolean).length;
}
