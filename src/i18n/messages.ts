/** 部品に埋め込まれた文言 (読み上げ用の名前・ボタン名・既定の表示文)。部品ごとにまとめる */
export type UIMessages = {
  alert: { info: string; success: string; warning: string; danger: string };
  appShell: { drawer: string; openMenu: string };
  breadcrumbs: { label: string };
  combobox: {
    empty: string;
    /** `{label}` は Combobox の label (文字列のとき) に置き換わる */
    trigger: string;
    /** label が文字列でないときの開くボタンの名前 */
    triggerUnlabeled: string;
  };
  numberField: { increment: string; decrement: string; roleDescription: string };
  pagination: { label: string };
  popover: { close: string };
  progress: { indeterminate: string };
  sidebar: { label: string };
  spinner: { loading: string };
  toast: { viewport: string; close: string };
};

/** messages に渡せる部分的な上書き (グループごとにキーを選べる) */
export type UIMessagesOverride = { [K in keyof UIMessages]?: Partial<UIMessages[K]> };

export const ja: UIMessages = {
  alert: { info: "情報", success: "成功", warning: "注意", danger: "エラー" },
  appShell: { drawer: "メニュー", openMenu: "メニューを開く" },
  breadcrumbs: { label: "パンくず" },
  combobox: { empty: "該当する候補がありません", trigger: "{label}の候補を開く", triggerUnlabeled: "候補を開く" },
  numberField: { increment: "増やす", decrement: "減らす", roleDescription: "数値" },
  pagination: { label: "ページ送り" },
  popover: { close: "閉じる" },
  progress: { indeterminate: "処理中" },
  sidebar: { label: "メイン" },
  spinner: { loading: "読み込み中" },
  toast: { viewport: "通知", close: "閉じる" },
};

export const en: UIMessages = {
  alert: { info: "Information", success: "Success", warning: "Warning", danger: "Error" },
  appShell: { drawer: "Menu", openMenu: "Open menu" },
  breadcrumbs: { label: "Breadcrumb" },
  combobox: { empty: "No matching options", trigger: "Show options for {label}", triggerUnlabeled: "Show options" },
  numberField: { increment: "Increase", decrement: "Decrease", roleDescription: "Number" },
  pagination: { label: "Pagination" },
  popover: { close: "Close" },
  progress: { indeterminate: "In progress" },
  sidebar: { label: "Main" },
  spinner: { loading: "Loading" },
  toast: { viewport: "Notifications", close: "Close" },
};
