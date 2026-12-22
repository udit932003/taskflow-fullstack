import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { PrismaClient, Prisma, TaskStatus, TaskPriority } from '@prisma/client';
import { z, ZodError } from 'zod';

const app = express();
const prisma = new PrismaClient();
app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173' }));
app.use(express.json());

const taskInput = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().max(2000).optional().nullable(),
  status: z.nativeEnum(TaskStatus).optional(),
  priority: z.nativeEnum(TaskPriority).optional()
});

app.get('/health', (_req, res) => res.json({ ok: true, service: 'taskflow-api' }));

app.get('/api/tasks', async (req, res, next) => {
  try {
    const status = req.query.status;
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (status && !Object.values(TaskStatus).includes(String(status) as TaskStatus)) {
      return res.status(400).json({ message: 'Invalid task status' });
    }
    const tasks = await prisma.task.findMany({
      where: {
        ...(status ? { status: String(status) as TaskStatus } : {}),
        ...(q ? { title: { contains: q } } : {})
      },
      orderBy: { updatedAt: 'desc' }
    });
    res.json(tasks);
  } catch (error) { next(error); }
});

app.get('/api/tasks/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ message: 'Invalid task id' });
    const task = await prisma.task.findUnique({ where: { id } });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (error) { next(error); }
});

app.post('/api/tasks', async (req, res, next) => {
  try {
    const input = taskInput.parse(req.body);
    const task = await prisma.task.create({ data: {
      title: input.title, description: input.description ?? null,
      status: input.status ?? TaskStatus.TODO, priority: input.priority ?? TaskPriority.MEDIUM
    }});
    res.status(201).json(task);
  } catch (error) { next(error); }
});

app.patch('/api/tasks/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ message: 'Invalid task id' });
    const input = taskInput.partial().parse(req.body);
    const task = await prisma.task.update({ where: { id }, data: input });
    res.json(task);
  } catch (error) { next(error); }
});

app.delete('/api/tasks/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ message: 'Invalid task id' });
    await prisma.task.delete({ where: { id } });
    res.status(204).send();
  } catch (error) { next(error); }
});

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (error instanceof ZodError) return res.status(400).json({ message: 'Validation failed', errors: error.issues });
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
    return res.status(404).json({ message: 'Task not found' });
  }
  console.error(error);
  res.status(500).json({ message: 'Internal server error' });
});

const port = Number(process.env.PORT ?? 5000);
app.listen(port, () => console.log(`TaskFlow API running on http://localhost:${port}`));
