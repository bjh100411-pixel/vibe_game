import assert from 'node:assert/strict';
import { RankingSystem } from '../src/systems/RankingSystem.js';

class MemoryStorage {
  constructor() { this.map = new Map(); }
  getItem(key) { return this.map.has(key) ? this.map.get(key) : null; }
  setItem(key, value) { this.map.set(key, String(value)); }
}
globalThis.localStorage = new MemoryStorage();
const ranking = new RankingSystem();

function makeGame(runId, elapsed) {
  const player = {
    hp: 64, maxHp: 120, kills: 42, damageDealt: 12345, damageTaken: 340,
    attack: 18, fireRate: 2.4, defense: 5, crit: .25, critDamage: 1.8,
    move: 230, dodge: .12, projectileSize: 1.35, projectileSpeed: 540,
    level: 12, boostStacks: 2,
    items: new Map([['thunder_crown', 1], ['sovereign_ember', 2]]),
    catalog(id) {
      return {
        thunder_crown: {name: '천둥의 왕관', icon: '👑', grade: 'S', desc: '연쇄 번개'},
        sovereign_ember: {name: '군주의 잔재', icon: '🔥', grade: 'S', desc: '공격력과 체력 증가'}
      }[id];
    },
    getAttackPower() { return 24.5; }
  };
  return {
    runId, state: 'victory', elapsed,
    formatTime(seconds) { return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`; },
    roomManager: {room: 20}, player
  };
}

const slow = ranking.register('느린 사냥꾼', makeGame('run-slow', 182.4));
const fast = ranking.register('  빠른 <기사>  ', makeGame('run-fast', 121.2));
assert.equal(slow.ok, true);
assert.equal(fast.ok, true);
assert.equal(fast.record.name, '빠른 <기사>');
assert.equal(ranking.getRecords()[0].name, '빠른 <기사>', 'fastest clear ranks first');
assert.equal(ranking.getRecords()[1].name, '느린 사냥꾼');
assert.equal(ranking.getRecords()[0].relicCount, 3);
assert.equal(ranking.getRecords()[0].relics.length, 2);
assert.equal(ranking.getRecords()[0].stats.attack, 24.5);
assert.equal(ranking.register('중복', makeGame('run-fast', 121.2)).duplicate, true, 'same run cannot be registered twice');
assert.equal(ranking.register('   ', makeGame('run-empty', 100)).ok, false, 'empty names are rejected');
assert.equal(ranking.register('패배자', {...makeGame('run-loss', 80), state: 'gameover'}).ok, false, 'only clear records can be registered');
console.log('Ranking tests passed.');
