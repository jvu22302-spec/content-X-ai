import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { handler as generateHandler } from './netlify/functions/generate';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  app.post('/.netlify/functions/generate', async (req, res) => {
    try {
      const event = {
        body: JSON.stringify(req.body),
        headers: req.headers,
        httpMethod: req.method,
      } as any;
      const resObj = await generateHandler(event, {} as any) as any;
      res.status(resObj?.statusCode || 200).set(resObj?.headers || {}).send(resObj?.body);
    } catch (err: any) {
      console.error(err);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    app.use(express.static(path.join(process.cwd(), 'public')));
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
