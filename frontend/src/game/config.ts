// src/game/config.ts
export type FuncId =
  | "finance" | "ops" | "users" | "arch" | "security"
  | "compliance" | "procurement" | "pmo" | "exec";

export const FUNCTIONS: { id: FuncId; name: string }[] = [
  { id: "users", name: "Users" },
  { id: "ops", name: "Product Team" },
  { id: "arch", name: "Architecture" },
  { id: "security", name: "Security" },
  { id: "compliance", name: "Compliance" },
  { id: "finance", name: "Finance" },
  { id: "exec", name: "Exec Sponsor" },
];

export type Deliverable = {
  id: string; title: string; functions: FuncId[];
  prereqs?: string[]; // ids of other deliverables
};
export const DELIVERABLES: Deliverable[] = [
  { id: "hld", title: "High-Level Design", functions: ["users","arch"] },
  { id: "risk_assess", title: "Risk Assessment", functions: ["users","ops","security","compliance"] },
  { id: "arch_review", title: "Architecture Review", functions: ["ops","arch","security"] },
  { id: "estimated_costs", title: "Estimated Costs", functions: ["ops","finance","procurement"] },
  { id: "impl_plan", title: "Implementation Plan", functions: ["ops","users","arch"] },
  { id: "biz_case", title: "Business Case", functions: ["finance","users","exec"] },
];

// Comm methods = your playable cards
export type MethodId = "email"|"meeting"|"review"|"slack"|"cc"|"walkby";
export const METHODS = [
  { id: "email",   name: "Email",   ticks: 1, scope: "cell",  kind:"async",
    tip:"Async ping; non-blocking; may ghost you." },
  { id: "meeting", name: "Meeting", ticks: 1, scope: "cell",  kind:"sync",
    tip:"Synchronous; guaranteed if allowed." },
  { id: "meeting_row", name:"Big Meeting", ticks: 2, scope: "row", kind:"sync",
    tip:"Cross-team sync; costs 2 ticks; wide effect." },
  { id: "review",  name: "Review Board", ticks: 1, scope: "row", kind:"queue",
    tip:"Queue with retries; resolves after delay." },
  { id: "slack",   name: "Slack/Chat", ticks: 1, scope: "row", kind:"pubsub",
    tip:"Broadcast; only helps if subscribed." },
  { id: "cc",      name: "CC Everyone", ticks: 1, scope: "row", kind:"fanout",
    tip:"Fan-out; moves many, increases noise." },
  { id: "walkby",  name: "Walk-By", ticks: 1, scope: "cell", kind:"direct",
    tip:"Direct call; immediate; limited scale." },
] as const;

// Probability table (success chance on d100). Encourage async communications.
export const PROB: Record<FuncId, Record<MethodId| "meeting_row", number>> = {
  users:       { email:75, slack:85, cc:70, review:40,  meeting:100, meeting_row:75,  walkby:100 },
  ops:         { email:70, slack:90, cc:60, review:65,  meeting:100, meeting_row:80,  walkby:100 },
  arch:        { email:65, slack:80, cc:50, review:75,  meeting:100, meeting_row:70,  walkby:100 },
  security:    { email:60, slack:70, cc:45, review:85,  meeting:100, meeting_row:65,  walkby:100 },
  compliance:  { email:50, slack:60, cc:55, review:95,  meeting:100, meeting_row:70,  walkby:100 },
  finance:     { email:45, slack:40, cc:50, review:90,  meeting:100, meeting_row:75,  walkby:100 },
  exec:        { email:20, slack:30, cc:25, review:30,  meeting:100, meeting_row:95,  walkby:40  },
};

// Wrenches (one active at a time). Duration in turns.
export type Wrench = { id:string; name:string; duration:number; effect:"freeze_finance"|"new_template"|"surprise_audit"|"vendor_delay"|"ops_incident"|"noise_spill"|"pivot_ai"|"leadership_shuffle" };
export const WRENCHES: Wrench[] = [
  { id:"budget_freeze", name:"Budget Freeze", duration:2, effect:"freeze_finance" },
  { id:"template_v12", name:"New Template v12.4", duration:2, effect:"new_template" },
  { id:"surprise_audit", name:"Surprise Audit", duration:2, effect:"surprise_audit" },
  { id:"vendor_fire", name:"Vendor Fire Drill", duration:2, effect:"vendor_delay" },
  { id:"ops_incident", name:"Critical Incident", duration:2, effect:"ops_incident" },
  { id:"noise_spill", name:"Noise Spillover", duration:1, effect:"noise_spill" },
  { id:"pivot_ai", name:"Visionary Pivot", duration:0, effect:"pivot_ai" },
  { id:"leadership_shuffle", name:"Leadership Shuffle", duration:1, effect:"leadership_shuffle" },
];
