"use client";

import { useEffect, useMemo, useState } from "react";

type Frequency = "Weekly" | "Monthly" | "Quarterly" | "Yearly";
type Screen = "home" | "breakdown";

type Cost = {
  name: string;
  price: number;
  frequency: Frequency;
  start: string;
  renewal: string;
  category: string;
};

const categoriesList = [
  "Subscriptions",
  "Vehicle",
  "Groceries & Convenience",
  "Fitness & Wellness",
  "Entertainment",
  "Shopping",
  "Bills & Utilities",
  "Food & Delivery",
  "Work & Business",
  "Other",
];

const themes = {
  midnight: {
    name: "Midnight",
    bg: "bg-slate-950 text-white",
    panel:
      "bg-slate-900/90 text-white border border-white/10 shadow-2xl shadow-black/30",
    pageMuted: "text-slate-400",
    cardMuted: "text-slate-400",
    accent: "text-emerald-400",
    button: "bg-emerald-400 text-slate-950 hover:bg-emerald-300",
    chip: "bg-slate-900/80 text-white border border-white/10 hover:border-emerald-400/50",
  },
  clean: {
    name: "Clean",
    bg: "bg-slate-50 text-slate-950",
    panel:
      "bg-white text-slate-950 border border-slate-200 shadow-xl shadow-slate-200/70",
    pageMuted: "text-slate-500",
    cardMuted: "text-slate-500",
    accent: "text-blue-600",
    button: "bg-slate-950 text-white hover:bg-slate-800",
    chip: "bg-white text-slate-950 border border-slate-200 hover:border-blue-400",
  },
  money: {
    name: "Money",
    bg: "bg-emerald-50 text-slate-950",
    panel:
      "bg-white text-slate-950 border border-emerald-100 shadow-xl shadow-emerald-200/60",
    pageMuted: "text-slate-600",
    cardMuted: "text-slate-600",
    accent: "text-emerald-600",
    button: "bg-emerald-600 text-white hover:bg-emerald-500",
    chip: "bg-white text-emerald-950 border border-emerald-200 hover:border-emerald-500",
  },
  focus: {
    name: "Focus",
    bg: "bg-white text-slate-950",
    panel:
      "bg-slate-950 text-white border border-amber-400/30 shadow-2xl shadow-amber-900/20",
    pageMuted: "text-slate-600",
    cardMuted: "text-slate-300",
    accent: "text-amber-400",
    button: "bg-amber-400 text-slate-950 hover:bg-amber-300",
    chip: "bg-slate-950 text-white border border-slate-700 hover:border-amber-400",
  },
  vibe: {
    name: "Vibe",
    bg: "bg-gradient-to-br from-purple-950 via-indigo-950 to-slate-950 text-white",
    panel:
      "bg-white/10 text-white border border-white/15 backdrop-blur shadow-2xl shadow-purple-950/40",
    pageMuted: "text-white/70",
    cardMuted: "text-white/70",
    accent: "text-pink-300",
    button: "bg-pink-400 text-slate-950 hover:bg-pink-300",
    chip: "bg-white/10 text-white border border-white/20 hover:border-pink-300",
  },
};

const emptyForm: Cost = {
  name: "",
  price: 0,
  frequency: "Monthly",
  start: "",
  renewal: "",
  category: "Subscriptions",
};

