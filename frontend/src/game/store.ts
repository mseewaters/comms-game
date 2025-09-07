// src/game/store.ts
import { reactive } from "vue";
import { newGame, playCell } from "./engine";
export const gs = reactive(newGame());

export function reset(seed?:number){ Object.assign(gs, newGame(seed ?? gs.seed)); }
export function play(methodId:string, deliverableId:string, funcId?:any){
  if(funcId){ playCell(gs, methodId, deliverableId, funcId); }
  else { // row scope: forward to meeting_row/review/cc handling
    playCell(gs, methodId, deliverableId, "finance" as any); // dummy; engine branches by method
  }
}
