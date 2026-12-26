"use client";

import Button from "@/components/ui/Button";

export default function RallyError() {
  return (
    <div className="py-16">
      <h1 className="display text-5xl">This page didn&apos;t load</h1>
      <p className="mb-8 mt-4 max-w-md leading-relaxed text-on-ink-muted">
        Something went wrong on our side. Try again in a moment.
      </p>
      <Button onClick={() => window.location.reload()}>Try again</Button>
    </div>
  );
}
