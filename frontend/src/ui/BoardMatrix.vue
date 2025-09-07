<!-- src/ui/BoardMatrix.vue -->
<template>
  <table class="matrix">
    <thead>
      <tr>
        <th>Deliverable</th>
        <th v-for="f in funcs" :key="f.id">{{ f.name }}</th>
        <th>Status</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="d in gs.deliverables" :key="d.id">
        <td class="rowhdr" @dragover.prevent @drop="emit('dropRow',{dId:d.id})">{{ d.title }}</td>
        <td v-for="f in funcs" :key="f.id"
            :class="cellClass(d.id, f.id)"
            @dragover.prevent
            @drop="emit('dropCell',{dId:d.id, func:f.id})">
          <Cell :state="state(d.id,f.id)"/>
        </td>
        <td>{{ cleared(d.id) }}/{{ required(d.id) }}</td>
      </tr>
    </tbody>
  </table>
</template>

<script setup lang="ts">
import { FUNCTIONS } from '../game/config';
const props = defineProps<{ gs:any }>();
const emit = defineEmits(['dropCell','dropRow']);
const funcs = FUNCTIONS;
function state(dId:string,fId:string){ return props.gs.cells[`${dId}:${fId}`] ?? "inactive"; }
function required(dId:string){ const d=props.gs.deliverables.find((x:any)=>x.id===dId)!; return d.functions.length; }
function cleared(dId:string){ const d=props.gs.deliverables.find((x:any)=>x.id===dId)!; return d.functions.filter((f:any)=>props.gs.cells[`${dId}:${f}`]==="approved").length; }
function cellClass(dId:string,fId:string){
  const s = state(dId,fId);
  return s==="approved" ? "approved" : s==="need" ? "need" : s==="progress" ? "progress" : "inactive";
}
</script>

<style>
.matrix{ width:100%; border-collapse:collapse; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
th,td{ border-bottom:1px solid #2a2a2a; padding:8px; }
.need{ background:#17212b } .approved{ background:#15351e } .inactive{ background:#0e0e0e; color:#555 }
.rowhdr{ background:#101418; cursor:alias; }
</style>
