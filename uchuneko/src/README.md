# めざせ！宇宙猫 の元プログラム

`../index.html` は、ここから作った完成品です。直すときは、このフォルダのファイルを直してから作り直します。

## 作り直し方
必要な物: Node.js、Python 3（`pip install fonttools brotli`）

    npm install
    python3 build.py      # index.html ができる
    cp index.html ../index.html

## ファイル
| ファイル | 中身 |
|---|---|
| core.js | ルール全部。数字の調整は先頭の HD |
| terrain.js | 島とダンジョンの地形 |
| main.js | 操作、画面、会話、演出のきっかけ |
| view.js / geo.js | 3Dの表示 / 形 |
| pix.js | ドット絵 |
| net.js | 友だちとの通信。ルールを変えたら部屋名の番号（uchunekoN-）を上げる |
| audio.js | 音 |
| sim.mjs | 自動プレイ。`npm run sim` で難しさを確かめる |

通信の記録用キーには `uchuneko:` を付け、`localStorage.clear()` は使わない。
