// Gera o site estático em dist/ a partir de src/static e content/posts/*.md. Sem dependências.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const POSTS = path.join(ROOT, 'content', 'posts');
const STATIC = path.join(ROOT, 'src', 'static');
const DIST = path.join(ROOT, 'dist');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function parseFrontmatter(raw, name = 'arquivo') {
  const m = raw.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(name + ': frontmatter ausente');
  const data = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) data[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^["']|["']$/g, '');
  }
  for (const k of ['title', 'date', 'excerpt']) {
    if (!data[k]) throw new Error(name + ': campo "' + k + '" ausente no frontmatter');
  }
  if (Number.isNaN(Date.parse(data.date))) throw new Error(name + ': data inválida "' + data.date + '"');
  return { data, body: m[2] };
}

function inline(s) {
  const codes = [];
  s = esc(s).replace(/`([^`]+)`/g, (_, c) => '\u0000' + (codes.push(c) - 1) + '\u0000');
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => (/^\s*(javascript|data):/i.test(u) ? t : '<a href="' + u + '">' + t + '</a>'));
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => '<code>' + codes[i] + '</code>');
}

const LIST = /^\s*([-*]|\d+\.) /;

export function markdown(src) {
  const lines = src.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    if (l.startsWith('```')) {
      const buf = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) buf.push(lines[i++]);
      i++;
      out.push('<pre><code>' + esc(buf.join('\n')) + '</code></pre>');
    } else if (/^#{1,6} /.test(l)) {
      const n = l.match(/^#+/)[0].length;
      out.push('<h' + n + '>' + inline(l.slice(n + 1)) + '</h' + n + '>');
      i++;
    } else if (/^>\s?/.test(l)) {
      const buf = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ''));
      out.push('<blockquote>' + markdown(buf.join('\n')) + '</blockquote>');
    } else if (LIST.test(l)) {
      const tag = /^\s*\d+\./.test(l) ? 'ol' : 'ul';
      const buf = [];
      while (i < lines.length && LIST.test(lines[i])) buf.push('<li>' + inline(lines[i++].replace(LIST, '')) + '</li>');
      out.push('<' + tag + '>' + buf.join('') + '</' + tag + '>');
    } else {
      const buf = [];
      while (i < lines.length && lines[i].trim() && !/^(```|#{1,6} |>)/.test(lines[i]) && !LIST.test(lines[i])) buf.push(lines[i++]);
      out.push('<p>' + inline(buf.join(' ')) + '</p>');
    }
  }
  return out.join('\n');
}

function layout(title, desc, body) {
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="stylesheet" href="/style.css">
</head>
<body>
<header class="site"><div class="wrap">
<a class="logo" href="/">VectorPlane</a>
<nav><a href="/">Início</a><a href="/blog/">Blog</a></nav>
</div></header>
<main class="page"><div class="wrap">
${body}
</div></main>
<footer class="site"><div class="wrap">
<div><a href="/">Início</a><a href="/blog/">Blog</a></div>
<div>© 2026 VectorPlane Blog Demo</div>
</div></footer>
</body>
</html>
`;
}

const fmt = (d) => new Date(d).toLocaleDateString('pt-BR', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });

export function build() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.cpSync(STATIC, DIST, { recursive: true });

  const posts = fs.readdirSync(POSTS).filter((f) => f.endsWith('.md')).map((f) => {
    const { data, body } = parseFrontmatter(fs.readFileSync(path.join(POSTS, f), 'utf8'), f);
    return { slug: f.replace(/\.md$/, ''), ...data, html: markdown(body) };
  }).sort((a, b) => Date.parse(b.date) - Date.parse(a.date));

  for (const p of posts) {
    const dir = path.join(DIST, 'blog', p.slug);
    fs.mkdirSync(dir, { recursive: true });
    const body = `<article>
<p><a href="/blog/">← Voltar ao blog</a></p>
<h1>${esc(p.title)}</h1>
<p class="meta"><time datetime="${esc(p.date)}">${fmt(p.date)}</time></p>
${p.html}
<p><a href="/blog/">← Voltar ao blog</a></p>
</article>`;
    fs.writeFileSync(path.join(dir, 'index.html'), layout(p.title + ' — VectorPlane', p.excerpt, body));
  }

  const items = posts.map((p) => `<li>
<h2><a href="/blog/${p.slug}/">${esc(p.title)}</a></h2>
<p class="meta"><time datetime="${esc(p.date)}">${fmt(p.date)}</time></p>
<p>${esc(p.excerpt)}</p>
</li>`).join('\n');
  fs.mkdirSync(path.join(DIST, 'blog'), { recursive: true });
  fs.writeFileSync(path.join(DIST, 'blog', 'index.html'),
    layout('Blog — VectorPlane', 'Posts do blog', '<h1>Blog</h1>\n<ul class="post-list">\n' + items + '\n</ul>'));
  return posts.length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    console.log('Build ok: ' + build() + ' posts em dist/');
  } catch (e) {
    console.error('Erro no build: ' + e.message);
    process.exit(1);
  }
}
