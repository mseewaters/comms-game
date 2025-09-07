// src/game/engine.ts
import { FUNCTIONS, DELIVERABLES, METHODS, PROB, WRENCHES, type FuncId, type Deliverable } from "./config";
import { xorshift, d100 } from "./rng";

export type CellState = "need"|"progress"|"approved";
export type CellKey = `${string}:${FuncId}`;

export type GameState = {
  seed:number;
  t:number; maxT:number; // ticks until committee
  score:number; noise:number;
  hand: string[];              // method ids
  queue: { deliverableId:string; func:FuncId|null; turns:number }[];
  wrench?: { id:string; name:string; turns:number; effect:string };
  cells: Record<CellKey, CellState>;
  deliverables: Deliverable[];
  rand: ()=>number;
  log: string[];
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
    seed, t:0, maxT:10, score:0, noise:0,
    hand: ["email","meeting","review","slack","cc"], // simple fixed hand for v1
    queue: [],
    cells, deliverables,
    rand, log: ["Welcome to Tech Capital Governance Review. Condolences."]
  };
}

// Helper
function approve(gs:GameState, dId:string, f:FuncId){ gs.cells[`${dId}:${f}`] = "approved"; }
function isRowCleared(gs:GameState, dId:string){
  const d = gs.deliverables.find(x=>x.id===dId)!;
  return d.functions.every(f => gs.cells[`${dId}:${f}`] === "approved");
}

export function playCell(gs:GameState, methodId:string, dId:string, func:FuncId){
  const cell = gs.cells[`${dId}:${func}`];
  if(!cell || cell==="approved") return;

  // Wrench effects (examples)
  if(gs.wrench?.effect==="freeze_finance" && func==="finance"){ gs.log.push("Finance frozen by Budget Freeze."); tick(gs,1); return; }
  if(gs.wrench?.effect==="ops_incident" && func!=="ops" && Object.keys(gs.cells).some(k=>k.endsWith(":ops") && gs.cells[k]!=="approved")){
    gs.log.push("Ops blocking approvals until an Ops cell is cleared."); tick(gs,1); return;
  }

  const p = PROB[func][methodId as any] ?? 0;
  const roll = d100(gs.rand);
  if(methodId==="meeting"){ // deterministic success unless special rule says otherwise
    approve(gs,dId,func); gs.log.push(`Meeting moved ${func} on ${dId}.`); tick(gs,1); return;
  }
  if(methodId==="walkby"){ approve(gs,dId,func); gs.log.push(`Walk-by nudged ${func} on ${dId}.`); tick(gs,1); return; }
  if(methodId==="slack" && p===0){ gs.log.push(`${func} ignored Slack.`); tick(gs,1); return; }

  if(methodId==="review"){ // queue it with a small random delay
    const delay = 1 + Math.floor(gs.rand()*2); // 1-2 turns
    gs.queue.push({ deliverableId:dId, func:null, turns:delay });
    gs.log.push(`Submitted ${dId} to Review Board (resolves in ${delay}).`);
    tick(gs,1); return;
  }

  if(methodId==="cc"){ gs.noise += 2; gs.log.push(`CC Everyone increased noise.`); // fan-out: try for all mapped functions
    const d = gs.deliverables.find(x=>x.id===dId)!;
    for(const f of d.functions){
      const prob = PROB[f]["cc"]; const roll2 = d100(gs.rand);
      if(gs.cells[`${dId}:${f}`] !== "approved" && roll2 <= prob) approve(gs,dId,f);
    }
    tick(gs,1); return;
  }

  if(methodId==="meeting_row"){ // cross-team meeting, deterministic
    const d = gs.deliverables.find(x=>x.id===dId)!;
    for(const f of d.functions){ approve(gs,dId,f); }
    gs.log.push(`Big Meeting cleared ${dId} across teams.`);
    tick(gs,2); return;
  }

  // email/slack default stochastic
  if(roll <= p){ approve(gs,dId,func); gs.log.push(`${methodId} worked on ${func}/${dId} (roll ${roll} ≤ ${p}).`); }
  else { gs.log.push(`${methodId} fizzled on ${func}/${dId} (roll ${roll} > ${p}).`); }
  tick(gs,1);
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
    gs.log.push(`Review Board resolved ${d.title}.`);
  }

  // every 3rd turn: maybe spawn / tick wrench
  if(gs.wrench){
    gs.wrench.turns--; if(gs.wrench.turns<=0){ gs.log.push(`Wrench cleared: ${gs.wrench.name}.`); gs.wrench = undefined; }
  } else if ((gs.t>0) && gs.t % 3 === 0){ maybeRollWrench(gs); }

  // scoring tick: small decay for time, bonus on clear
  gs.score = Math.max(0, gs.score - 2);
  // row clear bonuses
  for(const d of gs.deliverables){
    if(isRowCleared(gs, d.id) && !gs.log.includes(`CLEARED:${d.id}`)){
      gs.score += 50; gs.log.push(`CLEARED:${d.id}`); gs.log.push(`✅ ${d.title} approved across teams.`);
    }
  }
}

function maybeRollWrench(gs:GameState){
  const r = WRENCHES[Math.floor(gs.rand()*WRENCHES.length)];
  // One-at-a-time rules
  if(r.effect==="pivot_ai"){
    // add a new deliverable mid-run
    const d = { id:"ai_wp", title:"AI Strategy Whitepaper", functions:["arch","security","pmo"] as FuncId[] };
    gs.deliverables.push(d);
    for(const f of d.functions){ gs.cells[`${d.id}:${f}`] = "need"; }
    gs.log.push(`⚠ Wrench: ${r.name} — New deliverable added.`);
    return;
  }
  gs.wrench = { id:r.id, name:r.name, turns:r.duration, effect:r.effect };
  gs.log.push(`⚠ Wrench: ${r.name} active for ${r.duration} turns.`);
}

function tick(gs:GameState, n:number){ gs.t += n; endTurn(gs); }
