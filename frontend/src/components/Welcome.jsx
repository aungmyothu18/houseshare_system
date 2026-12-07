export default function Welcome({ name, date = new Date(), onAddExpense }) {
  const formattedDate = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);

  return (
    <section className="dashboard-welcome">
      <div>
        <h1>မင်္ဂလာပါ၊ <span>{name}</span> 👋</h1>
        <p>{formattedDate}</p>
      </div>
      <button
        type="button"
        className="new-expense-button"
        aria-label="စာရင်းအသစ်ထည့်ရန်"
        onClick={onAddExpense}
      >
        <span aria-hidden="true">＋</span>
        စာရင်းအသစ်ထည့်ရန်
      </button>
    </section>
  );
}
