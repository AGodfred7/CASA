"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  CalendarDays,
  Check,
  Home,
  Plus,
  RotateCcw,
  ShoppingBasket,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  memberById,
  members,
  type MemberId,
} from "@/data/seed";
import { defaultState, loadState, saveState, type CasaState } from "@/lib/storage";
import { cn } from "@/lib/utils";

type Tab = "home" | "chores" | "shop" | "plans" | "people";

const tabs: { id: Tab; label: string; icon: typeof Home }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "chores", label: "Chores", icon: Check },
  { id: "shop", label: "Shop", icon: ShoppingBasket },
  { id: "plans", label: "Plans", icon: CalendarDays },
  { id: "people", label: "People", icon: Users },
];

function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function useHasMounted() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}

export function CasaApp() {
  const ready = useHasMounted();
  const [tab, setTab] = useState<Tab>("home");
  const [state, setState] = useState<CasaState>(defaultState);
  const [hydrated, setHydrated] = useState(false);
  const [choreTitle, setChoreTitle] = useState("");
  const [choreAssignee, setChoreAssignee] = useState<MemberId>("leo");
  const [shopName, setShopName] = useState("");
  const [shopAisle, setShopAisle] = useState("General");
  const [note, setNote] = useState("");
  const [noteFrom, setNoteFrom] = useState<MemberId>("maya");

  useEffect(() => {
    if (!ready || hydrated) return;
    const stored = loadState();
    queueMicrotask(() => {
      setState(stored);
      setHydrated(true);
    });
  }, [ready, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    saveState(state);
  }, [state, hydrated]);

  const openChores = useMemo(
    () => state.chores.filter((c) => !c.done).length,
    [state.chores]
  );
  const openShop = useMemo(
    () => state.shop.filter((s) => !s.checked).length,
    [state.shop]
  );

  function toggleChore(id: string) {
    setState((prev) => ({
      ...prev,
      chores: prev.chores.map((c) =>
        c.id === id ? { ...c, done: !c.done } : c
      ),
    }));
  }

  function addChore() {
    const title = choreTitle.trim();
    if (!title) return;
    setState((prev) => ({
      ...prev,
      chores: [
        {
          id: uid("c"),
          title,
          assigneeId: choreAssignee,
          due: "This week",
          done: false,
        },
        ...prev.chores,
      ],
    }));
    setChoreTitle("");
  }

  function toggleShop(id: string) {
    setState((prev) => ({
      ...prev,
      shop: prev.shop.map((s) =>
        s.id === id ? { ...s, checked: !s.checked } : s
      ),
    }));
  }

  function addShop() {
    const name = shopName.trim();
    if (!name) return;
    setState((prev) => ({
      ...prev,
      shop: [
        {
          id: uid("s"),
          name,
          aisle: shopAisle.trim() || "General",
          checked: false,
          addedBy: "maya",
        },
        ...prev.shop,
      ],
    }));
    setShopName("");
  }

  function addAnnouncement() {
    const text = note.trim();
    if (!text) return;
    setState((prev) => ({
      ...prev,
      announcements: [
        {
          id: uid("a"),
          from: noteFrom,
          text,
          at: "Just now",
        },
        ...prev.announcements,
      ],
    }));
    setNote("");
  }

  function resetSample() {
    setState(defaultState);
  }

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-casa-mist text-casa-ink/60">
        Opening CASA…
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden text-casa-ink">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-casa-mist" />
        <div className="absolute -left-24 top-0 h-[28rem] w-[28rem] rounded-full bg-casa-leaf/20 blur-3xl animate-drift" />
        <div className="absolute right-0 top-24 h-[22rem] w-[22rem] rounded-full bg-casa-amber/25 blur-3xl animate-drift-slow" />
        <div className="absolute bottom-0 left-1/3 h-[18rem] w-[18rem] rounded-full bg-casa-sky/30 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.7), transparent 35%), radial-gradient(circle at 80% 0%, rgba(212,160,60,0.18), transparent 40%), linear-gradient(180deg, rgba(232,240,236,0.2), rgba(232,240,236,0.95))",
          }}
        />
      </div>

      <header className="mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 md:px-8 lg:px-10">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-casa-ink text-casa-mist shadow-lg shadow-casa-ink/20 animate-rise">
              <Home className="h-5 w-5" aria-hidden />
            </div>
            <div className="animate-rise" style={{ animationDelay: "60ms" }}>
              <p className="font-display text-2xl leading-none tracking-tight sm:text-3xl">
                CASA
              </p>
              <p className="text-xs text-casa-ink/55 sm:text-sm">
                Your family&apos;s shared home base
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={resetSample}
            className="shrink-0"
            aria-label="Reset sample data"
          >
            <RotateCcw className="h-4 w-4" />
            <span className="hidden sm:inline">Reset sample</span>
          </Button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-8 sm:px-6 md:px-8 lg:px-10 md:pb-16">
        {tab === "home" && (
          <section className="animate-rise space-y-10">
            <div className="relative overflow-hidden rounded-[2rem] border border-white/50 bg-gradient-to-br from-casa-ink via-[#1f463a] to-[#2f6f5e] px-6 py-10 text-casa-mist shadow-2xl shadow-casa-ink/20 sm:px-10 sm:py-14">
              <div className="pointer-events-none absolute inset-0 opacity-40">
                <div className="absolute -right-10 top-0 h-56 w-56 rounded-full bg-casa-amber/40 blur-3xl animate-pulse-soft" />
                <div className="absolute bottom-0 left-10 h-40 w-40 rounded-full bg-casa-sky/30 blur-2xl" />
              </div>
              <div className="relative max-w-2xl">
                <p className="font-display text-5xl leading-[0.95] tracking-tight sm:text-6xl md:text-7xl">
                  CASA
                </p>
                <h1 className="mt-4 max-w-xl text-xl font-medium leading-snug text-casa-mist/95 sm:text-2xl">
                  Keep chores, shopping, and plans in one calm place the whole
                  family can open.
                </h1>
                <p className="mt-4 max-w-lg text-sm text-casa-mist/70 sm:text-base">
                  Sample household is loaded so you can try it now. Changes stay
                  in this browser until you reset.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Button variant="accent" size="lg" onClick={() => setTab("chores")}>
                    See open chores
                  </Button>
                  <Button
                    variant="secondary"
                    size="lg"
                    className="border-white/20 bg-white/10 text-casa-mist hover:bg-white/20"
                    onClick={() => setTab("shop")}
                  >
                    Open shopping list
                  </Button>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Stat label="Open chores" value={String(openChores)} hint="Across the house" />
              <Stat label="Still to buy" value={String(openShop)} hint="Shared grocery list" />
              <Stat
                label="Coming up"
                value={String(state.events.length)}
                hint="Family plans this week"
              />
            </div>

            <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
              <div>
                <SectionTitle title="Tonight's board" subtitle="Quick glance before dinner." />
                <ul className="mt-4 space-y-3">
                  {state.chores
                    .filter((c) => !c.done)
                    .slice(0, 4)
                    .map((chore, i) => {
                      const person = memberById(chore.assigneeId);
                      return (
                        <li
                          key={chore.id}
                          className="animate-rise flex items-center justify-between gap-3 rounded-2xl border border-casa-ink/8 bg-white/65 px-4 py-3 backdrop-blur"
                          style={{ animationDelay: `${i * 50}ms` }}
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium">{chore.title}</p>
                            <p className="text-xs text-casa-ink/55">
                              {person.name} · {chore.due}
                            </p>
                          </div>
                          <Button size="sm" variant="secondary" onClick={() => toggleChore(chore.id)}>
                            Done
                          </Button>
                        </li>
                      );
                    })}
                  {openChores === 0 && (
                    <EmptyState text="All chores are clear. Nice work, house." />
                  )}
                </ul>
              </div>

              <div>
                <SectionTitle title="House notes" subtitle="Pinned for everyone." />
                <ul className="mt-4 space-y-3">
                  {state.announcements.slice(0, 3).map((a) => {
                    const person = memberById(a.from);
                    return (
                      <li
                        key={a.id}
                        className="rounded-2xl border border-casa-ink/8 bg-white/65 px-4 py-3 backdrop-blur"
                      >
                        <p className="text-sm leading-relaxed">{a.text}</p>
                        <p className="mt-2 text-xs text-casa-ink/50">
                          {person.name} · {a.at}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </section>
        )}

        {tab === "chores" && (
          <section className="animate-rise space-y-6">
            <SectionTitle
              title="Chores"
              subtitle="Assign it, finish it, keep the house moving."
            />
            <div className="flex flex-col gap-3 rounded-2xl border border-casa-ink/8 bg-white/70 p-4 backdrop-blur sm:flex-row">
              <Input
                placeholder="Add a chore…"
                value={choreTitle}
                onChange={(e) => setChoreTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addChore()}
              />
              <select
                className="h-11 rounded-xl border border-casa-ink/10 bg-white/80 px-3 text-sm"
                value={choreAssignee}
                onChange={(e) => setChoreAssignee(e.target.value as MemberId)}
                aria-label="Assignee"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
              <Button onClick={addChore} className="sm:w-auto">
                <Plus className="h-4 w-4" />
                Add
              </Button>
            </div>
            <ul className="space-y-3">
              {state.chores.map((chore) => {
                const person = memberById(chore.assigneeId);
                return (
                  <li
                    key={chore.id}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl border border-casa-ink/8 bg-white/70 px-4 py-3 backdrop-blur transition",
                      chore.done && "opacity-60"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => toggleChore(chore.id)}
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition",
                        chore.done
                          ? "border-casa-leaf bg-casa-leaf text-white"
                          : "border-casa-ink/20 hover:border-casa-leaf"
                      )}
                      aria-label={chore.done ? "Mark incomplete" : "Mark complete"}
                    >
                      {chore.done && <Check className="h-4 w-4" />}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          "font-medium",
                          chore.done && "line-through decoration-casa-ink/40"
                        )}
                      >
                        {chore.title}
                      </p>
                      <p className="text-xs text-casa-ink/55">
                        {person.name} · {chore.due}
                      </p>
                    </div>
                    <Avatar initials={person.initials} color={person.color} />
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {tab === "shop" && (
          <section className="animate-rise space-y-6">
            <SectionTitle
              title="Shopping"
              subtitle="One shared list so nobody double-buys milk."
            />
            <div className="flex flex-col gap-3 rounded-2xl border border-casa-ink/8 bg-white/70 p-4 backdrop-blur sm:flex-row">
              <Input
                placeholder="Add an item…"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addShop()}
              />
              <Input
                placeholder="Aisle"
                value={shopAisle}
                onChange={(e) => setShopAisle(e.target.value)}
                className="sm:max-w-[10rem]"
              />
              <Button onClick={addShop}>
                <Plus className="h-4 w-4" />
                Add
              </Button>
            </div>
            <ul className="space-y-3">
              {state.shop.map((item) => {
                const person = memberById(item.addedBy);
                return (
                  <li
                    key={item.id}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl border border-casa-ink/8 bg-white/70 px-4 py-3 backdrop-blur",
                      item.checked && "opacity-55"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => toggleShop(item.id)}
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition",
                        item.checked
                          ? "border-casa-amber bg-casa-amber text-casa-ink"
                          : "border-casa-ink/20 hover:border-casa-amber"
                      )}
                      aria-label={item.checked ? "Uncheck item" : "Check item"}
                    >
                      {item.checked && <Check className="h-4 w-4" />}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          "font-medium",
                          item.checked && "line-through decoration-casa-ink/40"
                        )}
                      >
                        {item.name}
                      </p>
                      <p className="text-xs text-casa-ink/55">
                        {item.aisle} · added by {person.name}
                      </p>
                    </div>
                  </li>
                );
              })}
              {state.shop.length === 0 && (
                <EmptyState text="List is empty. Add what you need for the week." />
              )}
            </ul>
          </section>
        )}

        {tab === "plans" && (
          <section className="animate-rise space-y-6">
            <SectionTitle
              title="Family plans"
              subtitle="Practices, dinners, and outings everyone can see."
            />
            <ul className="space-y-4">
              {state.events.map((event, i) => (
                <li
                  key={event.id}
                  className="animate-rise overflow-hidden rounded-2xl border border-casa-ink/8 bg-white/70 backdrop-blur"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-display text-2xl tracking-tight">
                        {event.title}
                      </p>
                      <p className="mt-1 text-sm text-casa-ink/65">
                        {event.when} · {event.where}
                      </p>
                    </div>
                    <div className="flex -space-x-2">
                      {event.who.map((id) => {
                        const person = memberById(id);
                        return (
                          <Avatar
                            key={id}
                            initials={person.initials}
                            color={person.color}
                            className="ring-2 ring-white"
                          />
                        );
                      })}
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="rounded-2xl border border-casa-ink/8 bg-white/70 p-4 backdrop-blur">
              <SectionTitle
                title="Post a house note"
                subtitle="Short updates the family will see on Home."
              />
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <select
                  className="h-11 rounded-xl border border-casa-ink/10 bg-white/80 px-3 text-sm sm:w-40"
                  value={noteFrom}
                  onChange={(e) => setNoteFrom(e.target.value as MemberId)}
                  aria-label="From"
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <Input
                  placeholder="Write a note for the household…"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addAnnouncement()}
                />
                <Button onClick={addAnnouncement}>Post</Button>
              </div>
            </div>
          </section>
        )}

        {tab === "people" && (
          <section className="animate-rise space-y-6">
            <SectionTitle
              title="Household"
              subtitle="Everyone who shares this CASA."
            />
            <div className="grid gap-4 sm:grid-cols-2">
              {members.map((person, i) => {
                const chores = state.chores.filter(
                  (c) => c.assigneeId === person.id && !c.done
                ).length;
                return (
                  <article
                    key={person.id}
                    className="animate-rise rounded-2xl border border-casa-ink/8 bg-white/70 p-5 backdrop-blur"
                    style={{ animationDelay: `${i * 50}ms` }}
                  >
                    <div className="flex items-center gap-4">
                      <Avatar
                        initials={person.initials}
                        color={person.color}
                        className="h-14 w-14 text-lg"
                      />
                      <div>
                        <h3 className="font-display text-2xl tracking-tight">
                          {person.name}
                        </h3>
                        <p className="text-sm text-casa-ink/55">{person.role}</p>
                      </div>
                    </div>
                    <p className="mt-4 text-sm text-casa-ink/70">
                      {chores === 0
                        ? "No open chores right now."
                        : `${chores} open chore${chores === 1 ? "" : "s"}.`}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-casa-ink/10 bg-casa-mist/90 backdrop-blur-md md:static md:mx-auto md:mt-2 md:max-w-6xl md:border-0 md:bg-transparent md:px-8 md:pb-10 lg:px-10">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-1 px-2 py-2 sm:px-4 md:justify-start md:gap-2 md:rounded-2xl md:border md:border-casa-ink/8 md:bg-white/70 md:p-2 md:backdrop-blur">
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "flex flex-1 flex-col items-center gap-1 rounded-xl px-2 py-2 text-[11px] font-semibold transition sm:text-xs md:flex-none md:flex-row md:px-4 md:py-2.5 md:text-sm",
                  active
                    ? "bg-casa-ink text-casa-mist"
                    : "text-casa-ink/60 hover:bg-casa-ink/5 hover:text-casa-ink"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

function SectionTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div>
      <h2 className="font-display text-3xl tracking-tight sm:text-4xl">
        {title}
      </h2>
      <p className="mt-1 text-sm text-casa-ink/55 sm:text-base">{subtitle}</p>
    </div>
  );
}

function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-2xl border border-casa-ink/8 bg-white/65 px-5 py-4 backdrop-blur">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-casa-ink/45">
        {label}
      </p>
      <p className="mt-2 font-display text-4xl tracking-tight">{value}</p>
      <p className="mt-1 text-sm text-casa-ink/55">{hint}</p>
    </div>
  );
}

function Avatar({
  initials,
  color,
  className,
}: {
  initials: string;
  color: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold text-white",
        className
      )}
      style={{ backgroundColor: color }}
      aria-hidden
    >
      {initials}
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-casa-ink/15 bg-white/40 px-4 py-8 text-center text-sm text-casa-ink/55">
      {text}
    </div>
  );
}
