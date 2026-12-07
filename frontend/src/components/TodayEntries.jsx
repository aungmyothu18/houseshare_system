function getLocalDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatAmount(amount) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(amount);
}

const categoryIcons = {
  Food: "🍚",
  Utility: "💡",
  Cleaning: "🧹",
  Transport: "🚌",
};

export default function TodayEntries({ members, date = new Date() }) {
  const todayKey = getLocalDateKey(date);
  const entries = members.flatMap((member) =>
    (member.expenses ?? [])
      .filter((expense) => expense.date === todayKey)
      .map((expense) => ({ ...expense, memberName: member.name })),
  );

  return (
    <section aria-labelledby="today-entries-title">
      <div className="section-title">
        <h2 id="today-entries-title">ယနေ့ ထည့်ထားတဲ့စာရင်း</h2>
        <span className="section-badge">{entries.length} ခု</span>
      </div>

      <div className="today-entries">
        <div className="today-entries-header">
          <h3 className="today-entries-heading">
            <span aria-hidden="true">📝</span>
            ယနေ့စာရင်းများ
          </h3>
          <span className="today-count">{entries.length}</span>
        </div>

        {entries.length > 0 ? (
          <ul className="today-list">
            {entries.map((entry) => (
              <li key={entry.id} className="today-item">
                <span className="today-item-icon" aria-hidden="true">
                  {categoryIcons[entry.category] ?? "📦"}
                </span>
                <span className="today-item-body">
                  <span className="today-item-name">{entry.title}</span>
                  <span className="today-item-meta">
                    <span className="expense-owner">{entry.memberName}</span>
                    <span>{entry.category}</span>
                  </span>
                </span>
                <span className="today-item-amount">{formatAmount(entry.amount)} MMK</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="today-empty">
            <span className="empty-emoji" aria-hidden="true">🗒️</span>
            ယနေ့အတွက် စာရင်းထည့်ထားတာ မရှိသေးပါ။
          </p>
        )}
      </div>
    </section>
  );
}