export default function Home() {
  const [screen, setScreen] = useState<Screen>("home");
  const [themeKey, setThemeKey] = useState<keyof typeof themes>("midnight");
  const [costs, setCosts] = useState<Cost[]>([]);
  const [form, setForm] = useState<Cost>(emptyForm);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [simulatedCancelled, setSimulatedCancelled] = useState<number[]>([]);

  const theme = themes[themeKey];

  useEffect(() => {
    const saved = localStorage.getItem("subsaver-costs");
    if (saved) setCosts(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("subsaver-costs", JSON.stringify(costs));
  }, [costs]);

  function money(value: number) {
    return Number(value || 0).toLocaleString("en-CA", {
      style: "currency",
      currency: "CAD",
    });
  }

  function getLogo(name: string) {
    const n = name.toLowerCase();

    if (n.includes("netflix")) return "https://cdn.simpleicons.org/netflix";
    if (n.includes("spotify")) return "https://cdn.simpleicons.org/spotify";
    if (n.includes("amazon")) return "https://cdn.simpleicons.org/amazon";
    if (n.includes("apple")) return "https://cdn.simpleicons.org/apple";
    if (n.includes("youtube")) return "https://cdn.simpleicons.org/youtube";
    if (n.includes("disney")) return "https://cdn.simpleicons.org/disneyplus";
    if (n.includes("uber")) return "https://cdn.simpleicons.org/uber";
    if (n.includes("crunchyroll")) return "https://cdn.simpleicons.org/crunchyroll";
    if (n.includes("canva")) return "https://cdn.simpleicons.org/canva";
    if (n.includes("adobe")) return "https://cdn.simpleicons.org/adobe";
    if (n.includes("xbox")) return "https://cdn.simpleicons.org/xbox";
    if (n.includes("playstation")) return "https://cdn.simpleicons.org/playstation";
    if (n.includes("hulu")) return "https://cdn.simpleicons.org/hulu";

    return null;
  }

  function monthlyEquivalent(cost: Cost) {
    if (cost.frequency === "Weekly") return cost.price * 4.345;
    if (cost.frequency === "Monthly") return cost.price;
    if (cost.frequency === "Quarterly") return cost.price / 3;
    if (cost.frequency === "Yearly") return cost.price / 12;
    return cost.price;
  }

  function monthsBetween(start: string) {
    if (!start) return 0;

    const d = new Date(start);
    const now = new Date();

    if (Number.isNaN(d.getTime())) return 0;

    return Math.max(
      0,
      (now.getFullYear() - d.getFullYear()) * 12 +
        (now.getMonth() - d.getMonth())
    );
  }

  function cyclesSinceStart(cost: Cost) {
    if (cost.frequency === "Weekly") {
      const diff = new Date().getTime() - new Date(cost.start).getTime();
      return Math.max(1, Math.floor(diff / (1000 * 60 * 60 * 24 * 7)));
    }

    const months = monthsBetween(cost.start);

    if (cost.frequency === "Monthly") return Math.max(1, months);
    if (cost.frequency === "Quarterly")
      return Math.max(1, Math.floor(months / 3));
    if (cost.frequency === "Yearly")
      return Math.max(1, Math.floor(months / 12));

    return Math.max(1, months);
  }

  function totalSpent(cost: Cost) {
    return cyclesSinceStart(cost) * cost.price;
  }

  function timeHeld(start: string) {
    const months = monthsBetween(start);
    const years = Math.floor(months / 12);
    const remaining = months % 12;

    if (years === 0) return `${remaining} months`;
    if (remaining === 0) return `${years} year${years > 1 ? "s" : ""}`;
    return `${years}y ${remaining}m`;
  }

  function daysUntilRenewal(date: string) {
    if (!date) return 999;

    const today = new Date();
    const renewal = new Date(date);

    today.setHours(0, 0, 0, 0);
    renewal.setHours(0, 0, 0, 0);

    return Math.ceil(
      (renewal.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );
  }

  function renewalMessage(cost: Cost) {
    const days = daysUntilRenewal(cost.renewal);

    if (days === 999) return "No renewal date";
    if (days < 0) return "Renewal passed";
    if (days === 0) return "⚠️ Renews today";
    if (days === 1) return "⚠️ Renews tomorrow";
    if (days <= 7) return `⚠️ Renews in ${days} days`;
    return `Renews in ${days} days`;
  }

  function riskLevel(cost: Cost) {
    const monthly = monthlyEquivalent(cost);
    const spent = totalSpent(cost);
    const days = daysUntilRenewal(cost.renewal);

    if (days <= 3) return "high";
    if (monthly >= 30) return "high";
    if (spent >= 300) return "medium";
    return "low";
  }

  function recommendation(cost: Cost) {
    const monthly = monthlyEquivalent(cost);
    const spent = totalSpent(cost);
    const days = daysUntilRenewal(cost.renewal);

    if (days <= 7 && monthly >= 20) return "⚠️ Review before it renews";
    if (spent >= 500) return "💸 High lifetime spend";
    if (monthly >= 30) return "🔥 Expensive monthly cost";
    return "✅ Looks okay";
  }

  const monthlyTotal = useMemo(
    () => costs.reduce((sum, cost) => sum + monthlyEquivalent(cost), 0),
    [costs]
  );

  const yearlyTotal = monthlyTotal * 12;

  const spentTotal = useMemo(
    () => costs.reduce((sum, cost) => sum + totalSpent(cost), 0),
    [costs]
  );

  const adjustedMonthly = costs
    .filter((_, index) => !simulatedCancelled.includes(index))
    .reduce((sum, cost) => sum + monthlyEquivalent(cost), 0);

  const savingsMonthly = monthlyTotal - adjustedMonthly;
  const savingsYearly = savingsMonthly * 12;

  const categoryTotals = categoriesList
    .map((category) => {
      const total = costs
        .filter((cost) => cost.category === category)
        .reduce((sum, cost) => sum + monthlyEquivalent(cost), 0);

      return { category, total };
    })
    .filter((item) => item.total > 0);

  const filteredCosts =
    activeCategory === "All"
      ? costs.map((cost, index) => ({ ...cost, originalIndex: index }))
      : costs
          .map((cost, index) => ({ ...cost, originalIndex: index }))
          .filter((cost) => cost.category === activeCategory);

  const biggestCost =
    costs.length > 0
      ? [...costs].sort(
          (a, b) => monthlyEquivalent(b) - monthlyEquivalent(a)
        )[0]
      : null;

  const biggestCostIndex = biggestCost ? costs.indexOf(biggestCost) : -1;

  const upcomingRenewals = costs.filter(
    (c) => daysUntilRenewal(c.renewal) <= 7
  );

  const expensiveCosts = costs.filter((c) => monthlyEquivalent(c) >= 20);
  const highLifetime = costs.filter((c) => totalSpent(c) >= 300);

  const potentialSavings = expensiveCosts.reduce(
    (sum, c) => sum + monthlyEquivalent(c),
    0
  );

  const alerts = [
    upcomingRenewals.length > 0
      ? `⚠️ ${upcomingRenewals.length} renew soon`
      : null,
    expensiveCosts.length > 0
      ? `💸 ${expensiveCosts.length} high-cost subscriptions`
      : null,
    biggestCost ? `🔥 ${biggestCost.name} is your biggest spend` : null,
  ].filter((alert): alert is string => Boolean(alert));

  const pieColors = [
    "#34d399",
    "#60a5fa",
    "#f59e0b",
    "#f472b6",
    "#a78bfa",
    "#facc15",
    "#2dd4bf",
    "#fb7185",
    "#84cc16",
    "#94a3b8",
  ];

  function pieChartStyle() {
    if (categoryTotals.length === 0 || monthlyTotal === 0) {
      return { background: "#3f3f46" };
    }

    let start = 0;

    const slices = categoryTotals.map((item, index) => {
      const percent = (item.total / monthlyTotal) * 100;
      const end = start + percent;
      const color = pieColors[index % pieColors.length];
      const slice = `${color} ${start}% ${end}%`;
      start = end;
      return slice;
    });

    return { background: `conic-gradient(${slices.join(", ")})` };
  }

  function saveCost() {
    if (!form.name || !form.price || !form.start || !form.renewal) return;

    if (editingIndex !== null) {
      setCosts((prev) =>
        prev.map((item, index) => (index === editingIndex ? form : item))
      );
      setEditingIndex(null);
    } else {
      setCosts((prev) => [...prev, form]);
    }

    setForm(emptyForm);
  }

  function startEdit(index: number) {
    setForm(costs[index]);
    setEditingIndex(index);
    setScreen("breakdown");
  }

  function deleteCost(index: number) {
    setCosts((prev) => prev.filter((_, i) => i !== index));
    setSimulatedCancelled((prev) => prev.filter((i) => i !== index));

    if (editingIndex === index) {
      setEditingIndex(null);
      setForm(emptyForm);
    }
  }

  function toggleCancel(index: number) {
    setSimulatedCancelled((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  }

  function scrollToCost(index: number) {
    setScreen("breakdown");

    setTimeout(() => {
      document
        .getElementById(`cost-${index}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 100);
  }

  function handleAlertClick(alert: string) {
    if (alert.includes("biggest") && biggestCostIndex >= 0) {
      scrollToCost(biggestCostIndex);
      return;
    }

    if (alert.includes("renew")) {
      const first = upcomingRenewals[0];
      if (first) scrollToCost(costs.indexOf(first));
      return;
    }

    if (alert.includes("high-cost")) {
      const first = expensiveCosts[0];
      if (first) scrollToCost(costs.indexOf(first));
    }
  }

  return (
    <main
      className={`min-h-screen p-4 transition-colors duration-300 md:p-8 ${theme.bg}`}
    >
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex items-start justify-between gap-4">
          <div>
            <p
              className={`text-xs font-semibold uppercase tracking-[0.3em] opacity-70 ${theme.accent}`}
            >
              Spending leak finder
            </p>

            <div className="mt-2 flex items-center gap-3">
  <img
    src="/logo.png"
    alt="Vyntra logo"
    className="h-12 w-12 rounded-2xl shadow-md"
  />
  <h1 className="text-5xl font-semibold tracking-tight md:text-7xl">
    Vyntra
  </h1>
</div>

            <p
              className={`mt-3 max-w-xl text-base leading-relaxed opacity-80 md:text-lg ${theme.pageMuted}`}
            >
              Track recurring costs, uncover hidden leaks, and preview how much
              you could save.
            </p>
          </div>

          {screen === "breakdown" && (
            <button
              onClick={() => setScreen("home")}
              className={`rounded-xl px-5 py-2.5 text-sm font-semibold shadow-sm transition-all hover:scale-[1.03] active:scale-[0.98] ${theme.button}`}
            >
              ← Home
            </button>
          )}
        </header>

        <section className="mb-8 flex flex-wrap gap-2">
          {Object.entries(themes).map(([key, value]) => (
            <button
              key={key}
              onClick={() => setThemeKey(key as keyof typeof themes)}
              className={`rounded-full px-5 py-2.5 text-sm font-black transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] ${
                themeKey === key ? theme.button : theme.chip
              }`}
            >
              {value.name}
            </button>
          ))}
        </section>

        {screen === "home" && (
          <>
            <section
              className={`mb-6 overflow-hidden rounded-[2rem] p-6 shadow-xl md:p-8 ${theme.panel}`}
            >
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                  <p
                    className={`text-xs font-semibold uppercase tracking-[0.3em] opacity-70 ${theme.cardMuted}`}
                  >
                    Current Monthly Spend
                  </p>

                  <h2 className="money mt-2 text-5xl font-semibold tracking-tight md:text-7xl">
                    {money(monthlyTotal)}
                  </h2>

                  <p className={`money mt-3 text-lg font-semibold ${theme.accent}`}>
                    {money(yearlyTotal)} per year
                  </p>
                </div>

                {savingsYearly > 0 && (
                  <div className="min-w-[240px] rounded-[1.25rem] border border-emerald-400/30 bg-emerald-500/10 p-4 backdrop-blur">
                    <p className="text-xs font-semibold uppercase tracking-wide text-emerald-400 opacity-80">
                      Simulated savings
                    </p>

                    <p className="money mt-1 text-2xl font-semibold text-emerald-400">
                      {money(savingsYearly)}/yr
                    </p>

                    <p className={`text-sm opacity-70 ${theme.cardMuted}`}>
                      New monthly: {money(adjustedMonthly)}
                    </p>
                  </div>
                )}
              </div>

              <button
                onClick={() => {
                  setActiveCategory("All");
                  setScreen("breakdown");
                }}
                className={`mt-6 w-full rounded-xl px-5 py-4 text-base font-semibold shadow-lg transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] ${theme.button}`}
              >
                View My Vyntra Breakdown →
              </button>
            </section>

            <section className={`mb-6 rounded-[2rem] p-7 shadow-lg ${theme.panel}`}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p
                    className={`text-xs font-semibold uppercase tracking-[0.3em] opacity-70 ${theme.accent}`}
                  >
                    Leak intelligence
                  </p>
                  <h3 className="mt-2 text-2xl font-semibold tracking-tight">
                    Your spending scan
                  </h3>
                  <p className={`mt-1 text-sm leading-relaxed opacity-80 ${theme.cardMuted}`}>
                    Smart flags based on renewals, monthly cost, and lifetime
                    spend.
                  </p>
                </div>

                <div className={`rounded-2xl px-4 py-3 ${theme.chip}`}>
                  <p className="text-sm font-bold">Potential save/mo</p>
                  <p className={`money text-2xl font-semibold ${theme.accent}`}>
                    {money(potentialSavings)}
                  </p>
                </div>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                <div className={`rounded-2xl p-4 ${theme.chip}`}>
                  <p className="text-sm font-bold">⚠️ Renewing soon</p>
                  <p className="mt-2 text-3xl font-semibold">
                    {upcomingRenewals.length}
                  </p>
                </div>

                <div className={`rounded-2xl p-4 ${theme.chip}`}>
                  <p className="text-sm font-bold">🔥 Expensive costs</p>
                  <p className="mt-2 text-3xl font-semibold">
                    {expensiveCosts.length}
                  </p>
                </div>

                <div className={`rounded-2xl p-4 ${theme.chip}`}>
                  <p className="text-sm font-bold">💸 High lifetime spend</p>
                  <p className="mt-2 text-3xl font-semibold">
                    {highLifetime.length}
                  </p>
                </div>
              </div>

              {biggestCost && (
                <div className="mt-5 rounded-2xl border border-red-400/40 bg-red-500/10 p-4">
                  <p className="text-sm font-black text-red-400">
                    Biggest leak
                  </p>
                  <p className="money mt-1 text-lg font-semibold">
                    {biggestCost.name} —{" "}
                    {money(monthlyEquivalent(biggestCost))}/mo
                  </p>
                </div>
              )}
            </section>

            <section className="grid gap-5 md:grid-cols-2">
              <div
                className={`rounded-[2rem] p-7 shadow-lg transition hover:scale-[1.01] ${theme.panel}`}
              >
                <h3 className="text-2xl font-semibold tracking-tight">
                  Where your money goes
                </h3>

                <p className={`mb-6 mt-2 text-sm leading-relaxed opacity-80 ${theme.cardMuted}`}>
                  Tap any category to view its breakdown.
                </p>

                <div className="flex flex-wrap items-center gap-7">
                  <button
                    className="h-44 w-44 rounded-full border-[10px] border-slate-500/30 shadow-xl transition hover:scale-[1.03]"
                    style={pieChartStyle()}
                    onClick={() => {
                      setActiveCategory("All");
                      setScreen("breakdown");
                    }}
                  />

                  <div className="space-y-3">
                    {categoryTotals.length === 0 && (
                      <p className={theme.cardMuted}>
                        Add spending to see your chart.
                      </p>
                    )}

                    {categoryTotals.map((item, index) => (
                      <button
                        key={item.category}
                        onClick={() => {
                          setActiveCategory(item.category);
                          setScreen("breakdown");
                        }}
                        className="flex items-center gap-3 rounded-xl px-2 py-1 text-left text-sm transition hover:bg-white/10"
                      >
                        <span
                          className="inline-block h-3.5 w-3.5 rounded-full"
                          style={{
                            backgroundColor: pieColors[index % pieColors.length],
                          }}
                        />
                        <span>
                          {item.category}:{" "}
                          <strong className="money">{money(item.total)}</strong>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div
                className={`rounded-[2rem] p-7 shadow-lg transition hover:scale-[1.01] ${theme.panel}`}
              >
                <h3 className="mb-5 text-2xl font-semibold tracking-tight">
                  Quick insights
                </h3>

                <InfoRow
                  label="Total spent to date"
                  value={money(spentTotal)}
                  theme={theme}
                />

                {biggestCost ? (
                  <>
                    <InfoRow
                      label="Biggest monthly cost"
                      value={biggestCost.name}
                      theme={theme}
                    />

                    <InfoRow
                      label="Cost"
                      value={`${money(monthlyEquivalent(biggestCost))}/month`}
                      theme={theme}
                    />
                  </>
                ) : (
                  <p className={theme.cardMuted}>No spending added yet.</p>
                )}
              </div>
            </section>
          </>
        )}

        {screen === "breakdown" && (
          <>
            <section
              className={`mb-6 rounded-[2rem] p-7 shadow-lg ${theme.panel}`}
            >
              <h2 className="text-4xl font-semibold tracking-tight">
                Vyntra Breakdown
              </h2>
              <p className={`mt-2 leading-relaxed opacity-80 ${theme.cardMuted}`}>
                Every recurring cost, renewal, category, and lifetime spend.
              </p>
            </section>

            <section className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
              <Stat label="Current/mo" value={money(monthlyTotal)} theme={theme} />
              <Stat
                label="After changes"
                value={money(adjustedMonthly)}
                theme={theme}
              />
              <Stat
                label="Save/mo"
                value={money(savingsMonthly)}
                theme={theme}
                green
              />
              <Stat
                label="Save/yr"
                value={money(savingsYearly)}
                theme={theme}
                green
              />
            </section>

            <section className="mb-5 flex flex-wrap gap-2">
              <button
                onClick={() => setActiveCategory("All")}
                className={`rounded-full px-5 py-2.5 text-sm font-black transition hover:scale-[1.03] ${
                  activeCategory === "All" ? theme.button : theme.chip
                }`}
              >
                All
              </button>

              {categoriesList.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-full px-5 py-2.5 text-sm font-black transition hover:scale-[1.03] ${
                    activeCategory === cat ? theme.button : theme.chip
                  }`}
                >
                  {cat}
                </button>
              ))}
            </section>

            <section
              className={`mb-6 rounded-[2rem] p-6 shadow-md ${theme.panel}`}
            >
              <p className={theme.cardMuted}>
                Viewing: <span className={theme.accent}>{activeCategory}</span>
              </p>

              <p className="money mt-2 text-2xl font-semibold">
                Monthly in this view:{" "}
                {money(
                  filteredCosts.reduce(
                    (sum, cost) => sum + monthlyEquivalent(cost),
                    0
                  )
                )}
              </p>

              <p className="money font-bold">
                Spent to date in this view:{" "}
                {money(
                  filteredCosts.reduce((sum, cost) => sum + totalSpent(cost), 0)
                )}
              </p>
            </section>

            <section
              className={`mb-6 rounded-[2rem] p-6 shadow-lg ${theme.panel}`}
            >
              <h3 className="mb-5 text-2xl font-semibold tracking-tight">
                {editingIndex !== null
                  ? "Edit Recurring Cost"
                  : "Add Recurring Cost"}
              </h3>

              <div className="grid gap-3 md:grid-cols-2">
                <input
                  placeholder="Name"
                  className="rounded-2xl bg-white p-4 text-black outline-none ring-1 ring-black/10 focus:ring-2 focus:ring-emerald-400"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />

                <input
                  placeholder="Price"
                  type="number"
                  className="rounded-2xl bg-white p-4 text-black outline-none ring-1 ring-black/10 focus:ring-2 focus:ring-emerald-400"
                  value={form.price || ""}
                  onChange={(e) =>
                    setForm({ ...form, price: Number(e.target.value) })
                  }
                />

                <select
                  className="rounded-2xl bg-white p-4 text-black outline-none ring-1 ring-black/10 focus:ring-2 focus:ring-emerald-400"
                  value={form.frequency}
                  onChange={(e) =>
                    setForm({ ...form, frequency: e.target.value as Frequency })
                  }
                >
                  <option>Weekly</option>
                  <option>Monthly</option>
                  <option>Quarterly</option>
                  <option>Yearly</option>
                </select>

                <select
                  className="rounded-2xl bg-white p-4 text-black outline-none ring-1 ring-black/10 focus:ring-2 focus:ring-emerald-400"
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                >
                  {categoriesList.map((cat) => (
                    <option key={cat}>{cat}</option>
                  ))}
                </select>

                <input
                  type="date"
                  className="rounded-2xl bg-white p-4 text-black outline-none ring-1 ring-black/10 focus:ring-2 focus:ring-emerald-400"
                  value={form.start}
                  onChange={(e) => setForm({ ...form, start: e.target.value })}
                />

                <input
                  type="date"
                  className="rounded-2xl bg-white p-4 text-black outline-none ring-1 ring-black/10 focus:ring-2 focus:ring-emerald-400"
                  value={form.renewal}
                  onChange={(e) =>
                    setForm({ ...form, renewal: e.target.value })
                  }
                />
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  onClick={saveCost}
                  className={`rounded-2xl px-6 py-4 font-black transition hover:scale-[1.02] active:scale-[0.98] ${theme.button}`}
                >
                  {editingIndex !== null ? "Update Cost" : "Add Cost"}
                </button>

                {editingIndex !== null && (
                  <button
                    onClick={() => {
                      setEditingIndex(null);
                      setForm(emptyForm);
                    }}
                    className={`rounded-2xl px-6 py-4 font-black transition hover:scale-[1.02] ${theme.chip}`}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </section>

            {alerts.length > 0 && (
              <div className="mb-6 flex flex-wrap gap-3">
                {alerts.map((alert, i) => (
                  <button
                    key={i}
                    onClick={() => handleAlertClick(alert)}
                    className={`
                      px-4 py-2 rounded-full text-sm font-semibold backdrop-blur border transition-all cursor-pointer hover:scale-[1.05] hover:brightness-110 active:scale-[0.98]
                      ${
                        alert.includes("renew")
                          ? "bg-yellow-100 text-yellow-800 border-yellow-300 shadow-[0_0_10px_rgba(250,204,21,0.25)]"
                          : alert.includes("high-cost")
                          ? "bg-emerald-100 text-emerald-800 border-emerald-300 shadow-[0_0_10px_rgba(34,197,94,0.25)]"
                          : "bg-red-100 text-red-800 border-red-300 shadow-[0_0_10px_rgba(248,113,113,0.25)]"
                      }
                    `}
                  >
                    {alert}
                  </button>
                ))}
              </div>
            )}

            <section className="space-y-4">
              {filteredCosts.map((cost) => {
                const cancelled = simulatedCancelled.includes(cost.originalIndex);
                const isBiggest = cost.originalIndex === biggestCostIndex;
                const logo = getLogo(cost.name);

                return (
                  <div
                    id={`cost-${cost.originalIndex}`}
                    key={cost.originalIndex}
                    className={`rounded-[2rem] p-5 transition-all duration-300 hover:scale-[1.02]
                      ${
                        riskLevel(cost) === "high"
                          ? "ring-2 ring-red-400 shadow-[0_0_30px_rgba(248,113,113,0.6)]"
                          : riskLevel(cost) === "medium"
                          ? "ring-2 ring-amber-400 shadow-[0_0_30px_rgba(251,191,36,0.6)]"
                          : "shadow-lg"
                      }
                      ${theme.panel}
                      ${cancelled ? "opacity-50 ring-2 ring-red-400" : ""}
                    `}
                  >
                    <div className="flex flex-wrap justify-between gap-6">
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-3">
                          {logo ? (
                            <img
                              src={logo}
                              alt=""
                              className="h-8 w-8 rounded-md bg-white p-1"
                            />
                          ) : (
                            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-400/20 text-sm font-bold">
                              {cost.name.charAt(0).toUpperCase()}
                            </div>
                          )}

                          <h4 className="text-xl font-semibold tracking-tight">
                            {cost.name}
                          </h4>

                          {isBiggest && (
                            <span className="rounded-full border border-red-400/40 bg-red-500/20 px-2.5 py-0.5 text-xs font-semibold text-red-400">
                              #1 Leak
                            </span>
                          )}
                        </div>

                        <p className="money text-lg font-semibold">
                          {money(cost.price)} / {cost.frequency}
                        </p>

                        <div className="space-y-1 text-sm opacity-70">
                          <p>Category: {cost.category}</p>
                          <p>Had: {timeHeld(cost.start)}</p>
                          <p>
                            Renews:{" "}
                            {new Date(cost.renewal).toLocaleDateString()}
                          </p>
                        </div>

                        <p className="text-sm font-semibold text-red-400">
                          {renewalMessage(cost)}
                        </p>

                        <p className="text-sm font-semibold">
                          {recommendation(cost)}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            onClick={() => toggleCancel(cost.originalIndex)}
                            className={`rounded-full border px-4 py-2 text-xs font-semibold ${
                              cancelled
                                ? "border-red-400 text-red-400"
                                : "border-emerald-400 text-emerald-400"
                            }`}
                          >
                            {cancelled ? "Undo" : "Simulate"}
                          </button>

                          <button
                            onClick={() => startEdit(cost.originalIndex)}
                            className={`rounded-full px-4 py-2 text-xs font-semibold ${theme.chip}`}
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => deleteCost(cost.originalIndex)}
                            className={`rounded-full px-4 py-2 text-xs font-semibold ${theme.chip}`}
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2 text-right">
                        <p className="text-sm opacity-60">Total spent</p>

                        <p
                          className={`money text-2xl font-semibold ${theme.accent}`}
                        >
                          {money(totalSpent(cost))}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}

              {filteredCosts.length === 0 && (
                <div className={`rounded-[2rem] p-7 shadow-md ${theme.panel}`}>
                  <p className={theme.cardMuted}>
                    No costs found in this category.
                  </p>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}

function Stat({
  label,
  value,
  theme,
  green = false,
}: {
  label: string;
  value: string;
  theme: (typeof themes)[keyof typeof themes];
  green?: boolean;
}) {
  return (
    <div
      className={`rounded-[2rem] p-5 shadow-md transition hover:scale-[1.02] ${theme.panel}`}
    >
      <p className={`text-sm font-bold uppercase tracking-wide ${theme.cardMuted}`}>
        {label}
      </p>
      <p
        className={`money mt-2 text-2xl font-semibold ${
          green ? "text-emerald-400" : ""
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function InfoRow({
  label,
  value,
  theme,
}: {
  label: string;
  value: string;
  theme: (typeof themes)[keyof typeof themes];
}) {
  return (
    <div className="border-b border-slate-500/20 py-4 last:border-0">
      <p className={`text-sm font-bold uppercase tracking-wide ${theme.cardMuted}`}>
        {label}
      </p>
      <p className={`money mt-1 text-xl font-semibold ${theme.accent}`}>
        {value}
      </p>
    </div>
  );
}