import { getJson } from '../api/client.js';
import { ApiList } from './ApiList.js';

type Suggestion = { title: string; reason: string };

function loadWorkoutSuggestions() {
  return getJson<{ suggestions: Suggestion[] }>(
    `/api/workouts/suggestions/${encodeURIComponent('mona@example.com')}`,
  ).then(({ suggestions }) => suggestions);
}

export default function Workouts() {
  return (
    <ApiList<Suggestion>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      loadItems={loadWorkoutSuggestions}
      emptyText="No workout suggestions yet."
      renderItem={(suggestion) => <><strong>{suggestion.title}</strong>: {suggestion.reason}</>}
    />
  );
}
