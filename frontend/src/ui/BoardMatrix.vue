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
        <!-- Row header: click applies selected row-scoped methods -->
        <td class="rowhdr"
            :class="{clickable: canPlayRow, dim: props.selected && !canPlayRow}"
            @click="canPlayRow && emit('playRow', { dId: d.id })">
          {{ d.title }}
        </td>

        <!-- Cells: click applies selected cell-scoped methods -->
        <td v-for="f in funcs" :key="f.id"
            :class="cellClass(d.id, f.id)"
            @click="canPlayCell && emit('playCell', { dId: d.id, func: f.id })">
          <Cell :state="state(d.id,f.id)"/>
        </td>

        <td>{{ cleared(d.id) }}/{{ required(d.id) }}</td>
      </tr>
    </tbody>
  </table>
</template>

<script setup lang="ts">
import Cell from "./Cell.vue";
import { FUNCTIONS } from "../game/config";
import { computed } from "vue";

const props = defineProps<{ gs:any; selected:string; gameOver:boolean }>();
const emit = defineEmits<{
  (e:'playCell', p:{ dId:string; func:string }): void;
  (e:'playRow',  p:{ dId:string }): void;
}>();

const funcs = FUNCTIONS;

// only allow row-click for row-scoped cards; cell-click for cell-scoped cards
const ROW_METHODS = new Set(["meeting_row","review","cc","slack"]);
const CELL_METHODS = new Set(["email","meeting","walkby"]);

const canPlayRow  = computed(()=> ROW_METHODS.has(props.selected) && !props.gameOver);
const canPlayCell = computed(()=> CELL_METHODS.has(props.selected) && !props.gameOver);

function state(dId:string,fId:string){ return props.gs.cells[`${dId}:${fId}`] ?? "inactive"; }
function required(dId:string){ const d=props.gs.deliverables.find((x:any)=>x.id===dId)!; return d.functions.length; }
function cleared(dId:string){ const d=props.gs.deliverables.find((x:any)=>x.id===dId)!; return d.functions.filter((f:any)=>props.gs.cells[`${dId}:${f}`]==="approved").length; }
function cellClass(dId:string,fId:string){
  const s = state(dId,fId);
  const base = s==="approved" ? "approved" : s==="need" ? "need" : s==="progress" ? "progress" : "inactive";
  // dim non-clickable targets when a card is selected
  const dimCell = props.selected && !canPlayCell.value;
  return [base, (dimCell && 'dim')].filter(Boolean).join(' ');
}
</script>

<style scoped>
.rowhdr { background:#0f141a; font-weight:600; }
.rowhdr.dim { opacity: .6; pointer-events: none; }
.clickable { outline:1px dashed var(--accent); cursor:pointer; }
td.dim { opacity: .6; pointer-events: none; }
</style>
