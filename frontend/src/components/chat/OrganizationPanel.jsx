import { useState } from 'react';

export default function OrganizationPanel({
  organizations,
  selectedOrganizationId,
  onSelectOrganization,
  onCreateOrganization,
  onInviteMember,
  onCreateTeam,
  teams,
}) {
  const [orgForm, setOrgForm] = useState({ name: '', description: '' });
  const [inviteForm, setInviteForm] = useState({ email: '', role: 'member' });
  const [teamForm, setTeamForm] = useState({ name: '', description: '', members: '' });

  const selectedOrganization = organizations.find((org) => org._id === selectedOrganizationId);

  async function handleOrgSubmit(event) {
    event.preventDefault();
    await onCreateOrganization(orgForm);
    setOrgForm({ name: '', description: '' });
    document.getElementById('org-create').close();
  }

  async function handleInvite(event) {
    event.preventDefault();
    await onInviteMember(selectedOrganizationId, inviteForm);
    setInviteForm({ email: '', role: 'member' });
  }

  async function handleTeam(event) {
    event.preventDefault();
    const members = teamForm.members.split(',').map((member) => member.trim()).filter(Boolean);
    await onCreateTeam(selectedOrganizationId, { ...teamForm, members });
    setTeamForm({ name: '', description: '', members: '' });
  }

  return (
    <div className="flex w-80 flex-col border-r border-slate-800 bg-slate-900/40 px-4 py-6">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-200">Organizations</h2>
          <button
            onClick={() => document.getElementById('org-create').showModal()}
            className="rounded-lg border border-slate-700 px-2 py-1 text-xs text-slate-300 hover:border-brand-500"
          >
            + New
          </button>
        </div>
        <div className="mt-3 space-y-2">
          {organizations.map((org) => (
            <button
              key={org._id}
              onClick={() => onSelectOrganization(org._id)}
              className={`w-full rounded-xl px-3 py-2 text-left text-sm transition ${selectedOrganizationId === org._id
                  ? 'bg-brand-500/20 text-white'
                  : 'bg-slate-900/60 text-slate-300 hover:bg-slate-800/80'
                }`}
            >
              <p className="font-medium">{org.name}</p>
              <p className="text-xs text-slate-400">{org.members?.length ?? 0} members</p>
            </button>
          ))}
          {!organizations.length && (
            <p className="rounded-xl border border-dashed border-slate-700 px-4 py-6 text-center text-xs text-slate-500">
              Create an organization to unlock team spaces.
            </p>
          )}
        </div>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto pr-2">
        {selectedOrganization && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <h3 className="text-sm font-semibold text-slate-200">Invite member</h3>
            <form onSubmit={handleInvite} className="mt-3 space-y-3">
              <input
                type="email"
                value={inviteForm.email}
                onChange={(event) => setInviteForm((prev) => ({ ...prev, email: event.target.value }))}
                placeholder="user@example.com"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-brand-500 focus:outline-none"
                required
              />
              <select
                value={inviteForm.role}
                onChange={(event) => setInviteForm((prev) => ({ ...prev, role: event.target.value }))}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
              <button className="w-full rounded-lg bg-brand-500 py-2 text-xs font-medium text-white hover:bg-brand-600">
                Send invite
              </button>
            </form>
          </section>
        )}

        {selectedOrganization && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <h3 className="text-sm font-semibold text-slate-200">Create team</h3>
            <form onSubmit={handleTeam} className="mt-3 space-y-3">
              <input
                value={teamForm.name}
                onChange={(event) => setTeamForm((prev) => ({ ...prev, name: event.target.value }))}
                placeholder="Frontend Squad"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-brand-500 focus:outline-none"
                required
              />
              <textarea
                value={teamForm.description}
                onChange={(event) => setTeamForm((prev) => ({ ...prev, description: event.target.value }))}
                placeholder="Purpose or focus area"
                rows={3}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-brand-500 focus:outline-none"
              />
              <input
                value={teamForm.members}
                onChange={(event) => setTeamForm((prev) => ({ ...prev, members: event.target.value }))}
                placeholder="Member IDs (comma separated)"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-brand-500 focus:outline-none"
              />
              <button className="w-full rounded-lg bg-brand-500 py-2 text-xs font-medium text-white hover:bg-brand-600">
                Create team
              </button>
            </form>
          </section>
        )}

        {selectedOrganization && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <h3 className="text-sm font-semibold text-slate-200">Teams</h3>
            <div className="mt-3 space-y-3">
              {teams.map((team) => (
                <div key={team._id} className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-300">
                  <p className="font-semibold text-slate-100">{team.name}</p>
                  {team.description && <p className="text-slate-400">{team.description}</p>}
                  <p className="text-slate-500">Members: {team.members?.length ?? 0}</p>
                </div>
              ))}
              {!teams.length && <p className="text-xs text-slate-500">No teams yet. Create one above.</p>}
            </div>
          </section>
        )}
      </div>

      <dialog id="org-create" className="rounded-2xl border border-slate-700 bg-slate-900 p-6 text-sm text-slate-100">
        <form method="dialog">
          <button className="absolute right-4 top-4 text-slate-500">✕</button>
        </form>
        <form onSubmit={handleOrgSubmit} className="space-y-4">
          <h3 className="text-lg font-semibold">Create organization</h3>
          <input
            value={orgForm.name}
            onChange={(event) => setOrgForm((prev) => ({ ...prev, name: event.target.value }))}
            placeholder="Organization name"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-brand-500 focus:outline-none"
            required
          />
          <textarea
            value={orgForm.description}
            onChange={(event) => setOrgForm((prev) => ({ ...prev, description: event.target.value }))}
            placeholder="Brief description"
            rows={3}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-brand-500 focus:outline-none"
          />
          <button className="w-full rounded-lg bg-brand-500 py-2 text-xs font-medium text-white hover:bg-brand-600">
            Save
          </button>
        </form>
      </dialog>
    </div>
  );
}
