import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from './prisma.js';
import { requireAuth, signToken } from './auth.js';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1).optional(),
  defaultCurrency: z.string().min(3).max(3).default('USD')
});

app.post('/auth/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const { email, password, name, defaultCurrency } = parsed.data;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return res.status(409).json({ error: 'Email already registered' });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      name
    }
  });
  const personalSpace = await prisma.space.create({
    data: {
      name: name ? `Personal de ${name}` : 'Personal',
      type: 'PERSONAL',
      defaultCurrency,
      members: {
        create: [{ userId: user.id }]
      }
    }
  });
  const token = signToken({ userId: user.id });
  return res.json({ token, user, personalSpaceId: personalSpace.id });
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

app.post('/auth/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = signToken({ userId: user.id });
  return res.json({ token, user });
});

app.use(requireAuth);

app.use(async (req, res, next) => {
  const userId = (req as any).userId as string;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    return res.status(401).json({ error: 'Invalid user' });
  }
  return next();
});

app.get('/me', async (req, res) => {
  const userId = (req as any).userId as string;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  res.json({ user });
});

app.get('/spaces', async (req, res) => {
  const userId = (req as any).userId as string;
  const spaces = await prisma.space.findMany({
    where: { members: { some: { userId } } },
    include: { members: true }
  });
  res.json({ spaces });
});

const spaceSchema = z.object({
  name: z.string().min(1),
  defaultCurrency: z.string().min(3).max(3),
  type: z.enum(['PERSONAL', 'GROUP']).default('GROUP')
});

app.post('/spaces', async (req, res) => {
  const userId = (req as any).userId as string;
  const parsed = spaceSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const space = await prisma.space.create({
    data: {
      name: parsed.data.name,
      defaultCurrency: parsed.data.defaultCurrency,
      type: parsed.data.type,
      members: { create: [{ userId }] }
    }
  });
  res.json({ space });
});

const addMemberSchema = z.object({
  email: z.string().email()
});

app.post('/spaces/:spaceId/members', async (req, res) => {
  const userId = (req as any).userId as string;
  const { spaceId } = req.params;
  const parsed = addMemberSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const space = await prisma.space.findFirst({
    where: { id: spaceId, members: { some: { userId } } }
  });
  if (!space) {
    return res.status(404).json({ error: 'Space not found' });
  }
  const member = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!member) {
    return res.status(404).json({ error: 'User not found' });
  }
  await prisma.spaceMember.upsert({
    where: { userId_spaceId: { userId: member.id, spaceId } },
    create: { userId: member.id, spaceId },
    update: {}
  });
  res.json({ ok: true });
});

const accountSchema = z.object({
  name: z.string().min(1),
  type: z.enum(['CASH', 'BANK', 'CREDIT_CARD']),
  currency: z.string().min(3).max(3),
  isSavings: z.boolean().optional(),
  icon: z.string().optional(),
  initialAmount: z.number().optional(),
  creditCardCutoff: z.string().datetime().optional(),
  creditCardDue: z.string().datetime().optional()
});

app.get('/spaces/:spaceId/accounts', async (req, res) => {
  const userId = (req as any).userId as string;
  const { spaceId } = req.params;
  const accounts = await prisma.account.findMany({
    where: { spaceId, space: { members: { some: { userId } } } }
  });
  res.json({ accounts });
});

app.post('/spaces/:spaceId/accounts', async (req, res) => {
  const userId = (req as any).userId as string;
  const { spaceId } = req.params;
  const parsed = accountSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const space = await prisma.space.findFirst({
    where: { id: spaceId, members: { some: { userId } } }
  });
  if (!space) {
    return res.status(404).json({ error: 'Space not found' });
  }
  const account = await prisma.account.create({
    data: {
      spaceId,
      name: parsed.data.name,
      type: parsed.data.type,
      currency: parsed.data.currency,
      isSavings: parsed.data.isSavings ?? false,
      icon: parsed.data.icon,
      initialAmount: parsed.data.initialAmount,
      creditCardCutoff: parsed.data.creditCardCutoff ? new Date(parsed.data.creditCardCutoff) : null,
      creditCardDue: parsed.data.creditCardDue ? new Date(parsed.data.creditCardDue) : null
    }
  });
  res.json({ account });
});

