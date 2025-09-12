<template>
  <div class="cell" :data-state="state" :title="tooltip">
    <span v-if="state==='approved'">✓</span>
    <span v-else-if="state==='progress'">⟳</span>
    <span v-else-if="state==='need'">□</span>
    <span v-else>—</span>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ state: "need"|"progress"|"approved"|"inactive" }>();
const tooltip = ({
  approved: "Approved. Miracles do happen.",
  progress: "Resolving… imagine productivity.",
  need: "Needs approval. Obviously.",
  inactive: "Not required for this deliverable."
} as const)[props.state];
</script>

<style scoped>
.cell {
  display:flex; align-items:center; justify-content:center;
  min-height:32px; font-weight:600; letter-spacing:0.5px;
}
:root { --ok:#1f6f3d; --need:#17212b; --prog:#23384a; --off:#0e0e0e; }
[data-state="approved"] { background: var(--ok); color:#cfe9d6; }
[data-state="need"]     { background: var(--need); color:#c7d1db; }
[data-state="progress"] { background: var(--prog); color:#d1e7ff; }
[data-state="inactive"] { background: var(--off);  color:#666; }
</style>
