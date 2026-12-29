import { ApiList } from './ApiList.js';

type Team = { name: string; members: string[] };

export default function Teams() {
  return (
    <ApiList<Team>
      title="Teams"
      description="Manage teams and members."
      path="/api/teams"
      collection="teams"
      emptyText="No teams yet."
      renderItem={(team) => <>{team.name} ({team.members.length} members)</>}
    />
  );
}
