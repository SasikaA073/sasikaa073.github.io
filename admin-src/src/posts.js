// Reading and writing Jekyll post files (front matter + Markdown body).
import YAML from 'yaml';

const FM = /^---\r?\n([\s\S]*?)\r?\n?---[ \t]*\r?\n?([\s\S]*)$/;
const YAML_OUT = { lineWidth: 0, flowCollectionPadding: false };

export function slugify(s) {
  return (
    String(s || '')
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/['’]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80)
      .replace(/-+$/, '') || 'untitled'
  );
}

const pad = (n) => String(n).padStart(2, '0');

export function todayISO(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** "HH:MM:SS +0530" for the browser's timezone. */
export function nowTimeSuffix(d = new Date()) {
  const off = -d.getTimezoneOffset();
  const sign = off >= 0 ? '+' : '-';
  const a = Math.abs(off);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())} ${sign}${pad(Math.floor(a / 60))}${pad(a % 60)}`;
}

function asBool(v, dflt) {
  if (v === true || v === 'true') return true;
  if (v === false || v === 'false') return false;
  return dflt;
}

function asList(v) {
  if (v == null || v === '') return [];
  if (Array.isArray(v)) return v.map(String).filter(Boolean);
  return String(v)
    .split(/[,\s]+/)
    .filter(Boolean);
}

/** Parses a post file into an editable model. */
export function parsePost(path, text, sha = null) {
  const file = path.split('/').pop();
  const fm = text.match(FM);
  const fmText = fm ? fm[1] : '';
  const body = fm ? fm[2] : text;
  let doc = null;
  let data = {};
  try {
    doc = YAML.parseDocument(fmText);
    data = doc.toJS() || {};
  } catch {
    doc = null;
  }
  const fileMatch = file.match(/^(\d{4}-\d{2}-\d{2})-(.+)\.(md|markdown)$/);
  const rawDate = data.date != null ? String(data.date) : fileMatch?.[1] || todayISO();
  const dateMatch = rawDate.match(/^(\d{4}-\d{2}-\d{2})(.*)$/);
  const meta = {
    title: data.title != null ? String(data.title) : '',
    date: dateMatch ? dateMatch[1] : todayISO(),
    time: dateMatch ? dateMatch[2].trim() : '',
    slug: fileMatch ? fileMatch[2] : slugify(file.replace(/\.\w+$/, '')),
    description: data.description != null ? String(data.description) : '',
    tags: asList(data.tags),
    category: asList(data.categories ?? data.category)[0] || '',
    published: asBool(data.published, true),
    featured: asBool(data.featured, false),
    comments: asBool(data.giscus_comments, false),
    redirect: data.redirect || '',
  };
  return {
    path,
    sha,
    text,
    doc,
    fmText,
    body,
    meta,
    original: JSON.stringify(meta),
  };
}

export function newPost() {
  const d = new Date();
  const meta = {
    title: '',
    date: todayISO(d),
    time: nowTimeSuffix(d),
    slug: '',
    description: '',
    tags: [],
    category: '',
    published: false,
    featured: false,
    comments: true,
    redirect: '',
  };
  return { path: null, sha: null, text: '', doc: null, fmText: '', body: '', meta, original: null };
}

export function postPathFor(meta) {
  return `_posts/${meta.date}-${meta.slug || slugify(meta.title)}.md`;
}

export function postUrl(meta, site) {
  return `${site}/blog/${meta.date.slice(0, 4)}/${meta.slug || slugify(meta.title)}/`;
}

/** Builds the full file text for a post. Untouched front matter is kept byte-for-byte. */
export function serializePost(post, meta, body) {
  let fm;
  if (post.doc && post.original === JSON.stringify(meta)) {
    fm = post.fmText.replace(/\s*$/, '\n');
  } else {
    const doc = post.doc ? post.doc.clone() : new YAML.Document({});
    const has = (k) => doc.has(k);
    doc.set('title', meta.title || 'Untitled');
    doc.set('date', meta.time ? `${meta.date} ${meta.time}` : meta.date);
    if (meta.description || has('description')) {
      if (meta.description) doc.set('description', meta.description);
      else doc.delete('description');
    }
    if (meta.tags.length) {
      const node = doc.createNode(meta.tags);
      node.flow = true;
      doc.set('tags', node);
    } else if (has('tags')) {
      doc.delete('tags');
    }
    if (meta.category) {
      if (has('category') && !has('categories')) doc.set('category', meta.category);
      else doc.set('categories', meta.category);
    } else {
      doc.delete('categories');
      doc.delete('category');
    }
    if (!has('layout')) doc.set('layout', 'swiss-post');
    doc.set('giscus_comments', !!meta.comments);
    doc.set('published', !!meta.published);
    if (meta.featured || has('featured')) doc.set('featured', !!meta.featured);
    fm = doc.toString(YAML_OUT);
  }
  const cleanBody = String(body || '')
    .replace(/^\s*\n/, '')
    .replace(/\s*$/, '\n');
  return `---\n${fm}---\n\n${cleanBody}`;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function prettyDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export function excerptOf(body, n = 140) {
  const plain = String(body || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\{%[\s\S]*?%\}|\{\{[\s\S]*?\}\}/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~$|-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return plain.length > n ? `${plain.slice(0, n).replace(/\s+\S*$/, '')}…` : plain;
}

export function wordCount(text) {
  const m = String(text || '').match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu);
  return m ? m.length : 0;
}

/**
 * Tidies the visual editor's Markdown so it suits Jekyll (kramdown):
 * - inside Liquid tags and $$maths$$, undo the backslash escapes the editor adds;
 * - snake_case_words don't need their underscores escaped (kramdown never
 *   treats intraword underscores as emphasis).
 */
export function cleanMarkdown(md) {
  return String(md || '')
    .replace(/\{%[\s\S]*?%\}|\{\{[\s\S]*?\}\}|\$\$[\s\S]*?\$\$/g, (s) => s.replace(/\\([\\`*_{}[\]()#+\-.!|<>~"'$^&])/g, '$1'))
    .replace(/(?<=[A-Za-z0-9])\\_(?=[A-Za-z0-9])/g, '_');
}

/** For "would the visual editor change this post?" checks: ignore differences that render the same. */
export function comparableMarkdown(md) {
  return String(md || '')
    .replace(/\r\n/g, '\n')
    .replace(/\[(https?:\/\/[^\]\s]+)\]\(\1\)/g, '$1')
    .replace(/<(https?:\/\/[^>\s]+)>/g, '$1')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
