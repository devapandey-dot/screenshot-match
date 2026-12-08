export function renderErrorPage(): string {
  return `<!doctype html>
<html lang="hi">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>जबलपुर ब्रेकिंग</title>
    <style>
      body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f6f6f6; color: #111; font-family: Arial, sans-serif; }
      main { max-width: 420px; padding: 32px; text-align: center; }
      strong { color: #d10000; font-size: 28px; }
      p { color: #6b6b6b; line-height: 1.6; }
    </style>
  </head>
  <body><main><strong>जबलपुर ब्रेकिंग</strong><p>यह पेज अभी लोड नहीं हो सका। कृपया दोबारा कोशिश करें।</p></main></body>
</html>`;
}
