import { Link } from 'react-router-dom';

export default function Coaching() {
  return (
    <>
      <p><Link to="/team">Back to Esports Team dashboard</Link></p>
      <h1>Coaching workspace</h1>
      <p>Turn team performance trends into specific practice goals and share them with players.</p>
      <figure>
        <img src="/coaching-board.svg" width="720" height="300" alt="Illustration of a team objective connected to three coaching steps" />
        <figcaption>Connect performance observations with a clear practice plan.</figcaption>
      </figure>

      <section aria-labelledby="notes-heading">
        <h2 id="notes-heading">Team coaching notes</h2>
        <ul>
          <li><strong>Jungle:</strong> Review early pathing and first objective setup.</li>
          <li><strong>Mid:</strong> Practice Viktor matchups and safe wave management.</li>
          <li><strong>Bottom:</strong> Review recent win-rate trend and teamfight positioning.</li>
        </ul>
        <p>These notes are static examples and are not saved to a database.</p>
      </section>

      <section aria-labelledby="plan-heading">
        <h2 id="plan-heading">Draft a coaching plan</h2>
        <form>
          <p>
            <label htmlFor="recipient">Player or group</label>
            <select className="form-select" id="recipient" name="recipient">
              <option>Entire team</option>
              <option>AJ1 — Top</option>
              <option>Placeholder — Jungle</option>
              <option>M6 — Mid</option>
              <option>DAWG — Bottom</option>
              <option>Bee — Support</option>
            </select>
          </p>
          <p>
            <label htmlFor="coaching-plan">Practice focus</label>
            <textarea className="form-control" id="coaching-plan" name="coaching-plan" rows="5" placeholder="Describe one actionable goal for the next practice" />
          </p>
          <button className="btn btn-primary" type="button">Save and share (integration placeholder)</button>
        </form>
      </section>

      <section aria-labelledby="discord-heading">
        <h2 id="discord-heading">Discord sharing placeholder</h2>
        <p>Planned service call: save the coaching plan and post it to the team's Discord channel using a server-side integration.</p>
        <p>Status: not connected. This page does not save notes or send Discord messages.</p>
      </section>

      <section aria-labelledby="live-heading">
        <h2 id="live-heading">Realtime coaching activity</h2>
        <p>WebSocket status: disconnected (placeholder).</p>
        <output aria-live="polite">Example update: “A new practice focus was drafted” — static sample, not live activity.</output>
      </section>
    </>
  );
}
