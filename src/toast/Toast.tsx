"use client";
import { Toast as BaseToast } from "@base-ui/react/toast";
import { createContext, type JSX, type ReactNode, useContext, useMemo } from "react";
import { useMessages } from "../i18n/UIProvider";

export type ToastAction = {
  /** ボタンの文字。例: 「元に戻す」 (利用側の言語で渡す) */
  label: ReactNode;
  /** 押したとき。呼んだあとトーストは閉じる */
  onClick: () => void;
};

export type ToastOptions = {
  /** トーストに置くボタン 1 つ。「元に戻す」など */
  action?: ToastAction;
};

export type ToastApi = {
  success: (title: ReactNode, description?: ReactNode, options?: ToastOptions) => void;
  error: (title: ReactNode, description?: ReactNode, options?: ToastOptions) => void;
};

// 自動で閉じるトーストにボタンがあれば、押す時間を取る (ホバー / フォーカス中は止まる)
const ACTION_TIMEOUT = 10000;
const ErrorTimeoutContext = createContext(0);

const icons = {
  success: (
    <>
      <circle cx="7" cy="7" r="6.5" className="ui:fill-success" />
      <path
        d="M4 7.2l2 2 4-4.2"
        fill="none"
        className="ui:stroke-surface"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  error: (
    <>
      <circle cx="7" cy="7" r="6.5" className="ui:fill-danger" />
      <path
        d="M4.8 4.8l4.4 4.4M9.2 4.8l-4.4 4.4"
        className="ui:stroke-surface"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </>
  ),
};

function Toasts({ viewportLabel, closeLabel }: { viewportLabel?: string; closeLabel?: string }): JSX.Element {
  const m = useMessages().toast;
  const { toasts } = BaseToast.useToastManager();
  return (
    <BaseToast.Portal>
      <BaseToast.Viewport
        aria-label={viewportLabel ?? m.viewport}
        className="ui:fixed ui:right-4 ui:bottom-4 ui:z-50 ui:flex ui:w-[min(22rem,calc(100vw-2rem))] ui:flex-col ui:gap-2"
      >
        {toasts.map((toast) => (
          <BaseToast.Root
            key={toast.id}
            toast={toast}
            className="ui:flex ui:items-start ui:gap-2.5 ui:rounded-card ui:border ui:border-border ui:bg-surface ui:p-3 ui:font-sans ui:text-body ui:text-foreground ui:shadow-dialog ui:transition-all ui:data-starting-style:translate-y-2 ui:data-starting-style:opacity-0 ui:data-ending-style:opacity-0"
          >
            <svg width="16" height="16" viewBox="0 0 14 14" aria-hidden="true" className="ui:mt-0.5 ui:flex-none">
              {icons[toast.type === "error" ? "error" : "success"]}
            </svg>
            <BaseToast.Content className="ui:min-w-0 ui:flex-1">
              <BaseToast.Title className="ui:font-semibold" />
              <BaseToast.Description className="ui:mt-0.5 ui:text-muted" />
            </BaseToast.Content>
            {toast.actionProps && (
              <BaseToast.Action className="ui:h-6 ui:flex-none ui:cursor-default ui:rounded-control ui:border-0 ui:border-solid ui:bg-transparent ui:px-2 ui:font-sans ui:text-caption ui:font-semibold ui:text-primary ui:hover:bg-primary-subtle ui:focus-visible:outline-2 ui:focus-visible:outline-primary" />
            )}
            <BaseToast.Close
              aria-label={closeLabel ?? m.close}
              className="ui:flex-none ui:rounded-control ui:border-0 ui:border-solid ui:bg-transparent ui:px-1 ui:text-muted ui:hover:text-foreground ui:focus-visible:outline-2 ui:focus-visible:outline-primary"
            >
              ×
            </BaseToast.Close>
          </BaseToast.Root>
        ))}
      </BaseToast.Viewport>
    </BaseToast.Portal>
  );
}

export type ToastProviderProps = {
  children: ReactNode;
  /** 表示領域 (region) の名前 */
  viewportLabel?: string;
  /** 各トーストの閉じるボタンの aria-label */
  closeLabel?: string;
  /** エラートーストが自動で閉じるまでのミリ秒。既定は 0 (閉じるまで残る) */
  errorTimeout?: number;
};

/** アプリの根に 1 つ置く。トーストの表示領域も持つ */
export function ToastProvider({
  children,
  viewportLabel,
  closeLabel,
  errorTimeout = 0,
}: ToastProviderProps): JSX.Element {
  return (
    <BaseToast.Provider>
      <ErrorTimeoutContext.Provider value={errorTimeout}>{children}</ErrorTimeoutContext.Provider>
      <Toasts viewportLabel={viewportLabel} closeLabel={closeLabel} />
    </BaseToast.Provider>
  );
}

/** エラーは errorTimeout で閉じる (既定の 0 は手動で閉じるまで残る)。操作付きの自動終了は最低 10 秒。 */
export function useToast(): ToastApi {
  const { add, close } = BaseToast.useToastManager();
  const errorTimeout = useContext(ErrorTimeoutContext);
  return useMemo(() => {
    const show =
      (type: "success" | "error"): ToastApi["success"] =>
      (title, description, options) => {
        const action = options?.action;
        let done = false; // 閉じるトランジション中にもう一度押されても 1 回しか実行しない
        const id: string = add({
          type,
          title,
          description,
          priority: "low", // high だと表示側が aria-hidden のまま focusable になり axe 違反になる
          ...(type === "error"
            ? { timeout: action && errorTimeout > 0 ? Math.max(errorTimeout, ACTION_TIMEOUT) : errorTimeout }
            : action && { timeout: ACTION_TIMEOUT }),
          ...(action && {
            actionProps: {
              children: action.label,
              onClick: () => {
                if (done) return;
                done = true;
                action.onClick();
                close(id);
              },
            },
          }),
        });
      };
    return { success: show("success"), error: show("error") };
  }, [add, close, errorTimeout]);
}
