<template>
  <div class="log">
    <div class="head">Event Log</div>
    <ol>
      <li v-for="(e,i) in display" :key="i">
        <span class="t">T+{{ e.t }}</span>
        <span class="msg" v-html="pretty(e.msg)"></span>
      </li>
    </ol>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { DELIVERABLES } from '../game/config';

const props = defineProps<{ events: { t: number; msg: string }[] }>();

const display = computed(()=> [...props.events].reverse());

// make "CLEARED:xyz" nicer to read
function pretty(msg:string){
  if(msg.startsWith("CLEARED:")){
    const id = msg.split(":")[1];
    const deliverable = DELIVERABLES.find(d => d.id === id);
    const title = deliverable ? deliverable.title : id;
    return `✅ <em>${title}</em> cleared. Bureaucracy defeated (temporarily).`;
  }
  // naive escaping for brevity; you can sanitize if you plan to inject weird stuff
  return msg.replace(/</g,"&lt;").replace(/>/g,"&gt;");
}
</script>

<style scoped>
.log { display:flex; flex-direction:column; gap:6px; flex:1; overflow:hidden; min-height:0; }
.head { font-weight:700; opacity:.8; }
ol { list-style:none; padding:0; margin:0; display:flex; flex-direction:column; gap:4px; overflow-y:auto; flex:1; }
li { display:grid; grid-template-columns: 56px 1fr; gap:8px; align-items:start; }
.t { color:#7a8a9a; font-variant-numeric: tabular-nums; }
.msg { color:#dbe7f3; }
em { color:#9fe3b1; font-style:normal; }
</style>
