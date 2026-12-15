// Ghost-style editor for the blog. Served at /admin/.
import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import { Markdown } from '@tiptap/markdown';
import { Placeholder } from '@tiptap/extensions';
import BubbleMenu from '@tiptap/extension-bubble-menu';
import FloatingMenu from '@tiptap/extension-floating-menu';

import { CFG, GitHubBackend, MockBackend, signInWithPopup } from './github.js';
import {
  parsePost,
  newPost,
  serializePost,
  postPathFor,
  postUrl,
  slugify,
  prettyDate,
  excerptOf,
  wordCount,
  cleanMarkdown,
  comparableMarkdown,
} from './posts.js';
import { isImageFile, prepareImage, imagePathFor, blobToBase64, mimeFromPath } from './images.js';
import './style.css';

/* ------------------------------------------------------------------ helpers */

function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k in el && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) {
    if (kid == null || kid === false) continue;
    el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return el;
}

const ICON = {
  back: '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  settings:
    '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/></svg>',
  ext: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1h5"/></svg>',
  posts: '<svg viewBox="0 0 24 24"><path d="M4 5h16M4 10h16M4 15h10M4 20h7"/></svg>',
  image: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/></svg>',
  h2: '<svg viewBox="0 0 24 24"><path d="M5 5v14M14 5v14M5 12h9"/><path d="M17.5 12.5c.3-1 1.2-1.5 2-1.5 1.1 0 2 .8 2 1.9 0 2-3.9 3.3-3.9 6.1H22" stroke-width="1.6"/></svg>',
  h3: '<svg viewBox="0 0 24 24"><path d="M5 7v10M12 7v10M5 12h7"/><path d="M16.5 11.5c.4-.8 1.2-1.2 2-1.2 1.1 0 1.9.7 1.9 1.6s-.8 1.6-1.9 1.6c1.2 0 2.1.7 2.1 1.8 0 1-.9 1.8-2.1 1.8-.9 0-1.7-.4-2.1-1.2" stroke-width="1.6"/></svg>',
  quote: '<svg viewBox="0 0 24 24"><path d="M7 7h4v4c0 3-1.5 5-4 6M15 7h4v4c0 3-1.5 5-4 6"/></svg>',
  ul: '<svg viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/></svg>',
  ol: '<svg viewBox="0 0 24 24"><path d="M10 6h10M10 12h10M10 18h10M4 5l1.5-1V9M3.5 15.2c.3-.7 2.5-1 2.5.4 0 1-2.5 2.1-2.5 3.4H6"/></svg>',
  hr: '<svg viewBox="0 0 24 24"><path d="M3 12h18"/><path d="M8 7h8M8 17h8" opacity=".35"/></svg>',
  code: '<svg viewBox="0 0 24 24"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/></svg>',
  bold: '<svg viewBox="0 0 24 24"><path d="M7 5h6a3.5 3.5 0 010 7H7zM7 12h7a3.5 3.5 0 010 7H7z" stroke-width="2.2"/></svg>',
  italic: '<svg viewBox="0 0 24 24"><path d="M11 5h7M6 19h7M14.5 5l-5 14"/></svg>',
  link: '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/></svg>',
  github:
    '<svg viewBox="0 0 24 24" class="fill"><path d="M12 .5a11.5 11.5 0 00-3.6 22.4c.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 015.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A11.5 11.5 0 0012 .5z"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
};

const icon = (name, cls = '') => h('span', { class: `ic ${cls}`, html: ICON[name] });

function timeAgo(iso) {
  const d = new Date(`${iso}T12:00:00`);
  const days = Math.round((Date.now() - d.getTime()) / 86400000);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 30) return `${days} days ago`;
  return prettyDate(iso);
}

const store = {
  get(k) {
    try {
      return JSON.parse(localStorage.getItem(`blog-admin:${k}`));
    } catch {
      return null;
    }
  },
  set(k, v) {
    try {
      if (v == null) localStorage.removeItem(`blog-admin:${k}`);
      else localStorage.setItem(`blog-admin:${k}`, JSON.stringify(v));
    } catch {
      /* storage unavailable */
    }
  },
};

/* --------------------------------------------------------------- app state */

const isLocal = ['localhost', '127.0.0.1'].includes(location.hostname);
const useMock = isLocal && new URLSearchParams(location.search).has('mock');
const backend = useMock ? new MockBackend(window.__MOCK_SEED || {}) : new GitHubBackend();

const S = {
  user: null,
  posts: null, // [{ path, sha, text, model }]
  filter: store.get('filter') || 'all',
  editor: null, // EditorView instance while open
};

const root = document.getElementById('app');

function toast(msg, { kind = 'info', action, timeout = 5000 } = {}) {
  let wrap = document.querySelector('.toasts');
  if (!wrap) {
    wrap = h('div', { class: 'toasts', role: 'status', 'aria-live': 'polite' });
    document.body.append(wrap);
  }
  const t = h(
    'div',
    { class: `toast toast-${kind}` },
    h('span', {}, msg),
    action ? h('a', { href: action.href, target: '_blank', rel: 'noopener', class: 'toast-action' }, action.label) : null,
    h('button', { class: 'toast-x', 'aria-label': 'Dismiss', onclick: () => t.remove() }, icon('close')),
  );
  wrap.append(t);
  if (timeout) setTimeout(() => t.remove(), timeout);
}

function modal({ title, body, confirm, confirmClass = 'btn-dark', cancel = 'Cancel', big = false }) {
  return new Promise((resolve) => {
    const close = (v) => {
      overlay.remove();
      document.removeEventListener('keydown', onKey);
      resolve(v);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') close(false);
    };
    const overlay = h(
      'div',
      { class: `modal-overlay ${big ? 'modal-big' : ''}`, onclick: (e) => e.target === overlay && close(false) },
      h(
        'div',
        { class: 'modal', role: 'dialog', 'aria-modal': 'true' },
        h('h2', {}, title),
        typeof body === 'string' ? h('p', {}, body) : body,
        h(
          'div',
          { class: 'modal-actions' },
          confirm ? h('button', { class: `btn ${confirmClass}`, onclick: () => close(true) }, confirm) : null,
          cancel ? h('button', { class: 'btn btn-ghost', onclick: () => close(false) }, cancel) : null,
        ),
      ),
    );
    document.addEventListener('keydown', onKey);
    document.body.append(overlay);
    overlay.querySelector('.modal-actions .btn')?.focus();
  });
}

/* ------------------------------------------------------------------- views */

function renderLogin(error) {
  root.replaceChildren(
    h(
      'div',
      { class: 'login' },
      h(
        'div',
        { class: 'login-card' },
        h('img', { class: 'login-logo', src: '/assets/img/favicon.jpg', alt: '' }),
        h('h1', {}, 'Sign in to Sasika’s Space'),
        h('p', { class: 'muted' }, 'Write and publish on the blog from any device.'),
        error ? h('p', { class: 'login-error' }, error) : null,
        h(
          'button',
          {
            class: 'btn btn-dark btn-wide',
            onclick: async (e) => {
              e.currentTarget.disabled = true;
              try {
                if (useMock) backend.setAuth();
                else backend.setAuth(await signInWithPopup());
                await boot();
              } catch (err) {
                renderLogin(err.message);
              }
            },
          },
          icon('github'),
          'Sign in with GitHub',
        ),
        h('a', { class: 'login-back', href: '/blog/' }, '← Back to the blog'),
      ),
    ),
  );
}

