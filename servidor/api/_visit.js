// Qué se sabe de una visita a partir de la petición. La IP no sale de aquí ni se guarda.
const clean = (v, max = 80) => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, max) || null : null;
const first = (ua, list) => { for (const [name, re] of list) { const m = re.exec(ua); if (m) return [name, m[1] || null]; } return [null, null]; };

// El orden importa: casi todos los navegadores dicen ser también Chrome o Safari.
const BROWSERS = [
  ['Instagram', /Instagram (\d+)/], ['Facebook', /FBAV\/(\d+)/], ['TikTok', /(?:musical_ly|BytedanceWebview|TikTok)[^\d]*(\d+)?/],
  ['Samsung Internet', /SamsungBrowser\/(\d+)/], ['Edge', /Edg(?:e|A|iOS)?\/(\d+)/], ['Opera', /(?:OPR|OPiOS|OPT)\/(\d+)/],
  ['Firefox', /(?:Firefox|FxiOS)\/(\d+)/], ['Chrome', /(?:Chrome|CriOS|HeadlessChrome)\/(\d+)/], ['Safari', /Version\/(\d+)[^ ]* (?:Mobile\/\S+ )?Safari/],
];
const SYSTEMS = [['Android', /Android/], ['iOS', /iPhone|iPad|iPod/], ['Windows', /Windows/], ['ChromeOS', /CrOS/], ['macOS', /Macintosh/], ['Linux', /Linux/]];

const host = v => {
  v = clean(v, 500); if (!v) return null;
  try { return new URL(/^[a-z][\w+.-]*:\/\//i.test(v) ? v : 'https://' + v).hostname.replace(/^www\./, '').slice(0, 80) || null; } catch { return null; }
};

export function visit(headers, b) {
  const ua = String(headers['user-agent'] || ''), geo = k => { try { return clean(decodeURIComponent(headers['x-vercel-ip-' + k] || '')); } catch { return null; } };
  const [browser, version] = first(ua, BROWSERS), [os] = first(ua, SYSTEMS);
  // Un iPad se presenta como un Mac: se distingue porque el juego avisa de que es táctil.
  const ipad = os === 'macOS' && b.device === 'mobile';
  const tablet = ipad || /iPad|Tablet/.test(ua) || (os === 'Android' && !/Mobile/.test(ua));
  const lang = /^([a-z]{2,3})(?:-([a-z]{2}))?\b/i.exec(headers['accept-language'] || '');
  return {
    country: /^[A-Z]{2}$/.test(headers['x-vercel-ip-country'] || '') ? headers['x-vercel-ip-country'] : null,
    region: geo('country-region'), city: geo('city'),
    browser, browser_version: version, os: ipad ? 'iOS' : os,
    device_type: tablet ? 'tablet' : b.device,
    language: lang ? lang[1].toLowerCase() + (lang[2] ? '-' + lang[2].toUpperCase() : '') : null,
    referrer: host(b.referrer),
    utm_source: clean(b.utm_source), utm_medium: clean(b.utm_medium), utm_campaign: clean(b.utm_campaign),
  };
}
