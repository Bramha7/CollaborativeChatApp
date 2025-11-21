import { create } from 'zustand';
import api from '../lib/api.js';

export const useOrganizationStore = create((set, get) => ({
  organizations: [],
  selectedOrganizationId: null,
  teams: [],
  async loadOrganizations() {
    const { data } = await api.get('/organizations');
    set((state) => ({
      organizations: data.organizations,
      selectedOrganizationId: state.selectedOrganizationId ?? data.organizations[0]?._id ?? null,
    }));
    const targetOrg = get().selectedOrganizationId ?? data.organizations[0]?._id;
    if (targetOrg) {
      await get().loadTeams(targetOrg);
    }
  },
  async selectOrganization(organizationId) {
    set({ selectedOrganizationId: organizationId });
    await get().loadTeams(organizationId);
  },
  async loadTeams(organizationId) {
    if (!organizationId) return;
    const { data } = await api.get(`/organizations/${organizationId}/teams`);
    set({ teams: data.teams });
  },
  async createOrganization(payload) {
    await api.post('/organizations', payload);
    await get().loadOrganizations();
  },
  async inviteMember(organizationId, payload) {
    await api.post(`/organizations/${organizationId}/members`, payload);
    await get().loadTeams(organizationId);
  },
  async createTeam(organizationId, payload) {
    await api.post(`/organizations/${organizationId}/teams`, payload);
    await get().loadTeams(organizationId);
  },
}));
