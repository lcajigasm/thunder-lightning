# ⚡ Thunder Lightning

[English](README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Русский](README.ru.md) · **日本語** · [简体中文](README.zh.md)

**今をときめくメールクライアント (Superhuman、Spark、HEY、Gmail、Outlook、Apple Mail など) の機能を、Thunderbird で。** 各機能は個別にオン/オフでき、アドオンのオプションから細かく設定できます。

Thunder Lightning は Thunderbird の MailExtension です (Thunderbird 128 以降、Manifest V3)。

インターフェースは **11 言語**に対応しています: 英語、スペイン語、フランス語、ドイツ語、イタリア語、ポルトガル語、オランダ語、ポーランド語、ロシア語、日本語、簡体字中国語。既定では Thunderbird の言語に従い、*オプション › 一般 › インターフェースの言語*で変更できます。初回インストール時には、フォルダー名、タグ名、サンプルの定型文もその言語で作成されます。

Web サイト: <https://lcajigasm.github.io/thunder-lightning/>

<p align="center">
  <img src="docs/screenshots/ja/command-palette.png" alt="スヌーズ操作を絞り込んでいるコマンドパレット" width="420">
  <img src="docs/screenshots/ja/message-ai-summary.png" alt="AI による要約、スヌーズ、購読解除、トラッカーのレポートを表示したメッセージパネル" width="420">
</p>
<p align="center">
  <img src="docs/screenshots/ja/options.png" alt="オプションページ: すべての機能をオフにでき、細かく設定できます" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/ja/packs.png" alt="パック: Thunderbird を Gmail、Outlook、Apple Mail、HEY、Spark などのように動かします" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/ja/insights.png" alt="インサイト: メール件数、最も忙しい時間帯、カテゴリ、上位の送信者、返信時間" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/ja/ai-labels.png" alt="AI ラベル: 要返信、共有、会議、広告、営業メール。それぞれの意味と動作を表示" width="860">
</p>

その他のスクリーンショットは [docs/screenshots](docs/screenshots) にあり、翻訳されたインターフェースごとに専用のフォルダーがあります (例: [docs/screenshots/es](docs/screenshots/es)、[docs/screenshots/de](docs/screenshots/de))。

## 機能

