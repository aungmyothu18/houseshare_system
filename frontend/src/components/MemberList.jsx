import MemberCard from "./MemberCard.jsx";

export default function MemberList({ members }) {
  const activeMembers = members.filter((member) => (member.expenses?.length ?? 0) > 0);

  return (
    <section aria-labelledby="member-list-title">
      <div className="section-title">
        <h2 id="member-list-title">တစ်ဦးချင်း စာရင်း</h2>
        <span className="section-badge">{activeMembers.length} ဦး</span>
      </div>

      {activeMembers.length > 0 ? (
        <div className="member-list">
          {activeMembers.map((member, index) => (
            <MemberCard key={member.id} member={member} avatarIndex={index} />
          ))}
        </div>
      ) : (
        <p className="empty-note">
          <span className="empty-emoji" aria-hidden="true">📭</span>
          ဒီနေ့အတွက် စာရင်းစိုက်ထားတဲ့သူ မရှိသေးပါ။
        </p>
      )}
    </section>
  );
}
