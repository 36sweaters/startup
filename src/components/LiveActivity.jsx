import { useEffect } from 'react';
import { useApp } from '../context/AppContext.jsx';

export default function LiveActivity() {
  const { activities, refreshActivity } = useApp();

  useEffect(() => {
    let active = true;
    const timerId = window.setInterval(() => {
      refreshActivity().catch((error) => {
        if (active) {
          console.error('Could not refresh team activity.', error);
        }
      });
    }, 10000);

    return () => {
      active = false;
      window.clearInterval(timerId);
    };
  }, [refreshActivity]);

  return (
    <section aria-labelledby="live-activity-heading">
      <h2 id="live-activity-heading">Live team activity</h2>
      <p>Activity is refreshed from the TeamView service every 10 seconds.</p>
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
