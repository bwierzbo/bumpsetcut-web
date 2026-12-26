import Button from "@/components/ui/Button";

export default function RallyNotFound() {
  return (
    <div className="py-16">
      <h1 className="display text-5xl">This post isn&apos;t available</h1>
      <p className="mb-8 mt-4 max-w-md leading-relaxed text-on-ink-muted">
        It may have been deleted, or its account may be private.
      </p>
      <Button href="/">See what BumpSetCut does</Button>
    </div>
  );
}
