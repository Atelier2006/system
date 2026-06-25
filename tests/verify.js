#!/usr/bin/env node
'use strict';

/**
 * バグ修正検証用 単体テストスクリプト
 *
 * 直前に実施された5件のバグ修正が、対象の静的HTMLファイルに
 * 正しく適用されているかを検証する。
 *
 * 不変ルール:
 *  - アプリ本体のHTMLファイルは変更しない（本スクリプトは読み取りのみ）。
 *  - 検証対象の値は下記 TEST_CASES 配列に集約し、ハードコードを散在させない。
 *  - 全PASSで終了コード0、1件でも失敗で非0を返す。
 */

const fs = require('fs');
const path = require('path');

// プロジェクトのルート（tests/ の1つ上の階層）
const ROOT = path.resolve(__dirname, '..');

/**
 * テストケース定義
 *  - file        : 検証対象ファイル（ROOT からの相対パス）
 *  - mustContain : 「存在しなければならない」文字列の配列
 *  - mustNotContain : 「存在してはならない」文字列の配列
 */
const TEST_CASES = [
  {
    id: '【1】',
    name: 'reserve_form.html のCSS参照が正しい',
    file: 'student-app/reserve/reserve_form.html',
    mustContain: ['href="reserve_form.css"'],
    mustNotContain: ['form_reservation.css'],
  },
  {
    id: '【2】',
    name: 'reserve_form.html の番号セレクトの name/id が正しい',
    file: 'student-app/reserve/reserve_form.html',
    mustContain: ['name="number" id="number-select"'],
    mustNotContain: ['name="class" id="number-select"'],
  },
  {
    id: '【3】',
    name: 'home.html の予約リンクが正しい',
    file: 'student-app/home.html',
    mustContain: ['href="reserve/reserve_form.html"'],
    mustNotContain: ['new-reservation.html'],
  },
  {
    id: '【4】',
    name: 'yoyaku.html が Material Icons を読み込んでいる',
    file: 'student-app/yoyaku.html',
    mustContain: ['family=Material+Icons'],
    mustNotContain: [],
  },
  {
    id: '【5】',
    name: 'reservation.html の表示名が正しい（旧表示名が残っていない）',
    file: 'admin/reservation.html',
    mustContain: ['大阪 太郎', '名古屋 次郎', '福岡 花子', '東京 電子'],
    mustNotContain: ['雑渡 昆奈門', '諸泉 尊奈門', '尾浜 勘右衛門', '不破 雷蔵'],
  },
  {
    id: '【回帰】',
    name: 'staff.html がスコープ外として誤編集されていない',
    file: 'admin/staff.html',
    // 本来の意図: バグ修正でスコープ外の staff.html が誤って書き換えられて
    // いないことを確認する。
    // 当初の前提（旧表示名 諸泉 尊奈門 が残存）はリポジトリ実態と不一致だった
    // ため、実態に合わせて修正:
    //  - staff.html に元から存在する不変の表示名 山田 伝子 が残っていること。
    //  - reservation.html 側でのみ修正した新表示名 大阪 太郎 が staff.html に
    //    誤って横展開されていないこと（含まれないこと）。
    mustContain: ['山田 伝子'],
    mustNotContain: ['大阪 太郎'],
  },
];

/**
 * 1件のテストケースを実行する。
 * @returns {{pass: boolean, messages: string[]}}
 */
function runCase(tc) {
  const messages = [];
  let pass = true;

  const filePath = path.join(ROOT, tc.file);

  let content;
  try {
    content = fs.readFileSync(filePath, 'utf8');
  } catch (e) {
    return {
      pass: false,
      messages: [`  ファイル読み込み失敗: ${tc.file} (${e.message})`],
    };
  }

  for (const needle of tc.mustContain) {
    if (content.includes(needle)) {
      messages.push(`  OK   含む          : "${needle}"`);
    } else {
      pass = false;
      messages.push(`  NG   含まれていない: "${needle}"`);
    }
  }

  for (const needle of tc.mustNotContain) {
    if (!content.includes(needle)) {
      messages.push(`  OK   含まない      : "${needle}"`);
    } else {
      pass = false;
      messages.push(`  NG   含まれている  : "${needle}"`);
    }
  }

  return { pass, messages };
}

function main() {
  console.log('==== バグ修正検証テスト 開始 ====');
  console.log(`プロジェクトルート: ${ROOT}`);
  console.log('');

  let passCount = 0;
  let failCount = 0;

  for (const tc of TEST_CASES) {
    const result = runCase(tc);
    const status = result.pass ? 'PASS' : 'FAIL';
    console.log(`[${status}] ${tc.id} ${tc.name}  (${tc.file})`);
    for (const m of result.messages) {
      console.log(m);
    }
    console.log('');

    if (result.pass) {
      passCount++;
    } else {
      failCount++;
    }
  }

  console.log('==== テスト結果サマリー ====');
  console.log(`総数: ${TEST_CASES.length} 件 / PASS: ${passCount} 件 / FAIL: ${failCount} 件`);

  if (failCount > 0) {
    console.log('結果: 失敗あり');
    process.exit(1);
  } else {
    console.log('結果: すべて成功');
    process.exit(0);
  }
}

main();
