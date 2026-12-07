function getLocalDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatAmount(amount) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(amount);
}

export default function StatCards({ members, currentUserId, date = new Date() }) {
  const todayKey = getLocalDateKey(date);
  const expenses = members.flatMap((member) =>
    (member.expenses ?? []).map((expense) => ({
      ...expense,
      memberId: member.id,
    })),
  );
  const todayExpenses = expenses.filter((expense) => expense.date === todayKey);
  const todayTotal = todayExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const todayPaid = todayExpenses
    .filter((expense) => expense.memberId === currentUserId)
    .reduce((sum, expense) => sum + expense.amount, 0);

  const stats = [
    {
      label: "ယနေ့အသုံးစရိတ်",
      icon: "📅",
      value: todayTotal,
      sub: `ယနေ့ စာရင်း ${todayExpenses.length} ခု`,
    },
    {
      label: "စုစုပေါင်းအသုံးစရိတ်",
      icon: "💰",
      value: total,
      sub: `စာရင်း ${expenses.length} ခု`,
    },
    {
      label: "ယနေ့ စိုက်ထားတဲ့ငွေ",
      icon: "🧾",
      value: todayPaid,
      sub: "ကျွန်တော်/ကျွန်မ စိုက်ထားသည်",
      highlight: true,
    },
  ];

  return (
    <section className="dashboard-stats" aria-label="အိမ်သုံးစရိတ် အနှစ်ချုပ်">
      {stats.map((stat) => (
        <article
          key={stat.label}
          className={`stat-card${stat.highlight ? " stat-card-highlight" : ""}`}
        >
          <p className="stat-label">
            <span className="stat-icon" aria-hidden="true">{stat.icon}</span>
            {stat.label}
          </p>
          <p className="stat-value">
            {formatAmount(stat.value)} <small>MMK</small>
          </p>
          <p className="stat-sub">{stat.sub}</p>
        </article>
      ))}
    </section>
  );
}
