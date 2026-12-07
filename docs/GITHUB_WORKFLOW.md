# GitHub から確認・公開まで

公開サイト：https://toka-baton.pages.dev/

ソース：https://github.com/morikyun/toka-baton

Cloudflare Pages の Git 連携は使わず、GitHub Actions が組み立てたサイトを Cloudflare Pages に上げます（Direct Upload）。このページは、依頼を受けて公開する運営向けの手順です。

## 依頼の受け方

- お問い合わせと、灯火を呼びたいとき（主催）のお申し込みは、運営者（CORE EDIT ONE株式会社）の Google Workspace の Googleフォームで受け付けます（いまは準備中です）。
- GitHub では受付をしません。このリポジトリの Issues はオフにしています。
- フォームで届いたお名前・連絡先・相談の中身は、PR・コミット・ファイル・AI への依頼文に書きません。サイトに載せると決まった内容だけを、PR にします。

### フォームをつなぐ

Googleフォームの URL が決まったら、`content/site.json` の `links` に入れる PR を作ります。空のあいだ、ボタンは「準備中」と表示されます。

| links の名前 | 出る所 |
|---|---|
| `callForm` | 「呼びたい声を送る」（トップの「参加する」。灯火を呼びたいとき・主催のお申し込み） |
| `contactForm` | 「お問い合わせ」（トップの「参加する」の下と、このサイトについて・プライバシーポリシーのお問い合わせ） |
| `volunteerForm` | 「手伝いを申し出る」（トップの「参加する」と、開催前の開催地のページ） |
| `notify` | 「知らせを受け取る」（トップの「参加する」と、チケット販売前の開催地のページ） |

フォームには、プライバシーポリシー（https://toka-baton.pages.dev/privacy/ ）へのリンクと、届いた内容を何に使うかの説明を入れます。届いた内容を、祈りの灯火リレーの企画・運営のメンバーと共有するときは、フォームでそのことを知らせ、同意の欄を設けます（プライバシーポリシーの「4. ほかの人や会社に渡すこと」）。

フォームをつないだら、プライバシーポリシーとクッキーポリシーの「（いまは準備中です）」も外します。

## ふだんの流れ

1. 運営が、サイトに載せる内容（発表ずみの開催情報、チケット、会の記録、紹介する動画など）を確かめます。
2. 作業用のブランチで内容を直し、PR を作ります。Codex などの AI に頼むときは、載せる内容を伝えて「[AGENTS.md](../AGENTS.md) を守って PR を作って」と頼みます。
3. PR ができると、**Build and test**（内容のチェックと組み立て）が動きます。同じリポジトリのブランチからの PR では、**Deploy preview** が morikyun の承認を待ちます。
4. **Files changed** で変更を確かめます。文章や開催地の依頼なのに、`.github/`・`scripts/`・`assets/`・`docs/`・`package.json`・`AGENTS.md` に説明のない変更があれば、承認せずに確かめてください。問題がなければ、Actions の **Review deployments** で `preview` を選び、**Approve and deploy** を押します。これは確認用サイトを出すための承認で、本番の承認とは別です。AI はこの承認を代わりにしません。
5. **Deploy preview** が成功したら、PR の **View deployment** から確認用サイトを開き、変わったページを見ます。日付で変わるところは、アドレスのうしろに `?today=2027-01-12` のようにつけると、その日の表示を前もって見られます。
6. 問題がなければ、morikyun が **Squash and merge → Confirm squash and merge** を押します。これを本番公開の承認とします。
7. もう一度チェックが通ると、https://toka-baton.pages.dev/ に自動で公開されます。失敗したときは Actions で理由を確かめ、直す PR を作るか、ジョブを再実行します。

追加のコミットや再実行で、また承認待ちになることがあります。そのときも、差分を確かめてから承認してください。

### 日付で切りかわる表示

「次の灯火」「灯った」「販売終了」「受付終了」、会が終わったあとのページ、ほかのサイトに貼るバッジは、日付で切りかわります。組み立てるときに、切りかわる日ごとの版も前もって作っておき、日本時間の0時に Cloudflare が切りかえて出します（くわしくは [制作・運営資料](SITE_MAINTENANCE.md) の「5. 日付で、表示が自動で切りかわります」）。組み立て直しを待ちません。

- 確認用サイトでは、アドレスのうしろに `?today=2027-01-12` をつけると、その日の表示を前もって見られます。ページを移っても続き、上の帯の「今日の表示にもどす」か `?today=` で、もとにもどります。本番では効きません。
- 毎日0時5分（日本時間）にも、main の内容で本番を組み立て直します。これは予備です。このときも、main のいちばん新しい内容が、morikyun のマージした PR であることを確かめてから公開します。
- 公開リポジトリでは、60日間なにも変更がないと、GitHub が毎日の実行を止めます。止まっても日付の切りかわりは続きますが、Actions の画面から有効にもどしておきます。
- すぐに組み立て直したいときは、Actions の「チェックと公開（Cloudflare Pages）」で **Run workflow** を押します（main を選び、morikyun が押したときだけ公開します）。

## 最初の設定

### 1. Cloudflare：公開先のプロジェクトを作る

