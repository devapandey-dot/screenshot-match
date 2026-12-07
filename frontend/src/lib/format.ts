const hindiDate = new Intl.DateTimeFormat("hi-IN", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const hindiDay = new Intl.DateTimeFormat("hi-IN", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function todayInHindi(): string {
  return hindiDate.format(new Date());
}

export function formatDateHi(iso: string): string {
  return hindiDay.format(new Date(iso));
}

export function timeAgoHi(iso: string): string {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (seconds < 60) return "अभी";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} मिनट पहले`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} घंटे पहले`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} दिन पहले`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} महीने पहले`;
  return `${Math.floor(months / 12)} साल पहले`;
}

export function readingTimeHi(html: string): string {
  const words = html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} मिनट पढ़ें`;
}