const categorySchema = z.object({
  name: z.string().min(1),
  color: z.string().min(1),
  icon: z.string().min(1),
  type: z.enum(['EXPENSE', 'INCOME']).default('EXPENSE')
});

const tagSchema = z.object({
  name: z.string().min(1)
});

app.get('/spaces/:spaceId/categories', async (req, res) => {
  const userId = (req as any).userId as string;
  const { spaceId } = req.params;
  const categories = await prisma.category.findMany({
    where: { spaceId, space: { members: { some: { userId } } } }
  });
  res.json({ categories });
});

app.post('/spaces/:spaceId/categories', async (req, res) => {
  const userId = (req as any).userId as string;
  const { spaceId } = req.params;
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const category = await prisma.category.create({
    data: {
      spaceId,
      name: parsed.data.name,
      color: parsed.data.color,
      icon: parsed.data.icon,
      type: parsed.data.type
    }
  });
  res.json({ category });
});

app.put('/spaces/:spaceId/categories/:categoryId', async (req, res) => {
  const userId = (req as any).userId as string;
  const { spaceId, categoryId } = req.params;
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const space = await prisma.space.findFirst({
    where: { id: spaceId, members: { some: { userId } } }
  });
  if (!space) {
    return res.status(404).json({ error: 'Space not found' });
  }
  const category = await prisma.category.update({
    where: { id: categoryId },
    data: {
      name: parsed.data.name,
      color: parsed.data.color,
      icon: parsed.data.icon,
      type: parsed.data.type
    }
  });
  res.json({ category });
});

app.delete('/spaces/:spaceId/categories/:categoryId', async (req, res) => {
  const userId = (req as any).userId as string;
  const { spaceId, categoryId } = req.params;
  const space = await prisma.space.findFirst({
    where: { id: spaceId, members: { some: { userId } } }
  });
  if (!space) {
    return res.status(404).json({ error: 'Space not found' });
  }
  await prisma.category.delete({ where: { id: categoryId } });
  res.json({ ok: true });
});

app.get('/spaces/:spaceId/tags', async (req, res) => {
  const userId = (req as any).userId as string;
  const { spaceId } = req.params;
  const tags = await prisma.tag.findMany({
    where: { spaceId, space: { members: { some: { userId } } } },
    orderBy: { name: 'asc' }
  });
  res.json({ tags });
});

app.post('/spaces/:spaceId/tags', async (req, res) => {
  const userId = (req as any).userId as string;
  const { spaceId } = req.params;
  const parsed = tagSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const space = await prisma.space.findFirst({
    where: { id: spaceId, members: { some: { userId } } }
  });
  if (!space) {
    return res.status(404).json({ error: 'Space not found' });
  }
  const tag = await prisma.tag.create({
    data: {
      spaceId,
      name: parsed.data.name
    }
  });
  res.json({ tag });
});

app.put('/spaces/:spaceId/tags/:tagId', async (req, res) => {
  const userId = (req as any).userId as string;
  const { spaceId, tagId } = req.params;
  const parsed = tagSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const space = await prisma.space.findFirst({
    where: { id: spaceId, members: { some: { userId } } }
  });
  if (!space) {
    return res.status(404).json({ error: 'Space not found' });
  }
  const tag = await prisma.tag.update({
    where: { id: tagId },
    data: { name: parsed.data.name }
  });
  res.json({ tag });
});

app.delete('/spaces/:spaceId/tags/:tagId', async (req, res) => {
  const userId = (req as any).userId as string;
  const { spaceId, tagId } = req.params;
  const space = await prisma.space.findFirst({
    where: { id: spaceId, members: { some: { userId } } }
  });
  if (!space) {
    return res.status(404).json({ error: 'Space not found' });
  }
  await prisma.tag.delete({ where: { id: tagId } });
  res.json({ ok: true });
});

const transactionSchema = z.object({
  accountId: z.string().min(1),
  categoryId: z.string().optional(),
  type: z.enum(['EXPENSE', 'INCOME', 'TRANSFER']),
  amount: z.number(),
  currency: z.string().min(3).max(3),
  exchangeRate: z.number().optional(),
  note: z.string().optional(),
  tagIds: z.array(z.string()).max(5).optional(),
  occurredAt: z.string().datetime(),
  counterpartyAccountId: z.string().optional()
});

