<template>
  <div class="hand">
    <button
      v-for="c in cards"
      :key="c"
      class="card"
      :class="{ selected: c === modelValue, disabled: gameOver }"
      @click="onSelect(c)"
      :title="tips[c] || ''"
      :disabled="gameOver"
    >
      {{ labels[c] || c }}
    </button>
    <button v-if="modelValue && !gameOver" class="card clear" @click="$emit('update:modelValue','')" title="Deselect card">
      ✕ Clear
    </button>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ cards: string[]; modelValue: string; gameOver: boolean }>();
const emit = defineEmits<{ (e:'update:modelValue', v:string):void }>();

function onSelect(id:string){
  if (props.gameOver) return;
  emit('update:modelValue', props.modelValue === id ? '' : id);
}

const labels: Record<string,string> = {
  email:"Email", meeting:"Meeting", meeting_row:"Big Meeting",
  review:"Review Board", slack:"Teams thread", cc:"CC Everyone", walkby:"Walk-By"
};

const tips: Record<string,string> = {
  email:"Async ping; non-blocking; may ghost you.",
  meeting:"1:1 sync; guaranteed; costs 1 tick.",
  meeting_row:"Cross-team sync; guaranteed; costs 2 ticks.",
  review:"Queue w/ retries; resolves after a delay.",
  slack:"Pub/Sub; helps only if they're ‘subscribed’.",
  cc:"Fan-out; wider effect, raises Noise.",
  walkby:"Direct call; immediate; doesn’t scale."
};
</script>

<style scoped>
.hand { display:flex; gap:8px; padding:8px 12px; border-top:1px solid var(--line); background: var(--panel); }
.card { background: var(--panel-2); border:1px solid var(--line); border-radius:10px; padding:8px 10px; }
.card.selected { outline:2px solid var(--accent); }
.card.clear { background:#2a1a1a; border-color:#4a2a2a; }
.card.disabled { opacity: 0.5; cursor: not-allowed; }
</style>
