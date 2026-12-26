"use client";

import { useMemo, useRef, useState } from "react";
import type { TestItem, TestSection, TestSubsection } from "@/lib/testDashboard";
import { useDone } from "../Done";
import { saveTestItem } from "./actions";
import { QUIET } from "../styles";

type Status = TestItem["status"];
type Changes = Partial<Pick<TestItem, "status" | "notes" | "updated_by" | "device" | "date_tested">>;
type Save = (item: TestItem, changes: Changes) => Promise<boolean>;

// In the order of the bar. What is still to do is hatched, like the wait on the reports page.
const STATUSES: { id: Status; name: string; bar: string; select: string }[] = [
  { id: "passed", name: "Passed", bar: "bg-emerald-600", select: "border-emerald-700 bg-emerald-700 text-white" },
  { id: "failed", name: "Failed", bar: "bg-red-700", select: "border-red-700 bg-red-700 text-white" },
  { id: "blocked", name: "Blocked", bar: "bg-warm", select: "border-warm bg-white text-foreground" },
  { id: "skipped", name: "Skipped", bar: "bg-foreground-muted", select: "border-border bg-background text-foreground-muted" },
  { id: "pending", name: "To do", bar: "tape-left", select: "border-border bg-white text-foreground" },
];
const PRIORITIES = ["critical", "high", "medium", "low"] as const;
const TESTER = "Benjamin Wierzbanowski";
const DEVICE = "Ben's iPhone 16 Pro Max";
const TESTERS = [TESTER, "XCUITest"];
const DEVICES = [DEVICE, "Simulator"];

const FIELD =
  "min-h-11 rounded-lg border border-border bg-white px-3 text-base text-foreground outline-none focus:border-primary sm:text-sm";

const count = (items: TestItem[], status: Status) => items.filter((item) => item.status === status).length;
const nameOf = (status: Status) => STATUSES.find((s) => s.id === status)?.name ?? status;

function Bar({ items, className }: { items: TestItem[]; className: string }) {
  return (
    <div className={`flex overflow-hidden rounded-full ${className}`} aria-hidden>
      {STATUSES.map((status) => {
        const share = count(items, status.id) / items.length;
        return share > 0 && <div key={status.id} className={status.bar} style={{ width: `${share * 100}%` }} />;
      })}
    </div>
  );
}

