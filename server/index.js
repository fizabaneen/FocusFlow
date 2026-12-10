import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import app from './src/app.js';

export default app;

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 5000;

  app.listen(port, () => {
    console.log(`FocusFlow API listening on http://localhost:${port}`);
  });
}
