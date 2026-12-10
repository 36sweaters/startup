import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import LiveActivity from '../components/LiveActivity.jsx';
import { createId, useApp } from '../context/AppContext.jsx';

export default function Coaching() {
  const { teams, plans, savePlan, removePlan } = useApp();
  const [searchParams] = useSearchParams();
  const [teamId, setTeamId] = useState(searchParams.get('teamId') ?? teams[0]?.id ?? '');
  const [recipientId, setRecipientId] = useState('team');
  const [focus, setFocus] = useState('');
  const [message, setMessage] = useState('');
  const team = teams.find((item) => item.id === teamId);
  const teamPlans = plans.filter((plan) => plan.teamId === teamId);
  const coachingPrompts = [
    { recipient: 'Jungle', focus: 'Review early pathing and first objective setup.' },
    { recipient: 'Mid', focus: 'Practice Viktor matchups and safe wave management.' },
    { recipient: 'Bottom', focus: 'Review recent win-rate trend and teamfight positioning.' },
  ];

  function handleSubmit(event) {
    event.preventDefault();
    const cleanFocus = focus.trim();
    if (!team || !cleanFocus) {
      setMessage('Choose a team and enter a practice focus before saving.');
      return;
    }

    const recipient = team.players.find((player) => player.id === recipientId);
    const recipientName = recipient ? `${recipient.name} — ${recipient.position}` : 'Entire team';
    savePlan({
      id: createId('plan'),
      teamId: team.id,
      teamName: team.name,
      recipientId,
      recipientName,
      focus: cleanFocus,
      createdAt: new Date().toISOString(),
      shared: true,
    });
    setFocus('');
    setMessage(`Plan saved locally and added to the mock Discord outbox for ${recipientName}.`);
  }

  return (
    <>
      <p><Link to={team ? `/team?teamId=${encodeURIComponent(team.id)}` : '/teams'}>Back to team dashboard</Link></p>
      <h1>Coaching workspace</h1>
      <p>Turn team performance trends into specific practice goals and simulate sharing them with players.</p>
      {teams.length === 0 && <p className="alert alert-info">Create a team before drafting coaching plans. <Link to="/new-team">Create a team</Link></p>}
      <figure>
        <img src="/coaching-board.svg" width="720" height="300" alt="Illustration of a team objective connected to three coaching steps" />
        <figcaption>Connect performance observations with a clear practice plan.</figcaption>
      </figure>

      <section aria-labelledby="notes-heading">
        <h2 id="notes-heading">Suggested coaching prompts</h2>
        <ul>
          {coachingPrompts.map((prompt) => (
            <li key={prompt.recipient}>
              <strong>{prompt.recipient}:</strong>{' '}
              <button className="btn btn-link p-0 align-baseline" type="button" onClick={() => setFocus(prompt.focus)}>
                {prompt.focus}
              </button>
            </li>
          ))}
        </ul>
        <p>Click a prompt to copy it into the practice-plan form, then edit or save it.</p>
      </section>

      <section aria-labelledby="plan-heading">
        <h2 id="plan-heading">Draft a coaching plan</h2>
        <form onSubmit={handleSubmit}>
          <p>
            <label htmlFor="coaching-team">Team</label>
            <select className="form-select" id="coaching-team" value={teamId} onChange={(event) => { setTeamId(event.target.value); setRecipientId('team'); }}>
              {teams.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </p>
          <p>
            <label htmlFor="recipient">Player or group</label>
            <select className="form-select" id="recipient" value={recipientId} onChange={(event) => setRecipientId(event.target.value)}>
              <option value="team">Entire team</option>
              {team?.players.map((player) => (
                <option key={player.id} value={player.id}>{player.name} — {player.position}</option>
              ))}
            </select>
          </p>
          <p>
            <label htmlFor="coaching-plan">Practice focus</label>
            <textarea className="form-control" id="coaching-plan" value={focus} onChange={(event) => setFocus(event.target.value)} rows="5" placeholder="Describe one actionable goal for the next practice" required />
          </p>
          <button className="btn btn-primary" type="submit" disabled={!team}>Save and share mock plan</button>
        </form>
        {message && <p className="mt-3" role="status">{message}</p>}
      </section>

      <section aria-labelledby="saved-plans-heading">
        <h2 id="saved-plans-heading">Saved coaching plans</h2>
        {teamPlans.length > 0 ? (
          <ul className="list-group">
            {teamPlans.map((plan) => (
              <li className="list-group-item d-flex justify-content-between align-items-start gap-3" key={plan.id}>
                <div>
                  <strong>{plan.recipientName}</strong>
                  <p className="mb-1">{plan.focus}</p>
                  <small>{new Date(plan.createdAt).toLocaleString()} · Mock Discord share queued</small>
                </div>
                <button className="btn btn-sm btn-outline-danger" type="button" onClick={() => removePlan(plan.id)}>Delete</button>
              </li>
            ))}
          </ul>
        ) : (
          <p>No plans saved for this team yet.</p>
        )}
        <p className="mt-3">Plans are saved only in this browser. Discord sharing is represented by a local outbox message.</p>
      </section>

      <LiveActivity />
    </>
  );
}
