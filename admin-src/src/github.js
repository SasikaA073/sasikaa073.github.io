// GitHub access for the blog editor.
//
// Every write goes through commitChanges(), which refuses any path outside the
// blog: posts in _posts/ and images in assets/img/blog/. That is the guarantee
// that this editor can only ever change the blog.

export const CFG = {
  owner: 'SasikaA073',
  repo: 'sasikaa073.github.io',
  branch: 'refactor',
  auth: 'https://sveltia-cms-auth.sasikapamith2016.workers.dev',
  site: 'https://sasikaa073.github.io',
  postsDir: '_posts',
  imgDir: 'assets/img/blog',
};

const API = 'https://api.github.com';
const TOKEN_KEY = 'blog-admin:auth';

const POST_PATH = /^_posts\/[A-Za-z0-9._-]+\.md$/;
const IMG_PATH = /^assets\/img\/blog\/[A-Za-z0-9._/-]+$/;

export function isAllowedPath(path) {
  if (path.includes('..') || path.includes('//')) return false;
  return POST_PATH.test(path) || IMG_PATH.test(path);
}

function loadAuth() {
  try {
    return JSON.parse(localStorage.getItem(TOKEN_KEY)) || null;
  } catch {
    return null;
  }
}

function saveAuth(auth) {
  try {
    if (auth) localStorage.setItem(TOKEN_KEY, JSON.stringify(auth));
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* private mode: stay signed in for this tab only */
  }
}

/** Opens the Cloudflare auth popup and resolves with { token, refreshToken }. */
export function signInWithPopup() {
  return new Promise((resolve, reject) => {
    const authOrigin = new URL(CFG.auth).origin;
    const url = `${CFG.auth}/auth?provider=github&site_id=${encodeURIComponent(location.hostname)}&scope=repo`;
    const w = 600;
    const h = 720;
    const popup = window.open(
      url,
      'blog-admin-auth',
      `width=${w},height=${h},left=${(screen.width - w) / 2},top=${(screen.height - h) / 2}`,
    );
    if (!popup) {
      reject(new Error('The sign-in window was blocked. Allow pop-ups for this site and try again.'));
      return;
    }
    let done = false;
    const finish = (fn, value) => {
      if (done) return;
      done = true;
      window.removeEventListener('message', onMessage);
      clearInterval(closedTimer);
      fn(value);
    };
    const onMessage = (e) => {
      if (e.origin !== authOrigin || typeof e.data !== 'string') return;
      if (e.data === 'authorizing:github') {
        popup.postMessage('authorizing:github', authOrigin);
        return;
      }
      const m = e.data.match(/^authorization:github:(success|error):([\s\S]*)$/);
      if (!m) return;
      let payload = {};
      try {
        payload = JSON.parse(m[2]);
      } catch {
        /* handled below */
      }
      try {
        popup.close();
      } catch {
        /* already closed */
      }
      if (m[1] === 'success' && payload.token) {
        const auth = { token: payload.token, refreshToken: payload.refreshToken || null };
        saveAuth(auth);
        finish(resolve, auth);
      } else {
        finish(reject, new Error(payload.error || 'Sign-in failed.'));
      }
    };
    window.addEventListener('message', onMessage);
    const closedTimer = setInterval(() => {
      if (popup.closed) setTimeout(() => finish(reject, new Error('Sign-in window was closed.')), 500);
    }, 700);
  });
}

export class GitHubBackend {
  constructor() {
    this.auth = loadAuth();
  }

  get signedIn() {
    return !!this.auth?.token;
  }

  signOut() {
    this.auth = null;
    saveAuth(null);
  }

  setAuth(auth) {
    this.auth = auth;
  }