1. Cloudflare のダッシュボードで **Workers & Pages** を開き、Pages の **アセットをアップロード**（Upload assets）を選びます。
2. プロジェクト名を `toka-baton` にして、手元で作ったサイト（`npm run build` でできる `dist` フォルダの中身、またはその zip）を上げます。これで https://toka-baton.pages.dev/ ができます。
3. アドレスが `toka-baton.pages.dev` になったことを確かめます。ほかのアドレス（`toka-baton-xxxx.pages.dev` など）になったときは、公開の処理が止まる作りです。ワークフローとこのページのアドレスを直してください。

GitHub から公開するのは、このプロジェクトだけです。ワークフローが新しいプロジェクトを作ることはありません。

### 2. Cloudflare：API トークンを作る

**My Profile → API Tokens → Create Token** で、**Account → Cloudflare Pages → Edit** の権限だけを持つトークンを作ります。対象は、このアカウントだけに絞ります。あわせて、アカウント ID（32けたの英数字）を控えます。

トークンは、チャット・PR・ファイルに書きません。次の GitHub の画面に、直接入れます。

### 3. GitHub：公開環境とシークレット

**Settings → Environments** に、`preview` と `production` があります。

- `preview`：**Required reviewers** に `morikyun`。本人が承認できるよう、**Prevent self-review** はオフにします。
- `production`：**Deployment branches and tags** で、ブランチ `main` だけを許可します。

それぞれの **Environment secrets** に、次の2つを登録します（両方の環境に、同じものを）。

- `CLOUDFLARE_ACCOUNT_ID`：Cloudflare のアカウント ID
- `CLOUDFLARE_API_TOKEN`：上で作ったトークン

**Settings → Secrets and variables → Actions** の **Repository secrets** には置きません。置くと、環境の承認を通らないワークフローからも使えてしまうためです。

登録したら、待っている PR の Actions で **Re-run failed jobs** を押します。承認待ちは、エラーではありません。

### 4. Cloudflare：無料の回数をこえたときの動き

日付で切りかえるプログラムは、無料プランでは、アカウント全体で1日10万回まで動きます（日本時間の朝9時にもどります）。数えるのは、ページを開いた回数とバッジが表示された回数で、写真や CSS は数えません。

ふだんは十分ですが、こえたときもページが出るように、`toka-baton` の **Settings** にある **Runtime** の **Fail open / closed** で、**Fail open** を選びます。こえたあいだは、プログラムを通さずに、毎日0時5分に組み立て直した版がそのまま出ます。

### 5. GitHub：リポジトリの設定

- **Issues**・**Wiki**・**Projects** はオフにします（受付は Googleフォームでするため）。
- マージは **Squash** だけにし、**Automatically delete head branches** をオンにします。
- main には、下の「公開先と守り」の決まり（ブランチの保護）をかけます。

## 公開先と守り

- Cloudflare Pages のプロジェクト：`toka-baton`（Direct Upload）
- GitHub の本番ブランチ：`main`
- 確認用サイトのブランチ名：`pr-<PR番号>`。本番と同じ名前になったときは、公開を止めます。
- 日付で出し分けるプログラム：`dist/_worker.js`（`scripts/lib/date-switch.mjs` から作ります）。動くのは `_routes.json` に書いたページとバッジだけです。先の日付の版（`/_t/` の下）は、直接は開けません。どの版が出ているかは、ページの返事のヘッダー `X-Relay-Version`（組み立てた日の版は `base`、ほかは日付）で確かめられます。
- main への変更は PR からだけ。**Build and test** と **Deploy preview** の成功が必要で、管理者にも同じ決まりをあてます。直接の push・強制 push・削除はできません。
- マージは Squash だけ。マージしたら、作業用のブランチは自動で消えます。
- 外部（フォーク）からの PR には公開用のトークンを渡さず、チェックだけを行います。確認用サイトが必要なときは、内容を確かめてから、リポジトリの中の作業ブランチに取りこみます。

## 名前・言葉・写真の確認

GitHub のアカウント名だけでは、本人の確認になりません。お名前・ひと言・写真・リンクの追加や変更は、Messenger など知っている連絡先や、確認ずみの公式の情報で確かめてから承認します。

## 個人情報が書かれてしまったとき

PR の説明やコメントに連絡先などが書かれてしまったときは、本文を直すだけでは、前の内容が編集の履歴に残ります。**edited → Options → Delete revision from history** でその版を消します。コミットに入ってしまったときは、その PR をマージせずに閉じ、内容を外した新しいブランチで作り直します。

## コミットのメールアドレス

GitHub の **Settings → Emails** で、**Keep my email addresses private** と **Block command line pushes that expose my email** をオンにします。手元の Git にも、GitHub が表示する `users.noreply.github.com` のアドレスを設定します。

## もとに戻したいとき

ふだんは、戻したい PR を打ち消す **Revert** の PR を作り、確かめてからマージします。急ぐときは、Cloudflare の **Deployments** から前の本番に戻せます。そのときも、あとで GitHub 側に直す PR を作り、本番とソースをそろえます。

参考：[Cloudflare：GitHub Actions から Direct Upload で公開する](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/)、[GitHub：環境の設定](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)
