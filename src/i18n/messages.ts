/** 部品に埋め込まれた文言 (読み上げ用の名前・ボタン名・既定の表示文)。部品ごとにまとめる */
export type UIMessages = {
  alert: { info: string; success: string; warning: string; danger: string };
  appShell: { drawer: string; openMenu: string; toggleSidebar: string };
  breadcrumbs: { label: string };
  codeBlock: {
    /** label を省いたときの、コード部分の名前 */
    code: string;
  };
  combobox: {
    empty: string;
    /** `{label}` は Combobox の label (文字列のとき) に置き換わる */
    trigger: string;
    /** label が文字列でないときの開くボタンの名前 */
    triggerUnlabeled: string;
  };
  copyField: {
    /** ボタンの表示 (見出しが文字列でないときはこれがボタン名) */
    copy: string;
    /** 見出しが文字列のときのボタン名。`{label}` は CopyField の label に置き換わる */
    copyLabeled: string;
    copied: string;
    failed: string;
  };
  drawer?: { close: string };
  numberField: { increment: string; decrement: string; roleDescription: string };
  pagination: { label: string };
  popover: { close: string };
  progress: { indeterminate: string };
  sidebar: { label: string };
  spinner: { loading: string };
  toast: { viewport: string; close: string };
  tree: {
    /** 項目の操作メニューを開くボタンの名前。`{label}` は項目の名前 (文字列のとき) に置き換わる */
    actions: string;
    /** 名前が文字列でないときのボタン名 */
    actionsUnlabeled: string;
  };
};

/** messages に渡せる部分的な上書き (グループごとにキーを選べる) */
export type UIMessagesOverride = { [K in keyof UIMessages]?: Partial<UIMessages[K]> };

export const jaMessages: Required<UIMessages> = {
  alert: { info: "情報", success: "成功", warning: "注意", danger: "エラー" },
  appShell: { drawer: "メニュー", openMenu: "メニューを開く", toggleSidebar: "サイドバーの開閉" },
  breadcrumbs: { label: "パンくず" },
  codeBlock: { code: "コード" },
  combobox: { empty: "該当する候補がありません", trigger: "{label}の候補を開く", triggerUnlabeled: "候補を開く" },
  copyField: {
    copy: "コピー",
    copyLabeled: "{label}をコピー",
    copied: "コピーしました",
    failed: "コピーできませんでした",
  },
  drawer: { close: "閉じる" },
  numberField: { increment: "増やす", decrement: "減らす", roleDescription: "数値" },
  pagination: { label: "ページ送り" },
  popover: { close: "閉じる" },
  progress: { indeterminate: "処理中" },
  sidebar: { label: "メイン" },
  spinner: { loading: "読み込み中" },
  toast: { viewport: "通知", close: "閉じる" },
  tree: { actions: "{label}の操作", actionsUnlabeled: "操作" },
};

export const enMessages: Required<UIMessages> = {
  alert: { info: "Information", success: "Success", warning: "Warning", danger: "Error" },
  appShell: { drawer: "Menu", openMenu: "Open menu", toggleSidebar: "Toggle sidebar" },
  breadcrumbs: { label: "Breadcrumb" },
  codeBlock: { code: "Code" },
  combobox: { empty: "No matching options", trigger: "Show options for {label}", triggerUnlabeled: "Show options" },
  copyField: { copy: "Copy", copyLabeled: "Copy {label}", copied: "Copied", failed: "Could not copy" },
  drawer: { close: "Close" },
  numberField: { increment: "Increase", decrement: "Decrease", roleDescription: "Number" },
  pagination: { label: "Pagination" },
  popover: { close: "Close" },
  progress: { indeterminate: "In progress" },
  sidebar: { label: "Main" },
  spinner: { loading: "Loading" },
  toast: { viewport: "Notifications", close: "Close" },
  tree: { actions: "Actions for {label}", actionsUnlabeled: "Actions" },
};

export const ja: UIMessages = jaMessages;
export const en: UIMessages = enMessages;
