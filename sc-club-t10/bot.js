/* SixCast Club T10 bot adapter (demo).
   Existing bots only: tournament-live fast/full + score-detail + cache +
   failover retry. No sample data: missing data stays missing. */
'use strict';
(() => {
const q = new URLSearchParams(location.search);
const state = {matchId:'', tournamentId:q.get('tid') || '', at:0, busy:false,
  tournament:null, detail:null, snapshot:{}, roles:{}};
const clean = x => String(x || '').replace(/\s+/g, ' ').trim();
const bad = x => !x || /access denied|rate limited|error 1015|sorry data not found/i.test(String(x));
const num = x => Number.isFinite(+x) ? +x : null;
const nameOf = x => clean(x && (x.name || x.playerName));
function teamCode(team) {
  const words = clean(team).split(' ').filter(Boolean);
  return (words.length > 1 ? words.map(w => w[0]).join('') : (words[0] || '')).slice(0, 5).toUpperCase();
}
function parsePoints(text) {
  if (bad(text)) return [];
  const s = clean(text);
  const i = s.indexOf('Team M W L');
  if (i < 0) return [];
  const body = s.slice(i).replace(/^Team M W L T NR Pt\. NRR /, '');
  const rows = [];
  const re = /(.+?) (\d+) (\d+) (\d+) (\d+) (\d+) (\d+) ([+-]?[\d.]+)(?= [A-Z0-9]| Your tournament|$)/g;
  let m;
  while ((m = re.exec(body)) && rows.length < 32) {
    const team = clean(m[1].replace(/^\d+\s+/, ''));
    if (!team || /^(team|points table)$/i.test(team)) continue;
    rows.push({rank:Number(clean(m[1]).match(/^(\d+)\s/)?.[1]||rows.length+1), team, played:+m[2], won:+m[3], lost:+m[4],
      tied:+m[5], noResult:+m[6], points:+m[7], nrr:m[8]});
  }
  return rows;
}
function leaderboardRows(text, kind) {
  if (bad(text)) return [];
  const s = clean(text);
  const patterns = {
    batting:/([A-Za-z][A-Za-z .'-]{1,60}?) \(([^)]+)\) Inn: (\d+) Runs: (\d+)/g,
    bowling:/([A-Za-z][A-Za-z .'-]{1,60}?) \(([^)]+)\) Inn: (\d+) Wickets: (\d+)/g,
    fielding:/([A-Za-z][A-Za-z .'-]{1,60}?) \(([^)]+)\) Inn: (\d+) (?:Catches|Catch|Dismissals): (\d+)/g
  };
  const re = patterns[kind], rows = [], seen = new Set();
  let m;
  while ((m = re.exec(s)) && rows.length < 32) {
    const name = clean(m[1].replace(/^.*?(?:Download XLS|Leaderboard|Most Runs|Most Wickets|Best Fielder)\s+/i, ''));
    const team = clean(m[2]), key = (name + '|' + team).toLowerCase();
    if (!name || !team || seen.has(key)) continue;
    seen.add(key);
    const base = {rank:rows.length + 1, name, team, matches:+m[3]};
    if (kind === 'batting') rows.push({...base, runs:+m[4]});
    else if (kind === 'bowling') rows.push({...base, wickets:+m[4]});
    else rows.push({...base, catches:+m[4]});
  }
  return rows;
}
function detailBatting(detail) {
  const rows = (detail && (detail.battingCard || detail.batsmen) || [])
    .filter(x => nameOf(x) && num(x.runs) !== null)
    .slice().sort((a,b) => (+b.runs || 0) - (+a.runs || 0));
  return rows.map((x,i) => ({rank:i + 1, name:nameOf(x),
    team:clean(x.team || detail.battingTeam || ''), matches:1, runs:+x.runs,
    highScore:String(x.runs) + (/not out|\*/i.test(String(x.status || x.how || '')) ? '*' : ''),
    average:String(x.runs), strikeRate:num(x.balls) > 0 ? (100 * x.runs / x.balls).toFixed(2) : '',
    sixes:num(x.sixes) ?? 0}));
}
function detailBowling(detail) {
  const rows = (detail && (detail.bowlingCard || detail.bowlers) || [])
    .filter(x => nameOf(x) && num(x.wickets) !== null)
    .slice().sort((a,b) => (+b.wickets || 0) - (+a.wickets || 0) || (+a.runs || 0) - (+b.runs || 0));
  return rows.map((x,i) => {
    const balls = num(x.balls) || 0, runs = num(x.runs) || 0, wickets = +x.wickets;
    return {rank:i + 1, name:nameOf(x), team:clean(x.team || detail.bowlingTeam || ''),
      matches:1, wickets, best:wickets + '/' + runs,
      economy:balls ? (6 * runs / balls).toFixed(2) : '',
      average:wickets ? (runs / wickets).toFixed(2) : '',
      strikeRate:wickets && balls ? (balls / wickets).toFixed(2) : ''};
  });
}
function detailFielding(detail) {
  const counts = new Map();
  const add = (name, kind) => {
    name = clean(name).replace(/\s+\(sub\)$/i, '');
    if (!name || /^(sub|unknown)$/i.test(name)) return;
    const row = counts.get(name.toLowerCase()) || {name, team:clean(detail && detail.bowlingTeam || ''),
      matches:1, catches:0, runOuts:0, stumpings:0};
    row[kind]++; counts.set(name.toLowerCase(), row);
  };
  for (const x of (detail && (detail.battingCard || detail.batsmen) || [])) {
    const how = clean(x.how || x.dismissal || x.status);
    let m = how.match(/^c\s+(.+?)\s+b\s+/i); if (m) add(m[1], 'catches');
    m = how.match(/^st\s+(.+?)\s+b\s+/i); if (m) add(m[1], 'stumpings');
    m = how.match(/run out\s*\(([^)]+)\)/i); if (m) add(m[1].split('/')[0], 'runOuts');
  }
  return [...counts.values()].map(r => ({...r, total:r.catches + r.runOuts + r.stumpings}))
    .sort((a,b) => b.total - a.total).map((r,i) => ({rank:i + 1, ...r}));
}
function inningsBreak(score, detail) {
  const list = (detail && detail.inningsList) || (score && score.inningsList) || [];
  const first = list.find(x => +x.innings === 1) || (list.length > 1 ? list[0] : null);
  const target = num(score && score.target) ?? num(detail && detail.target);
  if (!first || !target || +((score && score.innings) || (detail && detail.innings) || 1) < 2) return null;
  return {team:clean(first.battingTeam || first.team || ''), opponent:clean(first.bowlingTeam || (score && score.battingTeam) || ''),
    score:String(first.score) + '/' + String(first.wickets), overs:String(first.overs || ''), target};
}
function buildSnapshot(score) {
  const tj = state.tournament || {}, detail = state.detail || {};
  const points = parsePoints(tj.pointsTable);
  let batting = leaderboardRows(tj.leaderboard, 'batting');
  let bowling = leaderboardRows(tj.leaderboard, 'bowling');
  let fielding = leaderboardRows(tj.leaderboard, 'fielding');
  if (!batting.length) batting = detailBatting(detail);
  if (!bowling.length) bowling = detailBowling(detail);
  if (!fielding.length) fielding = detailFielding(detail);
  const teams = {};
  for (const team of [...points.map(r => r.team), score && score.teamA, score && score.teamB,
      score && score.battingTeam, score && score.bowlingTeam]) {
    if (clean(team)) teams[clean(team)] = {code:teamCode(team)};
  }
  const snap = {matchId:String((score && score.matchId) || state.matchId || ''),
    tournamentId:String(state.tournamentId || ''), tournament:clean((score && score.tournament) || tj.tournament || 'CLUB T10'),
    teams, points, batting, bowling, fielding};
  const br = inningsBreak(score, detail);
  if (br) snap.inningsBreak = br;
  if (batting[0]) snap.bestBatter = batting[0];
  if (bowling[0]) snap.bestBowler = bowling[0];
  if (fielding[0]) snap.bestFielder = fielding[0];
  return snap;
}
async function fetchJson(url, role) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
  try {
    const r = await fetch(url, {cache:'no-store', signal:c.signal});
    if (!r.ok) throw new Error(role + ' ' + r.status);
    const j = await r.json();
    state.roles[role] = {ok:true, at:Date.now()};
    return j;
  } catch (e) {
    state.roles[role] = {ok:false, at:Date.now()};
    throw e;
  } finally { clearTimeout(t); }
}
async function refresh(matchId) {
  if (window.__scLinkRemoved || window.__scTournamentStopped || window.__scClubBotActive !== true) return state.snapshot;
  if (matchId) state.matchId = String(matchId);
  if (!state.tournamentId) {
    try {
      const local = JSON.parse(localStorage.getItem('obsSettings') || '{}');
      const m = String(local.matchLink || '').match(/tournament\/(\d{3,15})/);
      if (m) state.tournamentId = m[1];
    } catch (e) {}
  }
  if (state.busy || (!state.tournamentId && !state.matchId)) return state.snapshot;
  state.busy = true;
  const jobs = [];
  if (state.tournamentId) {
    jobs.push(fetchJson('https://auction.sixcast.in/api/tournament-live?fast=1&tournamentId=' +
      encodeURIComponent(state.tournamentId), 'collection'));
    jobs.push(fetchJson('https://auction.sixcast.in/api/tournament-live?tournamentId=' +
      encodeURIComponent(state.tournamentId), 'verification'));
  }
  if (state.matchId) jobs.push(fetchJson('https://sixcast-live-score.majisacctv.workers.dev/api/obs-score?matchId=' +
    encodeURIComponent(state.matchId), 'mapping'));
  if (state.tournament || state.detail) {
    state.roles.validation = {ok:true, at:Date.now()};
    jobs.push(Promise.resolve(state.tournament || state.detail));
  }
  try {
    const rs = await Promise.allSettled(jobs);
    for (const r of rs) {
      if (r.status !== 'fulfilled' || !r.value) continue;
      if (r.value.pointsTable !== undefined || r.value.leaderboard !== undefined) {
        const prev=state.tournament||{};state.tournament={...prev,...r.value,pointsTable:!bad(r.value.pointsTable)?r.value.pointsTable:(prev.pointsTable||''),leaderboard:!bad(r.value.leaderboard)?r.value.leaderboard:(prev.leaderboard||'')};
      }
      if (r.value.battingCard !== undefined || r.value.bowlingCard !== undefined) state.detail = r.value;
    }
    const snap = buildSnapshot(null);
    if ((!snap.points.length || !snap.batting.length) && state.tournamentId) {
      try {
        const j = await fetchJson('https://sixcast-live-score.majisacctv.workers.dev/api/tournament-live?tournamentId=' +
          encodeURIComponent(state.tournamentId), 'failover-recovery');
        if (j && (j.pointsTable !== undefined || j.leaderboard !== undefined)) state.tournament = j;
      } catch (e) {}
    }
    state.at = Date.now();
    state.snapshot = buildSnapshot(null);
    return state.snapshot;
  } finally { state.busy = false; }
}
function attach(score) {
  if (window.__scLinkRemoved || window.__scTournamentStopped || window.__scClubBotActive !== true) return state.snapshot;
  if (!score || score.error) return score;
  const mid = String(score.matchId || state.matchId || '');
  if (mid && mid !== state.matchId) { state.matchId = mid; state.detail = null; state.at = 0; }
  if (!state.at || Date.now() - state.at > ((state.snapshot&&state.snapshot.points&&state.snapshot.points.length)?15000:6000)) refresh(mid).catch(() => {});
  score.clubT10 = buildSnapshot(score);
  state.snapshot = score.clubT10;
  return score;
}
window.SCClubBot = {attach, refresh, parsePoints, leaderboardRows, buildSnapshot, state};
if (window.__scClubBotActive === true && (state.tournamentId || q.get('m'))) refresh(q.get('m') || '').catch(() => {});
setInterval(() => { if (state.matchId || state.tournamentId) refresh().catch(() => {}); }, 15000);
})();
