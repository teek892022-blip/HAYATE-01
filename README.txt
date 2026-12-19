疾風 HAYATE-01　汎用USI将棋エンジン
==================================
Windows 11 x64、Node.js 22以上を想定。npm install、評価ファイル、ネット接続は不要。
ZIP全体を展開し、HAYATE.exeとhayate.cjsを同じフォルダに置いてください。
Node.jsはPATHに追加してください。

■ ShogiConnect 0.2で使う
「＋ 接続設定」→「同梱 AYAME-01 を使用」を外す→「参照」で HAYATE.exe を選択。
「接続テスト」で HAYATE-01 が表示されることを確認し「探索テスト」で bestmove を確認。
プレイヤー名も登録先に合わせて変更。接続先と認証情報を設定して保存します。
将棋所ではエンジン管理から HAYATE.exe を追加します。
EXEは未署名のWindows x64用USIランチャーです。Windows実機での起動は本校正では未検証です。
EXEは同梱の生成元からバイト単位で一致することを確認済みです。
直接ダブルクリックすると標準入力待ちになるため、USI対応ソフトから起動します。
EXEを使わない場合は ShogiConnect の実行ファイルに node.exe の絶対パス、
起動引数に hayate.cjs の絶対パスを引用符なしの1行で入力します。
Node.js の場所はコマンドプロンプトの where node.exe で確認できます。

■ 実装
AYAME-01の盤面表現、合法手生成、SFEN処理と千日手判定を再利用。
探索と局面評価を再設計。定跡データ、綾目の応手表や対戦相手名による分岐は使っていません。
反復深化、PVS、静止探索、王手延長、遅い手の探索削減、Null Move枝刈り、
履歴・キラー手、差分更新するZobristハッシュと固定長置換表を使用。
駒の損得、持駒、駒の配置、可動域、玉周辺の利きと逃げ道を評価。
探索は1ワーカー。ワーカーと置換表は同じプロセス内で継続使用します。
MaxThinkMs は1手の上限の目安（既定10000）、DepthLimit は反復深化の上限（既定32）。
対応する主な指示は usi / isready / setoption / usinewgame / position startpos・sfen /
go movetime・btime・wtime・binc・winc・byoyomi・depth・nodes・infinite / stop / gameover / quit。
通常対局用です。先読み、詰将棋専用探索、入玉宣言、MultiPVは未実装。PV表示は初手のみ。
時間は目標値で、環境により超過し得ます。go infinite も深さ上限や詰み発見で終了することがあります。
評価値や詰み手数は選択的探索の推定値で、詰みの証明ではありません。

■ 同梱の実測結果
Linux Node.js 24.24.0、1局ごとに両者を新規起動。対戦相手は ShogiConnect 0.2 同梱の
AYAME-01 そのまま。双方の既定設定で同一の go movetime を送りました。
本測定は350msで12開始局面（平手と序盤4手指定11種）を先後交代、24勝0敗。
1000msは平手の2局で2勝0敗。すべて詰み。予備版は180msで4局面8勝0敗。
予備版の後、手番ハッシュの初期化を修正し、実戦履歴によるルートでの千日手判定を追加。
平手は各時間条件で共通。指定した序盤は results.csv の opening 列で確認できます。
180手で打切、千日手は連続王手を除いて引分。並列実行で最大9局を同時に測定。
応答遅延による時間負けの裁定は行わず、両者の応答を待っています。
短時間では綾目が毎手ワーカーを起動するコストも影響します。
この実測から長時間の勝率や公式レーティングは推定できません。

■ 観戦と検証
Replay.html をブラウザで開けばオフラインで全34局を再生できます。
kifu/ にUTF-8棋譜、results/ に各手の応答時間とUSI infoを含むJSON、results.csv に集計を保存。
棋譜の時間は整数秒。正確なミリ秒の記録はJSONを参照。
test/ayame.cjs は比較用、test/pilot.cjs は予備版です。
下記コマンドは展開先で実行します。
node test/smoke.cjs      USI起動、探索、中断、SFENのテスト
node test/verify.cjs     独立した駒の移動規則で棋譜と最終詰みを検査
node test/report.cjs     棋譜と集計と再生HTMLを再生成
node test/match.cjs final 350 0     本測定の第1局を再実行。末尾は0〜23、偶数が疾風先手。
再実行すると同名の結果JSONを上書きします。保存用とは別のコピーで試してください。
launcher/ はWindows用ランチャーの生成元（LinuxのGNU binutilsとPython 3でビルド）。
