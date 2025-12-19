import { Hono } from 'hono';

// type Bindings = {
//   TRACES: KVNamespace;
// };

const app = new Hono();

app.get('/', (c) => {
  return c.text('Natto - OpenTelemetry Trace Viewer');
});

app.get('/health', (c) => {
  return c.json({ status: 'ok' });
});

export default app;
