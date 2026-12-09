import { ITEMS, STAT_REWARDS } from '../data/items.js';
import { CONFIG } from '../config.js';
export class RewardSystem {
  constructor(game){this.game=game;this.last=[];this.lastIsBoss=false;}
  pickGrade(){const r=Math.random();return r<CONFIG.rarity.S?'S':r<CONFIG.rarity.S+CONFIG.rarity.A?'A':'B';}
  makeChoices(){
    const p=this.game.player;const out=[];const used=new Set();
    for(let i=0;i<3;i++){
      let option=null;
      for(let tries=0;tries<24&&!option;tries++){
        // Stat options are a reliable common choice; item rarity percentages remain exact for item rolls.
        if(Math.random()<.32){const pool=STAT_REWARDS.filter(x=>!used.has(x.id));if(pool.length)option=pool[Math.floor(Math.random()*pool.length)];}
        if(!option){const grade=this.pickGrade();let pool=ITEMS.filter(x=>x.grade===grade&&!x.bossOnly&&!used.has(x.id));pool=pool.filter(x=>!p.has(x.id)||x.stackable);if(pool.length)option=pool[Math.floor(Math.random()*pool.length)];}
      }
      if(!option){const pool=STAT_REWARDS.filter(x=>!used.has(x.id));option=pool[0]||STAT_REWARDS[i%STAT_REWARDS.length];}
      used.add(option.id);out.push(option);
    }
    this.last=out;this.lastIsBoss=false;return out;
  }
  makeBossChoices(){
    const p=this.game.player;
    // Boss-only repeatable S relics guarantee three distinct options even after
    // every one-time S relic has already been collected.
    const pool=ITEMS.filter(item=>item.grade==='S'&&(item.bossOnly?item.stackable:(!p.has(item.id)||item.stackable)));
    const shuffled=[...pool];
    for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];}
    const out=shuffled.slice(0,3);
    if(out.length!==3||out.some(item=>item.grade!=='S')||new Set(out.map(item=>item.id)).size!==3){
      throw new Error('Boss reward error: exactly three distinct S-grade relics are required.');
    }
    this.last=out;this.lastIsBoss=true;return out;
  }
  choose(option){
    const p=this.game.player;
    if(this.lastIsBoss&&(!option||option.grade!=='S'||option.kind==='stat'||!this.last.some(item=>item.id===option.id))){
      this.game.toast('보스 보상은 표시된 S급 유물 중에서만 선택할 수 있습니다.','#e6a58c');return false;
    }
    if(option.kind==='stat'){
      p.addStat(option.stat);this.game.toast(`${option.name} 획득 · ${option.desc}`,'#d9b56d');
    }else{
      const item=ITEMS.find(x=>x.id===option.id);if(!item)return;
      const ok=p.addItem(item);if(!ok){this.game.toast('이미 보유한 유물입니다. 다른 보상을 선택하세요.','#e6a58c');return false;}
      this.game.toast(`${item.icon} ${item.name} 획득!` ,item.grade==='S'?'#c7a1f2':item.grade==='A'?'#9ac4eb':'#e2c18d');
      this.game.effects.burst(p.x,p.y,item.grade==='S'?'#b98be7':item.grade==='A'?'#8ab9e6':'#d9b56d',26,190);
    }
    this.game.audio.play('item');
    this.lastIsBoss=false;
    if(this.game.roomManager.room>=CONFIG.totalRooms)this.game.win();
    else this.game.roomManager.next();
    return true;
  }
}
