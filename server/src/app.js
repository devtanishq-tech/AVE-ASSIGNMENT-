import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import profileRoutes from './routes/profile.routes.js';
import projectsRoutes from './routes/projects.routes.js';
import notFound from './middleware/notFound.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();
const currentDir = path.dirname(fileURLToPath(import.meta.url));
app.disable('x-powered-by');
app.use(express.json());
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/profile', profileRoutes);
app.use('/api/projects', projectsRoutes);

const clientDist = path.resolve(currentDir, '../../client/dist');
app.use(express.static(clientDist));
app.get('*', (_req, res, next) => res.sendFile(path.join(clientDist, 'index.html'), error => error && next()));
app.use(notFound);
app.use(errorHandler);

export default app;
