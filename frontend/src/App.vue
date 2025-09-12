<template>
  <div class="wrap">
    <Hud :t="gs.t" :max="gs.maxT" :score="gs.score" :noise="gs.noise" />
    <div class="instructions">
      <p><strong>Goal:</strong> Get all deliverables approved before T+10. Select a card, then click cells (Email, Slack, etc.) or row headers (Big Meeting, Review Board, CC Everyone) to communicate.</p>
    </div>
    <Hand :cards="cards" v-model="selected" :gameOver="gs.gameOver" />
    <div class="main">
      <BoardMatrix
        :gs="gs"
        :selected="selected"
        :gameOver="gs.gameOver"
        @playCell="onPlayCell"
        @playRow="onPlayRow"
      />
      <aside class="rail">
        <QueueRail :items="gs.queue"/>
        <Log :events="gs.log"/>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { gs } from "./game/store";
import { playCell as enginePlayCell } from "./game/engine"; // direct call to keep it explicit
import Hud from "./ui/Hud.vue";
import Hand from "./ui/Hand.vue";
import BoardMatrix from "./ui/BoardMatrix.vue";
import QueueRail from "./ui/QueueRail.vue";
import Log from "./ui/Log.vue";

const selected = ref<string>(""); // currently selected card
const cards = computed(()=>["email","meeting","meeting_row","review","slack","cc","walkby"]);

function onPlayCell({ dId, func }: { dId:string; func:string }) {
  if(!selected.value || gs.gameOver) return;
  enginePlayCell(gs, selected.value, dId, func as any);
  selected.value = ""; // auto-deselect after play (keeps turns snappy)
}
function onPlayRow({ dId }: { dId:string }) {
  if(!selected.value || gs.gameOver) return;
  enginePlayCell(gs, selected.value, dId, "finance" as any); // engine branches on method type
  selected.value = "";
}
</script>
