<template>
  <div class="queue">
    <div class="head">Review Board Queue</div>
    <div v-if="!items.length" class="empty">No items in queue. Did you bribe the board?</div>
    <ul>
      <li v-for="(q,i) in items" :key="i">
        <div class="badge">⏱ {{ q.turns }}</div>
        <div class="title">{{ title(q.deliverableId) }}</div>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { DELIVERABLES } from "../game/config";
const props = defineProps<{ items: { deliverableId:string; func:string|null; turns:number }[] }>();
function title(id:string){
  return DELIVERABLES.find(d=>d.id===id)?.title ?? id;
}
</script>

<style scoped>
.queue { display:flex; flex-direction:column; gap:8px; }
.head { font-weight:700; opacity:.8; }
.empty { opacity:.6; font-style:italic; }
ul { list-style:none; padding:0; margin:0; display:flex; flex-direction:column; gap:6px; }
li { display:flex; align-items:center; gap:8px; background:#11161c; border:1px solid #2b3b4b; border-radius:8px; padding:6px 8px; }
.badge { background:#1f2833; border:1px solid #2b3b4b; border-radius:6px; padding:2px 6px; font-variant-numeric: tabular-nums; }
.title { flex:1; }
</style>
