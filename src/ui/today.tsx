// The first page: what there is to do today.
import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { byId } from '../cards/deck';
import { GRADES } from '../cards/rules';
import type { Card } from '../cards/types';
import { learnMore, refresh, welcome } from '../practice/practice';
import { today } from '../practice/progress';
import type { Progress } from '../practice/progress';
import { NEW_PER_DAY, unseen } from '../practice/queue';
import { useApp } from './app';
import { Title, plural } from './bits';
import { Tile } from './library';
import { useMountEffect } from './hooks';
import { Next } from './icons';

export function TodayPage() {
  const { s, act } = useApp(), { progress, queue } = s;
  useMountEffect(() => act(refresh));
  if (!progress.welcomed) return <Welcome />;
  const cards = (news: boolean) => [...new Set(queue.filter(item => (item.mode === 'learn') === news).map(item => item.id))].flatMap(id => byId[id] ?? []);
  const news = cards(true), again = cards(false), left = unseen(progress).length;
  const parts = [news.length && plural(news.length, 'new rule'), again.length && `${again.length} to practice again`].filter(Boolean);
  return (
    <>
      {queue.length ? <>
        <Title text="Today" />
        <p className="lead">{parts.join(' and ')}.</p>
        <div className="acts"><Link to="/practice" id="start" className="btn main big">{s.done ? 'Keep going' : 'Start'}<Next /></Link></div>
        {news.length > 0 && <section><h2>New today</h2><div className="tiles">{news.map(card => <Tile key={card.id} card={card} />)}</div></section>}
        {again.length > 0 && <section><h2>To practice again</h2><Names cards={again} /></section>}
      </> : <>
        <Title text="You are done for today." />
        <WhatNext progress={progress} />
        <div className="acts">
          {left > 0 && <Link to="/practice" id="more" className="btn" onClick={() => act(learnMore)}>Learn {Math.min(NEW_PER_DAY, left)} more</Link>}
          <Link to="/cards" className="btn">Look through the cards</Link>
        </div>
      </>}
      {Object.keys(progress.cards).length > 0 && <Week progress={progress} />}
    </>
  );
}

const Names = ({ cards }: { cards: Card[] }) => (
  <ul className="names">
    {cards.slice(0, 8).map(card => <li key={card.id}>{card.name}</li>)}
    {cards.length > 8 && <li className="rest">and {cards.length - 8} more</li>}
  </ul>
);

/** What comes after today. */
export function WhatNext({ progress }: { progress: Progress }) {
  const d = today(progress), left = unseen(progress).length, dues = Object.values(progress.cards).flatMap(c => c.s ? [c.due] : []), first = Math.max(d + 1, Math.min(...dues));
  const by = (day: number) => dues.filter(due => due <= day).length, back = by(d + 1), fresh = Math.min(NEW_PER_DAY, left);
  if (left) return <p>Tomorrow: {[back && `${back} to practice again`, plural(fresh, 'new rule')].filter(Boolean).join(' and ')}.</p>;
  return (
    <>
      {dues.length > 0 && <p>Next: {by(first)} to practice again {first - d === 1 ? 'tomorrow' : `in ${first - d} days`}.</p>}
      <p>You have started every rule in the grades you picked. You can add a grade in <Link to="/settings">Settings</Link>.</p>
    </>
  );
}

/** The last seven days, without a streak to lose. */
function Week({ progress }: { progress: Progress }) {
  const d = today(progress), week = Array.from({ length: 7 }, (_, k) => d - 6 + k), on = week.filter(day => progress.days.includes(day)).length;
  return (
    <section className="week">
      <h2>Last 7 days</h2>
      <div className="days" aria-hidden="true">{week.map(day => <span key={day} className={progress.days.includes(day) ? 'on' : undefined}>{'SMTWTFS'[new Date(day * 864e5).getUTCDay()]}</span>)}</div>
      <p>{on ? `You practiced on ${plural(on, 'day')}.` : 'A few minutes today is a good start.'} <Link to="/progress">See your progress</Link></p>
    </section>
  );
}

function Welcome() {
  const { act } = useApp(), pick = (g: number) => act(s => welcome(s, g)), [other, setOther] = useState('');
  return (
    <div className="welcome">
      <Title text="What grade are you in?" />
      <p className="lead">You get a few math rules a day. First you see why a rule works. Then you use it. It comes back just before you would forget it.</p>
      <div className="grade3">{[6, 7, 8].map(g => <button key={g} onClick={() => pick(g)}>Grade <b>{g}</b></button>)}</div>
      <div className="other">
        <label htmlFor="other">Another grade</label>
        <select id="other" value={other} onChange={e => setOther(e.target.value)}>
          <option value="" disabled>Pick one</option>
          {GRADES.map((name, g) => (g < 6 || g > 8) && <option key={g} value={g}>{name}</option>)}
        </select>
        <button disabled={!other} onClick={() => pick(Number(other))}>Start</button>
      </div>
    </div>
  );
}
