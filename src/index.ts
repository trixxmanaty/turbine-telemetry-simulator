
import { WebSocketServer } from 'ws';
import mqtt from 'mqtt';
import { Command } from 'commander';

const program = new Command();
program.option('--ws-port <n>', 'WebSocket port', '8080').option('--mqtt-url <s>', 'MQTT broker URL (optional)').parse(process.argv);
const opts = program.opts<{wsPort: string, mqttUrl?: string}>();
const wsPort = parseInt(opts.wsPort, 10);

type Telemetry = { ts:number; rpm:number; t_exhaust_c:number; combustor_p_r:number; load_mw:number; vib_mm_s:number; alarm?:string; };
function sample(): Telemetry {
  const t=Date.now(); const base=Math.sin(t/5000);
  const rpm=3600+Math.round(base*50+Math.random()*5);
  const t_exhaust_c=480+Math.round(base*10+Math.random()*2);
  const combustor_p_r=12+(Math.random()*0.3);
  const load_mw=45+Math.round(base*5+Math.random()*1);
  const vib_mm_s=2+Math.random()*0.5;
  const alarm=Math.random()<0.002?'HIGH_VIBRATION':undefined;
  return { ts:t,rpm,t_exhaust_c,combustor_p_r,load_mw,vib_mm_s,alarm };
}

const wss = new WebSocketServer({ port: wsPort });
wss.on('connection', (ws) => { ws.send(JSON.stringify({ hello: 'ggt-simulator', interval_ms: 1000 })); });
setInterval(()=>{ const msg=JSON.stringify(sample()); wss.clients.forEach((c:any)=>c.readyState===1 && c.send(msg)); },1000);
console.log(`[WS] telemetry on ws://localhost:${wsPort}`);

if (opts.mqttUrl) {
  const client = mqtt.connect(opts.mqttUrl);
  client.on('connect', () => console.log(`[MQTT] connected → ${opts.mqttUrl}`));
  setInterval(()=>{ client.publish('turbine/telemetry', JSON.stringify(sample())); },1000);
}
