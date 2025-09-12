// src/game/engine.ts
import { FUNCTIONS, DELIVERABLES, METHODS, PROB, WRENCHES, type FuncId, type Deliverable } from "./config";
import { xorshift, d100 } from "./rng";

export type CellState = "need"|"progress"|"approved";
export type CellKey = `${string}:${FuncId}`;

export type LogEntry = {
  t: number;
  msg: string;
};

export type GameState = {
  seed:number;
  t:number; maxT:number; // ticks until committee
  score:number; noise:number;
  gameOver: boolean;
  hand: string[];              // method ids
  queue: { deliverableId:string; func:FuncId|null; turns:number }[];
  cells: Record<CellKey, CellState>;
  deliverables: Deliverable[];
  rand: ()=>number;
  log: LogEntry[];
};

export function newGame(seed:number=Number(new Date().toISOString().slice(0,10).replace(/-/g,""))): GameState {
  const rand = xorshift(seed);
  const deliverables = structuredClone(DELIVERABLES);
  const cells: GameState["cells"] = {};
  for(const d of deliverables){
    for(const f of d.functions){
      cells[`${d.id}:${f}`] = "need";
    }
  }
  return {
    seed, t:0, maxT:10, score:0, noise:0, gameOver: false,
    hand: ["email","meeting","review","slack","cc"], // simple fixed hand for v1
    queue: [],
    cells, deliverables,
    rand, log: [{ t: 0, msg: "Welcome to Tech Capital Governance Review. Condolences." }]
  };
}

// Helper
function approve(gs:GameState, dId:string, f:FuncId){ gs.cells[`${dId}:${f}`] = "approved"; }
function isRowCleared(gs:GameState, dId:string){
  const d = gs.deliverables.find(x=>x.id===dId)!;
  return d.functions.every(f => gs.cells[`${dId}:${f}`] === "approved");
}
function addLog(gs:GameState, msg:string){ gs.log.push({ t: gs.t, msg }); }
function getDeliverableTitle(dId:string){ 
  const deliverable = DELIVERABLES.find(d => d.id === dId);
  return deliverable ? deliverable.title : dId;
}

export function playCell(gs:GameState, methodId:string, dId:string, func:FuncId){
  // Don't allow actions if game is over
  if (gs.gameOver) return;
  
  // Handle row-scoped methods first (they don't target individual cells)
  if(methodId==="review"){ // queue it with a small random delay
    const delay = 1 + Math.floor(gs.rand()*3); // 1-3 turns
    gs.queue.push({ deliverableId:dId, func:null, turns:delay });
    gs.t += 1;
    addLog(gs, `Submitted ${getDeliverableTitle(dId)} to Review Board (resolves in ${delay}).`);
    endTurn(gs); return;
  }

  if(methodId==="cc"){ 
    gs.noise += 2; 
    gs.t += 1;
    addLog(gs, `CC Everyone increased noise.`);
    const d = gs.deliverables.find(x=>x.id===dId)!;
    for(const f of d.functions){
      const prob = PROB[f]["cc"]; 
      const roll2 = d100(gs.rand);
      if(gs.cells[`${dId}:${f}`] !== "approved" && roll2 <= prob) {
        approve(gs,dId,f);
        addLog(gs, `CC reached ${f} on ${getDeliverableTitle(dId)}.`);
      }
    }
    // Check if CC completed the deliverable and mark it to avoid duplicate
    if(isRowCleared(gs, dId) && !gs.log.some(entry => entry.msg === `CLEARED:${dId}`)){
      addLog(gs, `CLEARED:${dId}`);
    }
    endTurn(gs); return;
  }

  if(methodId==="meeting_row"){ // cross-team meeting, probabilistic now
    const d = gs.deliverables.find(x=>x.id===dId)!;
    const tickCost = Math.max(1, d.functions.length - 1); // function count minus 1, minimum 1
    gs.t += tickCost;
    
    let anySuccess = false;
    for(const f of d.functions){
      const prob = PROB[f]["meeting_row"];
      const roll = d100(gs.rand);
      if(roll <= prob) {
        approve(gs,dId,f);
        anySuccess = true;
      }
    }
    
    if(anySuccess) {
      addLog(gs, `Big Meeting made progress on ${getDeliverableTitle(dId)} (${tickCost} turns).`);
    } else {
      addLog(gs, `Big Meeting fizzled on ${getDeliverableTitle(dId)} - everyone talked past each other.`);
    }
    
    // Check if completed
    if(isRowCleared(gs, dId) && !gs.log.some(entry => entry.msg === `CLEARED:${dId}`)){
      addLog(gs, `CLEARED:${dId}`);
    }
    endTurn(gs); return;
  }

  if(methodId==="slack"){ // row-level slack
    gs.t += 1;
    addLog(gs, `Teams thread started for ${getDeliverableTitle(dId)}.`);
    const d = gs.deliverables.find(x=>x.id===dId)!;
    for(const f of d.functions){
      const prob = PROB[f]["slack"];
      const roll = d100(gs.rand);
      if(prob > 0 && roll <= prob) {
        approve(gs,dId,f);
        addLog(gs, `${f} responded to Teams thread.`);
      }
    }
    // Check if completed
    if(isRowCleared(gs, dId) && !gs.log.some(entry => entry.msg === `CLEARED:${dId}`)){
      addLog(gs, `CLEARED:${dId}`);
    }
    endTurn(gs); return;
  }

  // Handle cell-scoped methods (they target individual cells)
  const cell = gs.cells[`${dId}:${func}`];
  if(!cell || cell==="approved") {
    return;
  }

  const p = PROB[func][methodId as any] ?? 0;
  const roll = d100(gs.rand);
  
  if(methodId==="meeting"){ // deterministic success unless special rule says otherwise
    approve(gs,dId,func); 
    gs.t += 1;
    addLog(gs, `Meeting moved ${func} on ${getDeliverableTitle(dId)}.`); 
    // Check if this approval completed the deliverable
    if(isRowCleared(gs, dId) && !gs.log.some(entry => entry.msg === `CLEARED:${dId}`)){
      addLog(gs, `CLEARED:${dId}`);
    }
    endTurn(gs); return;
  }
  if(methodId==="walkby"){ 
    approve(gs,dId,func); 
    gs.t += 1;
    addLog(gs, `Walk-by nudged ${func} on ${getDeliverableTitle(dId)}.`); 
    // Check if this approval completed the deliverable
    if(isRowCleared(gs, dId) && !gs.log.some(entry => entry.msg === `CLEARED:${dId}`)){
      addLog(gs, `CLEARED:${dId}`);
    }
    endTurn(gs); return; 
  }

  // email default stochastic
  gs.t += 1;
  if(roll <= p){ 
    approve(gs,dId,func); 
    addLog(gs, `${methodId} worked on ${func}/${getDeliverableTitle(dId)} (roll ${roll} ≤ ${p}).`); 
    // Check if this approval completed the deliverable
    if(isRowCleared(gs, dId) && !gs.log.some(entry => entry.msg === `CLEARED:${dId}`)){
      addLog(gs, `CLEARED:${dId}`);
    }
  } else { 
    addLog(gs, `${methodId} fizzled on ${func}/${getDeliverableTitle(dId)} (roll ${roll} > ${p}).`); 
  }
  endTurn(gs);
}

