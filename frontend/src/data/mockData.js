function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function daysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return toDateKey(date);
}

export const currentUser = {
  id: "member-001",
  name: "Aung Aung",
  email: "aung@example.com",
  initials: "A",
  role: "Room A · အိမ်ရှင်",
};

export const members = [
  {
    id: currentUser.id,
    name: currentUser.name,
    initials: currentUser.initials,
    role: currentUser.role,
    expenses: [
      { id: "expense-001", title: "ဆန် + ဆီ + ဆား", category: "Food", amount: 15000, date: daysAgo(0) },
      { id: "expense-002", title: "မီးသီး ၂ လုံး", category: "Utility", amount: 4000, date: daysAgo(0) },
    ],
  },
  {
    id: "member-002",
    name: "Su Su",
    initials: "S",
    role: "Room B",
    expenses: [
      { id: "expense-003", title: "ဟင်းသီးဟင်းရွက်", category: "Food", amount: 8000, date: daysAgo(0) },
      { id: "expense-004", title: "သန့်ရှင်းရေးပစ္စည်း", category: "Cleaning", amount: 3500, date: daysAgo(1) },
    ],
  },
  {
    id: "member-003",
    name: "Kyaw Kyaw",
    initials: "K",
    role: "Room C",
    expenses: [
      { id: "expense-005", title: "Internet Bill", category: "Utility", amount: 20000, date: daysAgo(0) },
    ],
  },
];
