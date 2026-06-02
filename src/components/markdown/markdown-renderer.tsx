import type { HTMLAttributes } from "react";

type Props = {
  html: string;
} & HTMLAttributes<HTMLDivElement>;

export function MarkdownRenderer({ html, className, ...rest }: Props) {
  return (
    <div
      className={`prose prose-neutral dark:prose-invert max-w-none ${className ?? ""}`}
      dangerouslySetInnerHTML={{ __html: html }}
      {...rest}
    />
  );
}
