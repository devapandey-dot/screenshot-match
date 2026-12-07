import type { Author, Category, Tag } from "@/types";

export const mockCategories: Category[] = [
  { id: "cat-trending", name: "ट्रेंडिंग", slug: "trending", order: 1, showOnHome: true, color: "#D10000" },
  { id: "cat-crime", name: "अपराध", slug: "apradh", order: 2, showOnHome: true, color: "#8F0000" },
  { id: "cat-entertainment", name: "मनोरंजन", slug: "manoranjan", order: 3, showOnHome: true, color: "#A23A47" },
  { id: "cat-accident", name: "दुर्घटना", slug: "durghatna", order: 4, showOnHome: true, color: "#C76C24" },
  { id: "cat-politics", name: "राजनीति", slug: "rajniti", order: 5, showOnHome: true, color: "#345D8A" },
  { id: "cat-sports", name: "खेल", slug: "khel", order: 6, showOnHome: true, color: "#287A58" },
  { id: "cat-education", name: "शिक्षा", slug: "shiksha", order: 7, showOnHome: true, color: "#66519A" },
  { id: "cat-business", name: "कारोबार", slug: "karobar", order: 8, showOnHome: true, color: "#8B6B22" },
  { id: "cat-religion", name: "धर्म", slug: "dharm", order: 9, showOnHome: true, color: "#A34E2D" },
  { id: "cat-web-stories", name: "वेब स्टोरीज़", slug: "web-stories", order: 10, showOnHome: true, color: "#315F70" },
];

export const mockTags: Tag[] = [
  { id: "tag-police", name: "पुलिस", slug: "police" },
  { id: "tag-traffic", name: "यातायात", slug: "traffic" },
  { id: "tag-municipal", name: "नगर निगम", slug: "municipal-corporation" },
  { id: "tag-education", name: "शिक्षा", slug: "education" },
  { id: "tag-health", name: "स्वास्थ्य", slug: "health" },
  { id: "tag-culture", name: "संस्कृति", slug: "culture" },
  { id: "tag-sports", name: "खेल", slug: "sports" },
  { id: "tag-market", name: "बाज़ार", slug: "market" },
  { id: "tag-weather", name: "मौसम", slug: "weather" },
  { id: "tag-civic", name: "नागरिक सुविधा", slug: "civic-issue" },
  { id: "tag-public-safety", name: "जन सुरक्षा", slug: "public-safety" },
  { id: "tag-festival", name: "आयोजन", slug: "festival" },
  { id: "tag-environment", name: "पर्यावरण", slug: "environment" },
  { id: "tag-students", name: "विद्यार्थी", slug: "students" },
  { id: "tag-transport", name: "परिवहन", slug: "transport" },
];

export const mockAuthors: Author[] = [
  {
    id: "author-city-desk",
    displayName: "शहर डेस्क",
    slug: "city-desk",
    avatarUrl: null,
    bio: "जबलपुर शहर की स्थानीय खबरों पर नज़र।",
    role: "स्थानीय समाचार डेस्क",
  },
  {
    id: "author-crime-desk",
    displayName: "अपराध डेस्क",
    slug: "crime-desk",
    avatarUrl: null,
    bio: "शहर की सार्वजनिक सुरक्षा और अपराध से जुड़ी खबरें।",
    role: "समाचार डेस्क",
  },
  {
    id: "author-civic-desk",
    displayName: "नागरिक डेस्क",
    slug: "civic-desk",
    avatarUrl: null,
    bio: "नागरिक सुविधाओं, शिक्षा और कारोबार की स्थानीय खबरें।",
    role: "समाचार डेस्क",
  },
  {
    id: "author-culture-desk",
    displayName: "संस्कृति डेस्क",
    slug: "culture-desk",
    avatarUrl: null,
    bio: "जबलपुर के खेल, संस्कृति और आयोजनों की खबरें।",
    role: "समाचार डेस्क",
  },
];