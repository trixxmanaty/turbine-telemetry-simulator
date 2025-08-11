# Turbine Telemetry Simulator

WebSocket at `ws://localhost:8080` (+ optional MQTT).

**Quickstart:**

```bash
npm install
npm run dev
```

You should see:

```
[WS] telemetry on ws://localhost:8080
```

---

## Requirements

* Node.js ≥ 18 (tested on Node 22)
* npm
* (Optional) An MQTT broker (e.g., Mosquitto) if you want MQTT publishing

---

## CLI options

The simulator accepts the following flags:

* `--ws-port <n>` — WebSocket server port (default: `8080`)
* `--mqtt-url <s>` — MQTT broker URL (optional), e.g. `mqtt://localhost:1883`

**Examples:**

```bash
# custom WS port
npm run dev -- --ws-port 9001

# enable MQTT publishing
npm run dev -- --mqtt-url mqtt://localhost:1883

# both together
npm run dev -- --ws-port 9001 --mqtt-url mqtt://localhost:1883
```

---

## WebSocket usage

* Endpoint: `ws://localhost:<port>` (default `8080`)
* On connect, the server sends a hello frame:

```json
{"hello":"ggt-simulator","interval_ms":1000}
```

* Then, a telemetry JSON message is broadcast **once per second** to all connected clients.

**Quick test with wscat**

```bash
npx wscat -c ws://localhost:8080
```

You should see the hello frame followed by live telemetry.

**Quick test in a browser**

```html
<script>
  const ws = new WebSocket("ws://localhost:8080");
  ws.onmessage = (e) => console.log(JSON.parse(e.data));
  ws.onopen = () => console.log("connected");
</script>
```

---

## MQTT usage (optional)

If `--mqtt-url` is provided, the simulator publishes telemetry to topic:

* Topic: `turbine/telemetry`
* Rate: 1 Hz (once per second)

**Example:**

```bash
npm run dev -- --mqtt-url mqtt://localhost:1883
```

**Subscribe (Mosquitto):**

```bash
mosquitto_sub -h localhost -t turbine/telemetry -v
```

---

## Telemetry schema & sample

TypeScript type used by the simulator:

```ts
// src/index.ts
export type Telemetry = {
  ts: number;           // epoch ms
  rpm: number;          // rotational speed
  t_exhaust_c: number;  // exhaust temperature (°C)
  combustor_p_r: number;// combustor pressure ratio
  load_mw: number;      // electrical load (MW)
  vib_mm_s: number;     // vibration (mm/s)
  alarm?: string;       // optional alarm code (rare)
};
```

Example payload:

```json
{
  "ts": 1723382130000,
  "rpm": 3639,
  "t_exhaust_c": 486,
  "combustor_p_r": 12.22,
  "load_mw": 47,
  "vib_mm_s": 2.31,
  "alarm": null
}
```

---

## Scripts

```json
{
  "dev": "tsx src/index.ts",
  "build": "tsc -p tsconfig.json",
  "start": "node dist/index.js"
}
```

---

## Build & run (compiled)

```bash
npm run build
npm run start -- --ws-port 8080 --mqtt-url mqtt://localhost:1883
```

> The compiled artifact is `dist/index.js` and accepts the same CLI flags as `dev`.

---

## Troubleshooting

* \`\` → Install dev deps: `npm i -D tsx typescript @types/node`
* \`\` (or `mqtt`, `commander`, `zod`) → Run `npm install` in the repo root.
* **Port already in use** → Choose another port: `--ws-port 9001` or free the port.
* **MQTT connection fails** → Ensure your broker is reachable; try `mqtt://localhost:1883` locally.
* **Warnings about **\`\`** deprecation** → These come from dependencies and are harmless for dev.

---

## Notes

* The project uses ESM with a dev runner (`tsx`) for zero-config TypeScript execution.
* If you split code into multiple files later under Node ESM, prefer importing local files with explicit extensions in your compiled output (e.g., `import './foo.js'`).

---

## License

MIT
