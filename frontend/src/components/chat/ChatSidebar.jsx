import { useState, useEffect } from 'react';
import api from '../../lib/api.js';
import { useOrganizationStore } from '../../store/organizationStore.js';

export default function ChatSidebar({ rooms, currentRoomId, onSelectRoom, onCreateRoom }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [invitees, setInvitees] = useState('');
  const [orgUsers, setOrgUsers] = useState([]);
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const selectedOrganizationId = useOrganizationStore((state) => state.selectedOrganizationId);

  useEffect(() => {
    if (!isModalOpen || !selectedOrganizationId) return;
    // Attempt to load users for the org (admin-only endpoint). If forbidden, we silently fall back to manual IDs.
    (async () => {
      try {
        const { data } = await api.get(`/organizations/${selectedOrganizationId}/users`);
        setOrgUsers(data.users ?? []);
      } catch (_err) {
        setOrgUsers([]);
      }
    })();
  }, [isModalOpen, selectedOrganizationId]);

  async function handleCreateRoom(event) {
    event.preventDefault();
    const manual = invitees.split(',').map((id) => id.trim()).filter(Boolean);
    const members = selectedUserIds.length ? selectedUserIds : manual;
    await onCreateRoom({ name: newRoomName, members });
    setIsModalOpen(false);
    setNewRoomName('');
    setInvitees('');
    setSelectedUserIds([]);
    setOrgUsers([]);
  }

  function toggleUser(userId) {
    setSelectedUserIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  }

  return (
    <div className="relative flex w-72 flex-col border-r border-slate-800 bg-slate-900/50">
      <div className="flex items-center justify-between px-5 py-4">
        <h2 className="text-sm font-medium text-slate-300">Rooms</h2>
        <button
          className="rounded-lg border border-slate-700 px-2 py-1 text-xs text-slate-200 hover:border-brand-500"
          onClick={() => setIsModalOpen(true)}
        >
          + New
        </button>
      </div>
      <div className="flex-1 space-y-1 overflow-y-auto px-3 pb-6">
        {rooms.map((room) => (
          <button
            key={room._id}
            onClick={() => onSelectRoom(room._id)}
            className={`w-full rounded-xl px-4 py-3 text-left transition ${
              currentRoomId === room._id
                ? 'bg-brand-500/20 text-white ring-1 ring-brand-400'
                : 'bg-slate-900/40 text-slate-300 hover:bg-slate-800/60'
            }`}
          >
            <p className="text-sm font-medium">{room.name ?? 'Direct Chat'}</p>
            <p className="text-xs text-slate-400">{room.type === 'direct' ? 'Direct' : 'Group'} chat</p>
          </button>
        ))}
        {!rooms.length && (
          <p className="rounded-xl border border-dashed border-slate-700 px-4 py-6 text-center text-sm text-slate-500">
            No rooms yet. Create one to start collaborating.
          </p>
        )}
      </div>

      {isModalOpen && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/80 backdrop-blur">
          <form onSubmit={handleCreateRoom} className="w-96 space-y-4 rounded-2xl border border-slate-700 bg-slate-900 p-6">
            <h3 className="text-lg font-semibold text-white">Create a room</h3>
            <div>
              <label className="text-xs text-slate-400">Room name</label>
              <input
                value={newRoomName}
                onChange={(event) => setNewRoomName(event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100 focus:border-brand-500 focus:outline-none"
                placeholder="Design Sync"
                required
              />
            </div>

            {orgUsers.length > 0 ? (
              <div>
                <label className="text-xs text-slate-400">Select members</label>
                <div className="mt-2 max-h-48 space-y-2 overflow-auto rounded-lg border border-slate-700 bg-slate-800 p-2">
                  {orgUsers.map((u) => (
                    <label key={u._id} className="flex items-center gap-2 text-sm text-slate-200">
                      <input
                        type="checkbox"
                        checked={selectedUserIds.includes(u._id)}
                        onChange={() => toggleUser(u._id)}
                      />
                      <span>{u.fullName}</span>
                      <span className="text-xs text-slate-400">{u.email}</span>
                    </label>
                  ))}
                </div>
                <p className="mt-1 text-xs text-slate-400">Only admins can see this list.</p>
              </div>
            ) : (
              <div>
                <label className="text-xs text-slate-400">Member IDs (comma separated)</label>
                <input
                  value={invitees}
                  onChange={(event) => setInvitees(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100 focus:border-brand-500 focus:outline-none"
                  placeholder="Paste user IDs"
                />
                <p className="mt-1 text-xs text-slate-500">If you are not an admin, paste user IDs manually.</p>
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="flex-1 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:border-slate-500"
              >
                Cancel
              </button>
              <button type="submit" className="flex-1 rounded-lg bg-brand-500 px-3 py-2 text-sm text-white hover:bg-brand-600">
                Create
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
