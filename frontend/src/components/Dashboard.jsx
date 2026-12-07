import { useCallback, useState } from "react";
import { currentUser, members } from "../data/mockData.js";
import Header from "./Header.jsx";
import MemberList from "./MemberList.jsx";
import NewExpenseModal from "./NewExpenseModal.jsx";
import SettlementPage from "./SettlementPage.jsx";
import StatCards from "./StatCards.jsx";
import TodayEntries from "./TodayEntries.jsx";
import Welcome from "./Welcome.jsx";

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default function Dashboard({ username, onSignOut }) {
  const [dashboardMembers, setDashboardMembers] = useState(() =>
    members.map((member, index) =>
      index === 0
        ? {
            ...member,
            name: username || currentUser.name,
            initials: getInitials(username || currentUser.name),
          }
        : member,
    ),
  );
  
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [activePage, setActivePage] = useState("home");
  const [settlements, setSettlements] = useState([]);
  const user = {
    ...currentUser,
    name: username || currentUser.name,
    initials: getInitials(username || currentUser.name),
  };
  const householdMembers = dashboardMembers;

  const handleCloseExpenseModal = useCallback(() => {
    setIsExpenseModalOpen(false);
  }, []);

  function handleAddExpense(expense) {
    const newExpense = {
      ...expense,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };

    setDashboardMembers((currentMembers) =>
      currentMembers.map((member) =>
        member.id === expense.memberId
          ? { ...member, expenses: [newExpense, ...(member.expenses ?? [])] }
          : member,
      ),
    );
    setIsExpenseModalOpen(false);
  }

  function handleSettle(record) {
    setDashboardMembers((currentMembers) =>
      currentMembers.map((member) => ({
        ...member,
        expenses: (member.expenses ?? []).map((expense) =>
          record.settledExpenseIds.includes(expense.id)
            ? { ...expense, settled: true }
            : expense,
        ),
      })),
    );
    setSettlements((currentSettlements) => [record, ...currentSettlements]);
  }

  function handleClearSettlementHistory() {
    setSettlements([]);
  }

  return (
    <div className="dashboard-page">
      <Header
        user={user}
        members={householdMembers}
        onSignOut={onSignOut}
        activePage={activePage}
        onNavigate={setActivePage}
      />
      {activePage === "home" ? (
        <main className="dashboard-container">
          <Welcome name={user.name} onAddExpense={() => setIsExpenseModalOpen(true)} />
          <StatCards members={householdMembers} currentUserId={user.id} />
          <div className="dashboard-sections">
            <TodayEntries members={householdMembers} />
            <MemberList members={householdMembers} />
          </div>
        </main>
      ) : (
        <SettlementPage
          members={householdMembers}
          settlements={settlements}
          onSettle={handleSettle}
          onClearHistory={handleClearSettlementHistory}
        />
      )}
      {isExpenseModalOpen && (
        <NewExpenseModal
          members={householdMembers}
          currentUserId={user.id}
          onClose={handleCloseExpenseModal}
          onSubmit={handleAddExpense}
        />
      )}
      <footer className="dashboard-footer">
        © 2025 House Sharing System · Data is demo only
      </footer>
    </div>
  );
}
