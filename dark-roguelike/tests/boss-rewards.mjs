import assert from 'node:assert/strict';
import { ITEMS } from '../src/data/items.js';
import { Player } from '../src/entities/Player.js';
import { RewardSystem } from '../src/systems/RewardSystem.js';
import { CONFIG } from '../src/config.js';

const player=new Player(640,360);player.attachCatalog(ITEMS);
// Simulate a full build: every S relic is already owned. Only repeatable boss-only
// S relics should remain eligible, and they must still form three distinct options.
for(const item of ITEMS.filter(item=>item.grade==='S'))player.addItem(item);
const game={player,roomManager:{room:8,next(){}},audio:{play(){}},toast(){},effects:{burst(){}},win(){this.state='victory';},state:'reward'};
const rewards=new RewardSystem(game);
const choices=rewards.makeBossChoices();
assert.equal(choices.length,3,'boss reward always has exactly three choices');
assert.equal(new Set(choices.map(item=>item.id)).size,3,'boss reward choices must be distinct');
assert.ok(choices.every(item=>item.grade==='S'&&item.kind!=='stat'),'boss reward options must all be S-grade relics');
const normalOption={id:'atk_up',name:'ordinary stat',grade:'B',kind:'stat',stat:{attack:.1}};
assert.equal(rewards.choose(normalOption),false,'non-S option cannot be selected from a boss reward');
assert.equal(rewards.choose(choices[0]),true,'a displayed S-grade relic can be selected');
assert.equal(rewards.lastIsBoss,false,'boss reward lock resets after a successful selection');
console.log('Boss reward invariant tests passed.');
