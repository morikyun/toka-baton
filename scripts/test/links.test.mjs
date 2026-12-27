// サイトの中のリンクと画像（「/」や「#」から始まるもの）が、どれも、あるページ・ファイルと、その中の場所（#…）を指しているかのテスト
// 日付で表示が変わるので、表示が切りかわる日ごとに組み立てて確かめます（node --test scripts/test/links.test.mjs）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadAll } from '../lib/data.mjs';
import { renderSite } from '../lib/render.mjs';
import { SHARE_IMAGE } from '../lib/html.mjs';
import { switchDates } from '../lib/snapshots.mjs';
import { todayJST } from '../lib/util.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
// どの開催日よりも前の日から、表示が切りかわる日をすべて通す
const BASE = '2026-07-01';

// 「/venues/2026-nara/」→ venues/2026-nara/index.html、「/badge.svg」→ badge.svg
const fileOf = (p) => decodeURIComponent(p.endsWith('/') ? `${p.slice(1)}index.html` : p.slice(1));

// 組み立てたページ（files）にないものは、写真（content/venues/）か assets/ にあるはず
function exists(files, rel) {
  if (files.has(rel)) return true;
  const photo = /^venues\/([^/]+)\/([^/]+)$/.exec(rel);
  if (photo) return existsSync(path.join(ROOT, 'content', 'venues', photo[1], photo[2]));
  return rel.startsWith('assets/') && existsSync(path.join(ROOT, rel));
}

