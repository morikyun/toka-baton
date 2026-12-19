// 1日ぶんのサイトの中身（ページ・バッジなど）を、「ファイル名 → 中身」の一覧にする。
// 写真と assets は日付で変わらないので、ここには入れません（scripts/build.mjs が写します）。
import { pageTop } from './page-top.mjs';
import { pageVenue } from './page-venue.mjs';
import { pageVenues, pageWords, pageBadge, page404 } from './page-misc.mjs';
import { pageDoc } from './page-doc.mjs';
import { pageFeedback } from './page-feedback.mjs';
import { badgeSvg } from './badge.mjs';

export function renderSite(data) {
  const files = new Map();
  files.set('index.html', pageTop(data));
  files.set('venues/index.html', pageVenues(data));
  for (const v of data.venues) files.set(`venues/${v.slug}/index.html`, pageVenue(v, data));
  files.set('words/index.html', pageWords(data));
  files.set('badge/index.html', pageBadge(data));
  files.set('feedback/index.html', pageFeedback(data));
  for (const p of data.pages) files.set(`${p.slug}/index.html`, pageDoc(p, data));
  files.set('404.html', page404(data));
  files.set('badge.svg', badgeSvg(data));
  // 検索エンジンへの案内。試作のあいだだけ、お断りにする。
  // 公開の日に前の版のお断りが残らないように、公開したあともファイルは作る（版で切りかわるのは、その版にあるファイルだけ）
  files.set('robots.txt', `User-agent: *\n${data.site.prototype ? 'Disallow' : 'Allow'}: /\n`);
  return files;
}
