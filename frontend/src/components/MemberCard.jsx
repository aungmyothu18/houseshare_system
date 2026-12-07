import { useLayoutEffect, useRef, useState } from "react";

function formatAmount(amount) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(amount);
}

function formatDate(dateKey) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${dateKey}T12:00:00`));
}

export default function MemberCard({ member, avatarIndex = 0 }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const contentRef = useRef(null);
  const expenses = member.expenses ?? [];
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);

  useLayoutEffect(() => {
    const content = contentRef.current;
    if (!content) return undefined;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      content.style.maxHeight = isExpanded ? `${content.scrollHeight}px` : "0px";
      return undefined;
    }

    if (isExpanded) {
      content.style.maxHeight = `${content.scrollHeight}px`;
      return undefined;
    }

    if (content.style.maxHeight !== "none" && content.style.maxHeight !== "") {
      content.style.maxHeight = "0px";
      return undefined;
    }

    content.style.maxHeight = `${content.scrollHeight}px`;
    const animationFrame = window.requestAnimationFrame(() => {
      content.style.maxHeight = "0px";
    });

    return () => window.cancelAnimationFrame(animationFrame);
  }, [isExpanded, expenses.length]);

  function handleTransitionEnd(event) {
    if (event.target !== contentRef.current || event.propertyName !== "max-height") return;
    contentRef.current.style.maxHeight = isExpanded ? "none" : "0px";
  }

  return (
    <article className={`member-card${isExpanded ? " member-card-open" : ""}`}>
      <button
        type="button"
        aria-expanded={isExpanded}
        aria-controls={`member-expenses-${member.id}`}
        onClick={() => setIsExpanded((expanded) => !expanded)}
        className="member-header"
      >
        <span className="member-info">
          <span className={`member-avatar avatar-variant-${avatarIndex % 3}`}>
            {member.initials}
          </span>
          <span className="member-meta">
            <span className="member-name">{member.name}</span>
            <span className="member-role">{member.role}</span>
          </span>
        </span>
        <span className="member-right">
          <span className="member-amount">
            <span className="member-total">{formatAmount(total)} MMK</span>
            <span className="member-expense-count">{expenses.length} ခု</span>
          </span>
          <span className="member-chevron" aria-hidden="true">▼</span>
        </span>
      </button>

      <div
        id={`member-expenses-${member.id}`}
        ref={contentRef}
        aria-hidden={!isExpanded}
        onTransitionEnd={handleTransitionEnd}
        className="member-detail"
        style={{ maxHeight: 0 }}
      >
        <div className="member-detail-inner">
          <div className="member-table-scroll">
            <table className="member-expense-table">
              <thead>
                <tr>
                  <th scope="col">ပစ္စည်း</th>
                  <th scope="col">အမျိုးအစား</th>
                  <th scope="col" className="amount-cell">ငွေ</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((expense) => (
                  <tr key={expense.id}>
                    <td>
                      <span className="detail-item-name">{expense.title}</span>
                      <time className="detail-item-date" dateTime={expense.date}>
                        {formatDate(expense.date)}
                      </time>
                    </td>
                    <td><span className="expense-category">{expense.category}</span></td>
                    <td className="detail-item-amount">{formatAmount(expense.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="member-detail-footer">
            <span>{member.name} ရဲ့ စုစုပေါင်း</span>
            <strong>{formatAmount(total)} MMK</strong>
          </div>
        </div>
      </div>
    </article>
  );
}
