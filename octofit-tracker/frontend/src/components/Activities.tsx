import { ApiList } from './ApiList.js';

type Activity = { type: string; minutes: number; points: number };

export default function Activities() {
  return (
    <ApiList<Activity>
      title="Activities"
      description="Track student activity minutes and points."
      path="/api/activities"
      collection="activities"
      emptyText="No activities yet."
      renderItem={(activity) => <><strong>{activity.type}</strong> - {activity.minutes} min, {activity.points} points</>}
    />
  );
}
