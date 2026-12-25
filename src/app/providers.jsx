"use client";

import { ProgressProvider } from "@bprogress/next";

export default function Providers({ children }) {
  return (
    <ProgressProvider height="3px" color="#fafafa" options={{ showSpinner: false }} shallowRouting>
      {children}
    </ProgressProvider>
  );
}
