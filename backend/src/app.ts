import cors from 'cors';
import express from 'express';
import { authRouter } from './modules/auth/routes.js';
import { githubRouter } from './modules/github/routes.js';
import { projectsRouter } from './modules/projects/routes.js';
import { tracksRouter } from './modules/tracks/routes.js';
import { dashboardRouter } from './modules/dashboard/routes.js';

export const app = express();

app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/auth', authRouter);
app.use('/github', githubRouter);
app.use('/projects', projectsRouter);
app.use('/tracks', tracksRouter);
app.use('/dashboard', dashboardRouter);
