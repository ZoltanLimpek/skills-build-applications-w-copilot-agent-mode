import { getJson } from '../api/client.js';
import { ApiList } from './ApiList.js';

type Activity = { type: string; minutes: number; points: number };

function loadActivities() {
  return getJson<{ activities: Activity[] }>('/api/activities').then(({ activities }) => activities);
}

export default function Activities() {
  return (
    <ApiList<Activity>
      title="Activities"
      description="Track student activity minutes and points."
      loadItems={loadActivities}
      emptyText="No activities yet."
      renderItem={(activity) => <><strong>{activity.type}</strong> - {activity.minutes} min, {activity.points} points</>}
    />
  );
}
