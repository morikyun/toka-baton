// 確認用のページ（/kakunin/）
// インタビューに答えてくださった方に、サイトに載せる前の「紹介ページの案」を、ご本人だけに見てもらう場所です。
//   - 中身（お名前・紹介文・リンク先など）は鍵をかけて、content/kakunin.json に入れてあります。1人に1つ、別の鍵です。
//   - 鍵は、ご本人に送るリンク（/k/…）の中にだけあります。開くのは、受け取った人のブラウザの中です（assets/kakunin.js）。
//   - このリポジトリはだれでも読めるので、お名前・紹介文・鍵・リンクを、読める形でここに書かないでください（コミットや PR の説明にも）。
// ここに書いてあるのは、だれのページにも共通の文と枠だけです。
import { esc, fmtDateJa } from './util.mjs';
import { layout, titleHtml } from './html.mjs';

const VENUE = '2027-wakayama';

// 「|」の所でだけ折り返す短い文（iPhone の Safari は、言葉の途中でも折り返すため）
const ph = (text) => text.split('\n').map((line) => line.split('|').map((w) => `<span class="ln">${esc(w)}</span>`).join('')).join('<br>');
const plain = (text) => text.replace(/\|/g, '');

const reply = (when, text, kind) => `<li class="kk-reply">
      <p class="kk-reply__when">${esc(when)}</p>
      <p class="kk-reply__text">${ph(text)}</p>
      <button class="btn btn--${kind} kk-copy" type="button" data-kk-copy="${esc(plain(text))}">この文をコピー</button>
    </li>`;

// ご本人のページ。data-… の所に、鍵で開いた中身が入る
const person = (data) => {
  const v = data.venues.find((x) => x.slug === VENUE);
  const base = (data.site.baseUrl || '').replace(/\/$/, '');
  return `<template id="kk-person">
<p class="kk-strip"><span class="wrap">${ph('確認用のページです。|まだサイトには載っていません。')}</span> <button class="kk-strip__btn" type="button" data-kk-check>確かめてほしいことへ<span aria-hidden="true"> ↓</span></button></p>
<section class="kk-hero theme-night">
  <div class="kk-sky" data-sky aria-hidden="true"></div>
  <div class="wrap kk-wrap">
    <p class="eyebrow kk-eyebrow">${titleHtml('星繋ぐ⭐︎あなたの物語')}</p>
    <h1 class="kk-name" data-name></h1>
    <p class="kk-role" data-role></p>
  </div>
</section>
<div class="dawn dawn--short" aria-hidden="true"></div>
<section class="kk-body theme-light">
  <div class="wrap kk-wrap">
    <h2 class="vh">インタビューの動画</h2>
    <div class="kk-videos" data-videos></div>
    <div class="kk-links">
      <h2 class="kk-h2">リンク</h2>
      <ul class="kk-links__list" role="list" data-links></ul>
    </div>
  </div>
</section>
<section class="kk-check" aria-labelledby="kk-check-title">
  <p class="kk-fold"><span class="wrap">${ph('ここから下は、確認のお願いです。|サイトには載りません。')}</span></p>
  <div class="wrap kk-wrap">
    <h2 class="kk-title" id="kk-check-title">確かめてほしいこと</h2>
    <div class="kk-ask" data-ask-box>
      <h3 class="kk-ask__title">とくに教えてほしいこと</h3>
      <ul class="kk-ask__list" role="list" data-ask></ul>
    </div>
    <dl class="kk-points">
      <div><dt>お名前と紹介</dt><dd>お名前の書き方、お仕事や活動、お住まいの地域は、このままでよいですか。</dd></div>
      <div><dt>題名と紹介文</dt><dd>動画を見て、こちらで書いた案です。ちがうところや、載せたくないところはありませんか。</dd></div>
      <div><dt>動画</dt><dd>YouTubeで公開している動画を、このサイトでも紹介してよいですか。</dd></div>
      <div><dt>リンク</dt><dd>行き先は合っていますか。お仕事や活動で、ほかに紹介したいものがあれば、足せます。</dd></div>
    </dl>
    <h2 class="kk-title">お返事のしかた</h2>
    <p class="kk-lead">${ph('このリンクが届いたメッセージに、|そのまま返信してください。|ひとことで大丈夫です。|下の文をコピーして使えます。')}</p>
    <ul class="kk-replies" role="list">
    ${reply('このままでよいとき', 'このページのままで|大丈夫です。|サイトに載せてください。', 'primary')}
    ${reply('直したいところがあるとき', '次のところを|直してください。\n・', 'ghost')}
    ${reply('載せたくないとき', 'わたしのページは、|載せないでください。', 'ghost')}
    </ul>
    <ul class="kk-notes">
      <li>お返事をいただくまで、サイトには載せません。</li>
      <li>載せたあとでも、直したり、消したりできます。</li>
      <li>このページは、リンクを知っている人だけが読めます。検索には出しません。</li>
    </ul>
    ${v && base ? `<a class="kk-next theme-night" href="${esc(base + v.url)}" target="_blank" rel="noopener">
      <span class="kk-next__date">${esc(fmtDateJa(v.date))}</span>
      <span class="kk-next__title">${ph(`奈良から1年。|次の7月7日は、|${v.place}で。`)}</span>
      <span class="kk-next__text">「${esc(v.title)}」を、${esc(v.venueName)}で開きます。よかったら、のぞいてみてください。<span class="ext" aria-hidden="true">↗</span></span>
    </a>` : ''}
  </div>
</section>
</template>`;
};

