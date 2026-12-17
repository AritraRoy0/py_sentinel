"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon } from "./icons";

type Props = {
  text: string;
  label: string;
  copiedLabel?: string;
  /** Read by screen readers once the text is on the clipboard. */
  announcement: string;
  className?: string;
  icon?: React.ReactNode;
};

export default function CopyButton({ text, label, copiedLabel = "Copied", announcement, className = "", icon }: Props) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setFailed(false);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      setFailed(true); // clipboard blocked, for example on plain http
    }
  }

  return (
    <>
      <button type="button" onClick={copy} className={className}>
        {copied ? <CheckIcon className="size-4 text-ok" /> : (icon ?? <CopyIcon className="size-4" />)}
        {copied ? copiedLabel : label}
      </button>
      <span role="status" className="sr-only">
        {copied ? announcement : failed ? "Copying is blocked in this browser. Select the text and copy it instead." : ""}
      </span>
    </>
  );
}