function renderShell(main) {
  const u = S.user;
  const nav = h(
    'aside',
    { class: 'sidebar' },
    h(
      'a',
      { class: 'brand', href: '#/' },
      h('img', { src: '/assets/img/favicon.jpg', alt: '' }),
      h('span', {}, 'Sasika’s Space'),
    ),
    h(
      'nav',
      {},
      h('a', { class: 'nav-item active', href: '#/' }, icon('posts'), 'Posts'),
      h('a', { class: 'nav-item', href: `${CFG.site}/blog/`, target: '_blank', rel: 'noopener' }, icon('ext'), 'View blog'),
    ),
    h(
      'div',
      { class: 'me' },
      u.avatar ? h('img', { src: u.avatar, alt: '' }) : h('span', { class: 'avatar-blank' }, u.name[0]),
      h('div', { class: 'me-text' }, h('strong', {}, u.name), h('span', {}, `@${u.login}`)),
      h(
        'button',
        {
          class: 'link-btn',
          onclick: () => {
            backend.signOut();
            location.hash = '#/';
            renderLogin();
          },
        },
        'Sign out',
      ),
    ),
  );
  root.replaceChildren(h('div', { class: 'shell' }, nav, h('main', { class: 'content' }, main)));
}

function statusOf(m) {
  return m.published ? 'published' : 'draft';
}

function renderPosts() {
  const list = h('div', { class: 'post-list' });
  const tabs = h('div', { class: 'tabs', role: 'tablist' });
  const counts = { all: 0, draft: 0, published: 0 };
  for (const p of S.posts || []) {
    counts.all++;
    counts[statusOf(p.model.meta)]++;
  }
  for (const [key, label] of [
    ['all', 'All posts'],
    ['draft', 'Drafts'],
    ['published', 'Published'],
  ]) {
    tabs.append(
      h(
        'button',
        {
          class: `tab ${S.filter === key ? 'active' : ''}`,
          role: 'tab',
          'aria-selected': S.filter === key ? 'true' : 'false',
          onclick: () => {
            S.filter = key;
            store.set('filter', key);
            renderPosts();
          },
        },
        label,
        h('span', { class: 'count' }, counts[key]),
      ),
    );
  }

  const header = h(
    'header',
    { class: 'page-head' },
    h('h1', {}, 'Posts'),
    h('a', { class: 'btn btn-dark', href: '#/new' }, icon('plus'), 'New post'),
  );

  if (!S.posts) {
    list.append(...Array.from({ length: 4 }, () => h('div', { class: 'post-row skeleton' }, h('div'), h('div'))));
  } else {
    const shown = S.posts
      .filter((p) => S.filter === 'all' || statusOf(p.model.meta) === S.filter)
      .sort((a, b) => (b.model.meta.date + b.model.meta.time).localeCompare(a.model.meta.date + a.model.meta.time));
    if (!shown.length) {
      list.append(
        h(
          'div',
          { class: 'empty' },
          h('p', {}, S.filter === 'draft' ? 'No drafts. Every idea is already out there.' : 'Nothing here yet.'),
          h('a', { class: 'btn btn-dark', href: '#/new' }, 'Write a new post'),
        ),
      );
    }
    for (const p of shown) {
      const m = p.model.meta;
      const st = statusOf(m);
      list.append(
        h(
          'a',
          { class: 'post-row', href: `#/edit/${encodeURIComponent(p.path.split('/').pop())}` },
          h(
            'div',
            { class: 'post-main' },
            h('h3', {}, m.title || 'Untitled'),
            h('p', { class: 'excerpt' }, m.description || excerptOf(p.model.body)),
            h(
              'div',
              { class: 'post-meta' },
              h('span', {}, timeAgo(m.date)),
              m.category ? h('span', { class: 'chip' }, m.category) : null,
              ...m.tags.slice(0, 3).map((t) => h('span', { class: 'tag' }, `#${t}`)),
            ),
          ),
          h(
            'div',
            { class: 'post-side' },
            h('span', { class: `status status-${st}` }, st === 'draft' ? 'Draft' : 'Published'),
            m.featured ? h('span', { class: 'featured' }, 'Featured') : null,
          ),
        ),
      );
    }
  }
  renderShell(h('div', { class: 'posts-page' }, header, tabs, list));
}

async function loadPosts() {
  const files = await backend.listPosts();
  S.posts = files.map((f) => ({ ...f, model: parsePost(f.path, f.text, f.sha) }));
}

function upsertPostCache(oldPath, path, sha, text) {
  if (!S.posts) return;
  S.posts = S.posts.filter((p) => p.path !== oldPath && p.path !== path);
  if (text != null) S.posts.push({ path, sha, text, model: parsePost(path, text, sha) });
}

/* ------------------------------------------------------------------ editor */

const displayCache = new Map(); // src -> object URL (images not yet on the live site)

const rawUrl = (src) => `https://raw.githubusercontent.com/${CFG.owner}/${CFG.repo}/${CFG.branch}${src}`;

function makeImageExtension(ctx) {
  return Image.extend({
    addNodeView() {
      return ({ node, getPos, editor }) => {
        let cur = node;
        const img = h('img', { draggable: 'false' });
        const alt = h('input', {
          class: 'fig-alt',
          type: 'text',
          placeholder: 'Add alt text — describe the image (optional)',
          'aria-label': 'Image alt text',
        });
        const dom = h('figure', { class: 'fig', 'data-drag-handle': '' }, img, h('figcaption', { contenteditable: 'false' }, alt));
        alt.addEventListener('input', () => {
          const pos = getPos();
          if (typeof pos !== 'number') return;
          const n = editor.state.doc.nodeAt(pos);
          if (!n) return;
          editor.view.dispatch(editor.state.tr.setNodeMarkup(pos, undefined, { ...n.attrs, alt: alt.value }));
        });
        alt.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            const pos = getPos();
            if (typeof pos === 'number') editor.chain().focus().setTextSelection(pos + cur.nodeSize).run();
          }
        });
        img.addEventListener('error', () => {
          const src = cur.attrs.src || '';
          if (src.startsWith('/') && !img.dataset.triedRaw) {
            img.dataset.triedRaw = '1';
            img.src = rawUrl(src);
          }
        });
        const apply = (n) => {
          const src = n.attrs.src || '';
          if (alt.value !== (n.attrs.alt || '')) alt.value = n.attrs.alt || '';
          dom.classList.toggle('uploading', ctx.isUploading(src));
          dom.classList.toggle('failed', ctx.isFailed(src));
          if (img.dataset.src === src) return;
          img.dataset.src = src;
          delete img.dataset.triedRaw;
          ctx.resolveSrc(src).then((u) => {
            if (img.dataset.src === src) img.src = u;
          });
        };
        apply(node);
        return {
          dom,
          update(n) {
            if (n.type !== cur.type) return false;
            cur = n;
            apply(n);
            return true;
          },
          selectNode() {
            dom.classList.add('selected');
          },
          deselectNode() {
            dom.classList.remove('selected');
          },
          stopEvent(e) {
            return e.target === alt;
          },
          ignoreMutation() {
            return true;
          },
        };
      };
    },
  }).configure({ inline: false, allowBase64: false });
}

