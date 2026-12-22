// Minimal GitHub Contents API client for the private data repo.
const API = 'https://api.github.com';

function b64encodeUtf8(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  return btoa(bin);
}

export class GitHubStore {
  constructor({ owner, repo, branch = 'main', token, path = 'workspace.json' }) {
    Object.assign(this, { owner, repo, branch, token, path });
  }
  headers(extra = {}) {
    return { Authorization: `Bearer ${this.token}`, 'X-GitHub-Api-Version': '2022-11-28', ...extra };
  }
  url(p) {
    return `${API}/repos/${this.owner}/${this.repo}/contents/${p.split('/').map(encodeURIComponent).join('/')}`;
  }
  async check() {
    const r = await fetch(`${API}/repos/${this.owner}/${this.repo}`, { headers: this.headers() });
    if (r.status === 401) throw new Error('The token was refused. Check it has not expired.');
    if (r.status === 404) throw new Error('Repo not found, or the token cannot see it.');
    if (!r.ok) throw new Error(`GitHub error ${r.status}`);
    const j = await r.json();
    if (!j.permissions?.push) throw new Error('The token can read the repo but not write to it. Give it Contents: Read and write.');
    return j;
  }
  async getSha(p) {
    const r = await fetch(`${this.url(p)}?ref=${encodeURIComponent(this.branch)}`, { headers: this.headers() });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error(`GitHub error ${r.status}`);
    const j = await r.json();
    return j.sha;
  }
  async loadJSON() {
    const sha = await this.getSha(this.path);
    if (!sha) return { data: null, sha: null };
    const r = await fetch(`${this.url(this.path)}?ref=${encodeURIComponent(this.branch)}`, {
      headers: this.headers({ Accept: 'application/vnd.github.raw+json' }), cache: 'no-store'
    });
    if (!r.ok) throw new Error(`GitHub error ${r.status}`);
    return { data: JSON.parse(await r.text()), sha };
  }
  async saveJSON(data, sha, message = 'Update workspace') {
    const body = { message, content: b64encodeUtf8(JSON.stringify(data, null, 1)), branch: this.branch };
    if (sha) body.sha = sha;
    const r = await fetch(this.url(this.path), { method: 'PUT', headers: this.headers({ 'Content-Type': 'application/json' }), body: JSON.stringify(body) });
    if (r.status === 409 || r.status === 422) { const e = new Error('conflict'); e.conflict = true; throw e; }
    if (!r.ok) throw new Error(`Save failed (${r.status})`);
    const j = await r.json();
    return j.content.sha;
  }
  async uploadFile(p, base64, message = 'Add image') {
    const r = await fetch(this.url(p), {
      method: 'PUT', headers: this.headers({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ message, content: base64, branch: this.branch })
    });
    if (!r.ok) throw new Error(`Upload failed (${r.status})`);
    return p;
  }
  async fetchBlob(p) {
    const r = await fetch(`${this.url(p)}?ref=${encodeURIComponent(this.branch)}`, { headers: this.headers({ Accept: 'application/vnd.github.raw+json' }) });
    if (!r.ok) throw new Error(`Image load failed (${r.status})`);
    return r.blob();
  }
}
