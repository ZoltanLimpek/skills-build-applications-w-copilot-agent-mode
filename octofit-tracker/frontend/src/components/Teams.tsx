import { getJson } from '../api/client.js';
import { ApiList } from './ApiList.js';

type Team = { name: string; members: string[] };

function loadTeams() {
  return getJson<{ teams: Team[] }>('/api/teams').then(({ teams }) => teams);
}

export default function Teams() {
  return (
    <ApiList<Team>
      title="Teams"
      description="Manage teams and members."
      loadItems={loadTeams}
      emptyText="No teams yet."
      renderItem={(team) => <>{team.name} ({team.members.length} members)</>}
    />
  );
}
