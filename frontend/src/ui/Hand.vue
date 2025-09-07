<!-- src/ui/Hand.vue -->
<template>
  <div class="hand">
    <div v-for="c in cards" :key="c" class="card" draggable="true"
         @dragstart="drag=c" @dragend="drag=''">
      {{ label(c) }}
    </div>
  </div>
</template>
<script setup lang="ts">
const props = defineProps<{ cards:string[] }>();
const emit = defineEmits(['playRow','playCell']);
let drag = $ref("");
function label(id:string){
  return ({email:"Email", meeting:"Meeting", meeting_row:"Big Meeting", review:"Review Board", slack:"Slack", cc:"CC Everyone", walkby:"Walk-By"} as any)[id] || id;
}
// For a quick prototype, you can also add click-to-apply instead of DnD
</script>
<style>
.hand{ display:flex; gap:8px; padding:8px; border-top:1px solid #2a2a2a; }
.card{ background:#1f2833; padding:6px 10px; border:1px solid #2b3b4b; border-radius:4px; }
.card:hover{ outline:1px dashed #6cf; cursor:grab; }
</style>
