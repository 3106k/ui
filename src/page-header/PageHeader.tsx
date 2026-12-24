"use client";
import type { JSX, ReactNode } from "react";

export type PageHeaderProps = {
  /** ページ見出し (h1) */
  title: ReactNode;
  /** 見出しの下の補足文 */
  description?: ReactNode;
  /** 右側の操作。主ボタンなど */
  actions?: ReactNode;
};

export function PageHeader({ title, description, actions }: PageHeaderProps): JSX.Element {
  return (
    <div className="ui:flex ui:flex-wrap ui:items-start ui:justify-between ui:gap-3">
      <div>
        <h1 className="ui:m-0 ui:text-heading ui:font-semibold">{title}</h1>
        {description && <p className="ui:mt-0.5 ui:mb-0 ui:text-muted">{description}</p>}
      </div>
      {actions && <div className="ui:flex ui:items-center ui:gap-2">{actions}</div>}
    </div>
  );
}
