import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { BackLink, Icon, More } from '../components/ui';

const TERMS: [string, string][] = [
  ['Insurer (market)', 'A company that can offer cover. We send each customer’s application to the insurers that fit.'],
  ['Eligible under recorded rules', 'The insurer’s written rules say it takes this type of business, in this state, at this size.'],
  ['Needs confirmation', 'The rule is old, informal or contradicted by recent results. Ask the insurer before relying on it.'],
  ['Ineligible under recorded rules', 'The insurer’s rules say no. We still show why, so you can challenge it.'],
  ['Must-have detail', 'Information the possible insurers need before they will quote, such as payroll or current insurer.'],
  ['Checking a quote', 'You compare the price, limits and exclusions before anything goes to the customer.'],
  ['Bind', 'The moment cover starts. Only you record it, with the insurer’s policy number. A customer saying yes is not a bind.'],
  ['Loss runs', 'A letter from the current insurer listing past claims. Insurers often ask for 3 years.'],
  ['Shopping a renewal', 'Asking other insurers for a price when the current one raises it.'],
];

export default function HelpPage() {
  const { reset, confirm, toast } = useStore();
  return (
    <div className="page detail">
      <BackLink to="/" label="Today" />
      <h1 className="h1">Help</h1>

      <div className="card">
        <span className="h3">Talk to a person</span>
        <span>Our support team answers Monday to Friday, 8am to 6pm.</span>
        <a className="btn" href="tel:+12145550100"><Icon name="phone" />Call support (214) 555-0100</a>
        <span className="small muted">Prototype: this number is not real.</span>
      </div>

      <div className="card">
        <span className="h3">How the app works</span>
        <ol style={{ margin: 0, paddingLeft: 22, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <li><b>Today</b> shows the few things that need you first.</li>
          <li><b>Leads</b>: complete the application, pick insurers, submit.</li>
          <li><b>Quotes</b>: check each quote, share it, record the customer’s answer and the policy number.</li>
          <li><b>Renewals</b>: call customers whose price went up and shop other insurers.</li>
        </ol>
        <span>The assistant drafts messages and fills in details. <b>Only you</b> send, share or confirm a policy. Most steps can be undone.</span>
      </div>

      <More title="What do these words mean?">
        {TERMS.map(([t, d]) => <div key={t} className="stack gap4"><b>{t}</b><span>{d}</span></div>)}
      </More>

      <More title="What did the assistant do?">
        <span>See every action it took overnight and today, with an undo where possible.</span>
        <Link to="/activity" className="btn-o">Open the activity list</Link>
      </More>

      <More title="About this prototype">
        <span>Built for a case study. Real rows from the data pack, replayed as of 30 November 2026. Names are made up. Nothing is sent anywhere.</span>
        <button className="btn-o" onClick={() => confirm({
          title: 'Start the walk-through again?',
          body: 'This clears everything you did in this prototype.',
          yes: 'Yes, start again',
          onYes: () => { reset(); toast('Walk-through reset.'); },
        })}>Start the walk-through again</button>
      </More>
    </div>
  );
}
