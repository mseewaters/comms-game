<!-- src/App.vue -->
<template>
  <div class="wrap">
    <Hud :t="gs.t" :max="gs.maxT" :score="gs.score" :noise="gs.noise" :wrench="gs.wrench"/>
    <div class="main">
      <BoardMatrix :gs="gs" @dropCell="onDropCell" @dropRow="onDropRow"/>
      <aside class="rail">
        <QueueRail :items="gs.queue"/>
        <Log :events="gs.log"/>
      </aside>
    </div>
    <Hand :cards="cards" @playRow="onPlayRow" @playCell="onPlayCell"/>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { gs, play } from './game/store';
import Hud from './ui/Hud.vue'; 
import Hand from './ui/Hand.vue';
import BoardMatrix from './ui/BoardMatrix.vue'; 
import QueueRail from './ui/QueueRail.vue';
import Log from './ui/Log.vue';

const cards = computed(()=>["email","meeting","meeting_row","review","slack","cc","walkby"]);
function onPlayCell({method, dId, func}:{method:string; dId:string; func:string}){ play(method, dId, func); }
function onPlayRow({method, dId}:{method:string; dId:string}){ play(method, dId); }
function onDropCell(e:any){ /* optional if using native DnD */ }
function onDropRow(e:any){ /* optional */ }
</script>

<style>
.wrap{ display:grid; grid-template-rows:auto 1fr auto; height:100vh; }
.main{ display:grid; grid-template-columns: 1fr 300px; gap:12px; }
</style>
