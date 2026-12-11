import { useApp } from '../context/AppContext.jsx';

export default function LiveActivity() {
  const { activities, webSocketStatus } = useApp();

  return (
    <section aria-labelledby="live-activity-heading">
      <h2 id="live-activity-heading">Live team activity</h2>
      <p>
        <span className={`badge ${webSocketStatus === 'connected' ? 'text-bg-success' : 'text-bg-secondary'}`}>
          WebSocket {webSocketStatus}
        </span>
        {' '}Activity updates are pushed from the TeamView backend.
      </p>
      <ul aria-live="polite">
        {activities.slice(0, 5).map((activity) => (
          <li key={activity.id}>
            <time dateTime={activity.createdAt}>{new Date(activity.createdAt).toLocaleTimeString()}</time>
            {' — '}{activity.message}
          </li>
        ))}
      </ul>
    </section>
  );
}
