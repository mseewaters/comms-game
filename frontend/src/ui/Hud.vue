<template>
  <header class="hud">
    <div class="left">
      <div class="timer" :title="`Committee in ${max - t} ticks`">
        ⏳ <strong>T+{{ t }}</strong> / {{ max }}
      </div>
      <div class="score" title="Points you will cling to for validation">🏆 {{ score }}</div>
      <div class="noise" :data-level="noiseLevel" title="Noise from CC/Slack chaos">
        🔈 Noise: {{ noise }}
      </div>
    </div>


    <div class="right">
      <slot />
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  t: number; max: number; score: number; noise: number;
}>();
const noiseLevel = computed(()=> props.noise >= 8 ? "high" : props.noise >= 4 ? "med" : "low");
</script>

<style scoped>
.hud { display:flex; align-items:center; justify-content:space-between;
  padding:4px 12px; border-bottom:1px solid #2a2a2a; gap:12px; min-height:36px; }
.left, .right { display:flex; align-items:center; gap:12px; }
.wrench { background:#3b1f1f; color:#ffd7d7; padding:6px 10px; border:1px solid #5a2b2b; border-radius:6px; }
.timer, .score, .noise { background:#11161c; padding:4px 8px; border:1px solid #2b3b4b; border-radius:6px; font-size:0.9rem; }
.noise[data-level="med"] { box-shadow: 0 0 0 2px rgba(255,200,0,.15) inset; }
.noise[data-level="high"]{ box-shadow: 0 0 0 2px rgba(255,80,80,.2) inset; }
</style>
