const STORAGE_KEY='ashenVeil.rankings.v1';
const MAX_RECORDS=100;

function getStorage(){
  try{return typeof globalThis.localStorage!=='undefined'?globalThis.localStorage:null;}
  catch{return null;}
}
function sortRecords(records){
  return [...records].sort((a,b)=>
    (Number(a.clearSeconds)||0)-(Number(b.clearSeconds)||0)||
    (Number(b.kills)||0)-(Number(a.kills)||0)||
    (Number(b.totalDamage)||0)-(Number(a.totalDamage)||0)||
    (Number(a.completedAt)||0)-(Number(b.completedAt)||0)
  );
}

export class RankingSystem{
  constructor(){this.storage=getStorage();}
  createRunId(){return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`;}
  getRecords(){
    if(!this.storage)return [];
    try{
      const parsed=JSON.parse(this.storage.getItem(STORAGE_KEY)||'[]');
      return sortRecords(Array.isArray(parsed)?parsed.filter(record=>record&&typeof record.name==='string'&&Number.isFinite(Number(record.clearSeconds))):[]);
    }catch{return [];}
  }
  register(name,game){
    const cleanName=String(name??'').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,16);
    if(!cleanName)return {ok:false,message:'랭킹에 표시할 이름을 입력해 주세요.'};
    if(!game||game.state!=='victory'||!game.player)return {ok:false,message:'게임을 클리어한 기록만 등록할 수 있습니다.'};
    if(!this.storage)return {ok:false,message:'브라우저 로컬 저장소를 사용할 수 없습니다.'};
    const runId=game.runId||this.createRunId();
    const records=this.getRecords();
    const existing=records.find(record=>record.runId===runId);
    if(existing)return {ok:true,duplicate:true,record:existing,rank:sortRecords(records).findIndex(record=>record.runId===runId)+1};
    const player=game.player;
    const relics=[...player.items.entries()].map(([id,count])=>{
      const item=player.catalog?.(id);
      return {id,name:item?.name||id,icon:item?.icon||'◆',grade:item?.grade||'?',desc:item?.desc||'',count};
    });
    const clearSeconds=Math.max(0,Number(game.elapsed)||0);
    const stats={
      attack:Number(player.getAttackPower?.()??player.attack??0),attackSpeed:Number(player.fireRate||0),
      maxHp:Number(player.maxHp||0),defense:Number(player.defense||0),moveSpeed:Number(player.move||0),
      critChance:Number(player.crit||0),critDamage:Number(player.critDamage||0),dodgeChance:Number(player.dodge||0),
      projectileSize:Number(player.projectileSize||1),projectileSpeed:Number(player.projectileSpeed||0),
      level:Number(player.level||1),boostStacks:Number(player.boostStacks||0)
    };
    const record={
      id:this.createRunId(),runId,name:cleanName,clearSeconds,clearTime:game.formatTime(clearSeconds),completedAt:Date.now(),
      rooms:Number(game.roomManager?.room||20),kills:Number(player.kills||0),totalDamage:Math.round(player.damageDealt||0),
      damageTaken:Math.round(player.damageTaken||0),finalHp:Math.ceil(player.hp||0),maxHp:Math.round(player.maxHp||0),
      relicCount:relics.reduce((total,relic)=>total+relic.count,0),relics,stats
    };
    const sorted=sortRecords([...records,record]).slice(0,MAX_RECORDS);
    try{this.storage.setItem(STORAGE_KEY,JSON.stringify(sorted));}
    catch{return {ok:false,message:'랭킹 저장에 실패했습니다. 브라우저 저장 공간을 확인해 주세요.'};}
    return {ok:true,record,rank:sortRecords(sorted).findIndex(item=>item.runId===runId)+1};
  }
}
