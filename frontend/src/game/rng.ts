// src/game/rng.ts
export function xorshift(seed:number){ // cute and tiny
  let x = seed || 123456789;
  return () => {
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    // map to [0,1)
    return ((x >>> 0) % 1_000_000) / 1_000_000;
  };
}
export function d100(rand:()=>number){ return Math.floor(rand()*100)+1; }
