import { useEffect } from 'react';
import { useApp } from '../context/AppContext.jsx';

const simulatedMessages = [
  'A sample roster refresh arrived from the mock live feed.',
  'Practice reminder: review the first objective setup.',
  'Mock activity: one player profile is ready for coaching review.',
];

export default function LiveActivity() {
  const { activities, addActivity } = useApp();

  useEffect(() => {
    let messageIndex = 0;
    const timerId = window.setInterval(() => {
      addActivity(simulatedMessages[messageIndex % simulatedMessages.length]);
      messageIndex += 1;
    }, 15000);

    return () => window.clearInterval(timerId);
  }, [addActivity]);

  return (
    <section aria-labelledby="live-activity-heading">
      <h2 id="live-activity-heading">Live team activity</h2>
      <p>Connection: simulated locally. Events are generated every 15 seconds to stand in for WebSocket messages.</p>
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
