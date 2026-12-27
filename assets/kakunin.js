// 確認用のページ（/kakunin/）：リンクの中の鍵で中身を開いて、表示します。
//   リンクの形は /k/<鍵> か /kakunin/#<鍵>。鍵つきの中身は /kakunin/<番号>.txt にあり、番号も鍵から決まります。
//   文と枠は scripts/lib/page-kakunin.mjs の <template> にあります。ここには、だれのお名前も書きません。
(() => {
  'use strict';
  const box = document.getElementById('kakunin');
  if (!box) return;
  const KEY = '([1-9A-HJ-NP-Za-km-z]{22})';
  // リンクのうしろに「。」や文字がくっついて届くことがあるので、はじめの22文字だけを読む
  const key = (new RegExp(`^/k/${KEY}`).exec(location.pathname) || new RegExp(`^#${KEY}`).exec(location.hash) || [])[1];

  const el = (tag, cls = '', text = '') => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  };
  const show = (id) => {
    box.replaceChildren(document.getElementById(id).content.cloneNode(true));
    return (sel) => box.querySelector(sel);
  };
  // 空白と「・」の所でだけ折り返す
  const words = (node, text) => {
    text.split(/(\s+)/).forEach((part) => {
      if (!part.trim()) { node.append(part); return; }
      part.split('・').forEach((w, i, all) => { node.append(el('span', 'ln', i < all.length - 1 ? `${w}・` : w)); });
    });
  };
  // 「、」と「。」の所でだけ折り返す
  const phrases = (node, text) => { node.append(...text.match(/[^、。]+[、。]?/g).map((w) => el('span', 'ln', w))); return node; };
  const openNew = (a, url) => { a.href = url; a.target = '_blank'; a.rel = 'noopener'; return a; };
  const arrow = () => { const s = el('span', 'ext', '↗'); s.setAttribute('aria-hidden', 'true'); return s; };

  // ---------- 鍵で開く ----------
  const hash = async (s) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  async function unlock(k) {
    const id = [...await hash(`id:${k}`)].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');
    const res = await fetch(`/kakunin/${id}.txt`, { cache: 'no-cache' });
    if (!res.ok) return null;
    const raw = Uint8Array.from(atob((await res.text()).trim()), (c) => c.charCodeAt(0));
    const aes = await crypto.subtle.importKey('raw', await hash(`key:${k}`), 'AES-GCM', false, ['decrypt']);
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(0, 12) }, aes, raw.slice(12))));
  }

  // ---------- コピー（アプリの中のブラウザなど、新しい方法が使えないときは、古い方法で） ----------
  async function copy(text, button) {
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const t = el('textarea');
      t.value = text;
      t.readOnly = true;
      t.style.cssText = 'position:fixed;left:0;top:0;opacity:0';
      document.body.append(t);
      t.select();
      t.setSelectionRange(0, text.length);
      ok = document.execCommand('copy');
      t.remove();
      button.focus({ preventScroll: true });
    }
    // 結果は、押したボタンの文字で知らせる（読み上げには #kk-live で）
    const label = button.dataset.label || button.textContent;
    button.dataset.label = label;
    button.style.minWidth = `${button.offsetWidth}px`;
    button.textContent = ok ? 'コピーしました' : 'コピーできません';
    document.getElementById('kk-live').textContent = ok ? 'コピーしました' : 'コピーできませんでした。文を長押しして、選んでください';
    clearTimeout(button.timer);
    button.timer = setTimeout(() => { button.textContent = label; button.style.minWidth = ''; }, 2600);
  }

  // ---------- ご本人のページ ----------
  // 名前のうしろの星空。置き方はお名前から決まるので、いつ開いても、その人の同じ空になる
  function sky(node, seedText) {
    let a = [...seedText].reduce((h, c) => Math.imul(h ^ c.codePointAt(0), 16777619), 2166136261) >>> 0;
    const rand = () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    for (let i = 0; i < 34; i += 1) {
      const s = el('i', i % 7 === 0 ? 'is-twinkle' : '');
      const d = (1 + rand() * 1.8).toFixed(1);
      Object.assign(s.style, { left: `${(rand() * 100).toFixed(1)}%`, top: `${(rand() * 100).toFixed(1)}%`, width: `${d}px`, height: `${d}px`, opacity: (0.18 + rand() * 0.5).toFixed(2), animationDelay: `${(rand() * -6).toFixed(1)}s` });
      node.append(s);
    }
  }

  function video(v) {
    const a = el('article', 'kk-video');
    const b = el('button', 'yt');
    b.type = 'button';
    b.dataset.yt = v.youtubeId; // 押したときの再生は assets/site.js
    b.setAttribute('aria-label', `動画を再生：${v.title}`);
    const img = el('img');
    img.alt = '';
    img.decoding = 'async';
    img.addEventListener('error', () => { img.src = `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`; }, { once: true }); // 大きい絵が無いとき
    img.src = `https://i.ytimg.com/vi/${v.youtubeId}/${v.hd ? 'maxres' : 'hq'}${v.frame || 'default'}.jpg`;
    const play = el('span', 'yt__play');
    play.setAttribute('aria-hidden', 'true');
    b.append(img, play);
    const meta = el('p', 'kk-video__meta');
    meta.append(el('span', '', `聞き手：${v.by}`), el('span', '', `約${v.minutes}分`));
    const more = openNew(el('a', 'kk-video__more', 'YouTubeで見る'), `https://www.youtube.com/watch?v=${v.youtubeId}`);
    more.append(arrow());
    a.append(b, phrases(el('h3', 'kk-video__title'), v.title), el('p', 'kk-video__text', v.text), meta, more);
    return a;
  }

  function link(l) {
    const li = el('li');
    const a = openNew(el('a', 'kk-link'), l.url);
    const label = el('span', 'kk-link__label', l.label);
    label.append(arrow());
    a.append(label, el('span', 'kk-link__addr', l.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')));
    li.append(a);
    return li;
  }

  function person(p) {
    const q = show('kk-person');
    document.title = `${p.name}（確認用）｜${document.title.split('｜').pop()}`;
    words(q('[data-name]'), p.name);
    sky(q('[data-sky]'), p.name);
    const role = q('[data-role]');
    if (p.role) role.textContent = p.role;
    else { role.classList.add('kk-empty'); phrases(role, 'ここに、お仕事や活動を、ひとこと入れられます'); }
    q('[data-videos]').append(...p.videos.map(video));
    if (p.links.length) q('[data-links]').append(...p.links.map(link));
    else q('[data-links]').append(phrases(el('li', 'kk-empty'), 'ここに、ホームページやブログ、SNSなどのリンクを入れられます。載せたいものがあれば、教えてください'));
    if (p.ask.length) q('[data-ask]').append(...p.ask.map((t) => el('li', '', t)));
    else q('[data-ask-box]').remove();
  }

  // ---------- 主催メンバー用の一覧 ----------
  const STATES = [['mada', 'まだ'], ['okutta', '送った'], ['ok', 'OK'], ['naosu', '直したい'], ['nosenai', '載せない']];
  const STORE = 'kakunin-kekka';

  function list(d) {
    const q = show('kk-list');
    document.title = `確認のお願いの一覧｜${document.title.split('｜').pop()}`;
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(STORE)) || {}; } catch { /* 記録が残せない端末では、開いているあいだだけ覚える */ }
    const all = d.groups.flatMap((g) => g.people);
    // こちらで反映ずみのお返事（kekka）があれば、「まだ」「送った」より先にする
    const stateOf = (p) => (p.kekka && ['mada', 'okutta', undefined].includes(saved[p.id]) ? p.kekka : saved[p.id] || 'mada');
    const count = () => {
      q('[data-count]').replaceChildren(...STATES.map(([k, label]) => el('span', `kk-count kk-count--${k}`, `${label} ${all.filter((p) => stateOf(p) === k).length}`)));
    };
    const row = (p) => {
      const li = el('li', 'kk-row');
      const head = el('div', 'kk-row__head');
      const name = el('h3', 'kk-row__name');
      words(name, p.name);
      head.append(name);
      if (p.role) head.append(el('p', 'kk-row__role', p.role));
      const tools = el('div', 'kk-row__tools');
      const sel = el('select', 'kk-select');
      sel.setAttribute('aria-label', `${p.name}の状態`);
      sel.append(...STATES.map(([k, label]) => { const o = el('option', '', label); o.value = k; return o; }));
      const sync = () => { sel.value = stateOf(p); li.dataset.state = sel.value; };
      sel.addEventListener('change', () => {
        saved[p.id] = sel.value;
        try { localStorage.setItem(STORE, JSON.stringify(saved)); } catch { /* 上と同じ */ }
        sync();
        count();
      });
      sync();
      tools.append(openNew(el('a', 'btn btn--ghost', 'ページを見る'), `/k/${p.key}`));
      if (p.bun) {
        const b = el('button', 'btn btn--ghost', '送る文をコピー');
        b.type = 'button';
        b.addEventListener('click', () => copy(p.bun, b));
        tools.append(b);
      }
      tools.append(sel);
      li.append(head);
      if (p.memo) li.append(el('p', 'kk-row__memo', p.memo));
      li.append(tools);
      return li;
    };
    d.groups.forEach((g) => {
      const s = el('section', 'kk-group');
      const h = el('h2', 'kk-h2', `${g.title}（${g.people.length}人）`);
      h.tabIndex = -1;
      const ul = el('ul', 'kk-rows');
      ul.setAttribute('role', 'list');
      ul.append(...g.people.map(row));
      s.append(h, ul);
      q('[data-groups]').append(s);
      const j = el('button', 'kk-jump__btn', g.title);
      j.type = 'button';
      j.addEventListener('click', () => { s.scrollIntoView({ block: 'start' }); h.focus({ preventScroll: true }); });
      q('[data-jump]').append(j);
    });
    count();
    q('[data-report]').addEventListener('click', (e) => {
      const lines = STATES.map(([k, label]) => [label, all.filter((p) => stateOf(p) === k).map((p) => p.name)]).filter(([, names]) => names.length);
      copy(['確認の結果', ...lines.map(([label, names]) => `${label}（${names.length}人）：${names.join('、')}`)].join('\n'), e.currentTarget);
    });
  }

  function fail(network) {
    const q = show('kk-error');
    if (network) {
      q('[data-error-title]').textContent = '通信が、うまくいきませんでした';
      q('[data-error-text]').textContent = '電波のよいところで、もう一度開いてみてください。';
    }
    q('[data-reload]').addEventListener('click', () => location.reload());
  }

  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-kk-copy]');
    if (b) copy(b.dataset.kkCopy, b);
    // ページの中へ飛ぶ。アドレスの # には鍵が入っていることがあるので、リンクにはしない
    if (e.target.closest('[data-kk-check]')) document.getElementById('kk-check-title').scrollIntoView({ block: 'start' });
  });

  (async () => {
    if (!key) { fail(false); return; }
    let d;
    try { d = await unlock(key); } catch (e) { fail(e instanceof TypeError); return; }
    if (!d) { fail(false); return; }
    (d.kind === 'list' ? list : person)(d);
  })();
})();
