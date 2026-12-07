import { useState } from "react";

function localDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatAmount(amount) {
  return Math.round(amount).toLocaleString("en-US");
}

function formatRange(from, to) {
  return `${from || "—"} → ${to || "—"}`;
}

function formatDateTime(value) {
  return new Intl.DateTimeFormat(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function getExpenseDate(expense) {
  return (expense.date ?? "").slice(0, 10);
}

function getInitialRange(members, today) {
  const dates = members
    .flatMap((member) => member.expenses ?? [])
    .filter((expense) => !expense.settled)
    .map(getExpenseDate)
    .filter(Boolean)
    .sort();
  return { from: dates[0] ?? today, to: today };
}

function SettlementCard({ settlement, onClick }) {
  return (
    <li>
      <button type="button" className="settle-card" onClick={onClick}>
        <span className="settle-card-header">
          <span className="settle-card-range">📅 {formatRange(settlement.rangeFrom, settlement.rangeTo)}</span>
          <span className="settle-card-amount">{formatAmount(settlement.amount)} MMK</span>
        </span>
        <span className="settle-card-people">
          <span><small>ထုတ်သူ</small><i>{settlement.settler.charAt(0).toUpperCase()}</i>{settlement.settler}</span>
          <span><small>လက်ခံ</small><i className="receiver-avatar">{settlement.receiver.charAt(0).toUpperCase()}</i>{settlement.receiver}</span>
        </span>
        <span className="settle-card-meta">
          <span>🕒 {formatDateTime(settlement.timestamp)}</span>
          <span>👥 {settlement.transactions.length} ဦး</span>
        </span>
      </button>
    </li>
  );
}

export default function SettlementPage({ members, settlements, onSettle, onClearHistory }) {
  const today = localDateKey(new Date());
  const [rangeMode, setRangeMode] = useState("custom");
  const [dateRange, setDateRange] = useState(() => getInitialRange(members, today));
  const [settlerId, setSettlerId] = useState(members[0]?.id ?? "");
  const [receiverMode, setReceiverMode] = useState("auto");
  const [manualReceiverId, setManualReceiverId] = useState("");
  const [dialog, setDialog] = useState("");
  const [selectedSettlement, setSelectedSettlement] = useState(null);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState("");
  const [historyFilter, setHistoryFilter] = useState("all");
  const [historyMonth, setHistoryMonth] = useState("all");
  const [historyDates, setHistoryDates] = useState({ from: "", to: today });

  const range = rangeMode === "all" ? getInitialRange(members, today) : dateRange;
  const filteredMembers = members.map((member) => ({
    ...member,
    expenses: (member.expenses ?? []).filter((expense) => {
      if (expense.settled) return false;
      const date = getExpenseDate(expense);
      return date && date >= (range.from || "0000-00-00") && date <= (range.to || today);
    }),
  }));
  const totalSpent = filteredMembers.reduce(
    (sum, member) => sum + member.expenses.reduce((memberSum, expense) => memberSum + expense.amount, 0),
    0,
  );
  const share = members.length ? totalSpent / members.length : 0;
  const getSpent = (member) =>
    member.expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const automaticReceiver = [...filteredMembers].sort((first, second) => getSpent(second) - getSpent(first))[0];
  const receiverId = receiverMode === "auto"
    ? automaticReceiver?.id ?? ""
    : manualReceiverId;
  const settler = members.find((member) => member.id === settlerId);
  const receiver = members.find((member) => member.id === receiverId);
  const suggestedAmount = Math.max(
    0,
    getSpent(filteredMembers.find((member) => member.id === receiverId) ?? { expenses: [] }) - share,
  );
  const hasExpenses = totalSpent > 0;

  const historyMonths = [...new Set(
    settlements.map((settlement) => settlement.timestamp.slice(0, 7)),
  )].sort().reverse();
  const filteredHistory = settlements.filter((settlement) => {
    const date = settlement.timestamp.slice(0, 10);
    if (historyFilter === "month" && historyMonth !== "all") {
      return settlement.timestamp.slice(0, 7) === historyMonth;
    }
    if (historyFilter === "date") {
      return (!historyDates.from || date >= historyDates.from)
        && (!historyDates.to || date <= historyDates.to);
    }
    return true;
  });

  function updateDateRange(field, value) {
    setDateRange((current) => ({ ...current, [field]: value }));
  }

  function openConfirmation() {
    setFormError("");
    setAmount(String(Math.round(suggestedAmount)));
    setNote("");
    setDialog("confirm");
  }

  function confirmSettlement(event) {
    event.preventDefault();
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setFormError("ငွေပမာဏကို မှန်ကန်စွာ ထည့်ပါ။");
      return;
    }
    if (!settler || !receiver || !hasExpenses) {
      setFormError("ရှင်းလင်းရန် စာရင်း သို့မဟုတ် အဖွဲ့ဝင် မရှိပါ။");
      return;
    }

    const transactions = filteredMembers.flatMap((member) => {
      const difference = getSpent(member) - share;
      if (Math.abs(difference) < 1) return [];
      return [{
        memberName: member.name,
        role: member.role,
        direction: member.id === receiver.id ? "in" : "out",
        amount: Math.round(Math.abs(difference)),
        status: member.id === receiver.id ? "received" : "paid",
      }];
    });
    const record = {
      id: Date.now(),
      settler: settler.name,
      receiver: receiver.name,
      amount: numericAmount,
      note: note.trim(),
      rangeFrom: range.from,
      rangeTo: range.to,
      timestamp: new Date().toISOString(),
      transactions,
      settledExpenseIds: filteredMembers.flatMap((member) =>
        member.expenses.map((expense) => expense.id),
      ),
    };

    onSettle(record);
    setSelectedSettlement(record);
    setDialog("slip");
  }

  function openSettlement(settlement) {
    setSelectedSettlement(settlement);
    setDialog("detail");
  }

  function clearHistory() {
    if (settlements.length && window.confirm("မှတ်တမ်းအားလုံးကို ရှင်းမှာသေချာပါသလား?")) {
      onClearHistory();
    }
  }

  return (
    <main className="settlement-page">
      <div className="settlement-heading">
        <div>
          <h1>🧾 စာရင်းရှင်းတမ်း (Settlement)</h1>
          <p>အိမ်ရဲ့ အသုံးစရိတ်များကို ရှင်းလင်းပါ</p>
        </div>
      </div>

      <div className="settlement-grid">
        <div className="settlement-column">
          <section className="settlement-panel">
            <h2>📅 ရက်အပိုင်းအခြား</h2>
            <div className="settlement-toggle" role="group" aria-label="Settlement date range">
              <button
                type="button"
                className={rangeMode === "all" ? "selected" : ""}
                aria-pressed={rangeMode === "all"}
                onClick={() => setRangeMode("all")}
              >
                📚 Today အထိ
              </button>
              <button
                type="button"
                className={rangeMode === "custom" ? "selected" : ""}
                aria-pressed={rangeMode === "custom"}
                onClick={() => setRangeMode("custom")}
              >
                🗓️ Custom Range
              </button>
            </div>
            {rangeMode === "custom" && (
              <div className="settlement-date-row">
                <label>မှ (Start)<input type="date" value={dateRange.from} onChange={(event) => updateDateRange("from", event.target.value)} /></label>
                <label>သည် (End)<input type="date" value={dateRange.to} onChange={(event) => updateDateRange("to", event.target.value)} /></label>
              </div>
            )}
            <p className="settlement-filter-info">📌 Start: <b>{range.from || "—"}</b> → End: <b>{range.to || today}</b></p>
          </section>

          <section className="settlement-panel">
            <h2>👤 စာရင်းထုတ်သူ</h2>
            <label className="settlement-label" htmlFor="settler-select">Settler Name</label>
            <select id="settler-select" value={settlerId} onChange={(event) => setSettlerId(event.target.value)}>
              {members.map((member) => <option key={member.id} value={member.id}>{member.name} — {member.role}</option>)}
            </select>
          </section>

          <section className="settlement-panel">
            <h2>💰 ငွေလက်ခံသူ</h2>
            <div className="settlement-toggle" role="group" aria-label="Receiver selection mode">
              <button
                type="button"
                className={receiverMode === "auto" ? "selected" : ""}
                aria-pressed={receiverMode === "auto"}
                onClick={() => setReceiverMode("auto")}
              >
                🤖 အလိုအလျောက်
              </button>
              <button
                type="button"
                className={receiverMode === "manual" ? "selected" : ""}
                aria-pressed={receiverMode === "manual"}
                onClick={() => setReceiverMode("manual")}
              >
                ✋ ကိုယ်တိုင်ရွေး
              </button>
            </div>
            {receiverMode === "auto" ? (
              <div className="settlement-auto">
                <strong>{automaticReceiver?.name ?? "—"}</strong>
                <span>
                  {hasExpenses
                    ? `ဒီသူက အများဆုံး ${formatAmount(getSpent(automaticReceiver))} MMK စိုက်ထားပါတယ်။`
                    : "ရွေးထားတဲ့ range မှာ စာရင်း မရှိပါ။"}
                </span>
              </div>
            ) : (
              <>
                <label className="settlement-label" htmlFor="receiver-select">ငွေလက်ခံသူ</label>
                <select id="receiver-select" value={manualReceiverId} onChange={(event) => setManualReceiverId(event.target.value)}>
                  <option value="">-- ရွေးပါ --</option>
                  {members.map((member) => <option key={member.id} value={member.id}>{member.name} — {member.role}</option>)}
                </select>
              </>
            )}
          </section>
        </div>

        <div className="settlement-column">
          <section className="settlement-panel">
            <h2>📊 Balance တွက်ချက်မှု</h2>
            <div className="settlement-summary">
              <span>စုစုပေါင်း: <b>{formatAmount(totalSpent)} MMK</b></span>
              <span>share: <b>{formatAmount(share)} MMK</b></span>
            </div>
            <div className="settlement-table-wrap">
              <table className="settlement-table">
                <thead><tr><th>အမည်</th><th>စိုက်ထားငွေ</th><th>အခြေအနေ</th></tr></thead>
                <tbody>
                  {filteredMembers.map((member) => {
                    const spent = getSpent(member);
                    const difference = spent - share;
                    const isReceiver = member.id === receiverId;
                    return (
                      <tr key={member.id} className={isReceiver ? "settlement-receiver-row" : ""}>
                        <td>
                          <strong className="settlement-member-name">
                            {member.name}
                            {member.id === settlerId && <span className="settlement-tag">Settler</span>}
                            {isReceiver && <span className="settlement-tag receiver-tag">Receiver</span>}
                          </strong>
                          <small>{member.role} · {member.expenses.length} ခု</small>
                        </td>
                        <td>{formatAmount(spent)}</td>
                        <td className={difference > 0 ? "amount-positive" : difference < 0 ? "amount-negative" : "amount-neutral"}>
                          {difference > 0 ? "+" : ""}{formatAmount(difference)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="settlement-hint">+ = ပြန်ရမည် / − = ပေးရမည်</p>
            <button type="button" className="settlement-submit" disabled={!hasExpenses || !receiver} onClick={openConfirmation}>
              🧾 စာရင်းရှင်းမည်
            </button>
          </section>

          <section className="settlement-panel">
            <div className="settlement-section-heading">
              <h2>📜 ရှင်းပြီးသား မှတ်တမ်း</h2>
              <button type="button" className="settlement-text-button" onClick={() => setDialog("history")}>အားလုံးကြည့် →</button>
            </div>
            {settlements.length ? (
              <ul className="settlement-list">
                {settlements.slice(0, 4).map((settlement) => (
                  <SettlementCard key={settlement.id} settlement={settlement} onClick={() => openSettlement(settlement)} />
                ))}
              </ul>
            ) : (
              <p className="settlement-empty"><span>📭</span>စာရင်းရှင်းတာ မရှိသေးပါ။</p>
            )}
          </section>
        </div>
      </div>

      {dialog === "confirm" && (
        <div className="settlement-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setDialog("")}>
          <section className="settlement-dialog settlement-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
            <button type="button" className="settlement-close" aria-label="Close" onClick={() => setDialog("")}>×</button>
            <h2 id="confirm-title">🧾 စာရင်းရှင်းမည်</h2>
            <p className="settlement-hint">ဒီ settlement ကို အတည်ပြုပါ</p>
            <div className="settlement-detail-row"><span>စာရင်းထုတ်သူ</span><b>{settler?.name ?? "—"}</b></div>
            <div className="settlement-detail-row"><span>ငွေလက်ခံသူ</span><b>{receiver?.name ?? "—"}</b></div>
            <div className="settlement-detail-row"><span>ရက်အပိုင်းအခြား</span><b>{formatRange(range.from, range.to)}</b></div>
            <form onSubmit={confirmSettlement}>
              <label className="settlement-label" htmlFor="settlement-amount">ပေးချေမည့်ငွေ (MMK)</label>
              <input id="settlement-amount" type="number" min="1" step="1" value={amount} onChange={(event) => setAmount(event.target.value)} required />
              <p className="settlement-hint">💡 အကြံပြုချက်: <b>{formatAmount(suggestedAmount)} MMK</b>{" "}
                <button type="button" className="settlement-text-button" onClick={() => setAmount(String(Math.round(suggestedAmount)))}>သုံးမည်</button>
              </p>
              <label className="settlement-label" htmlFor="settlement-note">မှတ်ချက် (optional)</label>
              <textarea id="settlement-note" rows="2" value={note} onChange={(event) => setNote(event.target.value)} placeholder="ဥပမာ - ဒီလရဲ့ မီတာခ ပါဝင်သည်" />
              {formError && <p className="settlement-error" role="alert">{formError}</p>}
              <button className="settlement-submit" type="submit">✅ အတည်ပြုမည်</button>
            </form>
          </section>
        </div>
      )}

      {dialog === "history" && (
        <div className="settlement-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setDialog("")}>
          <section className="settlement-dialog" role="dialog" aria-modal="true" aria-labelledby="history-title">
            <button type="button" className="settlement-close" aria-label="Close" onClick={() => setDialog("")}>×</button>
            <h2 id="history-title">📜 ရှင်းပြီးသား မှတ်တမ်း</h2>
            <p className="settlement-hint">settlement တစ်ခုကို နှိပ်ပြီး အသေးစိတ်ကြည့်နိုင်ပါတယ်။</p>
            <div className="settlement-toggle" role="group" aria-label="Filter settlement history">
              {[
                ["all", "📚 အားလုံး"],
                ["month", "📅 လအလိုက်"],
                ["date", "🗓️ Date Range"],
              ].map(([filter, label]) => (
                <button key={filter} type="button" className={historyFilter === filter ? "selected" : ""} aria-pressed={historyFilter === filter} onClick={() => setHistoryFilter(filter)}>{label}</button>
              ))}
            </div>
            {historyFilter === "month" && (
              <select value={historyMonth} onChange={(event) => setHistoryMonth(event.target.value)}>
                <option value="all">📚 လအားလုံး</option>
                {historyMonths.map((month) => <option key={month} value={month}>{month}</option>)}
              </select>
            )}
            {historyFilter === "date" && (
              <div className="settlement-date-row">
                <label>မှ<input type="date" value={historyDates.from} onChange={(event) => setHistoryDates((current) => ({ ...current, from: event.target.value }))} /></label>
                <label>သည်<input type="date" value={historyDates.to} onChange={(event) => setHistoryDates((current) => ({ ...current, to: event.target.value }))} /></label>
              </div>
            )}
            {filteredHistory.length ? (
              <ul className="settlement-list">
                {filteredHistory.map((settlement) => (
                  <SettlementCard key={settlement.id} settlement={settlement} onClick={() => openSettlement(settlement)} />
                ))}
              </ul>
            ) : (
              <p className="settlement-empty"><span>📭</span>မှတ်တမ်း မရှိသေးပါ။</p>
            )}
            <button type="button" className="settlement-clear-button" onClick={clearHistory}>🗑️ မှတ်တမ်းအားလုံး ရှင်းမည်</button>
          </section>
        </div>
      )}

      {dialog === "detail" && selectedSettlement && (
        <div className="settlement-backdrop">
          <section className="settlement-dialog" role="dialog" aria-modal="true" aria-labelledby="detail-title">
            <button type="button" className="settlement-close" aria-label="Close" onClick={() => setDialog("")}>×</button>
            <button type="button" className="settlement-back-button" onClick={() => setDialog("history")}>← မှတ်တမ်းသို့ ပြန်</button>
            <div className="settlement-detail-header">
              <p>SETTLEMENT #{String(selectedSettlement.id).slice(-6)}</p>
              <strong id="detail-title">{formatAmount(selectedSettlement.amount)} MMK</strong>
              <div><span>စာရင်းထုတ်သူ<strong>{selectedSettlement.settler}</strong></span><span>ငွေလက်ခံသူ<strong>{selectedSettlement.receiver}</strong></span><span>ရက်အပိုင်းအခြား<strong>{formatRange(selectedSettlement.rangeFrom, selectedSettlement.rangeTo)}</strong></span><span>ရှင်းသည့်ရက်<strong>{formatDateTime(selectedSettlement.timestamp)}</strong></span></div>
            </div>
            {selectedSettlement.note && <p className="settlement-note">📝 {selectedSettlement.note}</p>}
            <h3>💸 လွှဲငွေ Transaction စာရင်း</h3>
            <div className="settlement-table-wrap">
              <table className="settlement-table">
                <thead><tr><th>အမည်</th><th>အခြေအနေ</th><th>ငွေ</th></tr></thead>
                <tbody>
                  {selectedSettlement.transactions.map((transaction) => (
                    <tr key={transaction.memberName}>
                      <td><strong>{transaction.memberName}</strong><small>{transaction.role}</small></td>
                      <td>{transaction.status === "received" ? "လက်ခံပြီး" : "လွှဲပြီး"}</td>
                      <td className={transaction.direction === "in" ? "amount-positive" : ""}>{transaction.direction === "in" ? "+" : "−"}{formatAmount(transaction.amount)} MMK</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="settlement-dialog-actions">
              <button type="button" onClick={() => setDialog("slip")}>🧾 Slip ကြည့်</button>
              <button type="button" onClick={() => setDialog("history")}>← မှတ်တမ်းသို့ ပြန်</button>
            </div>
          </section>
        </div>
      )}

      {dialog === "slip" && selectedSettlement && (
        <div className="settlement-backdrop">
          <section className="settlement-dialog settlement-slip" role="dialog" aria-modal="true" aria-labelledby="slip-title">
            <button type="button" className="settlement-close no-print" aria-label="Close" onClick={() => setDialog("")}>×</button>
            <header><span>🏠</span><h2 id="slip-title">House Sharing</h2><p>#{String(selectedSettlement.id).slice(-6)}</p></header>
            <div className="settlement-detail-row"><span>ရှင်းသည့်ရက်</span><b>{formatDateTime(selectedSettlement.timestamp)}</b></div>
            <div className="settlement-detail-row"><span>ပေးချေငွေ</span><b>{formatAmount(selectedSettlement.amount)} MMK</b></div>
            <div className="settlement-detail-row"><span>ရက်အပိုင်းအခြား</span><b>{formatRange(selectedSettlement.rangeFrom, selectedSettlement.rangeTo)}</b></div>
            <div className="settlement-detail-row"><span>ထုတ်သူ</span><b>{selectedSettlement.settler}</b></div>
            <div className="settlement-detail-row"><span>လက်ခံ</span><b>{selectedSettlement.receiver}</b></div>
            {selectedSettlement.note && <p className="settlement-note">📝 {selectedSettlement.note}</p>}
            <div className="settlement-dialog-actions no-print">
              <button type="button" onClick={() => window.print()}>🖨️ Print / Save Slip</button>
              <button type="button" onClick={() => setDialog("")}>ပိတ်</button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
