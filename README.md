# キャリアセンター予約システム（モックアップ）

学校のキャリアセンター向け予約システムの静的HTMLプロトタイプ。
学生用アプリと管理者用アプリの2系統で構成される。

## ディレクトリ構成

- `student-app/` … 学生向け（スマホUI / Material Icons・水色基調）
  - `home.html` ホーム / `info.html` お知らせ / `mypage.html` マイページ
  - `check.html` 予約管理 / `yoyaku.html` 予約画面
  - `reserve/reserve_form.html`（+ `reserve_form.css`）予約フォーム
- `admin/` … 管理者向け（PC UI / Font Awesome・濃紺基調）
  - `dashboard.html` ダッシュボード / `reservation.html` 予約画面
  - `notice.html` お知らせ管理 / `setting.html` 設定
  - `staff.html` 相談員管理 / `student.html` 学生管理 / `report.html` レポート
- `tests/` … 検証用の単体テスト
  - `verify.js`（Node.js）… バグ修正の適用状態を検証

## テストの実行

```sh
node tests/verify.js
```

全ケース成功で終了コード 0。

## 備考（未対応・スコープ外）

以下は「明確なバグのみ修正」の方針により今回未対応:
- `admin/student.html`・`admin/report.html` が中身空
- `admin/staff.html` が予約画面の複製のまま
- `student-app/yoyaku.html` に管理画面が混入している配置問題
