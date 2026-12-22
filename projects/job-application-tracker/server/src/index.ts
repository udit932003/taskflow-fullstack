import express from 'express';
import cors from 'cors';
import { PrismaClient, Stage } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();
app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.get('/api/applications', async (req, res) => {
  const stage = req.query.stage as string | undefined;
  const q = String(req.query.q ?? '');
  const rows = await prisma.application.findMany({
    where: {
      ...(stage && Object.values(Stage).includes(stage as Stage) ? { stage: stage as Stage } : {}),
      ...(q ? { OR: [{ company: { contains: q } }, { role: { contains: q } }] } : {})
    },
    orderBy: { updatedAt: 'desc' }
  });
  res.json(rows);
});
app.post('/api/applications', async (req, res) => {
  const { company, role, location, jobUrl, stage, appliedAt, notes } = req.body ?? {};
  if (typeof company !== 'string' || !company.trim() || typeof role !== 'string' || !role.trim()) {
    return res.status(400).json({ message: 'Company and role are required.' });
  }
  if (stage && !Object.values(Stage).includes(stage)) return res.status(400).json({ message: 'Invalid application stage.' });
  const created = await prisma.application.create({ data: {
    company: company.trim(), role: role.trim(), location: location || null, jobUrl: jobUrl || null,
    stage: stage || Stage.APPLIED, appliedAt: appliedAt ? new Date(appliedAt) : new Date(), notes: notes || null
  }});
  res.status(201).json(created);
});
app.patch('/api/applications/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ message: 'Invalid application id.' });
  const { company, role, location, jobUrl, stage, appliedAt, notes } = req.body ?? {};
  if (stage && !Object.values(Stage).includes(stage)) return res.status(400).json({ message: 'Invalid application stage.' });
  try {
    const updated = await prisma.application.update({ where: { id }, data: {
      ...(company !== undefined ? { company } : {}), ...(role !== undefined ? { role } : {}),
      ...(location !== undefined ? { location } : {}), ...(jobUrl !== undefined ? { jobUrl } : {}),
      ...(stage ? { stage } : {}), ...(appliedAt ? { appliedAt: new Date(appliedAt) } : {}),
      ...(notes !== undefined ? { notes } : {})
    }});
    res.json(updated);
  } catch { res.status(404).json({ message: 'Application not found.' }); }
});
app.delete('/api/applications/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ message: 'Invalid application id.' });
  try { await prisma.application.delete({ where: { id } }); res.status(204).end(); }
  catch { res.status(404).json({ message: 'Application not found.' }); }
});
const port = Number(process.env.PORT || 5001);
app.listen(port, () => console.log('Job Tracker API running on port ' + port));