// 主催メンバーが、送る文をコピーしたり、お返事を書きとめたりする一覧
const list = `<template id="kk-list">
<p class="kk-strip"><span class="wrap">${ph('主催メンバー用の一覧です。|このページのリンクは、|ご本人には送らないでください。')}</span></p>
<section class="kk-listsec theme-light">
  <div class="wrap kk-wrap kk-wrap--list">
    <h1 class="kk-title">確認のお願いの一覧</h1>
    <ol class="kk-how">
      <li>「送る文をコピー」を押すと、その方への文がコピーされます。その方だけのリンクも入っています。</li>
      <li>ふだん使っているメッセージで送ります。文は、自由に直してください。</li>
      <li>送ったら「送った」に、お返事が来たら「OK」などに変えます。この記録は、いま使っている端末にだけ残ります。</li>
      <li>「結果をまとめてコピー」を押すと、だれがOKだったかの一覧がコピーされます。もりきゅんさんに送ってください。</li>
    </ol>
    <p class="kk-notes">紹介文には、健康やご家族の、つらいお話は入れていません。動画の中で話している方はいます。</p>
    <div class="kk-sum">
      <p class="kk-sum__count" data-count></p>
      <button class="btn btn--primary" type="button" data-report>結果をまとめてコピー</button>
    </div>
    <div class="kk-jump" data-jump></div>
    <div data-groups></div>
  </div>
</section>
</template>`;

const error = `<template id="kk-error">
<section class="nf theme-night">
  <div class="wrap">
    <h1 class="nf__title" data-error-title>ページを開けませんでした</h1>
    <p class="nf__lead" data-error-text>リンクが、途中で切れているかもしれません。届いたメッセージのリンクを、もう一度押してみてください。それでも開けないときは、リンクを送ってくれた人に知らせてください。</p>
    <div class="nf__btns"><button class="btn btn--ghost" type="button" data-reload>もう一度開く</button></div>
  </div>
</section>
</template>`;

export function pageKakunin(data) {
  return layout({
    data,
    title: '確認用のページ',
    description: 'サイトに載せる前の、確認用のページです。リンクを受け取った方だけが読めます。',
    pagePath: '/kakunin/',
    bodyClass: 'page-kakunin',
    hideNext: true,
    unlisted: true,
    // referrer：ほかのページへ移るとき、鍵の入ったアドレスを相手に伝えない（YouTube の再生には、サイトの名前だけは伝える必要がある）
    head: '<meta name="referrer" content="strict-origin">\n<link rel="stylesheet" href="/assets/kakunin.css">\n<script src="/assets/kakunin.js" defer></script>\n',
    content: `<div id="kakunin">
<section class="nf theme-night"><p class="nf__lead">ページを開いています</p></section>
</div>
<p class="vh" id="kk-live" role="status"></p>
<noscript><p class="kk-strip"><span class="wrap">このページを読むには、ブラウザの JavaScript をオンにしてください。</span></p></noscript>
${person(data)}
${list}
${error}`,
  });
}
