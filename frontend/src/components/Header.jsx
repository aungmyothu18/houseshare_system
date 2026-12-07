import { useEffect, useRef, useState } from "react";

const READ_NOTIFICATIONS_PREFIX = "housesystem.notifications.read.";
const MAX_NOTIFICATIONS = 5;

function getStoredReadIds(storageKey) {
  try {
    const storedValue = window.localStorage.getItem(storageKey);
    const parsedValue = storedValue ? JSON.parse(storedValue) : [];
    return Array.isArray(parsedValue) ? parsedValue.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function getNotificationDate(dateKey, todayKey) {
  if (dateKey === todayKey) return "ယနေ့";

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = [
    yesterday.getFullYear(),
    String(yesterday.getMonth() + 1).padStart(2, "0"),
    String(yesterday.getDate()).padStart(2, "0"),
  ].join("-");

  if (dateKey === yesterdayKey) return "မနေ့က";
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" })
    .format(new Date(`${dateKey}T12:00:00`));
}

function getLocalDateKey(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function formatAmount(amount) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(amount);
}

export default function Header({
  user,
  members = [],
  onSignOut,
  activePage = "home",
  onNavigate = () => {},
}) {
  const notificationRef = useRef(null);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const storageKey = `${READ_NOTIFICATIONS_PREFIX}${user.name.toLocaleLowerCase()}`;
  const [readIds, setReadIds] = useState(() => getStoredReadIds(storageKey));
  const [storageMessage, setStorageMessage] = useState("");

  const todayKey = getLocalDateKey(new Date());
  const notifications = members
    .flatMap((member) =>
      (member.expenses ?? []).map((expense) => ({
        ...expense,
        memberName: member.name,
      })),
    )
    .sort((first, second) => {
      const dateOrder = (second.date ?? "").localeCompare(first.date ?? "");
      if (dateOrder !== 0) return dateOrder;

      return (second.createdAt ?? "").localeCompare(first.createdAt ?? "");
    })
    .slice(0, MAX_NOTIFICATIONS);
  const unreadCount = notifications.filter((item) => !readIds.includes(item.id)).length;

  useEffect(() => {
    setReadIds(getStoredReadIds(storageKey));
  }, [storageKey]);

  useEffect(() => {
    function handlePointerDown(event) {
      if (!notificationRef.current?.contains(event.target)) {
        setIsNotificationsOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") setIsNotificationsOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function saveReadIds(nextReadIds) {
    setReadIds(nextReadIds);
    setStorageMessage("");

    try {
      window.localStorage.setItem(storageKey, JSON.stringify(nextReadIds));
    } catch {
      setStorageMessage("ဖတ်ပြီးအခြေအနေကို ဒီစက်မှာ သိမ်းဆည်း၍မရပါ။");
    }
  }

  function markAsRead(notificationId) {
    if (readIds.includes(notificationId)) return;
    saveReadIds([...readIds, notificationId]);
  }

  function markAllAsRead() {
    saveReadIds([...new Set([...readIds, ...notifications.map((item) => item.id)])]);
  }

  return (
    <header className="dashboard-header">
      <button
        type="button"
        className="dashboard-brand"
        aria-label="House Sharing home"
        onClick={() => onNavigate("home")}
      >
        <span className="dashboard-logo" aria-hidden="true">⌂</span>
        <span>House Sharing</span>
      </button>

      <nav className="dashboard-nav" aria-label="Main navigation">
        <button
          type="button"
          className={`dashboard-nav-link${activePage === "home" ? " active" : ""}`}
          aria-current={activePage === "home" ? "page" : undefined}
          onClick={() => onNavigate("home")}
        >
          <span aria-hidden="true">⌂</span> Home
        </button>
        <button
          type="button"
          className={`dashboard-nav-link${activePage === "settlement" ? " active" : ""}`}
          aria-current={activePage === "settlement" ? "page" : undefined}
          onClick={() => onNavigate("settlement")}
        >
          <span aria-hidden="true">🧾</span> Settlement
        </button>
      </nav>

      <div className="dashboard-user">
        <span className="dashboard-username">{user.name}</span>
        <span className="dashboard-avatar" aria-label={`${user.name}'s profile`}>
          {user.initials}
        </span>
        <div className="notification-control" ref={notificationRef}>
          <button
            type="button"
            className="notification-button"
            aria-label={`Notifications, ${unreadCount} unread`}
            aria-expanded={isNotificationsOpen}
            aria-controls="notification-panel"
            onClick={() => setIsNotificationsOpen((open) => !open)}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
              <path d="M10 21h4" />
            </svg>
            {unreadCount > 0 && (
              <span className="notification-count" aria-hidden="true">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {isNotificationsOpen && (
            <section
              id="notification-panel"
              className="notification-panel"
              aria-label="Notifications"
            >
              <div className="notification-panel-header">
                <div>
                  <h2>အသိပေးချက်များ</h2>
                  <p>{unreadCount ? `${unreadCount} ခု မဖတ်ရသေးပါ` : "အားလုံး ဖတ်ပြီးပါပြီ"}</p>
                </div>
                {unreadCount > 0 && (
                  <button type="button" className="mark-all-read" onClick={markAllAsRead}>
                    အားလုံးဖတ်ပြီး
                  </button>
                )}
              </div>

              {notifications.length > 0 ? (
                <ul className="notification-list">
                  {notifications.map((item) => {
                    const isRead = readIds.includes(item.id);

                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          className={`notification-item${isRead ? " notification-read" : ""}`}
                          onClick={() => markAsRead(item.id)}
                        >
                          <span className="notification-dot" aria-hidden="true" />
                          <span className="notification-copy">
                            <span className="notification-title">{item.memberName} မှ စာရင်းအသစ်</span>
                            <span className="notification-description">
                              {item.title} · {formatAmount(item.amount)} MMK
                            </span>
                            <time className="notification-time" dateTime={item.date}>
                              {getNotificationDate(item.date, todayKey)}
                            </time>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="notification-empty">လောလောဆယ် အသိပေးချက် မရှိသေးပါ။</p>
              )}
              {storageMessage && <p className="notification-storage-message" role="status">{storageMessage}</p>}
            </section>
          )}
        </div>
        <button type="button" className="logout-button" onClick={onSignOut}>
          Logout
        </button>
      </div>
    </header>
  );
}