function Pick({ label, value, options, onPick }: { label: string; value: string | null; options: string[]; onPick: (value: string | null) => void }) {
  // Something another tool wrote is still shown.
  const all = value && !options.includes(value) ? [value, ...options] : options;
  return (
    <label className="block text-sm font-semibold text-foreground">
      {label}
      <select value={value ?? ""} onChange={(e) => onPick(e.target.value || null)} className={`${FIELD} mt-1.5 block w-full font-normal`}>
        <option value="">Not set</option>
        {all.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

function TestRow({ item, save }: { item: TestItem; save: Save }) {
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState(item.notes ?? "");
  const style = STATUSES.find((s) => s.id === item.status);

  return (
    <li className="px-5 py-3 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div className="min-w-0 flex-1 basis-72">
          <p className="break-words text-foreground">{item.description}</p>
          <p className="mt-0.5 text-sm text-foreground-muted">
            {item.id},{" "}
            <span className={item.priority === "critical" ? "font-semibold text-red-700" : undefined}>{item.priority} priority</span>
            {item.automated && ", automated"}
          </p>
          {item.notes && !open && <p className="mt-1 whitespace-pre-wrap break-words text-sm text-foreground">Note: {item.notes}</p>}
        </div>
        <div className="flex gap-2">
          <select
            aria-label={`Result of ${item.id}`}
            value={item.status}
            onChange={(e) => {
              const status = e.target.value as Status;
              const tested = status !== "pending";
              save(item, {
                status,
                updated_by: tested ? TESTER : null,
                device: tested ? DEVICE : null,
                date_tested: tested ? new Date().toISOString() : null,
              });
            }}
            className={`min-h-11 rounded-lg border px-3 text-base font-semibold outline-none sm:text-sm ${style?.select}`}
          >
            {STATUSES.map((status) => (
              <option key={status.id} value={status.id} className="bg-white text-foreground">
                {status.name}
              </option>
            ))}
          </select>
          <button type="button" aria-expanded={open} aria-label={`Details of ${item.id}`} onClick={() => setOpen(!open)} className={QUIET}>
            Details
          </button>
        </div>
      </div>
      {open && (
        <div className="mt-3 grid gap-4 rounded-xl bg-background p-4 sm:grid-cols-2">
          <form
            className="sm:col-span-2"
            onSubmit={(e) => {
              e.preventDefault();
              save(item, { notes: notes.trim() || null });
            }}
          >
            <label className="block text-sm font-semibold text-foreground">
              Notes and bugs
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                className={`${FIELD} mt-1.5 block w-full py-2.5 font-normal`}
              />
            </label>
            {notes.trim() !== (item.notes ?? "") && <button className={`${QUIET} mt-2`}>Save note</button>}
          </form>
          <Pick label="Tested by" value={item.updated_by} options={TESTERS} onPick={(updated_by) => save(item, { updated_by })} />
          <Pick label="Device" value={item.device} options={DEVICES} onPick={(device) => save(item, { device })} />
          <p className="text-sm text-foreground-muted sm:col-span-2">
            {item.date_tested
              ? `Last tested ${new Date(item.date_tested).toLocaleDateString("en-US", { timeZone: "America/Denver", dateStyle: "medium" })}`
              : "Not tested yet"}
          </p>
        </div>
      )}
    </li>
  );
}

export default function Dashboard({
  plan,
}: {
  plan: { sections: TestSection[]; subsections: TestSubsection[]; items: TestItem[] };
}) {
  const say = useDone();
  const [items, setItems] = useState(plan.items);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<Status | "">("");
  const [priority, setPriority] = useState("");
  const [kind, setKind] = useState("");
  const [open, setOpen] = useState<Set<string>>(new Set());

  // Each test's saves go one at a time. What shows is what the server has plus
  // the changes still waiting, so a failed save never undoes a newer one.
  const lines = useRef(new Map<string, { onServer: TestItem; waiting: Changes[]; last: Promise<boolean> }>());

  const save: Save = async (item, changes) => {
    const line = lines.current.get(item.id) ?? { onServer: item, waiting: [], last: Promise.resolve(true) };
    lines.current.set(item.id, line);
    const show = () => {
      const now: TestItem = Object.assign({}, line.onServer, ...line.waiting);
      setItems((all) => all.map((one) => (one.id === item.id ? now : one)));
    };
    line.waiting.push(changes);
    show();
    line.last = line.last.then(() => saveTestItem(item.id, { ...changes, updated_at: new Date().toISOString() }).catch(() => false));
    const saved = await line.last;
    line.waiting.shift();
    if (saved) line.onServer = { ...line.onServer, ...changes };
    show();
    say(saved ? `Saved ${item.id}${changes.status ? `: ${nameOf(changes.status).toLowerCase()}` : ""}.` : `${item.id} wasn't saved. Try again.`);
    return saved;
  };

  const filtering = Boolean(search.trim() || status || priority || kind);
  const visible = useMemo(() => {
    const wanted = search.trim().toLowerCase();
    return items.filter(
      (item) =>
        (!status || item.status === status) &&
        (!priority || item.priority === priority) &&
        (!kind || item.automated === (kind === "automated")) &&
        (!wanted || [item.id, item.description, item.notes ?? ""].some((text) => text.toLowerCase().includes(wanted)))
    );
  }, [items, search, status, priority, kind]);

  const sections = plan.sections
    .map((section) => {
      const parts = plan.subsections
        .filter((part) => part.section_id === section.id)
        .map((part) => ({ part, tests: visible.filter((item) => item.subsection_id === part.id) }));
      const ids = new Set(parts.map(({ part }) => part.id));
      return { section, parts: parts.filter(({ tests }) => tests.length > 0), all: items.filter((item) => ids.has(item.subsection_id)) };
    })
    .filter(({ parts }) => parts.length > 0);

  const toggle = (id: string) =>
    setOpen((before) => {
      const next = new Set(before);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <>
      <section aria-label="Results" className="mt-6">
        {items.length > 0 && <Bar items={items} className="h-3" />}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          {STATUSES.map((one) => (
            <button
              key={one.id}
              type="button"
              aria-pressed={status === one.id}
              onClick={() => setStatus(status === one.id ? "" : one.id)}
              className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm transition-colors ${
                status === one.id ? "border-secondary bg-secondary text-white" : "border-border bg-white text-foreground hover:border-foreground-muted"
              }`}
            >
              <span className={`size-3 rounded-full ${one.bar}`} aria-hidden />
              <span className="font-semibold tabular-nums">{count(items, one.id)}</span>
              {one.name}
            </button>
          ))}
        </div>
      </section>

      <div className="mt-6 grid grid-cols-2 gap-2 sm:flex">
        <input
          type="search"
          aria-label="Search tests"
          placeholder="Search tests"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${FIELD} col-span-2 placeholder:text-foreground-muted sm:flex-1`}
        />
        <select aria-label="Priority" value={priority} onChange={(e) => setPriority(e.target.value)} className={FIELD}>
          <option value="">Any priority</option>
          {PRIORITIES.map((one) => (
            <option key={one} value={one}>
              {one[0].toUpperCase() + one.slice(1)}
            </option>
          ))}
        </select>
        <select aria-label="How it is tested" value={kind} onChange={(e) => setKind(e.target.value)} className={FIELD}>
          <option value="">Any kind</option>
          <option value="automated">Automated</option>
          <option value="manual">By hand</option>
        </select>
      </div>

      <div className="mt-3 flex min-h-11 items-center justify-between gap-4 text-sm text-foreground-muted">
        <p role="status">
          {filtering ? `${visible.length} of ${items.length} tests` : `${items.length} tests in ${plan.sections.length} sections`}
        </p>
        {filtering ? (
          <button
            type="button"
            className="min-h-11 font-semibold text-primary-dark hover:underline"
            onClick={() => {
              setSearch("");
              setStatus("");
              setPriority("");
              setKind("");
            }}
          >
            Clear filters
          </button>
        ) : (
          <button
            type="button"
            className="min-h-11 font-semibold text-primary-dark hover:underline"
            onClick={() => setOpen(open.size > 0 ? new Set() : new Set(plan.sections.map((section) => section.id)))}
          >
            {open.size > 0 ? "Close all" : "Open all"}
          </button>
        )}
      </div>

      {sections.length === 0 && (
        <p className="mt-2 rounded-2xl border border-dashed border-border px-6 py-14 text-center text-foreground">No test matches these filters.</p>
      )}
      <div className="mt-2 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-white empty:hidden">
        {sections.map(({ section, parts, all }) => {
          // A search shows what it found; there is nothing to open first.
          const shown = filtering || open.has(section.id);
          const failed = count(all, "failed");
          return (
            <section key={section.id}>
              <h2>
                <button
                  type="button"
                  aria-expanded={shown}
                  disabled={filtering}
                  onClick={() => toggle(section.id)}
                  className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-2 px-5 py-4 text-left -outline-offset-2 transition-colors enabled:hover:bg-background sm:grid-cols-[minmax(0,1fr)_auto_10rem] sm:px-6"
                >
                  <span className="font-bold text-foreground">{section.name}</span>
                  <span className="text-sm tabular-nums text-foreground-muted">
                    {failed > 0 && <span className="mr-3 font-semibold text-red-700">{failed} failed</span>}
                    {count(all, "passed")} of {all.length} passed
                  </span>
                  <Bar items={all} className="col-span-2 h-2 sm:col-span-1" />
                </button>
              </h2>
              {shown &&
                parts.map(({ part, tests }) => (
                  <div key={part.id} className="border-t border-border">
                    <h3 className="bg-background px-5 py-2.5 text-sm font-semibold text-foreground sm:px-6">{part.name}</h3>
                    <ul className="divide-y divide-border">
                      {tests.map((item) => (
                        <TestRow key={item.id} item={item} save={save} />
                      ))}
                    </ul>
                  </div>
                ))}
            </section>
          );
        })}
      </div>
    </>
  );
}
