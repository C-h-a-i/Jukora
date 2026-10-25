// Shown when the server itself fails, so it is one self-contained HTML string: no app code, no
// stylesheet. It still looks like Jukora (paper, ink outline, sticker shadow, indigo) and says the
// key line in all three languages, because the visitor's language setting can't be read here.
export function renderErrorPage(): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>This page didn't load — Jukora</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <style>
      @font-face { font-family: "Zen Kaku Gothic New"; font-weight: 400; font-display: swap; src: url("/fonts/zen-kaku-latin-400.woff2") format("woff2"); }
      @font-face { font-family: "Zen Maru Gothic"; font-weight: 900; font-display: swap; src: url("/fonts/zen-maru-latin-900.woff2") format("woff2"); }
      :root { --paper: #f7f5ef; --card: #ffffff; --ink: #141826; --muted: #4a5068; --ai: #2c3c8c; }
      @media (prefers-color-scheme: dark) {
        :root { --paper: #11141f; --card: #1a1e2c; --ink: #e4e2da; --muted: #b3b6c6; --ai: #9aa6ee; }
      }
      * { box-sizing: border-box; }
      body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 1.5rem; background: var(--paper); color: var(--ink); font: 16px/1.5 "Zen Kaku Gothic New", system-ui, sans-serif; }
      main { width: 100%; max-width: 28rem; text-align: center; padding: 2rem 1.5rem; background: var(--card); border: 2px solid var(--ink); border-radius: 24px; box-shadow: 5px 5px 0 var(--ink); }
      .brand { font: 900 1.75rem/1 "Zen Maru Gothic", system-ui, sans-serif; color: var(--ai); margin: 0 0 1.25rem; }
      h1 { font: 900 1.5rem/1.2 "Zen Maru Gothic", system-ui, sans-serif; margin: 0 0 0.5rem; }
      p { margin: 0 0 0.25rem; color: var(--muted); }
      .langs { margin: 0.75rem 0 1.5rem; font-size: 0.95rem; }
      .actions { display: flex; gap: 0.75rem; justify-content: center; flex-wrap: wrap; }
      a, button { min-height: 44px; padding: 0 1.25rem; display: inline-flex; align-items: center; border-radius: 20px; border: 2px solid var(--ink); box-shadow: 3px 3px 0 var(--ink); font: 700 0.95rem/1 system-ui, sans-serif; cursor: pointer; text-decoration: none; }
      a:focus-visible, button:focus-visible { outline: 2px solid var(--ai); outline-offset: 3px; }
      .primary { background: var(--ai); color: var(--paper); }
      .secondary { background: var(--card); color: var(--ink); }
    </style>
  </head>
  <body>
    <main>
      <p class="brand">jukora</p>
      <h1>This page didn't load</h1>
      <p>Something went wrong on our side. Please try again.</p>
      <div class="langs">
        <p lang="kn">ಈ ಪೇಜ್ ಲೋಡ್ ಆಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.</p>
        <p lang="hi">यह पेज लोड नहीं हुआ। कृपया फिर से कोशिश करें।</p>
      </div>
      <div class="actions">
        <button class="primary" onclick="location.reload()">Try again</button>
        <a class="secondary" href="/">Go home</a>
      </div>
    </main>
  </body>
</html>`;
}