export function endTurn(gs:GameState){
  // process queue
  for(const q of gs.queue){ q.turns--; }
  const ready = gs.queue.filter(q=>q.turns<=0);
  gs.queue = gs.queue.filter(q=>q.turns>0);
  for(const r of ready){
    // When review resolves, approve ALL mapped functions for that deliverable that like queues
    const d = gs.deliverables.find(x=>x.id===r.deliverableId)!;
    for(const f of d.functions){
      const p = PROB[f]["review"];
      if(gs.cells[`${d.id}:${f}`] !== "approved" && p>0) approve(gs,d.id,f);
    }
    addLog(gs, `Review Board resolved ${d.title}.`);
  }

  // scoring tick: small decay for time, bonus on clear
  gs.score = Math.max(0, gs.score - 2);
  // row clear bonuses
  for(const d of gs.deliverables){
    if(isRowCleared(gs, d.id) && !gs.log.some(entry => entry.msg === `CLEARED:${d.id}`)){
      gs.score += 50; 
      addLog(gs, `CLEARED:${d.id}`);
    }
  }
  
  // Check for victory/game over conditions after processing everything
  if (!gs.gameOver) {
    const clearedCount = gs.deliverables.filter(d => isRowCleared(gs, d.id)).length;
    const totalCount = gs.deliverables.length;
    
    // Debug logging
    const clearedNames = gs.deliverables.filter(d => isRowCleared(gs, d.id)).map(d => d.id);
    console.log(`DEBUG: Turn ${gs.t}, Cleared: ${clearedCount}/${totalCount} [${clearedNames.join(', ')}]`);
    
    if (clearedCount === totalCount) {
      gs.gameOver = true;
      if (gs.t >= gs.maxT) {
        addLog(gs, `🎉 VICTORY! All deliverables approved on the final turn! Tech Capital Governance Review accepts your proposal!`);
      } else {
        addLog(gs, `🎉 VICTORY! All deliverables approved with time to spare. Tech Capital Governance Review accepts your proposal!`);
      }
    } else if (gs.t >= gs.maxT) {
      gs.gameOver = true;
      addLog(gs, `❌ GAME OVER: Time's up! Only ${clearedCount}/${totalCount} deliverables approved. Your proposal was rejected by Tech Capital Governance Review due to insufficient preparation.`);
    }
  }
}


function tick(gs:GameState, n:number){ gs.t += n; endTurn(gs); }
