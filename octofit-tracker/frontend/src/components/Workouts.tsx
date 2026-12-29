import { ApiList } from './ApiList.js';

type Suggestion = { title: string; reason: string };

export default function Workouts() {
  return (
    <ApiList<Suggestion>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      path={`/api/workouts/suggestions/${encodeURIComponent('mona@example.com')}`}
      collection="suggestions"
      emptyText="No workout suggestions yet."
      renderItem={(suggestion) => <><strong>{suggestion.title}</strong>: {suggestion.reason}</>}
    />
  );
}