  async refresh() {
    if (!this.auth?.refreshToken) return false;
    try {
      const res = await fetch(`${CFG.auth}/oauth/access_token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ grant_type: 'refresh_token', refresh_token: this.auth.refreshToken }),
      });
      const data = await res.json();
      if (!data.access_token) return false;
      this.auth = { token: data.access_token, refreshToken: data.refresh_token || this.auth.refreshToken };
      saveAuth(this.auth);
      return true;
    } catch {
      return false;
    }
  }

  async request(method, path, body, retried = false) {
    if (!this.auth?.token) throw Object.assign(new Error('Not signed in'), { status: 401 });
    const res = await fetch(path.startsWith('http') ? path : API + path, {
      method,
      headers: {
        Authorization: `Bearer ${this.auth.token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store',
    });
    if (res.status === 401 && !retried && (await this.refresh())) {
      return this.request(method, path, body, true);
    }
    if (!res.ok) {
      let msg = `${res.status}`;
      try {
        msg = (await res.json()).message || msg;
      } catch {
        /* keep status */
      }
      throw Object.assign(new Error(`GitHub: ${msg}`), { status: res.status });
    }
    return res.status === 204 ? null : res.json();
  }

  repoPath(rest = '') {
    return `/repos/${CFG.owner}/${CFG.repo}${rest}`;
  }

  async me() {
    const [user, repo] = await Promise.all([this.request('GET', '/user'), this.request('GET', this.repoPath())]);
    return {
      login: user.login,
      name: user.name || user.login,
      avatar: user.avatar_url,
      canWrite: !!(repo.permissions?.push || repo.permissions?.admin),
    };
  }

  /** All files in _posts with their text, in one GraphQL call. */
  async listPosts() {
    const query = `query($o:String!,$r:String!,$e:String!){repository(owner:$o,name:$r){object(expression:$e){... on Tree{entries{name path oid type object{... on Blob{text isTruncated}}}}}}}`;
    const data = await this.request('POST', '/graphql', {
      query,
      variables: { o: CFG.owner, r: CFG.repo, e: `${CFG.branch}:${CFG.postsDir}` },
    });
    if (data.errors?.length) throw new Error(`GitHub: ${data.errors[0].message}`);
    const entries = data.data?.repository?.object?.entries || [];
    return entries
      .filter((e) => e.type === 'blob' && /\.(md|markdown)$/.test(e.name))
      .map((e) => ({ path: e.path, sha: e.oid, text: e.object?.text ?? '' }));
  }

  blobSha(text) {
    return gitBlobSha(text);
  }

  /** Current blob sha of a path on the branch, or null if it doesn't exist. */
  async fileSha(path) {
    try {
      const f = await this.request(
        'GET',
        this.repoPath(`/contents/${path.split('/').map(encodeURIComponent).join('/')}?ref=${CFG.branch}`),
      );
      return f.sha;
    } catch (e) {
      if (e.status === 404) return null;
      throw e;
    }
  }

  /** Uploads bytes as a git blob (no commit, so no site rebuild). Returns the blob sha. */
  async uploadBlob(base64) {
    const r = await this.request('POST', this.repoPath('/git/blobs'), { content: base64, encoding: 'base64' });
    return r.sha;
  }

  async blobObjectURL(sha, type = 'image/jpeg') {
    const r = await this.request('GET', this.repoPath(`/git/blobs/${sha}`));
    const bin = atob(r.content.replace(/\s/g, ''));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return URL.createObjectURL(new Blob([bytes], { type }));
  }

  /**
   * One commit with several changes.
   * changes: [{ path, content } | { path, sha } | { path, delete: true }]
   */
  async commitChanges(changes, message) {
    for (const c of changes) {
      if (!isAllowedPath(c.path)) throw new Error(`Refusing to touch ${c.path}: the editor can only change blog posts and blog images.`);
    }
    const tree = changes.map((c) =>
      c.delete
        ? { path: c.path, mode: '100644', type: 'blob', sha: null }
        : c.sha
          ? { path: c.path, mode: '100644', type: 'blob', sha: c.sha }
          : { path: c.path, mode: '100644', type: 'blob', content: c.content },
    );
    let lastErr;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const ref = await this.request('GET', this.repoPath(`/git/ref/heads/${CFG.branch}`));
        const head = ref.object.sha;
        const headCommit = await this.request('GET', this.repoPath(`/git/commits/${head}`));
        const newTree = await this.request('POST', this.repoPath('/git/trees'), {
          base_tree: headCommit.tree.sha,
          tree,
        });
        const commit = await this.request('POST', this.repoPath('/git/commits'), {
          message,
          tree: newTree.sha,
          parents: [head],
        });
        await this.request('PATCH', this.repoPath(`/git/refs/heads/${CFG.branch}`), { sha: commit.sha });
        return commit.sha;
      } catch (e) {
        lastErr = e;
        if (e.status !== 422 && e.status !== 409) throw e;
      }
    }
    throw lastErr;
  }
}

/** In-memory backend for local testing: open /admin/?mock on localhost. */
export class MockBackend {
  constructor(seed = {}) {
    this.files = new Map(Object.entries(seed.posts || {}));
    this.blobs = new Map();
    this.commits = [];
    this.signedIn = seed.signedIn !== false;
  }

  signOut() {
    this.signedIn = false;
  }

  setAuth() {
    this.signedIn = true;
  }

  async me() {
    return { login: 'tester', name: 'Test User', avatar: '', canWrite: true };
  }

  async listPosts() {
    return [...this.files]
      .filter(([p]) => p.startsWith('_posts/'))
      .map(([path, text]) => ({ path, sha: gitBlobShaSync(text), text }));
  }

  async blobSha(text) {
    return gitBlobShaSync(text);
  }

  async fileSha(path) {
    const t = this.files.get(path);
    return t == null ? null : gitBlobShaSync(t);
  }

  async uploadBlob(base64) {
    const sha = `mock${this.blobs.size}`;
    this.blobs.set(sha, base64);
    await new Promise((r) => setTimeout(r, 300));
    return sha;
  }

  async blobObjectURL(sha, type) {
    const bin = atob(this.blobs.get(sha) || '');
    const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
    return URL.createObjectURL(new Blob([bytes], { type }));
  }

  async commitChanges(changes, message) {
    for (const c of changes) {
      if (!isAllowedPath(c.path)) throw new Error(`Refusing to touch ${c.path}: the editor can only change blog posts and blog images.`);
    }
    for (const c of changes) {
      if (c.delete) this.files.delete(c.path);
      else if (c.sha) this.files.set(c.path, `[blob ${c.sha}]`);
      else this.files.set(c.path, c.content);
    }
    this.commits.push({ message, changes: changes.map((c) => ({ ...c })) });
    window.__mockCommits = this.commits;
    await new Promise((r) => setTimeout(r, 150));
    return `c${this.commits.length}`;
  }
}

// Git's blob id: sha1("blob <bytes>\0<content>"). Used to know a file's sha
// right after we commit it, without another API round trip.
export async function gitBlobSha(text) {
  const body = new TextEncoder().encode(text);
  const header = new TextEncoder().encode(`blob ${body.length}\0`);
  const all = new Uint8Array(header.length + body.length);
  all.set(header);
  all.set(body, header.length);
  const hash = await crypto.subtle.digest('SHA-1', all);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Mock-only stand-in (the mock just needs stable, content-dependent ids).
function gitBlobShaSync(text) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (Math.imul(31, h) + text.charCodeAt(i)) | 0;
  return `m${(h >>> 0).toString(16)}`;
}
