import assert from 'node:assert/strict';
import test from 'node:test';
import { compareSoloQueueRanks, formatSoloQueueRank, highestRankedAccount } from '../rank.js';

test('a higher tier outranks a lower tier regardless of LP', () => {
  const platinum = { tier: 'PLATINUM', division: 'I', leaguePoints: 999 };
  const emerald = { tier: 'EMERALD', division: 'IV', leaguePoints: 0 };

  assert.ok(compareSoloQueueRanks(emerald, platinum) > 0);
});

test('rank comparison orders divisions before LP within a tier', () => {
  const platinumThree = { tier: 'PLATINUM', division: 'III', leaguePoints: 999 };
  const platinumTwo = { tier: 'PLATINUM', division: 'II', leaguePoints: 0 };

  assert.ok(compareSoloQueueRanks(platinumTwo, platinumThree) > 0);
  assert.equal(compareSoloQueueRanks(
    { tier: 'DIAMOND', division: 'I', leaguePoints: 50 },
    { tier: 'DIAMOND', division: 'I', leaguePoints: 49 },
  ), 1);
});

test('highestRankedAccount ignores unranked accounts', () => {
  const accounts = [
    { riotId: 'unranked#NA1', soloQueueRank: null },
    { riotId: 'gold#NA1', soloQueueRank: { tier: 'GOLD', division: 'I', leaguePoints: 80 } },
    { riotId: 'diamond#NA1', soloQueueRank: { tier: 'DIAMOND', division: 'IV', leaguePoints: 10 } },
  ];

  assert.equal(highestRankedAccount(accounts), accounts[2]);
  assert.equal(highestRankedAccount([accounts[0]]), null);
});

test('formatSoloQueueRank omits divisions for Master-tier ranks', () => {
  assert.equal(formatSoloQueueRank({ tier: 'PLATINUM', division: 'III' }), 'Platinum III');
  assert.equal(formatSoloQueueRank({ tier: 'GRANDMASTER', division: 'I' }), 'Grandmaster');
  assert.equal(formatSoloQueueRank(null), 'Unranked');
});