app.get('/spaces/:spaceId/transactions', async (req, res) => {
  const userId = (req as any).userId as string;
  const { spaceId } = req.params;
  const { from, to, categoryId, accountId } = req.query;

  const transactions = await prisma.transaction.findMany({
    where: {
      spaceId,
      space: { members: { some: { userId } } },
      occurredAt: {
        gte: from ? new Date(String(from)) : undefined,
        lte: to ? new Date(String(to)) : undefined
      },
      categoryId: categoryId ? String(categoryId) : undefined,
      accountId: accountId ? String(accountId) : undefined
    },
    orderBy: { occurredAt: 'desc' },
    include: { transactionTags: { include: { tag: true } } }
  });
  const mapped = transactions.map((t: any) => ({
    ...t,
    tags: t.transactionTags.map((tt: any) => tt.tag)
  }));
  res.json({ transactions: mapped });
});

app.post('/spaces/:spaceId/transactions', async (req, res) => {
  const userId = (req as any).userId as string;
  const { spaceId } = req.params;
  const parsed = transactionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const space = await prisma.space.findFirst({
    where: { id: spaceId, members: { some: { userId } } }
  });
  if (!space) {
    return res.status(404).json({ error: 'Space not found' });
  }
  if (parsed.data.tagIds?.length) {
    const tagCount = await prisma.tag.count({
      where: { id: { in: parsed.data.tagIds }, spaceId }
    });
    if (tagCount !== parsed.data.tagIds.length) {
      return res.status(400).json({ error: 'Invalid tags' });
    }
  }
  const transaction = await prisma.transaction.create({
    data: {
      spaceId,
      accountId: parsed.data.accountId,
      categoryId: parsed.data.categoryId,
      type: parsed.data.type,
      amount: parsed.data.amount,
      currency: parsed.data.currency,
      exchangeRate: parsed.data.exchangeRate,
      note: parsed.data.note,
      occurredAt: new Date(parsed.data.occurredAt),
      counterpartyAccountId: parsed.data.counterpartyAccountId,
      transactionTags: parsed.data.tagIds?.length
        ? {
            createMany: {
              data: parsed.data.tagIds.map((tagId) => ({ tagId }))
            }
          }
        : undefined
    },
    include: { transactionTags: { include: { tag: true } } }
  });
  res.json({ transaction: { ...transaction, tags: transaction.transactionTags.map((tt: any) => tt.tag) } });
});

const budgetSchema = z.object({
  categoryId: z.string(),
  month: z.string().regex(/^\d{4}-\d{2}$/),
  amount: z.number(),
  autoGenerated: z.boolean().optional()
});

app.get('/spaces/:spaceId/budgets', async (req, res) => {
  const userId = (req as any).userId as string;
  const { spaceId } = req.params;
  const budgets = await prisma.budget.findMany({
    where: { spaceId, space: { members: { some: { userId } } } }
  });
  res.json({ budgets });
});

app.post('/spaces/:spaceId/budgets', async (req, res) => {
  const userId = (req as any).userId as string;
  const { spaceId } = req.params;
  const parsed = budgetSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const budget = await prisma.budget.upsert({
    where: { spaceId_categoryId_month: { spaceId, categoryId: parsed.data.categoryId, month: parsed.data.month } },
    update: { amount: parsed.data.amount, autoGenerated: parsed.data.autoGenerated ?? false },
    create: {
      spaceId,
      categoryId: parsed.data.categoryId,
      month: parsed.data.month,
      amount: parsed.data.amount,
      autoGenerated: parsed.data.autoGenerated ?? false
    }
  });
  res.json({ budget });
});

app.post('/spaces/:spaceId/budgets/auto-generate', async (req, res) => {
  const userId = (req as any).userId as string;
  const { spaceId } = req.params;
  const month = String(req.query.month || '');
  if (!/^\d{4}-\d{2}$/.test(month)) {
    return res.status(400).json({ error: 'Invalid month format' });
  }
  const space = await prisma.space.findFirst({
    where: { id: spaceId, members: { some: { userId } } }
  });
  if (!space) {
    return res.status(404).json({ error: 'Space not found' });
  }

  const end = new Date(`${month}-01T00:00:00.000Z`);
  const start = new Date(end);
  start.setMonth(start.getMonth() - 3);

  const expenses = await prisma.transaction.groupBy({
    by: ['categoryId'],
    where: {
      spaceId,
      type: 'EXPENSE',
      occurredAt: { gte: start, lt: end },
      categoryId: { not: null }
    },
    _sum: { amount: true }
  });

  const upserts = expenses.map((row: any) => {
    const avg = Number(row._sum.amount || 0) / 3;
    return prisma.budget.upsert({
      where: { spaceId_categoryId_month: { spaceId, categoryId: row.categoryId!, month } },
      update: { amount: avg, autoGenerated: true },
      create: { spaceId, categoryId: row.categoryId!, month, amount: avg, autoGenerated: true }
    });
  });

  const budgets = await prisma.$transaction(upserts);
  res.json({ budgets });
});