const norm = comparableMarkdown;

class PostEditor {
  constructor(model) {
    this.post = model;
    this.meta = structuredClone(model.meta);
    this.serverPublished = !!model.path && model.meta.published;
    this.slugLocked = !!model.path && (model.meta.published || model.meta.slug !== slugify(model.meta.title));
    this.pending = new Map(); // src -> { path, sha, type, promise, failed }
    this.version = 0;
    this.savedVersion = 0;
    this.saving = null;
    this.autosaveTimer = null;
    this.conflict = false;
    this.mode = 'visual';
    this.build();
  }

  /* ----- image context used by the node view ----- */
  isUploading(src) {
    const p = this.pending.get(src);
    return !!p && !p.sha && !p.failed;
  }

  isFailed(src) {
    return !!this.pending.get(src)?.failed;
  }

  async resolveSrc(src) {
    if (displayCache.has(src)) return displayCache.get(src);
    const p = this.pending.get(src);
    if (p?.sha) {
      try {
        const u = await backend.blobObjectURL(p.sha, p.type || mimeFromPath(p.path));
        displayCache.set(src, u);
        return u;
      } catch {
        /* fall through */
      }
    }
    return src;
  }

  /* ----- layout ----- */
  build() {
    const el = (this.el = {});
    el.back = h('a', { class: 'ed-back', href: '#/', onclick: (e) => this.onBack(e) }, icon('back'), 'Posts');
    el.status = h('span', { class: 'ed-status' });
    el.view = h('a', { class: 'btn btn-ghost btn-sm ed-viewpost', target: '_blank', rel: 'noopener' }, 'View post', icon('ext'));
    el.publish = h('button', { class: 'btn btn-sm ed-publish', onclick: () => this.onPublishClick() });
    el.settingsBtn = h(
      'button',
      { class: 'icon-btn ed-settings-btn', 'aria-label': 'Post settings', title: 'Post settings', onclick: () => this.toggleSettings() },
      icon('settings'),
    );
    const bar = h(
      'header',
      { class: 'ed-bar' },
      h('div', { class: 'ed-bar-left' }, el.back, el.status),
      h('div', { class: 'ed-bar-right' }, el.view, el.publish, el.settingsBtn),
    );

    el.title = h('textarea', {
      class: 'ed-title',
      rows: 1,
      placeholder: 'Post title',
      'aria-label': 'Post title',
    });
    el.title.value = this.meta.title;
    el.title.addEventListener('input', () => {
      this.meta.title = el.title.value.replace(/\n/g, ' ');
      if (!this.slugLocked) this.meta.slug = slugify(this.meta.title);
      this.autoGrow(el.title);
      this.syncSettings();
      this.changed();
    });
    el.title.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (this.mode === 'visual') {
          // Focus synchronously so the very next keystroke lands in the body.
          this.tt.view.dom.focus();
          this.tt.commands.focus('start');
        } else {
          el.md.focus();
          el.md.setSelectionRange(0, 0);
        }
      }
    });

    el.visual = h('div', { class: 'ed-visual' });
    el.md = h('textarea', {
      class: 'ed-md',
      placeholder: 'Begin writing your post in Markdown…',
      'aria-label': 'Post body (Markdown)',
      spellcheck: 'true',
    });
    el.md.addEventListener('input', () => {
      this.autoGrow(el.md);
      this.changed();
    });
    el.md.addEventListener('dragover', (e) => e.preventDefault());
    el.md.addEventListener('drop', (e) => {
      const files = [...(e.dataTransfer?.files || [])].filter(isImageFile);
      if (!files.length) return;
      e.preventDefault();
      e.stopPropagation();
      el.md.focus();
      this.addImages(files);
    });
    el.md.addEventListener('paste', (e) => {
      const files = [...(e.clipboardData?.files || [])].filter(isImageFile);
      if (!files.length) return;
      e.preventDefault();
      this.addImages(files);
    });

    el.notice = h('div', { class: 'ed-notice', hidden: true });
    el.words = h('div', { class: 'ed-words' });
    el.fileInput = h('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true });
    el.fileInput.addEventListener('change', () => {
      const files = [...el.fileInput.files].filter(isImageFile);
      el.fileInput.value = '';
      if (files.length) this.addImages(files, this.pickerPos);
    });

    el.col = h('div', { class: 'ed-col' }, el.notice, el.title, el.visual, el.md, el.fileInput);
    el.scroller = h('main', { class: 'ed-main' }, el.col, el.words);
    el.dropzone = h('div', { class: 'dropzone', hidden: true }, h('div', {}, icon('image'), 'Drop images to add them to your post'));

    el.settings = this.buildSettings();
    el.root = h('div', { class: 'ed' }, bar, h('div', { class: 'ed-body' }, el.scroller, el.settings), el.dropzone);
    root.replaceChildren(el.root);

    this.buildMenus();
    this.createTiptap();
    this.installPageDrop();
    this.loadBody();
    this.autoGrow(el.title);
    this.refreshBar();
    this.syncSettings();
    this.updateWords();
    this.checkLocalBackup();
    if (!this.meta.title) el.title.focus();

    this.onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        this.save({ manual: true });
      }
    };
    this.onBeforeUnload = (e) => {
      if (this.isDirty() || this.saving) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    document.addEventListener('keydown', this.onKey);
    window.addEventListener('beforeunload', this.onBeforeUnload);
  }

  autoGrow(t) {
    t.style.height = 'auto';
    t.style.height = `${t.scrollHeight}px`;
  }

  buildMenus() {
    const tt = () => this.tt;
    // Bubble menu (text selection)
    const btn = (name, label, run, isActive) => {
      const b = h('button', { class: 'bm-btn', title: label, 'aria-label': label, onmousedown: (e) => e.preventDefault(), onclick: run }, icon(name));
      b._active = isActive;
      return b;
    };
    this.bmButtons = [
      btn('bold', 'Bold', () => tt().chain().focus().toggleBold().run(), () => tt().isActive('bold')),
      btn('italic', 'Italic', () => tt().chain().focus().toggleItalic().run(), () => tt().isActive('italic')),
      btn('h2', 'Heading', () => tt().chain().focus().toggleHeading({ level: 2 }).run(), () => tt().isActive('heading', { level: 2 })),
      btn('h3', 'Subheading', () => tt().chain().focus().toggleHeading({ level: 3 }).run(), () => tt().isActive('heading', { level: 3 })),
      btn('quote', 'Quote', () => tt().chain().focus().toggleBlockquote().run(), () => tt().isActive('blockquote')),
      btn('link', 'Link', () => this.openLinkInput(), () => tt().isActive('link')),
    ];
    this.linkInput = h('input', { class: 'bm-link', type: 'url', placeholder: 'Paste or type a link…', 'aria-label': 'Link URL' });
    this.linkInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const url = this.linkInput.value.trim();
        const chain = tt().chain().focus().extendMarkRange('link');
        if (url) chain.setLink({ href: /^(https?:|mailto:|\/|#)/.test(url) ? url : `https://${url}` }).run();
        else chain.unsetLink().run();
        this.closeLinkInput();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        this.closeLinkInput();
        tt().commands.focus();
      }
    });
    this.bmRow = h('div', { class: 'bm-row' }, ...this.bmButtons);
    this.bubble = h('div', { class: 'bubble' }, this.bmRow, this.linkInput);
    this.linkInput.hidden = true;

    // "+" card menu on empty lines
    const item = (name, label, desc, run) =>
      h(
        'button',
        {
          class: 'card-item',
          onmousedown: (e) => e.preventDefault(),
          onclick: () => {
            this.closeCards();
            run();
          },
        },
        icon(name),
        h('span', { class: 'card-text' }, h('strong', {}, label), h('small', {}, desc)),
      );
    this.cards = h(
      'div',
      { class: 'cards', hidden: true },
      h('div', { class: 'cards-head' }, 'Primary'),
      item('image', 'Image', 'Upload, or drag & drop', () => {
        this.pickerPos = tt().state.selection.from;
        this.el.fileInput.click();
      }),
      item('h2', 'Heading', 'Big section heading', () => tt().chain().focus().setHeading({ level: 2 }).run()),
      item('h3', 'Subheading', 'Smaller heading', () => tt().chain().focus().setHeading({ level: 3 }).run()),
      item('quote', 'Quote', 'Pull out a quote', () => tt().chain().focus().setBlockquote().run()),
      item('ul', 'Bulleted list', 'A simple list', () => tt().chain().focus().toggleBulletList().run()),
      item('ol', 'Numbered list', 'Steps in order', () => tt().chain().focus().toggleOrderedList().run()),
      item('hr', 'Divider', 'Separate sections', () => tt().chain().focus().setHorizontalRule().run()),
      item('code', 'Code', 'Code block', () => tt().chain().focus().setCodeBlock().run()),
    );
    this.plusBtn = h(
      'button',
      {
        class: 'plus-btn',
        'aria-label': 'Add a card',
        title: 'Add an image, heading, divider…',
        onmousedown: (e) => e.preventDefault(),
        onclick: () => (this.cards.hidden ? this.openCards() : this.closeCards()),
      },
      icon('plus'),
    );
    this.floating = h('div', { class: 'floating' }, this.plusBtn, this.cards);
  }

  openCards() {
    this.cards.hidden = false;
    this.plusBtn.classList.add('open');
  }

  closeCards() {
    this.cards.hidden = true;
    this.plusBtn.classList.remove('open');
  }

  openLinkInput() {
    this.linkInput.value = this.tt.getAttributes('link').href || '';
    this.bmRow.hidden = true;
    this.linkInput.hidden = false;
    this.linkInput.focus();
  }

  closeLinkInput() {
    this.bmRow.hidden = false;
    this.linkInput.hidden = true;
  }

  createTiptap() {
    const self = this;
    this.tt = new Editor({
      element: this.el.visual,
      extensions: [
        StarterKit.configure({
          heading: { levels: [2, 3, 4] },
          link: { openOnClick: false, autolink: true, defaultProtocol: 'https' },
          dropcursor: { color: '#14b886', width: 3 },
        }),
        makeImageExtension(this),
        Markdown,
        Placeholder.configure({
          placeholder: ({ editor, node }) =>
            editor.isEmpty ? 'Begin writing your post…' : node.type.name === 'heading' ? 'Heading' : '',
        }),
        BubbleMenu.configure({
          element: this.bubble,
          shouldShow: ({ editor, state, from, to }) => {
            if (from === to || !editor.isEditable) return false;
            if (editor.isActive('image') || editor.isActive('codeBlock')) return false;
            return state.doc.textBetween(from, to).length > 0 || this.linkInput !== document.activeElement;
          },
          appendTo: () => document.body,
          options: { strategy: 'fixed', placement: 'top', offset: 8, flip: true, shift: { padding: 8 }, scrollTarget: this.el.scroller },
        }),
        FloatingMenu.configure({
          element: this.floating,
          shouldShow: ({ editor, state }) => {
            const { $from, empty } = state.selection;
            const show =
              empty &&
              editor.isFocused &&
              $from.parent.type.name === 'paragraph' &&
              $from.parent.content.size === 0 &&
              $from.depth === 1;
            if (!show) self.closeCards();
            return show;
          },
          appendTo: () => document.body,
          options: { strategy: 'fixed', placement: 'left', offset: 14, flip: false, shift: { padding: 6, crossAxis: true }, scrollTarget: this.el.scroller },
        }),
      ],
      editorProps: {
        attributes: { class: 'prose', spellcheck: 'true', 'aria-label': 'Post body' },
        handleDrop: (view, event, _slice, moved) => {
          const files = [...(event.dataTransfer?.files || [])].filter(isImageFile);
          if (moved || !files.length) return false;
          event.preventDefault();
          const at = view.posAtCoords({ left: event.clientX, top: event.clientY });
          this.addImages(files, at ? at.pos : undefined);
          return true;
        },
        handlePaste: (_view, event) => {
          const files = [...(event.clipboardData?.files || [])].filter(isImageFile);
          if (!files.length) return false;
          event.preventDefault();
          this.addImages(files);
          return true;
        },
      },
      onUpdate: () => {
        if (this.loading) return;
        this.changed();
      },
      onSelectionUpdate: () => this.refreshBubble(),
      onTransaction: () => this.refreshBubble(),
    });
  }

  refreshBubble() {
    for (const b of this.bmButtons || []) b.classList.toggle('active', !!b._active());
  }

  installPageDrop() {
    let depth = 0;
    const hasFiles = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
    this.onDragEnter = (e) => {
      if (!hasFiles(e)) return;
      depth++;
      this.el.dropzone.hidden = false;
    };
    this.onDragLeave = (e) => {
      if (!hasFiles(e)) return;
      depth = Math.max(0, depth - 1);
      if (!depth) this.el.dropzone.hidden = true;
    };
    this.onDragOver = (e) => {
      if (hasFiles(e)) e.preventDefault();
    };
    this.onDrop = (e) => {
      depth = 0;
      this.el.dropzone.hidden = true;
      if (!hasFiles(e)) return;
      e.preventDefault();
      // Drops that land in the editor are handled there; anything else goes at the cursor / end.
      if (e.defaultPrevented && (this.el.visual.contains(e.target) || e.target === this.el.md)) return;
      const files = [...(e.dataTransfer?.files || [])].filter(isImageFile);
      if (files.length) this.addImages(files);
    };
    window.addEventListener('dragenter', this.onDragEnter);
    window.addEventListener('dragleave', this.onDragLeave);
    window.addEventListener('dragover', this.onDragOver);
    window.addEventListener('drop', this.onDrop);
  }

  async addImages(files, pos) {
    for (const file of files) {
      let prepared;
      try {
        prepared = await prepareImage(file);
      } catch {
        prepared = { blob: file, type: file.type, ext: '.jpg' };
      }
      const path = imagePathFor(file, prepared.ext);
      const src = `/${path}`;
      displayCache.set(src, URL.createObjectURL(prepared.blob));
      const entry = { path, sha: null, type: prepared.type, failed: false };
      entry.promise = blobToBase64(prepared.blob)
        .then((b64) => backend.uploadBlob(b64))
        .then((sha) => {
          entry.sha = sha;
          this.refreshImages(src);
          this.writeLocalBackup();
          return sha;
        })
        .catch((err) => {
          entry.failed = true;
          this.refreshImages(src);
          toast(`Couldn’t upload ${file.name || 'image'}: ${err.message}`, { kind: 'error' });
          throw err;
        });
      entry.promise.catch(() => {});
      this.pending.set(src, entry);
      const alt = '';
      if (this.mode === 'visual') {
        const node = { type: 'image', attrs: { src, alt } };
        const chain = this.tt.chain().focus();
        if (typeof pos === 'number') {
          chain.insertContentAt(Math.min(pos, this.tt.state.doc.content.size), node);
          pos = undefined;
        } else chain.insertContent(node);
        chain.run();
      } else {
        const t = this.el.md;
        const md = `![${alt}](${src})`;
        const start = t.selectionStart ?? t.value.length;
        const before = t.value.slice(0, start);
        const after = t.value.slice(t.selectionEnd ?? start);
        const pre = before && !before.endsWith('\n\n') ? (before.endsWith('\n') ? '\n' : '\n\n') : '';
        const post = after.startsWith('\n') ? '\n' : '\n\n';
        t.value = before + pre + md + post + after;
        const caret = (before + pre + md + post).length;
        t.setSelectionRange(caret, caret);
        this.autoGrow(t);
        this.changed();
      }
    }
  }

  refreshImages(src) {
    // Re-render node views for this src so the uploading/failed state updates.
    for (const fig of this.el.visual.querySelectorAll('figure.fig')) {
      const img = fig.querySelector('img');
      if (img?.dataset.src === src) {
        fig.classList.toggle('uploading', this.isUploading(src));
        fig.classList.toggle('failed', this.isFailed(src));
      }
    }
    if (!this.saving && this.version !== this.savedVersion) this.scheduleAutosave();
  }

  /* ----- body / mode ----- */
  loadBody() {
    const body = this.post.body || '';
    this.loading = true;
    this.tt.commands.setContent(body, { contentType: 'markdown', emitUpdate: false });
    const lossless = norm(this.visualMarkdown()) === norm(body);
    this.loading = false;
    if (!body.trim() || lossless) {
      this.setMode('visual', { convert: false });
    } else {
      this.el.md.value = body.replace(/^\s*\n/, '');
      this.setMode('markdown', { convert: false });
      this.showNotice(
        'This post uses formatting the visual editor can’t keep exactly (maths, Liquid tags, HTML or similar), so it’s open in Markdown mode. Your text is saved exactly as written.',
      );
    }
  }

  setMode(mode, { convert = true } = {}) {
    if (convert && mode !== this.mode) {
      if (mode === 'markdown') {
        this.el.md.value = this.visualMarkdown();
      } else {
        this.loading = true;
        this.tt.commands.setContent(this.el.md.value, { contentType: 'markdown', emitUpdate: false });
        this.loading = false;
      }
    }
    this.mode = mode;
    this.el.visual.hidden = mode !== 'visual';
    this.el.md.hidden = mode !== 'markdown';
    this.el.root.classList.toggle('mode-md', mode === 'markdown');
    if (mode === 'markdown') requestAnimationFrame(() => this.autoGrow(this.el.md));
    for (const b of this.el.settings.querySelectorAll('[data-mode]')) b.classList.toggle('active', b.dataset.mode === mode);
    this.updateWords();
  }

  async switchMode(mode) {
    if (mode === this.mode) return;
    if (mode === 'visual') {
      const md = this.el.md.value;
      this.loading = true;
      this.tt.commands.setContent(md, { contentType: 'markdown', emitUpdate: false });
      const lossless = norm(this.visualMarkdown()) === norm(md);
      this.loading = false;
      if (!lossless) {
        const ok = await modal({
          title: 'Switch to the visual editor?',
          body: 'Some of this post’s formatting (maths, Liquid tags, HTML…) can’t be shown in the visual editor and may be changed or lost when you save.',
          confirm: 'Switch anyway',
          confirmClass: 'btn-red',
        });
        if (!ok) return;
      }
      this.hideNotice();
    }
    this.setMode(mode);
    this.changed({ silent: true });
  }

  visualMarkdown() {
    return cleanMarkdown(this.tt.getMarkdown());
  }

  getBody() {
    return this.mode === 'visual' ? this.visualMarkdown() : this.el.md.value;
  }

  updateWords() {
    const n = wordCount(this.mode === 'visual' ? this.tt.getText() : this.el.md.value);
    this.el.words.textContent = `${n.toLocaleString()} word${n === 1 ? '' : 's'}`;
  }

  showNotice(text, actions = []) {
    this.el.notice.replaceChildren(h('span', {}, text), ...actions);
    this.el.notice.hidden = false;
  }

  hideNotice() {
    this.el.notice.hidden = true;
  }

  /* ----- settings panel ----- */
  buildSettings() {
    const f = (this.sf = {});
    const field = (label, input, hint) =>
      h('label', { class: 'sf' }, h('span', { class: 'sf-label' }, label), input, hint ? h('span', { class: 'sf-hint' }, hint) : null);

    f.slug = h('input', { type: 'text', spellcheck: 'false', autocapitalize: 'off' });
    f.slug.addEventListener('input', () => {
      this.slugLocked = true;
      this.meta.slug = slugify(f.slug.value) === 'untitled' && !f.slug.value ? '' : f.slug.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-');
      this.syncSettings({ skip: f.slug });
      this.changed();
    });
    f.slug.addEventListener('blur', () => {
      this.meta.slug = slugify(f.slug.value || this.meta.title);
      this.syncSettings();
    });
    f.url = h('span', { class: 'sf-hint sf-url' });

    f.date = h('input', { type: 'date', required: true });
    f.date.addEventListener('change', () => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date.value)) return;
      this.meta.date = f.date.value;
      this.syncSettings({ skip: f.date });
      this.changed();
    });

    f.tagList = h('div', { class: 'tags-box' });
    f.tagInput = h('input', { type: 'text', placeholder: 'Add a tag…', 'aria-label': 'Add tag', autocapitalize: 'off' });
    const addTag = () => {
      const t = slugify(f.tagInput.value);
      f.tagInput.value = '';
      if (t && t !== 'untitled' && !this.meta.tags.includes(t)) {
        this.meta.tags.push(t);
        this.syncSettings();
        this.changed();
      }
    };
    f.tagInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault();
        addTag();
      } else if (e.key === 'Backspace' && !f.tagInput.value && this.meta.tags.length) {
        this.meta.tags.pop();
        this.syncSettings();
        this.changed();
      }
    });
    f.tagInput.addEventListener('blur', addTag);
    f.tagsWrap = h('div', { class: 'tags-field', onclick: () => f.tagInput.focus() }, f.tagList, f.tagInput);
    f.tagSuggest = h('div', { class: 'tag-suggest' });

    f.category = h(
      'select',
      {},
      h('option', { value: '' }, 'None'),
      h('option', { value: 'article' }, 'Article'),
      h('option', { value: 'thoughts' }, 'Thoughts'),
    );
    f.category.addEventListener('change', () => {
      this.meta.category = f.category.value;
      this.changed();
    });

    f.desc = h('textarea', { rows: 3, maxlength: 300, placeholder: 'A short summary shown in the post list and search results' });
    f.descCount = h('span', { class: 'sf-count' });
    f.desc.addEventListener('input', () => {
      this.meta.description = f.desc.value.replace(/\n/g, ' ');
      f.descCount.textContent = `${f.desc.value.length}/300`;
      this.changed();
    });

    const toggle = (key, label, hint) => {
      const input = h('input', { type: 'checkbox', role: 'switch' });
      input.addEventListener('change', () => {
        this.meta[key] = input.checked;
        this.changed();
      });
      f[key] = input;
      return h(
        'label',
        { class: 'sf-toggle' },
        h('span', {}, h('strong', {}, label), hint ? h('small', {}, hint) : null),
        input,
        h('span', { class: 'switch', 'aria-hidden': 'true' }),
      );
    };

    f.modeWrap = h(
      'div',
      { class: 'seg' },
      h('button', { type: 'button', 'data-mode': 'visual', onclick: () => this.switchMode('visual') }, 'Visual'),
      h('button', { type: 'button', 'data-mode': 'markdown', onclick: () => this.switchMode('markdown') }, 'Markdown'),
    );

    f.unpublish = h('button', { class: 'btn btn-outline btn-wide', onclick: () => this.onUnpublish() }, 'Unpublish (back to draft)');
    f.del = h('button', { class: 'btn btn-red-outline btn-wide', onclick: () => this.onDelete() }, 'Delete post');

    return h(
      'aside',
      { class: 'settings', hidden: true, 'aria-label': 'Post settings' },
      h(
        'div',
        { class: 'settings-head' },
        h('h2', {}, 'Post settings'),
        h('button', { class: 'icon-btn', 'aria-label': 'Close settings', onclick: () => this.toggleSettings(false) }, icon('close')),
      ),
      h(
        'div',
        { class: 'settings-body' },
        field('Post URL', f.slug, null),
        f.url,
        field('Publish date', f.date),
        h('div', { class: 'sf' }, h('span', { class: 'sf-label' }, 'Tags'), f.tagsWrap, f.tagSuggest),
        field('Category', f.category),
        h('label', { class: 'sf' }, h('span', { class: 'sf-label' }, 'Excerpt', f.descCount), f.desc),
        toggle('featured', 'Feature this post', 'Pinned at the top of the blog'),
        toggle('comments', 'Allow comments', 'Giscus comments under the post'),
        h('div', { class: 'sf' }, h('span', { class: 'sf-label' }, 'Editor'), f.modeWrap, h('span', { class: 'sf-hint' }, 'Markdown mode is best for maths ($…$), Liquid tags and raw HTML.')),
        h('div', { class: 'sf-danger' }, f.unpublish, f.del),
      ),
    );
  }

  toggleSettings(force) {
    const open = force ?? this.el.settings.hidden;
    this.el.settings.hidden = !open;
    this.el.root.classList.toggle('settings-open', open);
    this.el.settingsBtn.classList.toggle('active', open);
  }

  syncSettings({ skip } = {}) {
    const f = this.sf;
    const m = this.meta;
    if (skip !== f.slug) f.slug.value = m.slug || slugify(m.title || '');
    f.url.textContent = postUrl(m, CFG.site).replace(/^https?:\/\//, '');
    if (skip !== f.date) f.date.value = m.date;
    f.tagList.replaceChildren(
      ...m.tags.map((t) =>
        h(
          'span',
          { class: 'tag-chip' },
          t,
          h(
            'button',
            {
              type: 'button',
              'aria-label': `Remove tag ${t}`,
              onclick: (e) => {
                e.stopPropagation();
                m.tags = m.tags.filter((x) => x !== t);
                this.syncSettings();
                this.changed();
              },
            },
            '×',
          ),
        ),
      ),
    );
    const known = new Set();
    for (const p of S.posts || []) for (const t of p.model.meta.tags) known.add(t);
    const sugg = [...known].filter((t) => !m.tags.includes(t)).sort().slice(0, 8);
    f.tagSuggest.replaceChildren(
      ...sugg.map((t) =>
        h(
          'button',
          {
            type: 'button',
            class: 'tag-sugg',
            onclick: () => {
              m.tags.push(t);
              this.syncSettings();
              this.changed();
            },
          },
          `+ ${t}`,
        ),
      ),
    );
    f.category.value = ['article', 'thoughts'].includes(m.category) ? m.category : '';
    if (m.category && !['article', 'thoughts'].includes(m.category)) {
      f.category.append(h('option', { value: m.category, selected: true }, m.category));
    }
    if (document.activeElement !== f.desc) f.desc.value = m.description;
    f.descCount.textContent = `${m.description.length}/300`;
    f.featured.checked = m.featured;
    f.comments.checked = m.comments;
    f.unpublish.hidden = !this.serverPublished;
    f.del.hidden = !this.post.path;
    f.slug.disabled = false;
  }

  /* ----- status bar ----- */
  isDirty() {
    return this.version !== this.savedVersion;
  }

  refreshBar() {
    const el = this.el;
    const pub = this.serverPublished;
    let status;
    if (this.saving) status = pub ? 'Updating…' : 'Saving…';
    else if (this.conflict) status = 'Changed on another device';
    else if (this.error) status = 'Not saved — retry';
    else if (pub) status = this.isDirty() ? 'Published · Unsaved changes' : 'Published';
    else if (!this.post.path && !this.isDirty()) status = 'New draft';
    else status = this.isDirty() ? 'Draft' : 'Draft · Saved';
    el.status.textContent = status;
    el.status.classList.toggle('warn', !!(this.error || this.conflict || (pub && this.isDirty())));
    el.publish.textContent = pub ? 'Update' : 'Publish';
    el.publish.classList.toggle('btn-green', !pub);
    el.publish.classList.toggle('btn-dark', pub);
    el.publish.disabled = (pub && !this.isDirty() && !this.error) || !!this.saving;
    el.view.hidden = !pub;
    el.view.href = postUrl(this.meta, CFG.site);
  }

  changed({ silent = false } = {}) {
    this.version++;
    this.error = null;
    if (!silent) this.updateWords();
    this.refreshBar();
    this.writeLocalBackup();
    if (!this.serverPublished) this.scheduleAutosave();
  }

  scheduleAutosave() {
    if (this.serverPublished || this.conflict) return;
    clearTimeout(this.autosaveTimer);
    this.autosaveTimer = setTimeout(() => this.save({ auto: true }), 2500);
  }

  /* ----- local crash backup ----- */
  backupKey() {
    return `backup:${this.post.path || 'new'}`;
  }

  pendingForBackup() {
    const out = {};
    for (const [src, p] of this.pending) if (p.sha) out[src] = { path: p.path, sha: p.sha, type: p.type };
    return out;
  }

  writeLocalBackup() {
    if (!this.isDirty()) return;
    store.set(this.backupKey(), {
      baseSha: this.post.sha,
      meta: this.meta,
      body: this.getBody(),
      mode: this.mode,
      pending: this.pendingForBackup(),
      at: Date.now(),
    });
  }

  clearLocalBackup(key = this.backupKey()) {
    store.set(key, null);
  }

  checkLocalBackup() {
    const b = store.get(this.backupKey());
    if (!b || b.baseSha !== this.post.sha) return;
    if (norm(b.body) === norm(this.post.body) && JSON.stringify(b.meta) === JSON.stringify(this.meta)) return;
    const when = new Date(b.at).toLocaleString();
    const restore = h('button', { class: 'link-btn', onclick: () => this.restoreBackup(b) }, 'Restore them');
    const discard = h(
      'button',
      {
        class: 'link-btn muted',
        onclick: () => {
          this.clearLocalBackup();
          this.hideNotice();
        },
      },
      'Discard',
    );
    this.showNotice(`You have unsaved changes from ${when} on this device.`, [restore, discard]);
  }

  restoreBackup(b) {
    this.hideNotice();
    this.meta = { ...this.meta, ...b.meta };
    this.el.title.value = this.meta.title;
    this.autoGrow(this.el.title);
    for (const [src, p] of Object.entries(b.pending || {})) this.pending.set(src, { ...p, failed: false, promise: Promise.resolve(p.sha) });
    if (b.mode === 'markdown') {
      this.el.md.value = b.body;
      this.setMode('markdown', { convert: false });
    } else {
      this.loading = true;
      this.tt.commands.setContent(b.body, { contentType: 'markdown', emitUpdate: false });
      this.loading = false;
      this.setMode('visual', { convert: false });
    }
    this.syncSettings();
    this.changed();
  }

  /* ----- saving ----- */
  async save({ auto = false, manual = false, publish = false, unpublish = false } = {}) {
    clearTimeout(this.autosaveTimer);
    if (this.saving) {
      this.saveAgain = { auto, manual, publish, unpublish };
      return this.saving;
    }
    const body = this.getBody();
    if (!this.post.path && !this.meta.title.trim() && !body.trim()) return true;
    if (auto && (this.serverPublished || this.conflict)) return true;
    if (!publish && !unpublish && !this.isDirty() && this.post.path) return true;

    const run = async () => {
      const startVersion = this.version;
      const meta = structuredClone(this.meta);
      if (publish) meta.published = true;
      if (unpublish) meta.published = false;
      if (!this.slugLocked) meta.slug = slugify(meta.title);
      if (!meta.slug) meta.slug = slugify(meta.title);

      let path = postPathFor(meta);
      if (path !== this.post.path) {
        const taken = new Set((S.posts || []).map((p) => p.path));
        let n = 2;
        const base = meta.slug;
        while (taken.has(path)) {
          meta.slug = `${base}-${n++}`;
          path = postPathFor(meta);
        }
      }

      // Another device may have saved this post since we opened it.
      if (this.post.path) {
        const remote = await backend.fileSha(this.post.path);
        if (remote && remote !== this.post.sha) {
          if (auto) {
            this.conflict = true;
            this.showConflictNotice();
            return false;
          }
          const ok = await modal({
            title: 'This post changed on another device',
            body: 'It was saved somewhere else after you opened it here. Saving now will replace that version with what you see on this screen.',
            confirm: 'Replace with this version',
            confirmClass: 'btn-red',
          });
          if (!ok) return false;
        }
      }

      // Images: wait for uploads, then include those still referenced in the post.
      const images = [];
      for (const [src, p] of this.pending) {
        if (!body.includes(src)) continue;
        if (!p.sha) {
          try {
            await p.promise;
          } catch {
            throw new Error('An image failed to upload. Remove it (or drop it in again) and save.');
          }
        }
        images.push({ src, path: p.path, sha: p.sha });
      }

      const text = serializePost(this.post, meta, body);
      const changes = [];
      if (this.post.path && this.post.path !== path) changes.push({ path: this.post.path, delete: true });
      changes.push({ path, content: text });
      for (const im of images) changes.push({ path: im.path, sha: im.sha });

      const title = meta.title || 'Untitled';
      const goesLive = meta.published || this.serverPublished;
      const verb = publish ? 'publish' : unpublish ? 'unpublish' : this.serverPublished ? 'update' : 'draft';
      const message =
        verb === 'draft' ? `Blog draft: ${title} [skip ci]` : `Blog: ${verb} "${title}"`;
      await backend.commitChanges(changes, goesLive ? message : message.includes('[skip ci]') ? message : `${message} [skip ci]`);

      const oldPath = this.post.path;
      const oldKey = this.backupKey();
      const sha = await backend.blobSha(text);
      const fresh = parsePost(path, text, sha);
      this.post = { ...fresh };
      this.meta.slug = meta.slug;
      this.meta.published = meta.published;
      this.serverPublished = meta.published;
      if (meta.published) this.slugLocked = true;
      for (const im of images) this.pending.delete(im.src);
      upsertPostCache(oldPath, path, sha, text);
      this.savedVersion = startVersion;
      this.clearLocalBackup(oldKey);
      if (this.isDirty()) this.writeLocalBackup();
      if (oldPath !== path) history.replaceState(null, '', `#/edit/${encodeURIComponent(path.split('/').pop())}`);
      this.syncSettings();
      return true;
    };

    this.error = null;
    this.saving = run();
    this.refreshBar();
    let ok = false;
    try {
      ok = await this.saving;
    } catch (err) {
      this.error = err;
      toast(err.message || 'Saving failed', { kind: 'error', timeout: 8000 });
    } finally {
      this.saving = null;
      this.refreshBar();
    }
    if (this.saveAgain) {
      const again = this.saveAgain;
      this.saveAgain = null;
      if (again.publish || again.unpublish || again.manual || this.isDirty()) return this.save(again);
    } else if (ok && this.isDirty() && !this.serverPublished) {
      this.scheduleAutosave();
    }
    return ok;
  }

  showConflictNotice() {
    this.showNotice('This draft was changed on another device since you opened it. Autosave is paused.', [
      h('button', { class: 'link-btn', onclick: () => location.reload() }, 'Load the other version'),
      h(
        'button',
        {
          class: 'link-btn muted',
          onclick: async () => {
            this.hideNotice();
            this.conflict = false;
            await this.save({ manual: true });
          },
        },
        'Keep mine',
      ),
    ]);
    this.refreshBar();
  }

  /* ----- actions ----- */
  async onPublishClick() {
    if (this.serverPublished) {
      const ok = await this.save({ manual: true });
      if (ok) toast('Updated. The live post refreshes in a few minutes.', { action: { href: postUrl(this.meta, CFG.site), label: 'View post' } });
      return;
    }
    if (!this.meta.title.trim()) {
      this.el.title.focus();
      toast('Give your post a title before publishing.', { kind: 'error' });
      return;
    }
    const url = postUrl({ ...this.meta, slug: this.slugLocked ? this.meta.slug : slugify(this.meta.title) }, CFG.site);
    const ok = await modal({
      big: true,
      title: 'Ready, set, publish.',
      body: h(
        'div',
        { class: 'publish-summary' },
        h('p', { class: 'lead' }, 'Share it with the world.'),
        h('p', {}, h('strong', {}, this.meta.title)),
        h('p', { class: 'muted' }, `${prettyDate(this.meta.date)} · ${url.replace(/^https?:\/\//, '')}`),
        h('p', { class: 'muted small' }, 'It goes live a few minutes after you publish, once the site rebuilds.'),
      ),
      confirm: 'Publish post, right now',
      confirmClass: 'btn-green',
      cancel: 'Back to editor',
    });
    if (!ok) return;
    const done = await this.save({ publish: true });
    if (!done) return;
    const again = await modal({
      big: true,
      title: 'Boom. It’s out there.',
      body: h(
        'div',
        { class: 'publish-summary' },
        h('p', { class: 'lead' }, 'Your post is published.'),
        h('p', { class: 'muted' }, 'The site is rebuilding — it’ll be live at this link in a few minutes:'),
        h('p', {}, h('a', { href: postUrl(this.meta, CFG.site), target: '_blank', rel: 'noopener' }, postUrl(this.meta, CFG.site).replace(/^https?:\/\//, ''))),
      ),
      confirm: 'Back to posts',
      cancel: 'Keep editing',
    });
    if (again) location.hash = '#/';
  }

  async onUnpublish() {
    const ok = await modal({
      title: 'Unpublish this post?',
      body: 'It will be removed from the blog when the site rebuilds and kept here as a draft.',
      confirm: 'Unpublish',
      confirmClass: 'btn-red',
    });
    if (!ok) return;
    if (await this.save({ unpublish: true })) toast('Unpublished. It’s a draft again.');
  }

  async onDelete() {
    const ok = await modal({
      title: 'Delete this post?',
      body: `“${this.meta.title || 'Untitled'}” will be removed${this.serverPublished ? ' from the blog' : ''}. You can still recover it from the GitHub history.`,
      confirm: 'Delete',
      confirmClass: 'btn-red',
    });
    if (!ok) return;
    try {
      const msg = `Blog: delete "${this.meta.title || 'Untitled'}"${this.serverPublished ? '' : ' [skip ci]'}`;
      await backend.commitChanges([{ path: this.post.path, delete: true }], msg);
      upsertPostCache(this.post.path, this.post.path, null, null);
      this.clearLocalBackup();
      this.version = this.savedVersion;
      toast('Post deleted.');
      location.hash = '#/';
    } catch (err) {
      toast(err.message, { kind: 'error' });
    }
  }

  async onBack(e) {
    e.preventDefault();
    if (await this.canLeave()) {
      this.leaving = true;
      location.hash = '#/';
    }
  }

  async canLeave() {
    if (this.leaving) return true;
    if (!this.serverPublished && (this.isDirty() || this.saving)) {
      const ok = await this.save({ manual: true });
      if (ok !== false && !this.error) return true;
    } else if (!this.isDirty()) {
      return true;
    }
    return modal({
      title: 'Leave without saving?',
      body: this.serverPublished
        ? 'Your changes to this published post haven’t been saved. Click “Update” to save them.'
        : 'Your latest changes couldn’t be saved.',
      confirm: 'Leave',
      confirmClass: 'btn-red',
      cancel: 'Stay',
    });
  }

  destroy() {
    clearTimeout(this.autosaveTimer);
    document.removeEventListener('keydown', this.onKey);
    window.removeEventListener('beforeunload', this.onBeforeUnload);
    window.removeEventListener('dragenter', this.onDragEnter);
    window.removeEventListener('dragleave', this.onDragLeave);
    window.removeEventListener('dragover', this.onDragOver);
    window.removeEventListener('drop', this.onDrop);
    this.tt?.destroy();
  }
}

/* ------------------------------------------------------------------ router */

let routing = Promise.resolve();
let lastHash = location.hash;

async function route() {
  const hash = location.hash || '#/';
  if (S.editor && !S.editor.leaving && !hash.startsWith('#/edit/' + encodeURIComponent(S.editor.post.path?.split('/').pop() || '\0'))) {
    const ok = await S.editor.canLeave();
    if (!ok) {
      history.replaceState(null, '', lastHash);
      return;
    }
  }
  if (S.editor && hash === lastHash && hash.startsWith('#/edit/')) return;
  lastHash = hash;
  S.editor?.destroy();
  S.editor = null;

  if (hash.startsWith('#/new')) {
    S.editor = new PostEditor(newPost());
    return;
  }
  if (!S.posts) {
    renderPosts();
    try {
      await loadPosts();
    } catch (err) {
      renderShell(h('div', { class: 'empty' }, h('p', {}, `Couldn’t load posts: ${err.message}`), h('button', { class: 'btn btn-dark', onclick: () => location.reload() }, 'Try again')));
      return;
    }
  }
  const m = hash.match(/^#\/edit\/(.+)$/);
  if (m) {
    const name = decodeURIComponent(m[1]);
    const p = S.posts.find((x) => x.path.split('/').pop() === name);
    if (p) {
      S.editor = new PostEditor(parsePost(p.path, p.text, p.sha));
      return;
    }
    toast('That post doesn’t exist any more.', { kind: 'error' });
    history.replaceState(null, '', '#/');
  }
  renderPosts();
}

window.addEventListener('hashchange', () => {
  routing = routing.then(route, route);
});

async function boot() {
  if (!backend.signedIn) {
    renderLogin();
    return;
  }
  root.replaceChildren(h('div', { class: 'loading' }, h('div', { class: 'spinner' })));
  try {
    S.user = await backend.me();
  } catch (err) {
    if (err.status === 401) {
      backend.signOut();
      renderLogin('Your session expired. Please sign in again.');
    } else {
      renderLogin(`Couldn’t reach GitHub: ${err.message}`);
    }
    return;
  }
  if (!S.user.canWrite) {
    backend.signOut();
    renderLogin(`@${S.user.login} doesn’t have write access to the blog.`);
    return;
  }
  routing = routing.then(route, route);
}

if (useMock) {
  window.__backend = backend;
  window.__S = S;
}
boot();