| モジュール | できること |
|---|---|
| **コマンドパレット** (`Ctrl+Shift+L`) | すべての操作をあいまい検索できるほか、フォルダーへの移動、カテゴリでの絞り込み、最近の操作の呼び出しができます。 |
| **スヌーズ** | 指定した時刻までメッセージを隠します。プリセットの選択、自然な言葉での日付入力 (「tomorrow 9:30」、「friday」、「in 3 days」)、カレンダーからの選択ができます。誰かが返信すると早めに戻り、フォルダーへの移動やタグ付けだけにすることもできます。 |
| **あとで送信** | 作成ウィンドウからメッセージを予約します。Thunderbird が終了していて送信できなかった予約は、送信する、確認する、スキップするのいずれかを選べます。 |
| **送信の取り消し** | 送信をキャンセルできる、設定可能なカウントダウンウィンドウです。宛先ごとの除外にも対応しています。 |
| **送信チェック** | Outlook の MailTips のように、送信前に各メッセージを確認します。添付ファイルに触れているのに添付がない (11 言語対応)、件名や本文が空、組織外の宛先、宛先が多すぎる (Bcc の利用を提案)、警告したい単語、`[NAME]` や `TODO` などの残ったプレースホルダーを検出します。*戻って編集*か*そのまま送信*を選べます。 |
| **フォローアップのリマインダー** | N 日 (営業日のみも可) 以内に返信がなければ、通知、タグ付け、フラグ付け、またはリマインドの下書き作成 (AI による作成も可) を行います。 |
| **クイックステップ** | Outlook 風のマクロです。ワンクリックまたはパレットの項目で、選択したメッセージに複数の操作 (既読、スター、タグ、カテゴリ、移動、コピー、アーカイブ、ごみ箱、スヌーズ、ミュート、定型文での返信、転送、送信者の承認またはブロック) を実行します。4 つが付属しており、独自のものも追加できます。 |
| **スレッドのミュート** | Gmail 風です。ミュートした会話への新しい返信は既読にしてアーカイブ (またはごみ箱へ) され、受信トレイには届きません。自分だけ宛てのメッセージが届いたらミュートを解除することもできます。 |
| **送信してアーカイブ** | Gmail の*送信してアーカイブ*や Superhuman の*完了にする*のように、返信したときに元のメッセージをアーカイブします。既定ではオフです。 |
| **送信者を整理** | 選択した送信者のメッセージをまとめてアーカイブ、既読、またはごみ箱へ移動します。スター付きのメッセージは残ります。 |
| **自動クリーンアップ** | Outlook の Sweep のように、受信トレイを自動で整理するルールです。たとえば、ニュースレターを 14 日後にアーカイブしたり、通知を 7 日後に既読にしたりできます。ルールはカテゴリ、送信者、件名、経過日数、既読状態で一致を判定し、実行前にプレビューできます。 |
| **分割受信トレイ** | メールを「重要」、「ニュースレター」、「通知」、「領収書」、「カレンダー」、および独自のカテゴリに振り分けます。カスタムカテゴリには、差出人、宛先、件名、ヘッダー、正規表現のルールを使えます。 |
| **スクリーナー** | 初めての送信者は、承認されるまで待機します。許可またはブロックでき、送信済みフォルダーから許可リストを作成することもできます。 |
| **購読解除** | ワンクリック購読解除 (RFC 8058)、mailto、またはウェブページを開く方法に対応し、購読ダッシュボードと解除後の操作も用意されています。 |
| **トラッカー検出** | 開いたメッセージ内のトラッキングピクセルとトラッキングリンクを検出します。 |
| **定型文** | 変数 (`{{to.firstName}}`、`{{date+2d}}`、`{{ask:Time\|10:00}}` など) とショートカットを使えるテンプレートです。 |
| **インサイト** | ローカルで計算される統計です。1 日あたりの受信数と送信数、最も忙しい時間帯と曜日、カテゴリ別のメール、上位の送信者・受信者・ドメイン、返信時間の中央値を確認できます。 |
| **スマート通知** | 送信者の写真またはイニシャル、メールの種類 (🔴 要対応、👤 個人、📅 招待、🛡 新しい送信者、🧾 領収書、🔔 自動通知、📰 ニュースレター、⚠️ 迷惑メール。質問している、依頼している、VIP などの理由付き)、本文の抜粋または AI による要約を表示する新着メール通知です。通知する種類の選択、まとめて届いたメールの 1 通知へのグループ化、クリックでのメッセージ表示に対応しています。**サイレント時間**は、指定した時間帯 (および週末) の通知を保留し、VIP や緊急のメールは通し、終了時に要約を 1 つ表示します。オンの間は Thunderbird 自体の通知に置き換わります。 |
| **パック** | ワンクリックで Thunderbird を別のクライアントのように動かす既成の設定です。*スピードとキーボード* (Superhuman)、*Gmail*、*Outlook*、*Apple Mail*、*HEY*、*Spark*、*プライバシー重視* (Proton Mail、Tuta)、*静かな集中*があります。各パックは Thunderbird 自体の設定と Thunder Lightning の設定を変更します。すべての変更を事前にプレビューでき、直前のパックを元に戻せます。 |
| **Thunderbird の設定** | Thunderbird 自体の約 60 のオプション (レイアウト、リストのスタイル、密度、スレッド、既読化、返信位置、送信形式、新着メール通知、リモートコンテンツ、開封確認、迷惑メール、アーカイブなど) を、アドオンのオプションの 1 ページにまとめています。 |
| **AI アシスタント** | メッセージやスレッドの要約、クイック返信の提案、返信の下書き作成、文章の改善、校正、短縮、トーンの変更、翻訳を行います。タスクの抽出もできます。すべてのプロンプトを編集できます。 |
| **AI ラベル** | AI が新着メールを読み、あなたのラベルのいずれかを付けます。*要返信*、*共有*、*会議*、*広告*、*営業メール* が最初から用意されています。各ラベルを使うタイミングの説明を添えて独自のラベルを作成でき、ラベルごとにメールを既読にするかアーカイブするかも選べます。既定ではオフです。クラウドプロバイダーを許可しない限り、新着メールのラベル付けにはデバイス上の Apple Intelligence または Ollama のみを使用します。選択したメッセージや今週の受信トレイにも、コンテキストメニューまたはコマンドパレットからラベルを付けられます。 |

