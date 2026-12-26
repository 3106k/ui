import { useEffect, useRef, useState } from "react";

export type CopyState = "idle" | "copied" | "failed";

/** クリップボードへのコピーと、結果の表示状態 (3 秒で idle に戻る)。CopyField と CodeBlock が共有する */
export function useCopy(value: string): { state: CopyState; copy: () => Promise<void> } {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
    };
  }, []);

  async function copy() {
    let next: "copied" | "failed" = "copied";
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      next = "failed";
    }
    if (!mounted.current) return;
    setState(next);
    // await をまたぐので、登録の直前にも消す (続けて押しても最後の押下から 3 秒残す)
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 3000);
  }

  return { state, copy };
}
