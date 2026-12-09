export class ResultScreen {
  constructor(game){this.game=game;this.root=document.getElementById('overlay');}
  show(win){
    const g=this.game,p=g.player,room=g.roomManager.room;
    const items=[...p.items.entries()].map(([id,count])=>`${p.catalog(id)?.name||id}${count>1?` ×${count}`:''}`).join(' · ')||'획득한 유물 없음';
    const finalStats=`ATK ${p.getAttackPower().toFixed(1)} · SPD ${p.fireRate.toFixed(2)} · DEF ${p.defense.toFixed(1)} · CRIT ${Math.round(p.crit*100)}% · MOVE ${Math.round(p.move)} · DODGE ${Math.round(p.dodge*100)}%`;
    this.game.ui.showHud(false);
    this.root.innerHTML=`<div class="modal result-modal ${win?'victory-modal':'gameover-modal'}"><div class="eyebrow">${win?'THE ABYSS HAS FALLEN':'YOUR SOUL FADES'}</div><div class="game-title" style="font-size:44px">${win?'VICTORY':'GAME OVER'}</div><div class="ornament"></div><div class="section-title">${win?'심연의 왕좌를 정복했다':'잿빛 장막에 삼켜졌다'}</div>${win?`<section class="rank-submit-panel rank-submit-panel-prominent" aria-label="클리어 기록 랭킹 등록"><div class="rank-submit-heading">🏆 CLEAR TIME RANKING</div><div class="rank-submit-explain">클리어 기록을 랭킹에 남기려면 이름을 입력하고 등록 버튼을 눌러 주세요.</div><div class="rank-submit-row"><input id="rank-name" maxlength="16" autocomplete="nickname" placeholder="여기에 이름 입력 (최대 16자)" aria-label="랭킹에 등록할 이름"><button class="game-btn rank-submit-button" id="rank-submit" type="button">랭킹 등록</button></div><p id="rank-feedback" role="status" aria-live="polite">등록은 선택 사항입니다. 등록하지 않아도 클리어 기록에는 영향이 없습니다.</p><small>이 기록은 현재 브라우저에 저장됩니다.</small></section>`:''}<div class="result-stats"><div class="result-stat"><small>${win?'CLEAR TIME':'SURVIVAL TIME'}</small><b>${g.formatTime(g.elapsed)}</b></div><div class="result-stat"><small>ROOM REACHED</small><b>${room} / 20</b></div><div class="result-stat"><small>ENEMIES SLAIN</small><b>${p.kills}</b></div><div class="result-stat"><small>TOTAL DAMAGE</small><b>${Math.round(p.damageDealt)}</b></div><div class="result-stat"><small>FINAL HP</small><b>${Math.ceil(p.hp)} / ${Math.round(p.maxHp)}</b></div><div class="result-stat"><small>RELICS</small><b>${[...p.items.values()].reduce((a,b)=>a+b,0)}</b></div></div><div class="result-loot"><b style="color:#d8bd8d">사망 여부: ${win?'사망 없음':'사망함'} · 최종 스테이지: ${Math.ceil(room/4)} / 5</b><br><b style="color:#d8bd8d">최종 능력치</b><br>${finalStats}<br><b style="color:#d8bd8d">획득 유물</b><br>${items}</div><div class="btn-row"><button class="game-btn" id="again">다시 시작</button><button class="game-btn secondary" id="home">메인 메뉴</button></div></div>`;
    if(win){
      const input=this.root.querySelector('#rank-name');
      const submit=this.root.querySelector('#rank-submit');
      const feedback=this.root.querySelector('#rank-feedback');
      const save=()=>{
        const result=g.ranking.register(input?.value,g);
        if(result.ok){
          feedback.textContent=result.duplicate?`이미 등록된 기록입니다. 현재 ${result.rank}위입니다.`:`${result.rank}위로 랭킹에 등록했습니다! (${result.record?.clearTime||g.formatTime(g.elapsed)})`;
          input.disabled=true;submit.disabled=true;submit.textContent='등록 완료';
          this.root.querySelector('.rank-submit-panel')?.classList.add('rank-submit-saved');
        }else{feedback.textContent=result.message||'랭킹 등록에 실패했습니다.';this.root.querySelector('.rank-submit-panel')?.classList.add('rank-submit-error');}
      };
      submit.addEventListener('click',save);
      input.addEventListener('keydown',event=>{if(event.key==='Enter')save();});
    }
    this.root.querySelector('#again').onclick=()=>this.game.start();
    this.root.querySelector('#home').onclick=()=>this.game.toMenu();
  }
}