function brokenLinks(files) {
  const problems = [];
  const ids = new Map();
  const idsOf = (rel) => {
    if (!ids.has(rel)) ids.set(rel, new Set([...String(files.get(rel) ?? '').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
    return ids.get(rel);
  };
  for (const [rel, body] of files) {
    if (!rel.endsWith('.html')) continue;
    for (const [, attr, url] of body.matchAll(/\s(href|src)="([^"]*)"/g)) {
      if (url.startsWith('#')) {
        if (!idsOf(rel).has(url.slice(1))) problems.push(`${rel}：${attr}="${url}" の場所が、このページにありません`);
        continue;
      }
      if (!url.startsWith('/') || url.startsWith('//')) continue; // ほかのサイトへのリンクは、ここでは確かめない
      const [p, hash] = url.split('#');
      const target = fileOf(p.split('?')[0]);
      if (!exists(files, target)) problems.push(`${rel}：${attr}="${url}" のページ・ファイルがありません`);
      else if (hash && target.endsWith('.html') && !idsOf(target).has(hash)) problems.push(`${rel}：${attr}="${url}" の場所（#${hash}）が、${target} にありません`);
    }
  }
  return problems;
}

async function siteOn(date) {
  const data = await loadAll(ROOT, date);
  assert.deepEqual(data.errors, [], `${date} の内容にまちがいがあります`);
  return renderSite(data);
}

test('どの日に見ても、サイトの中のリンクと画像が、あるページ・ファイルを指している', async () => {
  const base = await loadAll(ROOT, BASE);
  const dates = [...new Set([BASE, ...switchDates(base, BASE), todayJST()])].sort();
  for (const date of dates) {
    assert.deepEqual(brokenLinks(await siteOn(date)), [], `${date} の表示で、行き先のないリンクがあります`);
  }
});

test('このサイトについて・プライバシーポリシー・クッキーポリシーがあり、どのページの下からも開ける', async () => {
  const files = await siteOn(todayJST());
  for (const page of ['about', 'privacy', 'cookie']) assert.ok(files.has(`${page}/index.html`), `/${page}/ のページがありません`);
  for (const [rel, body] of files) {
    if (!rel.endsWith('.html')) continue;
    for (const href of ['/about/', '/privacy/', '/cookie/', '/about/#contact']) assert.ok(body.includes(`href="${href}"`), `${rel}：ページの下に ${href} へのリンクがありません`);
    // {{運営者}} などの書き方が、そのまま残っていない
    assert.doesNotMatch(body, /\{\{[^{}]*\}\}|@@[A-Z]+@@/, `${rel}：置きかわっていない書き方があります`);
  }
});

test('プライバシーポリシーに、運営者の名前・代表者・所在地と、お問い合わせの窓口がある', async () => {
  const data = await loadAll(ROOT, todayJST());
  const html = renderSite(data).get('privacy/index.html');
  const op = data.site.operator;
  for (const x of [op.name, op.representative, op.address]) assert.ok(html.includes(x), `プライバシーポリシーに「${x}」がありません`);
  assert.match(html, /id="contact"[\s\S]*お問い合わせフォーム/, 'プライバシーポリシーに、お問い合わせの窓口がありません');
});

// 開催地ごとの出し分け：venue.json の volunteer を false にした会のページには、手伝いの申し出（トップの「手伝う」と同じ文とボタン）を出さない。
// 出演者の紹介文（profile）の改行は、ページでも改行になる。沖縄も和歌山も、まだ開かれていない日に組み立てて確かめる
const DAY = '2026-12-16';

test('volunteer を false にした会のページには、手伝いの申し出が出ない', async () => {
  const data = await loadAll(ROOT, DAY);
  const files = renderSite(data);
  const help = data.home.join.actions.find((a) => a.link === 'volunteerForm');
  assert.ok(help, 'トップの「参加する」に、手伝いの申し出（volunteerForm）がありません');

  // 沖縄は、当日の手伝いを募集しない
  assert.equal(data.venues.find((v) => v.slug === '2027-okinawa')?.volunteer, false, '沖縄の venue.json は "volunteer": false のはずです');

  for (const v of data.venues.filter((x) => x.status !== 'lit')) {
    const html = files.get(`venues/${v.slug}/index.html`);
    if (v.volunteer) assert.ok(html.includes(help.text), `${v.slug}：手伝いの申し出が出ていません`);
    else assert.ok(!html.includes(help.text) && !html.includes(help.cta), `${v.slug}：volunteer が false なのに、手伝いの申し出が出ています`);
  }
});

test('出演者の紹介文の改行は、ページでも改行になる', async () => {
  const data = await loadAll(ROOT, DAY);
  const files = renderSite(data);
  for (const v of data.venues) {
    const html = files.get(`venues/${v.slug}/index.html`);
    for (const p of v.performers.filter((x) => x.profile.includes('\n'))) {
      const first = p.profile.split('\n')[0].replace(/&/g, '&amp;');
      assert.ok(html.includes(`${first}<br>`), `${v.slug}：「${p.name}」の紹介文の改行が、ページで改行になっていません`);
    }
  }
});

// 共有したときに出る画像（OGP）：どのページにも出て、その画像のファイルがある。
// 開催地のページは shareImage（ページには出ない）、なければ告知画像（visual）、どちらもなければサイト全体の共有画像（assets/share.jpg）
test('どのページにも共有画像があり、その画像のファイルがある', async (t) => {
  const data = await loadAll(ROOT, DAY);
  const base = (data.site.baseUrl || '').replace(/\/$/, '');
  if (!base) return t.skip('site.json の baseUrl が空のあいだは、共有画像を出しません');
  const files = renderSite(data);
  for (const [rel, body] of files) {
    if (!rel.endsWith('.html')) continue;
    const img = /<meta property="og:image" content="([^"]+)">/.exec(body)?.[1];
    assert.ok(img?.startsWith(`${base}/`), `${rel}：共有画像（og:image）がないか、公開先（baseUrl）から始まっていません`);
    assert.ok(exists(files, fileOf(img.slice(base.length))), `${rel}：共有画像「${img}」のファイルがありません`);
    assert.ok(body.includes('<meta name="twitter:card" content="summary_large_image">'), `${rel}：共有したときに、画像が大きく出る形になっていません`);
  }
  for (const v of data.venues) {
    const own = v.shareImage || v.visual?.src;
    const want = base + (own ? `${v.url}${encodeURIComponent(own)}` : SHARE_IMAGE);
    const html = files.get(`venues/${v.slug}/index.html`);
    assert.ok(html.includes(`<meta property="og:image" content="${want}">`), `${v.slug}：共有画像が「${want}」になっていません`);
    if (v.shareImage) assert.ok(!html.includes(`src="${v.url}${encodeURIComponent(v.shareImage)}"`), `${v.slug}：共有画像（shareImage）が、ページの中にも出ています`);
  }
  // 和歌山は、ページには出さない共有画像（shareImage）を使う
  assert.equal(data.venues.find((v) => v.slug === '2027-wakayama')?.shareImage, 'share.jpg', '和歌山の venue.json は "shareImage": "share.jpg" のはずです');
});

// 載せる前の案を、ご本人だけに見てもらうページ（scripts/lib/page-kakunin.mjs）
test('確認用のページは、検索にもほかのページにも出ず、中身は鍵つきのまま', async () => {
  const files = await siteOn(todayJST());
  const page = files.get('kakunin/index.html');
  assert.match(page, /<meta name="robots" content="noindex, nofollow">/, '検索に出さない印（noindex）がありません');
  assert.match(page, /<meta name="referrer" content="strict-origin">/, '鍵の入ったアドレスが、行き先のサイトに伝わる形になっています');
  assert.doesNotMatch(page, /rel="canonical"|property="og:url"|googletagmanager/, '確認用のページに、正式なアドレスかアクセス解析が入っています');
  for (const [rel, body] of files) {
    if (rel.endsWith('.html')) assert.doesNotMatch(body, /href="\/(kakunin|k)\//, `${rel}：確認用のページへのリンクがあります`);
  }
  const locked = [...files].filter(([rel]) => /^kakunin\/.+\.txt$/.test(rel));
  assert.ok(locked.length, '確認用のページの中身がありません');
  for (const [rel, body] of locked) assert.match(body, /^[A-Za-z0-9+/]{40,}={0,2}$/, `${rel}：鍵のかかっていない文字があります`);
  assert.equal(files.get('_redirects'), '/k/* /kakunin/ 200\n');
});
