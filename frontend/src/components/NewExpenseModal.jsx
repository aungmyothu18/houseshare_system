import { useEffect, useRef, useState } from "react";

function getLocalDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

const CATEGORIES = ["Food", "Utility", "Cleaning", "Transport", "Other"];

export default function NewExpenseModal({ members, currentUserId, onClose, onSubmit }) {
  const [form, setForm] = useState({
    title: "",
    category: CATEGORIES[0],
    amount: "",
    date: getLocalDateKey(new Date()),
    memberId: currentUserId,
  });
  const titleRef = useRef(null);
  const modalRef = useRef(null);

  useEffect(() => {
    const previousFocus = document.activeElement;
    titleRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab") return;
      const focusableElements = modalRef.current?.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusableElements?.length) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus();
      }
    };
  }, [onClose]);

  function handleSubmit(event) {
    event.preventDefault();
    const amount = Number(form.amount);

    if (!form.title.trim() || !Number.isFinite(amount) || amount <= 0) return;

    onSubmit({
      title: form.title.trim(),
      category: form.category,
      amount,
      date: form.date,
      memberId: form.memberId,
    });
  }

  return (
    <div
      className="expense-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={modalRef}
        className="expense-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-expense-title"
      >
        <div className="expense-modal-heading">
          <div>
            <p className="expense-modal-kicker">အိမ်သုံးစာရင်း</p>
            <h2 id="new-expense-title">စာရင်းအသစ်ထည့်ရန်</h2>
          </div>
          <button
            type="button"
            className="expense-modal-close"
            aria-label="Close form"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <form className="expense-form" onSubmit={handleSubmit}>
          <label htmlFor="expense-title">ပစ္စည်း / အသုံးစရိတ်အမည်</label>
          <input
            ref={titleRef}
            id="expense-title"
            name="title"
            type="text"
            maxLength={100}
            placeholder="ဥပမာ - ဈေးဝယ်ခြင်း"
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            required
          />

          <div className="expense-form-row">
            <div>
              <label htmlFor="expense-category">အမျိုးအစား</label>
              <select
                id="expense-category"
                name="category"
                value={form.category}
                onChange={(event) => setForm({ ...form, category: event.target.value })}
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="expense-amount">ပမာဏ (MMK)</label>
              <input
                id="expense-amount"
                name="amount"
                type="number"
                min="1"
                max="1000000000"
                step="1"
                inputMode="numeric"
                placeholder="0"
                value={form.amount}
                onChange={(event) => setForm({ ...form, amount: event.target.value })}
                required
              />
            </div>
          </div>

          <div className="expense-form-row">
            <div>
              <label htmlFor="expense-date">ရက်စွဲ</label>
              <input
                id="expense-date"
                name="date"
                type="date"
                value={form.date}
                onChange={(event) => setForm({ ...form, date: event.target.value })}
                required
              />
            </div>
            <div>
              <label htmlFor="expense-member">စိုက်ထားသူ</label>
              <select
                id="expense-member"
                name="memberId"
                value={form.memberId}
                onChange={(event) => setForm({ ...form, memberId: event.target.value })}
                required
              >
                {members.map((member) => (
                  <option key={member.id} value={member.id}>{member.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="expense-form-actions">
            <button type="button" className="expense-cancel-button" onClick={onClose}>
              မလုပ်တော့ပါ
            </button>
            <button type="submit" className="expense-submit-button">
              စာရင်းသိမ်းမည်
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
