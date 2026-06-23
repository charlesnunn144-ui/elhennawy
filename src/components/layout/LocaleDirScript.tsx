"use client";

import { useEffect } from "react";

export default function LocaleDirScript({ dir, lang }: { dir: string; lang: string }) {
  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = lang;
  }, [dir, lang]);

  return null;
}
