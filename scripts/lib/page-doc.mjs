// このサイトについて（/about/）・プライバシーポリシー（/privacy/）・クッキーポリシー（/cookie/）
// 文章は content/pages/<名前>.md にあります（読みこみと書き方のチェックは data.mjs）。
// 文章の中では、次の書き方が使えます。
//   {{運営者名}}      … 運営者の名前（content/site.json の operator.name）
//   {{運営者}}        … 運営者の名前・代表者・所在地の表（1行にそれだけを書く）
//   {{お問い合わせ}}  … お問い合わせフォームのボタン。フォームの URL が空のあいだは「準備中」（1行にそれだけを書く）
//   ## 見出し {#contact} … 見出しのうしろの {#英字} は、その段のアドレス（/about/#contact など）
import { esc } from './util.mjs';
import { md } from './markdown.mjs';
import { layout, btn, titleHtml } from './html.mjs';
import { pageHero } from './page-misc.mjs';

// ページの説明文（検索や共有のときに出る文）
export const DOC_PAGES = {
  about: '「星奉灯火リレー」の案内サイトの運営者と、ご利用にあたってのお願いです。',
  privacy: '「星奉灯火リレー」の案内サイトでお預かりする、個人情報の取り扱いについて。',
  cookie: '「星奉灯火リレー」の案内サイトでの Cookie（クッキー）の使い方と、外部のサービスへ送られる情報について。',
};

function operatorBlock(op = {}) {
  const rows = [
    ['運営者', [op.name]],
    ['代表者', [op.representative]],
    ['所在地', [op.postalCode ? `〒${op.postalCode}` : '', op.address]],
  ].map(([k, lines]) => [k, lines.filter(Boolean)]).filter(([, lines]) => lines.length);
  return `<dl class="facts doc__facts">${rows.map(([k, lines]) => `<div class="facts__row"><dt>${k}</dt><dd>${lines.map(esc).join('<br>')}</dd></div>`).join('')}</dl>`;
}

function contactBlock(links = {}) {
  return `<div class="doc__contact">${btn({ href: links.contactForm, label: 'お問い合わせフォーム' })}`
    + `${links.contactForm ? '' : '<p class="doc__note">フォームの用意ができしだい、ここからお送りいただけるようにします。</p>'}</div>`;
}

// 1行にそれだけを書いた {{運営者}} などを、表やボタンにする
function render(src, site) {
  const text = String(src ?? '')
    .replaceAll('{{運営者名}}', site.operator?.name || '')
    .replace(/^[ \t]*\{\{運営者\}\}[ \t]*$/gm, '\n\n@@OPERATOR@@\n\n')
    .replace(/^[ \t]*\{\{お問い合わせ\}\}[ \t]*$/gm, '\n\n@@CONTACT@@\n\n');
  return titleHtml(md(text))
    .replaceAll('<p>@@OPERATOR@@</p>', operatorBlock(site.operator))
    .replaceAll('<p>@@CONTACT@@</p>', contactBlock(site.links));
}

export function pageDoc(page, data) {
  const { site } = data;
  const intro = render(page.intro, site);
  const content = `${pageHero({ title: page.title })}
<section class="sec theme-light doc" aria-label="${esc(page.title)}">
  <div class="wrap wrap--narrow">
    ${intro ? `<div class="prose doc__intro">${intro}</div>` : ''}
    ${page.sections.map((s) => `<section class="doc__sec" id="${s.id}" aria-labelledby="${s.id}-title">
      <h2 class="doc__title" id="${s.id}-title">${esc(s.title)}</h2>
      <div class="prose">${render(s.body, site)}</div>
    </section>`).join('\n    ')}
  </div>
</section>`;
  return layout({
    data,
    title: page.title,
    description: DOC_PAGES[page.slug] || '',
    pagePath: `/${page.slug}/`,
    bodyClass: `page-doc page-${page.slug}`,
    content,
  });
}