そのほかに、スヌーズ、予約、フォローアップ、購読、スクリーナー、ミュート、クリーンアップ、インサイトのタブを備えた**ダッシュボード**、**キーボードショートカットエディター**、設定の**インポート/エクスポート**があります。すべての機能に個別のスイッチがあり、約 300 の設定 (Thunderbird 自体の設定を含む) がオプションページにあります。

### パフォーマンス

複数の機能が、数ミリ秒のうちに同じ新着メッセージを調べます。メッセージのヘッダー、本文、自分のアドレスは短時間だけ保持される小さなキャッシュに保存されるため、新着メッセージは機能ごとではなく 1 回だけ読み込まれます。また、使用中の言語の辞書だけが読み込まれます。

## インストール

- **GitHub から (GitHub 経由で自動更新):** [最新リリース](../../releases/latest)から `thunder-lightning-<version>.xpi` をダウンロードします。Thunderbird で*アドオンとテーマ* → ⚙️ → *ファイルからアドオンをインストール…* を開きます。

  > **GitHub からダウンロードしたバージョンは、GitHub 経由で自動的に更新されます。** Thunderbird は 1 日に 1 回ほど GitHub の最新リリースを確認し、新しいバージョンを自動的にインストールします。すぐに確認するには、*アドオンとテーマ* → ⚙️ → *アップデートを確認* を開いてください。

  自動更新されないコピー: 1.5.0 までのリリースから取得した `-atn.xpi` (そのビルドは addons.thunderbird.net 専用です) と、1.3.1 までのバージョン。これらのいずれかをお使いの場合は、GitHub の `.xpi` を手動で一度インストールすれば、以降は自動で最新の状態に保たれます。
- **addons.thunderbird.net から** (公開後): 「Thunder Lightning」を検索してください。このコピーは addons.thunderbird.net から更新を受け取ります。

### AI プロバイダー (任意。AI は既定でオフ)

- **Claude (Anthropic API):** オプションに API キーを貼り付けます。既定のモデルは `claude-opus-5-5` で、変更できます。
- **Ollama:** サーバー URL (既定は `http://localhost:11434`) を設定し、オプションからホストの権限を付与します。
- **Apple Intelligence (macOS 26 以降、Apple シリコン):** 小さなネイティブヘルパーを介して、FoundationModels でオンデバイスで動作します。

  ```bash
  sh native/apple-intelligence/install.sh
  ```

  削除するには `sh native/apple-intelligence/uninstall.sh` を実行します。Private Cloud Compute は、Apple のエンタイトルメントを持つ署名済みアプリにのみ Apple が許可しているため、ヘルパーはオンデバイスのモデルを使用します。

### パックと Thunderbird の設定

WebExtension は Thunderbird 自体の設定を変更できないため、Thunder Lightning には小さな**エクスペリメント API** (`extension/experiments/tlPrefs/`) が含まれています。これは固定された許可リストにある設定の読み書きだけを行い、それ以外は何もしません。許可リストは `extension/modules/tbprefs-catalog.js` のカタログと一致しています (テストで確認しています)。アドオンにエクスペリメントが含まれているため、インストール時に Thunderbird はフルアクセスの許可を求めます。

パックを適用すると、変更されるすべての値のスナップショットが保存されます。*オプション › パック › 元に戻す*でそれらを復元できます。*オプション › Thunderbird の設定 › Thunderbird の既定値に戻す*は、カタログ内のすべての設定をリセットします。管理者によってロックされている設定は変更されません。一部の変更 (たとえば新しいフォルダーのスレッド表示) は、その後に開いたフォルダー、または再起動後にのみ適用されます。

## 開発