app.get('/spaces/:spaceId/alerts', async (req, res) => {
  const userId = (req as any).userId as string;
  const { spaceId } = req.params;
  const alerts = await prisma.alert.findMany({
    where: { spaceId, userId },
    orderBy: { createdAt: 'desc' }
  });
  res.json({ alerts });
});

app.post('/spaces/:spaceId/alerts/mark-read', async (req, res) => {
  const userId = (req as any).userId as string;
  const { spaceId } = req.params;
  const ids = z.array(z.string()).safeParse(req.body?.ids);
  if (!ids.success) {
    return res.status(400).json({ error: 'ids must be array' });
  }
  await prisma.alert.updateMany({
    where: { id: { in: ids.data }, spaceId, userId },
    data: { isRead: true }
  });
  res.json({ ok: true });
});

app.get('/spaces/:spaceId/reports/summary', async (req, res) => {
  const userId = (req as any).userId as string;
  const { spaceId } = req.params;
  const month = String(req.query.month || '');
  const year = String(req.query.year || '');
  let start: Date | null = null;
  let end: Date | null = null;
  if (/^\d{4}$/.test(year)) {
    start = new Date(`${year}-01-01T00:00:00.000Z`);
    end = new Date(`${Number(year) + 1}-01-01T00:00:00.000Z`);
  } else if (/^\d{4}-\d{2}$/.test(month)) {
    start = new Date(`${month}-01T00:00:00.000Z`);
    end = new Date(start);
    end.setMonth(end.getMonth() + 1);
  } else {
    return res.status(400).json({ error: 'Invalid period format' });
  }

  const totalsByCategory = await prisma.transaction.groupBy({
    by: ['categoryId'],
    where: { spaceId, type: 'EXPENSE', occurredAt: { gte: start, lt: end } },
    _sum: { amount: true }
  });

  const income = await prisma.transaction.aggregate({
    where: { spaceId, type: 'INCOME', occurredAt: { gte: start, lt: end } },
    _sum: { amount: true }
  });

  const expenses = await prisma.transaction.aggregate({
    where: { spaceId, type: 'EXPENSE', occurredAt: { gte: start, lt: end } },
    _sum: { amount: true }
  });

  res.json({
    totalsByCategory,
    income: Number(income._sum.amount || 0),
    expenses: Number(expenses._sum.amount || 0)
  });
});

app.get('/spaces/:spaceId/exports/transactions.csv', async (req, res) => {
  const userId = (req as any).userId as string;
  const { spaceId } = req.params;
  const { from, to } = req.query;
  const transactions = await prisma.transaction.findMany({
    where: {
      spaceId,
      space: { members: { some: { userId } } },
      occurredAt: {
        gte: from ? new Date(String(from)) : undefined,
        lte: to ? new Date(String(to)) : undefined
      }
    },
    include: { category: true, account: true, transactionTags: { include: { tag: true } } },
    orderBy: { occurredAt: 'desc' }
  });

  const header = 'id,occurredAt,type,amount,currency,category,account,note,tags';
  const rows = transactions.map((t: any) => {
    const safe = (value: string | null | undefined) =>
      `"${String(value ?? '').replace(/"/g, '""')}"`;
    const tagList = t.transactionTags.map((tt: any) => tt.tag.name).join('; ');
    return [
      t.id,
      t.occurredAt.toISOString(),
      t.type,
      t.amount.toString(),
      t.currency,
      t.category?.name ?? '',
      t.account.name,
      t.note ?? '',
      tagList
    ].map(safe).join(',');
  });
  const csv = [header, ...rows].join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="transactions.csv"');
  res.send(csv);
});

const PORT = Number(process.env.PORT || 4000);
app.listen(PORT, () => {
  console.log(`API running on :${PORT}`);
});
