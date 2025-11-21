import { useEffect, useMemo } from 'react';
import ChatSidebar from '../components/chat/ChatSidebar.jsx';
import ChatWindow from '../components/chat/ChatWindow.jsx';
import MessageInput from '../components/chat/MessageInput.jsx';
import OrganizationPanel from '../components/chat/OrganizationPanel.jsx';
import EmptyState from '../components/chat/EmptyState.jsx';
import { useChatStore } from '../store/chatStore.js';
import { useOrganizationStore } from '../store/organizationStore.js';
import api from '../lib/api.js';

// Use a stable empty array to avoid creating a new reference each render
const EMPTY_MESSAGES = [];

export default function ChatPage() {
  const rooms = useChatStore((state) => state.rooms);
  const currentRoomId = useChatStore((state) => state.currentRoomId);
  const messages = useChatStore((state) => state.messages[state.currentRoomId ?? ''] ?? EMPTY_MESSAGES);
  const organizations = useOrganizationStore((state) => state.organizations);
  const selectedOrganizationId = useOrganizationStore((state) => state.selectedOrganizationId);
  const teams = useOrganizationStore((state) => state.teams);
  const selectOrganization = useOrganizationStore((state) => state.selectOrganization);
  const inviteMember = useOrganizationStore((state) => state.inviteMember);
  const createOrganization = useOrganizationStore((state) => state.createOrganization);
  const createTeam = useOrganizationStore((state) => state.createTeam);

  useEffect(() => {
    useChatStore.getState().bootstrap();
  }, []);

  useEffect(() => {
    useOrganizationStore.getState().loadOrganizations();
  }, []);

  async function handleCreateRoom(payload) {
    const { data } = await api.post('/chat/rooms', {
      ...payload,
      type: payload.members.length > 2 ? 'group' : 'direct',
      members: payload.members,
      organization: selectedOrganizationId,
    });

    await useChatStore.getState().loadRooms();
    useChatStore.getState().selectRoom(data.room._id);
  }

  async function handleSendMessage(messagePayload) {
    if (!currentRoomId) return;
    await useChatStore.getState().sendMessage(currentRoomId, messagePayload);
  }

  const filteredRooms = useMemo(() => {
    if (!selectedOrganizationId) return rooms;
    return rooms.filter((room) => {
      if (!room.organization) return true;
      return room.organization.toString() === selectedOrganizationId;
    });
  }, [rooms, selectedOrganizationId]);

  const currentRoom = rooms.find((room) => room._id === currentRoomId);
  const hasRooms = filteredRooms.length > 0;
  const showChatPane = hasRooms && currentRoomId;

  return (
    <div className="flex flex-1 overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <OrganizationPanel
        organizations={organizations}
        selectedOrganizationId={selectedOrganizationId}
        onSelectOrganization={selectOrganization}
        onCreateOrganization={createOrganization}
        onInviteMember={inviteMember}
        onCreateTeam={createTeam}
        teams={teams}
      />
      <ChatSidebar
        rooms={filteredRooms}
        currentRoomId={currentRoomId}
        onSelectRoom={(id) => useChatStore.getState().selectRoom(id)}
        onCreateRoom={handleCreateRoom}
      />
      <div className="flex flex-1 flex-col">
        {showChatPane ? (
          <>
            <ChatWindow messages={messages} roomName={currentRoom?.name} />
            <div className="border-t border-white/5 bg-slate-900/60 px-6 py-5">
              <MessageInput onSend={handleSendMessage} />
            </div>
          </>
        ) : (
          <EmptyState
            title={hasRooms ? 'Pick a conversation' : 'Create your first room'}
            description={
              hasRooms
                ? 'Select a room from the left sidebar to view the conversation.'
                : 'Start by creating a chat room from the Rooms panel to collaborate with your team.'
            }
          />
        )}
      </div>
    </div>
  );
}