```bash
npm ci
npm test             # unit + integration tests (mocked Thunderbird APIs)
npm run lint         # web-ext lint (on a copy without experiment_apis) + experiment checks
npm run build        # rebuilds vendor/anthropic.mjs, runs the tests and creates dist/*.xpi and dist/updates.json
```

- CI: [.github/workflows/ci.yml](.github/workflows/ci.yml) は、すべてのプルリクエストと `main` へのすべてのプッシュで、lint、テスト (Node 24 と 26)、ベンダー版 SDK の再現性チェック、パッケージ化を実行します。
- `extension/`: アドオン本体 (MV3)。すべての設定とオプションページは、1 つのスキーマ `extension/modules/settings-schema.js` から生成されます。
- `extension/modules/packs.js`: パック。`extension/modules/tbprefs-catalog.js`: オプションに表示される Thunderbird の設定。`extension/experiments/tlPrefs/implementation.js` の `ALLOWED` リストと一致している必要があります。
- `extension/vendor/anthropic.mjs`: 公式の `@anthropic-ai/sdk` を esbuild でバンドルしたもので、minify されていません ([docs/ATN.md](docs/ATN.md) を参照)。
- `tests/preview/`: モックの Thunderbird を使い、通常のブラウザーですべての UI ページをプレビューします。`python3 -m http.server 8765` を実行し、`/tests/preview/` を開いてください。
- `extension/modules/i18n.js` + `extension/modules/i18n/<lang>.js`: 英語のソース文字列と、言語ごとの辞書 (es、fr、de、it、pt、nl、pl、ru、ja、zh) です。必要に応じて読み込まれます。`<lang>-defaults.js` には、ローカライズされたフォルダー名とタグ名、サンプルの定型文が含まれます。`tests/i18n-coverage.test.js` は、いずれかの言語で文字列の翻訳が欠けている場合、または翻訳で `{placeholder}` が失われている場合に失敗します。
- `scripts/screenshots.mjs`: ヘッドレス Chrome でプレビューから `docs/screenshots/` を再生成します (`node scripts/screenshots.mjs`、または `--lang=de` で `docs/screenshots/de/`)。
- `docs/`: Web サイト (GitHub Pages)。言語ごとに 1 ページあります (`docs/index.html`、`docs/<lang>/index.html`)。
- `docs/RESEARCH.md`: 最初の調査と、各モジュールの定義。

### リリース

1. `extension/manifest.json`、`package.json`、`package-lock.json` のバージョンを上げ、`main` にマージします。
2. そのバージョンをタグにした GitHub リリースを公開します (`v1.3.0` または `1.3.0`)。
3. [Release ワークフロー](.github/workflows/release.yml)は、タグがバージョンと一致することを確認し、lint とテストを実行して、以下のファイルをビルドしリリースに添付します。
   - `thunder-lightning-<version>.xpi`: GitHub 向けビルドで、リリースにある唯一の `.xpi` です。マニフェストに `releases/latest/download/updates.json` を指す `update_url` が追加されるため、インストール済みのものは GitHub 経由で自動更新されます。
   - `updates.json`: それらのインストールが読み取る更新マニフェスト (バージョン、ダウンロードリンク、`.xpi` の SHA-256 ハッシュ)。*最新*のリリースから読み取られるため、更新を届けたいリリースはプレリリースやドラフトにしないでください。
   - `thunder-lightning-<version>-atn-submission.zip`: addons.thunderbird.net にアップロードするもので、`-atn.xpi` (`update_url` のない同じアドオン) と審査担当者向けのソースアーカイブが入っています。このビルドは自動更新されないため、誰かが `-atn.xpi` を誤ってインストールしないよう、ZIP にまとめています。

   既存のリリースのファイルを再ビルドするには、*Actions* タブからそのタグを指定してワークフローを手動で実行します。

## プライバシー

すべてローカルで動作します。メールの内容が外部サービスに送信されるのは、**あなた**がクラウドプロバイダーで AI アシスタントを有効にした場合のみです。既定では、送信前に確認を求めます。[PRIVACY.md](PRIVACY.md) を参照してください。

## ライセンス

[MPL-2.0](LICENSE)
