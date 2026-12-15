// import 'dotenv/config'
// import crypto from 'node:crypto'
// import path from 'node:path'
// import bcrypt from 'bcryptjs'
// import cookieParser from 'cookie-parser'
// import cors from 'cors'
// import express from 'express'
// import { rateLimit } from 'express-rate-limit'
// import helmet from 'helmet'
// import jwt from 'jsonwebtoken'
// import mongoose, { Types } from 'mongoose'
// import cron from 'node-cron'
// import { z } from 'zod'
// import { Budget, EmailLog, Goal, Notification, Session, Transaction, User } from './models.js'
// import type { BudgetShape, GoalShape, TransactionShape, UserDocument } from './models.js'
// import { deliverDueReports, isMailConfigured, requestPasswordReset, sendEmail, sendTransactionEmails } from './mail.js'

// const port = Number(process.env.API_PORT || process.env.PORT || 4000)
// const host = process.env.API_HOST || '127.0.0.1'
// const accessSecret = process.env.JWT_ACCESS_SECRET || (process.env.NODE_ENV === 'production' ? '' : crypto.randomBytes(32).toString('hex'))
// if (accessSecret.length < 32) throw new Error('JWT_ACCESS_SECRET must be set to at least 32 characters in production.')
// const accessCookie = 'finova_access'
// const refreshCookie = 'finova_refresh'
// const accessTtl = 15 * 60 * 1000
// const refreshTtl = 30 * 24 * 60 * 60 * 1000
// const cookieOptions = {
//   httpOnly: true,
//   secure: process.env.NODE_ENV === 'production',
//   sameSite: 'strict' as const,
//   path: '/api',
// }
// const app = express()
// app.disable('x-powered-by')
// app.set('trust proxy', process.env.NODE_ENV === 'production' ? 1 : false)
// app.use(helmet())
// app.use(cors({
//   origin: (process.env.WEB_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174').split(',').map((item) => item.trim()),
//   credentials: true,
// }))
// app.use(express.json({ limit: '100kb' }))
// app.use(cookieParser())
// const allowedOrigins = new Set((process.env.WEB_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174').split(',').map((item) => item.trim()))
// app.use((req, res, next) => {
//   const origin = req.get('origin')
//   if (origin && !['GET', 'HEAD', 'OPTIONS'].includes(req.method) && !allowedOrigins.has(origin)) {
//     res.status(403).json({ error: 'Request origin is not allowed.' })
//     return
//   }
//   next()
// })
// app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-8', legacyHeaders: false }))

// type AuthRequest = express.Request & { userId?: Types.ObjectId; user?: UserDocument }
// const asyncRoute = (handler: (req: AuthRequest, res: express.Response, next: express.NextFunction) => Promise<unknown>) =>
//   (req: express.Request, res: express.Response, next: express.NextFunction) => {
//     void handler(req as AuthRequest, res, next).catch(next)
//   }
// const parse = <T,>(schema: z.ZodType<T>, value: unknown): T => schema.parse(value)
// const authRequired = asyncRoute(async (req, res, next) => {
//   const token = req.cookies[accessCookie] as string | undefined
//   if (!token) { res.status(401).json({ error: 'Please sign in.' }); return }
//   let payload: jwt.JwtPayload
//   try {
//     payload = jwt.verify(token, accessSecret, { issuer: 'finova', audience: 'finova-web' }) as jwt.JwtPayload
//   } catch {
//     clearAuthCookies(res)
//     res.status(401).json({ error: 'Your session expired. Please sign in again.' })
//     return
//   }
//   if (typeof payload.sub !== 'string' || !Types.ObjectId.isValid(payload.sub)) {
//     clearAuthCookies(res)
//     res.status(401).json({ error: 'Your session is invalid. Please sign in again.' })
//     return
//   }
//   req.userId = new Types.ObjectId(payload.sub)
//   req.user = (await User.findById(req.userId)) ?? undefined
//   if (!req.user) { clearAuthCookies(res); res.status(401).json({ error: 'Account no longer exists.' }); return }
//   next()
// })
// const requireUser = (req: AuthRequest) => {
//   if (!req.user || !req.userId) throw new Error('Authenticated user not available.')
//   return { user: req.user, userId: req.userId }
// }
// const clearAuthCookies = (res: express.Response) => {
//   res.clearCookie(accessCookie, cookieOptions)
//   res.clearCookie(refreshCookie, cookieOptions)
// }
// const tokenHash = (token: string) => crypto.createHash('sha256').update(token).digest('hex')
// const createAuthCookies = async (res: express.Response, userId: Types.ObjectId) => {
//   const accessToken = jwt.sign({}, accessSecret, { subject: userId.toString(), expiresIn: '15m', issuer: 'finova', audience: 'finova-web' })
//   const refreshToken = crypto.randomBytes(48).toString('base64url')
//   await Session.create({ userId, refreshTokenHash: tokenHash(refreshToken), expiresAt: new Date(Date.now() + refreshTtl) })
//   res.cookie(accessCookie, accessToken, { ...cookieOptions, maxAge: accessTtl })
//   res.cookie(refreshCookie, refreshToken, { ...cookieOptions, maxAge: refreshTtl })
// }
// const publicUser = (user: UserDocument) => ({
//   id: user.id,
//   email: user.email,
//   fullName: user.fullName,
//   preferences: user.preferences,
// })
// const amountSchema = z.number().int().safe().positive()
// const transactionInput = z.object({
//   title: z.string().trim().min(1).max(140),
//   type: z.enum(['income', 'expense']),
//   category: z.string().trim().min(1).max(80),
//   date: z.coerce.date(),
//   amountPaise: amountSchema,
//   method: z.string().trim().min(1).max(50),
//   notes: z.string().max(1000).default(''),
//   recurring: z.enum(['daily', 'weekly', 'monthly', 'yearly']).optional(),
//   nextDate: z.coerce.date().optional(),
// })
// const budgetInput = z.object({ category: z.string().trim().min(1).max(80), limitPaise: amountSchema })
// const goalInput = z.object({
//   name: z.string().trim().min(1).max(100),
//   targetPaise: amountSchema,
//   savedPaise: z.number().int().safe().min(0),
//   targetDate: z.coerce.date().optional(),
//   monthlyPaise: z.number().int().safe().min(0),
// })
// const preferencesInput = z.object({
//   emailEnabled: z.boolean(),
//   expenseEmails: z.boolean(),
//   budgetAlertEmails: z.boolean(),
//   recommendationEmails: z.boolean(),
//   dailyReport: z.boolean(),
//   weeklyReport: z.boolean(),
//   monthlyReport: z.boolean(),
//   dailyReportTime: z.string().regex(/^\d{2}:\d{2}$/),
//   weeklyReportDay: z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']),
//   monthlyReportDate: z.number().int().min(1).max(28),
//   monthlyReportTime: z.string().regex(/^\d{2}:\d{2}$/),
//   timezone: z.string().min(1).max(80),
//   budgetThresholds: z.array(z.number().int().min(1).max(100)).min(1).max(10),
// })
// const objectIdParam = z.string().refine(Types.ObjectId.isValid, 'Invalid record ID.')
// const monthRange = (date: Date) => ({
//   start: new Date(date.getFullYear(), date.getMonth(), 1),
//   end: new Date(date.getFullYear(), date.getMonth() + 1, 1),
// })
// const money = (paise: number) => new Intl.NumberFormat('en-IN', {
//   style: 'currency', currency: 'INR', maximumFractionDigits: 2,
// }).format(paise / 100)

// app.get('/api/health', (_req, res) => {
//   const databaseConnected = mongoose.connection.readyState === 1
//   res.status(databaseConnected ? 200 : 503).json({
//     ok: databaseConnected,
//     database: databaseConnected ? 'connected' : 'disconnected',
//     mailConfigured: isMailConfigured(),
//   })
// })

// app.post('/api/auth/register', asyncRoute(async (req, res) => {
//   const data = parse(z.object({
//     fullName: z.string().trim().min(2).max(100),
//     email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
//     password: z.string().min(12).max(128),
//   }), req.body)
//   if (await User.exists({ email: data.email })) { res.status(409).json({ error: 'An account with this email already exists.' }); return }
//   const passwordHash = await bcrypt.hash(data.password, 12)
//   const user = await User.create({ email: data.email, fullName: data.fullName, passwordHash })
//   await createAuthCookies(res, user._id)
//   res.status(201).json({ user: publicUser(user) })
// }))

// app.post('/api/auth/login', asyncRoute(async (req, res) => {
//   const data = parse(z.object({
//     email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
//     password: z.string().min(1).max(128),
//   }), req.body)
//   const user = await User.findOne({ email: data.email }).select('+passwordHash')
//   if (!user || !(await bcrypt.compare(data.password, user.passwordHash))) { res.status(401).json({ error: 'Invalid email or password.' }); return }
//   await createAuthCookies(res, user._id)
//   res.json({ user: publicUser(user) })
// }))

// app.post('/api/auth/refresh', asyncRoute(async (req, res) => {
//   const refresh = req.cookies[refreshCookie] as string | undefined
//   if (!refresh) { res.status(401).json({ error: 'Please sign in again.' }); return }
//   const session = await Session.findOneAndDelete({ refreshTokenHash: tokenHash(refresh), expiresAt: { $gt: new Date() } })
//   if (!session) { clearAuthCookies(res); res.status(401).json({ error: 'Session expired. Please sign in again.' }); return }
//   const user = await User.findById(session.userId)
//   if (!user) { clearAuthCookies(res); res.status(401).json({ error: 'Account no longer exists.' }); return }
//   await createAuthCookies(res, user._id)
//   res.json({ user: publicUser(user) })
// }))

// app.get('/api/auth/session', asyncRoute(async (req, res) => {
//   const accessToken = req.cookies[accessCookie] as string | undefined
//   if (accessToken) {
//     try {
//       const payload = jwt.verify(accessToken, accessSecret, { issuer: 'finova', audience: 'finova-web' }) as jwt.JwtPayload
//       if (typeof payload.sub === 'string' && Types.ObjectId.isValid(payload.sub)) {
//         const user = await User.findById(payload.sub)
//         if (user) { res.json({ authenticated: true }); return }
//       }
//     } catch { /* An expired access token may still have a valid refresh session. */ }
//   }
//   const refresh = req.cookies[refreshCookie] as string | undefined
//   if (!refresh) { clearAuthCookies(res); res.json({ authenticated: false }); return }
//   const session = await Session.findOneAndDelete({ refreshTokenHash: tokenHash(refresh), expiresAt: { $gt: new Date() } })
//   if (!session) { clearAuthCookies(res); res.json({ authenticated: false }); return }
//   const user = await User.findById(session.userId)
//   if (!user) { clearAuthCookies(res); res.json({ authenticated: false }); return }
//   await createAuthCookies(res, user._id)
//   res.json({ authenticated: true })
// }))

// app.post('/api/auth/logout', asyncRoute(async (req, res) => {
//   const refresh = req.cookies[refreshCookie] as string | undefined
//   if (refresh) await Session.deleteOne({ refreshTokenHash: tokenHash(refresh) })
//   clearAuthCookies(res)
//   res.json({ ok: true })
// }))

// app.post('/api/auth/forgot-password', asyncRoute(async (req, res) => {
//   const { email } = parse(z.object({ email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()) }), req.body)
//   if (!isMailConfigured()) { res.status(503).json({ error: 'Email is not configured on the server. Ask the administrator to configure SMTP.' }); return }
//   const user = await User.findOne({ email })
//   if (user) {
//     try { await requestPasswordReset(user) } catch (error) {
//       console.error('Password reset email delivery failed.', error)
//       res.status(502).json({ error: 'Password reset email could not be sent. Please try again later.' })
//       return
//     }
//   }
//   res.json({ message: 'If that account exists, a password reset email has been sent.' })
// }))

// app.post('/api/auth/reset-password', asyncRoute(async (req, res) => {
//   const { token, password } = parse(z.object({ token: z.string().min(20).max(200), password: z.string().min(12).max(128) }), req.body)
//   const resetHash = tokenHash(token)
//   const user = await User.findOne({ passwordResetHash: resetHash, passwordResetExpiresAt: { $gt: new Date() } }).select('+passwordHash +passwordResetHash +passwordResetExpiresAt')
//   if (!user) { res.status(400).json({ error: 'Reset link is invalid or expired.' }); return }
//   user.passwordHash = await bcrypt.hash(password, 12)
//   user.passwordResetHash = undefined
//   user.passwordResetExpiresAt = undefined
//   await user.save()
//   await Session.deleteMany({ userId: user._id })
//   clearAuthCookies(res)
//   res.json({ ok: true })
// }))

// app.get('/api/auth/me', authRequired, asyncRoute(async (req, res) => {
//   const { user } = requireUser(req)
//   res.json({ user: publicUser(user) })
// }))

// app.patch('/api/profile', authRequired, asyncRoute(async (req, res) => {
//   const { user } = requireUser(req)
//   const input = parse(z.object({ fullName: z.string().trim().min(2).max(100) }), req.body)
//   user.fullName = input.fullName
//   await user.save()
//   res.json({ user: publicUser(user) })
// }))

// app.get('/api/transactions', authRequired, asyncRoute(async (req, res) => {
//   const { userId } = requireUser(req)
//   const query = parse(z.object({
//     type: z.enum(['income', 'expense']).optional(),
//     category: z.string().max(80).optional(),
//     search: z.string().max(100).optional(),
//     from: z.coerce.date().optional(),
//     to: z.coerce.date().optional(),
//     limit: z.coerce.number().int().min(1).max(500).default(200),
//   }), req.query)
//   const filter: Record<string, unknown> = { userId }
//   if (query.type) filter.type = query.type
//   if (query.category) filter.category = query.category
//   if (query.search) filter.$or = [
//     { title: { $regex: escapeRegex(query.search), $options: 'i' } },
//     { category: { $regex: escapeRegex(query.search), $options: 'i' } },
//     { notes: { $regex: escapeRegex(query.search), $options: 'i' } },
//   ]
//   if (query.from || query.to) filter.date = { ...(query.from ? { $gte: query.from } : {}), ...(query.to ? { $lte: query.to } : {}) }
//   const transactions = await Transaction.find(filter).sort({ date: -1 }).limit(query.limit).lean()
//   res.json({ transactions })
// }))

// app.post('/api/transactions', authRequired, asyncRoute(async (req, res) => {
//   const { user, userId } = requireUser(req)
//   const input = parse(transactionInput, req.body)
//   const transaction = await Transaction.create({ ...input, userId })
//   await Notification.create({ userId, title: 'Transaction added', body: `${input.title} · ${money(input.amountPaise)}` })
//   try { await sendTransactionEmails(user, transaction.toObject() as TransactionShape) } catch (error) { console.error('Transaction saved but email notification failed.', error) }
//   res.status(201).json({ transaction })
// }))

// app.patch('/api/transactions/:id', authRequired, asyncRoute(async (req, res) => {
//   const { user, userId } = requireUser(req)
//   const id = parse(objectIdParam, req.params.id)
//   const input = parse(transactionInput, req.body)
//   const update: Record<string, unknown> = { $set: input }
//   if (!input.recurring) update.$unset = { recurring: 1, nextDate: 1 }
//   const transaction = await Transaction.findOneAndUpdate({ _id: id, userId }, update, { returnDocument: 'after', runValidators: true })
//   if (!transaction) { res.status(404).json({ error: 'Transaction not found.' }); return }
//   await Notification.create({ userId, title: 'Transaction updated', body: `${transaction.title} was updated.` })
//   if (transaction.type === 'expense') {
//     try { await sendTransactionEmails(user, transaction.toObject() as TransactionShape) } catch (error) { console.error('Transaction updated but budget alert delivery failed.', error) }
//   }
//   res.json({ transaction })
// }))

// app.delete('/api/transactions/:id', authRequired, asyncRoute(async (req, res) => {
//   const { userId } = requireUser(req)
//   const id = parse(objectIdParam, req.params.id)
//   const result = await Transaction.deleteOne({ _id: id, userId })
//   if (!result.deletedCount) { res.status(404).json({ error: 'Transaction not found.' }); return }
//   res.json({ ok: true })
// }))

// app.post('/api/transactions/:id/generate-recurring', authRequired, asyncRoute(async (req, res) => {
//   const { userId } = requireUser(req)
//   const id = parse(objectIdParam, req.params.id)
//   const template = await Transaction.findOne({ _id: id, userId, recurring: { $exists: true }, nextDate: { $lte: new Date() } })
//   if (!template || !template.recurring || !template.nextDate) { res.status(409).json({ error: 'No recurring transaction is due.' }); return }
//   const frequency = template.recurring
//   const records = []
//   let next = new Date(template.nextDate)
//   const now = new Date()
//   while (next <= now && records.length < 500) {
//     const occurrence = new Date(next)
//     const key = occurrence.toISOString()
//     try {
//       const generated = await Transaction.create({
//         userId, title: template.title, type: template.type, category: template.category, date: occurrence,
//         amountPaise: template.amountPaise, method: template.method,
//         notes: [template.notes, 'Generated from recurring transaction'].filter(Boolean).join(' · '),
//         sourceTransactionId: template._id, sourceOccurrenceKey: key,
//       })
//       records.push(generated)
//       await Notification.create({ userId, title: 'Recurring transaction generated', body: `${generated.title} · ${money(generated.amountPaise)}` })
//       if (generated.type === 'expense') {
//         const owner = await User.findById(userId)
//         if (owner) {
//           try { await sendTransactionEmails(owner, generated.toObject() as TransactionShape) } catch (error) { console.error('Recurring transaction generated but alert delivery failed.', error) }
//         }
//       }
//     } catch (error) {
//       if ((error as { code?: number }).code !== 11000) throw error
//     }
//     advanceDate(next, frequency)
//   }
//   template.nextDate = next
//   await template.save()
//   res.json({ generated: records.length, transactions: records })
// }))

// app.get('/api/budgets', authRequired, asyncRoute(async (req, res) => {
//   const { userId } = requireUser(req)
//   const [budgets, transactions] = await Promise.all([
//     Budget.find({ userId }).lean<BudgetShape[]>(),
//     Transaction.find({ userId, type: 'expense', date: { $gte: monthRange(new Date()).start, $lt: monthRange(new Date()).end } }).lean<TransactionShape[]>(),
//   ])
//   const summary = budgets.map((budget) => ({
//     ...budget,
//     spentPaise: transactions.filter((tx) => budget.category === 'Overall' || tx.category === budget.category).reduce((sum, tx) => sum + tx.amountPaise, 0),
//   }))
//   res.json({ budgets: summary })
// }))

// app.post('/api/budgets', authRequired, asyncRoute(async (req, res) => {
//   const { userId } = requireUser(req)
//   const input = parse(budgetInput, req.body)
//   const budget = await Budget.findOneAndUpdate({ userId, category: input.category }, { $set: input }, { upsert: true, returnDocument: 'after', runValidators: true })
//   res.status(201).json({ budget })
// }))

// app.patch('/api/budgets/:id', authRequired, asyncRoute(async (req, res) => {
//   const { userId } = requireUser(req)
//   const id = parse(objectIdParam, req.params.id)
//   const input = parse(budgetInput, req.body)
//   const duplicate = await Budget.exists({ userId, category: input.category, _id: { $ne: id } })
//   if (duplicate) { res.status(409).json({ error: 'A budget already exists for that category.' }); return }
//   const budget = await Budget.findOneAndUpdate({ _id: id, userId }, { $set: input }, { returnDocument: 'after', runValidators: true })
//   if (!budget) { res.status(404).json({ error: 'Budget not found.' }); return }
//   res.json({ budget })
// }))

// app.delete('/api/budgets/:id', authRequired, asyncRoute(async (req, res) => {
//   const { userId } = requireUser(req)
//   const id = parse(objectIdParam, req.params.id)
//   const result = await Budget.deleteOne({ _id: id, userId })
//   if (!result.deletedCount) { res.status(404).json({ error: 'Budget not found.' }); return }
//   res.json({ ok: true })
// }))

// app.get('/api/goals', authRequired, asyncRoute(async (req, res) => {
//   const { userId } = requireUser(req)
//   res.json({ goals: await Goal.find({ userId }).sort({ createdAt: -1 }).lean<GoalShape[]>() })
// }))

// app.post('/api/goals', authRequired, asyncRoute(async (req, res) => {
//   const { userId } = requireUser(req)
//   const input = parse(goalInput, req.body)
//   const goal = await Goal.create({ ...input, userId })
//   res.status(201).json({ goal })
// }))

// app.patch('/api/goals/:id', authRequired, asyncRoute(async (req, res) => {
//   const { userId } = requireUser(req)
//   const id = parse(objectIdParam, req.params.id)
//   const input = parse(goalInput, req.body)
//   const goal = await Goal.findOneAndUpdate({ _id: id, userId }, { $set: input }, { returnDocument: 'after', runValidators: true })
//   if (!goal) { res.status(404).json({ error: 'Savings goal not found.' }); return }
//   res.json({ goal })
// }))

// app.post('/api/goals/:id/contributions', authRequired, asyncRoute(async (req, res) => {
//   const { userId } = requireUser(req)
//   const id = parse(objectIdParam, req.params.id)
//   const { amountPaise } = parse(z.object({ amountPaise: z.number().int().safe().positive() }), req.body)
//   const goal = await Goal.findOneAndUpdate({ _id: id, userId }, { $inc: { savedPaise: amountPaise } }, { returnDocument: 'after', runValidators: true })
//   if (!goal) { res.status(404).json({ error: 'Savings goal not found.' }); return }
//   await Notification.create({ userId, title: 'Goal contribution recorded', body: `${money(amountPaise)} added to ${goal.name}.` })
//   res.json({ goal })
// }))

// app.delete('/api/goals/:id', authRequired, asyncRoute(async (req, res) => {
//   const { userId } = requireUser(req)
//   const id = parse(objectIdParam, req.params.id)
//   const result = await Goal.deleteOne({ _id: id, userId })
//   if (!result.deletedCount) { res.status(404).json({ error: 'Savings goal not found.' }); return }
//   res.json({ ok: true })
// }))

// app.post('/api/backup/restore', authRequired, asyncRoute(async (req, res) => {
//   const { user, userId } = requireUser(req)
//   const data = parse(z.object({
//     version: z.literal(1),
//     transactions: z.array(transactionInput).max(10000),
//     budgets: z.array(budgetInput).max(1000),
//     goals: z.array(goalInput).max(1000),
//     preferences: preferencesInput.optional(),
//   }), req.body)
//   if (new Set(data.budgets.map((item) => item.category)).size !== data.budgets.length) {
//     res.status(400).json({ error: 'Backup contains duplicate budgets for a category.' }); return
//   }
//   await Promise.all([
//     Transaction.deleteMany({ userId }),
//     Budget.deleteMany({ userId }),
//     Goal.deleteMany({ userId }),
//     Notification.deleteMany({ userId }),
//   ])
//   if (data.transactions.length) await Transaction.insertMany(data.transactions.map((item) => ({ ...item, userId })), { ordered: true })
//   if (data.budgets.length) await Budget.insertMany(data.budgets.map((item) => ({ ...item, userId })), { ordered: true })
//   if (data.goals.length) await Goal.insertMany(data.goals.map((item) => ({ ...item, userId })), { ordered: true })
//   if (data.preferences) user.preferences = data.preferences
//   await user.save()
//   res.json({ ok: true })
// }))

// app.delete('/api/account/data', authRequired, asyncRoute(async (req, res) => {
//   const { userId } = requireUser(req)
//   await Promise.all([
//     Transaction.deleteMany({ userId }),
//     Budget.deleteMany({ userId }),
//     Goal.deleteMany({ userId }),
//     Notification.deleteMany({ userId }),
//     EmailLog.deleteMany({ userId }),
//   ])
//   res.json({ ok: true })
// }))

// app.get('/api/notifications', authRequired, asyncRoute(async (req, res) => {
//   const { userId } = requireUser(req)
//   res.json({ notifications: await Notification.find({ userId }).sort({ createdAt: -1 }).limit(200).lean() })
// }))

// app.patch('/api/notifications/:id', authRequired, asyncRoute(async (req, res) => {
//   const { userId } = requireUser(req)
//   const id = parse(objectIdParam, req.params.id)
//   const { read } = parse(z.object({ read: z.boolean() }), req.body)
//   const notification = await Notification.findOneAndUpdate({ _id: id, userId }, { $set: { read } }, { returnDocument: 'after' })
//   if (!notification) { res.status(404).json({ error: 'Notification not found.' }); return }
//   res.json({ notification })
// }))

// app.delete('/api/notifications/:id', authRequired, asyncRoute(async (req, res) => {
//   const { userId } = requireUser(req)
//   const id = parse(objectIdParam, req.params.id)
//   const result = await Notification.deleteOne({ _id: id, userId })
//   if (!result.deletedCount) { res.status(404).json({ error: 'Notification not found.' }); return }
//   res.json({ ok: true })
// }))

// app.post('/api/notifications/read-all', authRequired, asyncRoute(async (req, res) => {
//   const { userId } = requireUser(req)
//   await Notification.updateMany({ userId }, { $set: { read: true } })
//   res.json({ ok: true })
// }))

// app.get('/api/preferences', authRequired, asyncRoute(async (req, res) => {
//   const { user } = requireUser(req)
//   res.json({ preferences: user.preferences, mailConfigured: isMailConfigured() })
// }))

// app.put('/api/preferences', authRequired, asyncRoute(async (req, res) => {
//   const { user } = requireUser(req)
//   const preferences = parse(preferencesInput, req.body)
//   user.preferences = preferences
//   await user.save()
//   res.json({ preferences: user.preferences, mailConfigured: isMailConfigured() })
// }))

// app.get('/api/reports/monthly', authRequired, asyncRoute(async (req, res) => {
//   const { userId } = requireUser(req)
//   const { year, month } = parse(z.object({
//     year: z.coerce.number().int().min(2000).max(2200).default(new Date().getFullYear()),
//     month: z.coerce.number().int().min(1).max(12).default(new Date().getMonth() + 1),
//   }), req.query)
//   const start = new Date(year, month - 1, 1)
//   const end = new Date(year, month, 1)
//   const transactions = await Transaction.find({ userId, date: { $gte: start, $lt: end } }).sort({ date: -1 }).lean()
//   const incomePaise = transactions.filter((tx) => tx.type === 'income').reduce((sum, tx) => sum + tx.amountPaise, 0)
//   const expensePaise = transactions.filter((tx) => tx.type === 'expense').reduce((sum, tx) => sum + tx.amountPaise, 0)
//   res.json({ year, month, incomePaise, expensePaise, netPaise: incomePaise - expensePaise, transactionCount: transactions.length, transactions })
// }))

// app.post('/api/reports/test-email', authRequired, asyncRoute(async (req, res) => {
//   const { user } = requireUser(req)
//   if (!isMailConfigured()) { res.status(503).json({ error: 'Email is not configured. Set SMTP settings on the server.' }); return }
//   const id = crypto.randomUUID()
//   try {
//     await sendEmail(user.email, 'Finova email setup test', `<p>Hello ${escapeHtml(user.fullName)},</p><p>Email delivery is working for your Finova account.</p>`)
//   } catch (error) {
//     console.error('Test email failed.', error)
//     res.status(502).json({ error: 'Email provider rejected the test message. Check SMTP configuration and server logs.' })
//     return
//   }
//   await EmailLog.create({ userId: user._id, eventKey: `test:${id}`, status: 'sent' })
//   res.json({ ok: true })
// }))

// if (process.env.NODE_ENV === 'production') {
//   app.use(express.static(path.resolve(process.cwd(), 'dist'), { index: false }))
//   app.get('/{*path}', (req, res, next) => {
//     if (req.path.startsWith('/api/')) { next(); return }
//     res.sendFile(path.resolve(process.cwd(), 'dist', 'index.html'))
//   })
// }
// app.use((req, res) => res.status(404).json({ error: `No API route for ${req.method} ${req.path}.` }))
// app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
//   if (error instanceof z.ZodError) { res.status(400).json({ error: 'Invalid request data.', details: error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`) }); return }
//   if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) { res.status(400).json({ error: error.message }); return }
//   if ((error as { code?: number }).code === 11000) { res.status(409).json({ error: 'That record already exists.' }); return }
//   console.error('Unhandled API error.', error)
//   res.status(500).json({ error: 'An unexpected server error occurred.' })
// })

// function escapeRegex(value: string) { return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') }
// function advanceDate(date: Date, frequency: NonNullable<TransactionShape['recurring']>) {
//   if (frequency === 'daily') date.setDate(date.getDate() + 1)
//   if (frequency === 'weekly') date.setDate(date.getDate() + 7)
//   if (frequency === 'monthly') date.setMonth(date.getMonth() + 1)
//   if (frequency === 'yearly') date.setFullYear(date.getFullYear() + 1)
// }
// function escapeHtml(value: string) { return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char) }

// const start = async () => {
//   const mongoUri = process.env.MONGODB_URI
//   if (process.env.NODE_ENV === 'production' && !mongoUri) {
//     throw new Error('MONGODB_URI must be set in production.')
//   }
//   await mongoose.connect(mongoUri || 'mongodb://127.0.0.1:27017/finova')
//   console.log('MongoDB connected.')
//   await new Promise<void>((resolve, reject) => {
//     const server = app.listen(port, host, () => resolve())
//     server.once('error', reject)
//   })
//   console.log(`Finova API listening on http://${host}:${port}`)
//   if (!process.env.JWT_ACCESS_SECRET) console.warn('Using an ephemeral development session secret; sessions expire when this API process restarts.')
//   if (isMailConfigured()) {
//     const timezone = process.env.REPORT_TIMEZONE || 'Asia/Kolkata'
//     cron.schedule('* * * * *', () => void deliverDueReports().catch((error) => console.error('Scheduled reports failed.', error)), { timezone })
//     console.log(`SMTP is configured. Scheduled email reports are active (${timezone}).`)
//   } else console.warn('SMTP is not configured; email notifications are disabled until server SMTP variables are set.')
// }

// void start().catch((error: unknown) => {
//   console.error('Unable to start Finova API.', error)
//   process.exitCode = 1
// })






// =============================================================================




import 'dotenv/config'
import crypto from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import bcrypt from 'bcryptjs'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import { rateLimit } from 'express-rate-limit'
import helmet from 'helmet'
import jwt from 'jsonwebtoken'
import mongoose, { Types } from 'mongoose'
import cron from 'node-cron'
import { z } from 'zod'
import { Budget, EmailLog, Goal, Notification, Session, Transaction, User } from './models.js'
import type { BudgetShape, GoalShape, TransactionShape, UserDocument } from './models.js'
import { deliverDueReports, isMailConfigured, requestPasswordReset, sendEmail, sendTransactionEmails } from './mail.js'

// Render provides PORT automatically. Bind to 0.0.0.0 so the service is reachable.
const port = Number(process.env.PORT || process.env.API_PORT || 4000)
const host = '0.0.0.0'

const accessSecret = process.env.JWT_ACCESS_SECRET || (
  process.env.NODE_ENV === 'production'
    ? ''
    : crypto.randomBytes(32).toString('hex')
)

if (accessSecret.length < 32) {
  throw new Error('JWT_ACCESS_SECRET must be set to at least 32 characters in production.')
}

const accessCookie = 'finova_access'
const refreshCookie = 'finova_refresh'
const accessTtl = 15 * 60 * 1000
const refreshTtl = 30 * 24 * 60 * 60 * 1000

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'lax' as const : 'strict' as const,
  path: '/',
}

const app = express()

app.disable('x-powered-by')
app.set('trust proxy', process.env.NODE_ENV === 'production' ? 1 : false)

app.use(helmet())

const defaultOrigins = [
  'http://localhost:5173',
]

const allowedOrigins = new Set(
  [...defaultOrigins, ...(process.env.WEB_ORIGINS || '').split(',')]
    .map((item) => item.trim())
    .filter(Boolean),
)

app.use(cors({
  origin: (origin, callback) => {
    callback(null, Boolean(origin && allowedOrigins.has(origin)))
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 204,
}))

// Allow explicitly configured frontend origins and same-origin requests.
app.use((req, res, next) => {
  const origin = req.get('origin')

  if (origin) {
    let isSameOrigin = false

    try {
      isSameOrigin = new URL(origin).host === req.get('host')
    } catch {
      isSameOrigin = false
    }

    if (!isSameOrigin && !allowedOrigins.has(origin)) {
      res.status(403).json({
        error: 'Request origin is not allowed.',
      })
      return
    }
  }

  next()
})

app.use(express.json({ limit: '100kb' }))
app.use(cookieParser())

const createRateLimiter = (limit: number) => rateLimit({
  windowMs: 15 * 60 * 1000,
  limit,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    error: 'Too many attempts. Please wait before trying again.',
  },
})

app.use('/api', createRateLimiter(600))

const registrationRateLimit = createRateLimiter(10)
const loginRateLimit = createRateLimiter(10)

type AuthRequest = express.Request & {
  userId?: Types.ObjectId
  user?: UserDocument
}

const asyncRoute = (
  handler: (
    req: AuthRequest,
    res: express.Response,
    next: express.NextFunction,
  ) => Promise<unknown>,
) =>
  (
    req: express.Request,
    res: express.Response,
    next: express.NextFunction,
  ) => {
    void handler(req as AuthRequest, res, next).catch(next)
  }

const parse = <T,>(schema: z.ZodType<T>, value: unknown): T =>
  schema.parse(value)

const clearAuthCookies = (res: express.Response) => {
  res.clearCookie(accessCookie, cookieOptions)
  res.clearCookie(refreshCookie, cookieOptions)
}

const tokenHash = (token: string) =>
  crypto.createHash('sha256').update(token).digest('hex')

const createAuthCookies = async (
  res: express.Response,
  userId: Types.ObjectId,
) => {
  const accessToken = jwt.sign(
    {},
    accessSecret,
    {
      subject: userId.toString(),
      expiresIn: '15m',
      issuer: 'finova',
      audience: 'finova-web',
    },
  )

  const refreshToken = crypto.randomBytes(48).toString('base64url')

  await Session.create({
    userId,
    refreshTokenHash: tokenHash(refreshToken),
    expiresAt: new Date(Date.now() + refreshTtl),
  })

  res.cookie(accessCookie, accessToken, {
    ...cookieOptions,
    maxAge: accessTtl,
  })

  res.cookie(refreshCookie, refreshToken, {
    ...cookieOptions,
    maxAge: refreshTtl,
  })
}

const publicUser = (user: UserDocument) => ({
  id: user.id,
  email: user.email,
  fullName: user.fullName,
  preferences: user.preferences,
})

const authRequired = asyncRoute(async (req, res, next) => {
  const token = req.cookies[accessCookie] as string | undefined

  if (!token) {
    res.status(401).json({ error: 'Please sign in.' })
    return
  }

  let payload: jwt.JwtPayload

  try {
    payload = jwt.verify(
      token,
      accessSecret,
      {
        issuer: 'finova',
        audience: 'finova-web',
      },
    ) as jwt.JwtPayload
  } catch {
    clearAuthCookies(res)

    res.status(401).json({
      error: 'Your session expired. Please sign in again.',
    })

    return
  }

  if (
    typeof payload.sub !== 'string' ||
    !Types.ObjectId.isValid(payload.sub)
  ) {
    clearAuthCookies(res)

    res.status(401).json({
      error: 'Your session is invalid. Please sign in again.',
    })

    return
  }

  req.userId = new Types.ObjectId(payload.sub)
  req.user = (await User.findById(req.userId)) ?? undefined

  if (!req.user) {
    clearAuthCookies(res)

    res.status(401).json({
      error: 'Account no longer exists.',
    })

    return
  }

  next()
})

const requireUser = (req: AuthRequest) => {
  if (!req.user || !req.userId) {
    throw new Error('Authenticated user not available.')
  }

  return {
    user: req.user,
    userId: req.userId,
  }
}

const amountSchema = z.number().int().safe().positive()

const transactionInput = z.object({
  title: z.string().trim().min(1).max(140),
  type: z.enum(['income', 'expense']),
  category: z.string().trim().min(1).max(80),
  date: z.coerce.date(),
  amountPaise: amountSchema,
  method: z.string().trim().min(1).max(50),
  notes: z.string().max(1000).default(''),
  recurring: z.enum(['daily', 'weekly', 'monthly', 'yearly']).optional(),
  nextDate: z.coerce.date().optional(),
})

const budgetInput = z.object({
  category: z.string().trim().min(1).max(80),
  limitPaise: amountSchema,
})

const goalInput = z.object({
  name: z.string().trim().min(1).max(100),
  targetPaise: amountSchema,
  savedPaise: z.number().int().safe().min(0),
  targetDate: z.coerce.date().optional(),
  monthlyPaise: z.number().int().safe().min(0),
})

const preferencesInput = z.object({
  emailEnabled: z.boolean(),
  expenseEmails: z.boolean(),
  budgetAlertEmails: z.boolean(),
  recommendationEmails: z.boolean(),
  dailyReport: z.boolean(),
  weeklyReport: z.boolean(),
  monthlyReport: z.boolean(),
  dailyReportTime: z.string().regex(/^\d{2}:\d{2}$/),
  weeklyReportDay: z.enum([
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ]),
  monthlyReportDate: z.number().int().min(1).max(28),
  monthlyReportTime: z.string().regex(/^\d{2}:\d{2}$/),
  timezone: z.string().min(1).max(80),
  budgetThresholds: z.array(
    z.number().int().min(1).max(100),
  ).min(1).max(10),
})

const objectIdParam = z.string().refine(
  Types.ObjectId.isValid,
  'Invalid record ID.',
)

const monthRange = (date: Date) => ({
  start: new Date(date.getFullYear(), date.getMonth(), 1),
  end: new Date(date.getFullYear(), date.getMonth() + 1, 1),
})

const money = (paise: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(paise / 100)

// Health check
app.get('/api/health', (_req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1

  res.status(databaseConnected ? 200 : 503).json({
    ok: databaseConnected,
    database: databaseConnected ? 'connected' : 'disconnected',
    mailConfigured: isMailConfigured(),
  })
})

// REGISTER
app.post('/api/auth/register', registrationRateLimit, asyncRoute(async (req, res) => {
  const data = parse(
    z.object({
      fullName: z.string().trim().min(2).max(100),
      email: z.string().trim().email().max(254)
        .transform((value) => value.toLowerCase()),
      password: z.string().min(12).max(128),
    }),
    req.body,
  )

  if (await User.exists({ email: data.email })) {
    res.status(409).json({
      error: 'An account with this email already exists.',
    })
    return
  }

  const passwordHash = await bcrypt.hash(data.password, 12)

  const user = await User.create({
    email: data.email,
    fullName: data.fullName,
    passwordHash,
  })

  await createAuthCookies(res, user._id)

  res.status(201).json({
    user: publicUser(user),
  })
}))

// LOGIN
app.post('/api/auth/login', loginRateLimit, asyncRoute(async (req, res) => {
  const data = parse(
    z.object({
      email: z.string().trim().email().max(254)
        .transform((value) => value.toLowerCase()),
      password: z.string().min(1).max(128),
    }),
    req.body,
  )

  const user = await User.findOne({
    email: data.email,
  }).select('+passwordHash')

  if (
    !user ||
    !(await bcrypt.compare(data.password, user.passwordHash))
  ) {
    res.status(401).json({
      error: 'Invalid email or password.',
    })
    return
  }

  await createAuthCookies(res, user._id)

  res.json({
    user: publicUser(user),
  })
}))

// REFRESH SESSION
app.post('/api/auth/refresh', asyncRoute(async (req, res) => {
  const refresh = req.cookies[refreshCookie] as string | undefined

  if (!refresh) {
    res.status(401).json({
      error: 'Please sign in again.',
    })
    return
  }

  const session = await Session.findOneAndDelete({
    refreshTokenHash: tokenHash(refresh),
    expiresAt: { $gt: new Date() },
  })

  if (!session) {
    clearAuthCookies(res)

    res.status(401).json({
      error: 'Session expired. Please sign in again.',
    })

    return
  }

  const user = await User.findById(session.userId)

  if (!user) {
    clearAuthCookies(res)

    res.status(401).json({
      error: 'Account no longer exists.',
    })

    return
  }

  await createAuthCookies(res, user._id)

  res.json({
    user: publicUser(user),
  })
}))

// SESSION CHECK
app.get('/api/auth/session', asyncRoute(async (req, res) => {
  const accessToken = req.cookies[accessCookie] as string | undefined

  if (accessToken) {
    try {
      const payload = jwt.verify(
        accessToken,
        accessSecret,
        {
          issuer: 'finova',
          audience: 'finova-web',
        },
      ) as jwt.JwtPayload

      if (
        typeof payload.sub === 'string' &&
        Types.ObjectId.isValid(payload.sub)
      ) {
        const user = await User.findById(payload.sub)

        if (user) {
          res.json({ authenticated: true })
          return
        }
      }
    } catch {
      // An expired access token may still have a valid refresh session.
    }
  }

  const refresh = req.cookies[refreshCookie] as string | undefined

  if (!refresh) {
    clearAuthCookies(res)
    res.json({ authenticated: false })
    return
  }

  const session = await Session.findOneAndDelete({
    refreshTokenHash: tokenHash(refresh),
    expiresAt: { $gt: new Date() },
  })

  if (!session) {
    clearAuthCookies(res)
    res.json({ authenticated: false })
    return
  }

  const user = await User.findById(session.userId)

  if (!user) {
    clearAuthCookies(res)
    res.json({ authenticated: false })
    return
  }

  await createAuthCookies(res, user._id)

  res.json({ authenticated: true })
}))

// LOGOUT
app.post('/api/auth/logout', asyncRoute(async (req, res) => {
  const refresh = req.cookies[refreshCookie] as string | undefined

  if (refresh) {
    await Session.deleteOne({
      refreshTokenHash: tokenHash(refresh),
    })
  }

  clearAuthCookies(res)

  res.json({ ok: true })
}))

// FORGOT PASSWORD
app.post('/api/auth/forgot-password', asyncRoute(async (req, res) => {
  const { email } = parse(
    z.object({
      email: z.string().trim().email().max(254)
        .transform((value) => value.toLowerCase()),
    }),
    req.body,
  )

  if (!isMailConfigured()) {
    res.status(503).json({
      error: 'Email is not configured on the server. Ask the administrator to configure SMTP.',
    })
    return
  }

  const user = await User.findOne({ email })

  if (user) {
    try {
      await requestPasswordReset(user)
    } catch (error) {
      console.error('Password reset email delivery failed.', error)

      res.status(502).json({
        error: 'Password reset email could not be sent. Please try again later.',
      })

      return
    }
  }

  res.json({
    message: 'If that account exists, a password reset email has been sent.',
  })
}))

// RESET PASSWORD
app.post('/api/auth/reset-password', asyncRoute(async (req, res) => {
  const { token, password } = parse(
    z.object({
      token: z.string().min(20).max(200),
      password: z.string().min(12).max(128),
    }),
    req.body,
  )

  const resetHash = tokenHash(token)

  const user = await User.findOne({
    passwordResetHash: resetHash,
    passwordResetExpiresAt: { $gt: new Date() },
  }).select('+passwordHash +passwordResetHash +passwordResetExpiresAt')

  if (!user) {
    res.status(400).json({
      error: 'Reset link is invalid or expired.',
    })
    return
  }

  user.passwordHash = await bcrypt.hash(password, 12)
  user.passwordResetHash = undefined
  user.passwordResetExpiresAt = undefined

  await user.save()
  await Session.deleteMany({ userId: user._id })

  clearAuthCookies(res)

  res.json({ ok: true })
}))

// CURRENT USER
app.get('/api/auth/me', authRequired, asyncRoute(async (req, res) => {
  const { user } = requireUser(req)

  res.json({
    user: publicUser(user),
  })
}))

// UPDATE PROFILE
app.patch('/api/profile', authRequired, asyncRoute(async (req, res) => {
  const { user } = requireUser(req)

  const input = parse(
    z.object({
      fullName: z.string().trim().min(2).max(100),
    }),
    req.body,
  )

  user.fullName = input.fullName

  await user.save()

  res.json({
    user: publicUser(user),
  })
}))

// GET TRANSACTIONS
app.get('/api/transactions', authRequired, asyncRoute(async (req, res) => {
  const { userId } = requireUser(req)

  const query = parse(
    z.object({
      type: z.enum(['income', 'expense']).optional(),
      category: z.string().max(80).optional(),
      search: z.string().max(100).optional(),
      from: z.coerce.date().optional(),
      to: z.coerce.date().optional(),
      limit: z.coerce.number().int().min(1).max(500).default(200),
    }),
    req.query,
  )

  const filter: Record<string, unknown> = { userId }

  if (query.type) filter.type = query.type
  if (query.category) filter.category = query.category

  if (query.search) {
    filter.$or = [
      { title: { $regex: escapeRegex(query.search), $options: 'i' } },
      { category: { $regex: escapeRegex(query.search), $options: 'i' } },
      { notes: { $regex: escapeRegex(query.search), $options: 'i' } },
    ]
  }

  if (query.from || query.to) {
    filter.date = {
      ...(query.from ? { $gte: query.from } : {}),
      ...(query.to ? { $lte: query.to } : {}),
    }
  }

  const transactions = await Transaction.find(filter)
    .sort({ date: -1 })
    .limit(query.limit)
    .lean()

  res.json({ transactions })
}))

// CREATE TRANSACTION
app.post('/api/transactions', authRequired, asyncRoute(async (req, res) => {
  const { user, userId } = requireUser(req)
  const input = parse(transactionInput, req.body)

  const transaction = await Transaction.create({
    ...input,
    userId,
  })

  await Notification.create({
    userId,
    title: 'Transaction added',
    body: `${input.title} · ${money(input.amountPaise)}`,
  })

  try {
    await sendTransactionEmails(
      user,
      transaction.toObject() as TransactionShape,
    )
  } catch (error) {
    console.error(
      'Transaction saved but email notification failed.',
      error,
    )
  }

  res.status(201).json({ transaction })
}))

// UPDATE TRANSACTION
app.patch('/api/transactions/:id', authRequired, asyncRoute(async (req, res) => {
  const { user, userId } = requireUser(req)
  const id = parse(objectIdParam, req.params.id)
  const input = parse(transactionInput, req.body)

  const update: Record<string, unknown> = {
    $set: input,
  }

  if (!input.recurring) {
    update.$unset = {
      recurring: 1,
      nextDate: 1,
    }
  }

  const transaction = await Transaction.findOneAndUpdate(
    { _id: id, userId },
    update,
    {
      returnDocument: 'after',
      runValidators: true,
    },
  )

  if (!transaction) {
    res.status(404).json({
      error: 'Transaction not found.',
    })
    return
  }

  await Notification.create({
    userId,
    title: 'Transaction updated',
    body: `${transaction.title} was updated.`,
  })

  if (transaction.type === 'expense') {
    try {
      await sendTransactionEmails(
        user,
        transaction.toObject() as TransactionShape,
      )
    } catch (error) {
      console.error(
        'Transaction updated but budget alert delivery failed.',
        error,
      )
    }
  }

  res.json({ transaction })
}))

// DELETE TRANSACTION
app.delete('/api/transactions/:id', authRequired, asyncRoute(async (req, res) => {
  const { userId } = requireUser(req)
  const id = parse(objectIdParam, req.params.id)

  const result = await Transaction.deleteOne({
    _id: id,
    userId,
  })

  if (!result.deletedCount) {
    res.status(404).json({
      error: 'Transaction not found.',
    })
    return
  }

  res.json({ ok: true })
}))

// GENERATE RECURRING TRANSACTIONS
app.post('/api/transactions/:id/generate-recurring', authRequired, asyncRoute(async (req, res) => {
  const { userId } = requireUser(req)
  const id = parse(objectIdParam, req.params.id)

  const template = await Transaction.findOne({
    _id: id,
    userId,
    recurring: { $exists: true },
    nextDate: { $lte: new Date() },
  })

  if (!template || !template.recurring || !template.nextDate) {
    res.status(409).json({
      error: 'No recurring transaction is due.',
    })
    return
  }

  const frequency = template.recurring
  const records = []
  let next = new Date(template.nextDate)
  const now = new Date()

  while (next <= now && records.length < 500) {
    const occurrence = new Date(next)
    const key = occurrence.toISOString()

    try {
      const generated = await Transaction.create({
        userId,
        title: template.title,
        type: template.type,
        category: template.category,
        date: occurrence,
        amountPaise: template.amountPaise,
        method: template.method,
        notes: [
          template.notes,
          'Generated from recurring transaction',
        ].filter(Boolean).join(' · '),
        sourceTransactionId: template._id,
        sourceOccurrenceKey: key,
      })

      records.push(generated)

      await Notification.create({
        userId,
        title: 'Recurring transaction generated',
        body: `${generated.title} · ${money(generated.amountPaise)}`,
      })

      if (generated.type === 'expense') {
        const owner = await User.findById(userId)

        if (owner) {
          try {
            await sendTransactionEmails(
              owner,
              generated.toObject() as TransactionShape,
            )
          } catch (error) {
            console.error(
              'Recurring transaction generated but alert delivery failed.',
              error,
            )
          }
        }
      }
    } catch (error) {
      if ((error as { code?: number }).code !== 11000) {
        throw error
      }
    }

    advanceDate(next, frequency)
  }

  template.nextDate = next
  await template.save()

  res.json({
    generated: records.length,
    transactions: records,
  })
}))

// GET BUDGETS
app.get('/api/budgets', authRequired, asyncRoute(async (req, res) => {
  const { userId } = requireUser(req)

  const [budgets, transactions] = await Promise.all([
    Budget.find({ userId }).lean<BudgetShape[]>(),

    Transaction.find({
      userId,
      type: 'expense',
      date: {
        $gte: monthRange(new Date()).start,
        $lt: monthRange(new Date()).end,
      },
    }).lean<TransactionShape[]>(),
  ])

  const summary = budgets.map((budget) => ({
    ...budget,
    spentPaise: transactions
      .filter((tx) =>
        budget.category === 'Overall' ||
        tx.category === budget.category,
      )
      .reduce((sum, tx) => sum + tx.amountPaise, 0),
  }))

  res.json({ budgets: summary })
}))

// CREATE BUDGET
app.post('/api/budgets', authRequired, asyncRoute(async (req, res) => {
  const { userId } = requireUser(req)
  const input = parse(budgetInput, req.body)

  const budget = await Budget.findOneAndUpdate(
    {
      userId,
      category: input.category,
    },
    {
      $set: input,
    },
    {
      upsert: true,
      returnDocument: 'after',
      runValidators: true,
    },
  )

  res.status(201).json({ budget })
}))

// UPDATE BUDGET
app.patch('/api/budgets/:id', authRequired, asyncRoute(async (req, res) => {
  const { userId } = requireUser(req)
  const id = parse(objectIdParam, req.params.id)
  const input = parse(budgetInput, req.body)

  const duplicate = await Budget.exists({
    userId,
    category: input.category,
    _id: { $ne: id },
  })

  if (duplicate) {
    res.status(409).json({
      error: 'A budget already exists for that category.',
    })
    return
  }

  const budget = await Budget.findOneAndUpdate(
    { _id: id, userId },
    { $set: input },
    {
      returnDocument: 'after',
      runValidators: true,
    },
  )

  if (!budget) {
    res.status(404).json({
      error: 'Budget not found.',
    })
    return
  }

  res.json({ budget })
}))

// DELETE BUDGET
app.delete('/api/budgets/:id', authRequired, asyncRoute(async (req, res) => {
  const { userId } = requireUser(req)
  const id = parse(objectIdParam, req.params.id)

  const result = await Budget.deleteOne({
    _id: id,
    userId,
  })

  if (!result.deletedCount) {
    res.status(404).json({
      error: 'Budget not found.',
    })
    return
  }

  res.json({ ok: true })
}))

// GET GOALS
app.get('/api/goals', authRequired, asyncRoute(async (req, res) => {
  const { userId } = requireUser(req)

  res.json({
    goals: await Goal.find({ userId })
      .sort({ createdAt: -1 })
      .lean<GoalShape[]>(),
  })
}))

// CREATE GOAL
app.post('/api/goals', authRequired, asyncRoute(async (req, res) => {
  const { userId } = requireUser(req)
  const input = parse(goalInput, req.body)

  const goal = await Goal.create({
    ...input,
    userId,
  })

  res.status(201).json({ goal })
}))

// UPDATE GOAL
app.patch('/api/goals/:id', authRequired, asyncRoute(async (req, res) => {
  const { userId } = requireUser(req)
  const id = parse(objectIdParam, req.params.id)
  const input = parse(goalInput, req.body)

  const goal = await Goal.findOneAndUpdate(
    { _id: id, userId },
    { $set: input },
    {
      returnDocument: 'after',
      runValidators: true,
    },
  )

  if (!goal) {
    res.status(404).json({
      error: 'Savings goal not found.',
    })
    return
  }

  res.json({ goal })
}))

// ADD GOAL CONTRIBUTION
app.post('/api/goals/:id/contributions', authRequired, asyncRoute(async (req, res) => {
  const { userId } = requireUser(req)
  const id = parse(objectIdParam, req.params.id)

  const { amountPaise } = parse(
    z.object({
      amountPaise: z.number().int().safe().positive(),
    }),
    req.body,
  )

  const goal = await Goal.findOneAndUpdate(
    { _id: id, userId },
    { $inc: { savedPaise: amountPaise } },
    {
      returnDocument: 'after',
      runValidators: true,
    },
  )

  if (!goal) {
    res.status(404).json({
      error: 'Savings goal not found.',
    })
    return
  }

  await Notification.create({
    userId,
    title: 'Goal contribution recorded',
    body: `${money(amountPaise)} added to ${goal.name}.`,
  })

  res.json({ goal })
}))

// DELETE GOAL
app.delete('/api/goals/:id', authRequired, asyncRoute(async (req, res) => {
  const { userId } = requireUser(req)
  const id = parse(objectIdParam, req.params.id)

  const result = await Goal.deleteOne({
    _id: id,
    userId,
  })

  if (!result.deletedCount) {
    res.status(404).json({
      error: 'Savings goal not found.',
    })
    return
  }

  res.json({ ok: true })
}))

// RESTORE BACKUP
app.post('/api/backup/restore', authRequired, asyncRoute(async (req, res) => {
  const { user, userId } = requireUser(req)

  const data = parse(
    z.object({
      version: z.literal(1),
      transactions: z.array(transactionInput).max(10000),
      budgets: z.array(budgetInput).max(1000),
      goals: z.array(goalInput).max(1000),
      preferences: preferencesInput.optional(),
    }),
    req.body,
  )

  if (
    new Set(data.budgets.map((item) => item.category)).size !==
    data.budgets.length
  ) {
    res.status(400).json({
      error: 'Backup contains duplicate budgets for a category.',
    })
    return
  }

  await Promise.all([
    Transaction.deleteMany({ userId }),
    Budget.deleteMany({ userId }),
    Goal.deleteMany({ userId }),
    Notification.deleteMany({ userId }),
  ])

  if (data.transactions.length) {
    await Transaction.insertMany(
      data.transactions.map((item) => ({ ...item, userId })),
      { ordered: true },
    )
  }

  if (data.budgets.length) {
    await Budget.insertMany(
      data.budgets.map((item) => ({ ...item, userId })),
      { ordered: true },
    )
  }

  if (data.goals.length) {
    await Goal.insertMany(
      data.goals.map((item) => ({ ...item, userId })),
      { ordered: true },
    )
  }

  if (data.preferences) {
    user.preferences = data.preferences
  }

  await user.save()

  res.json({ ok: true })
}))

// DELETE ACCOUNT DATA
app.delete('/api/account/data', authRequired, asyncRoute(async (req, res) => {
  const { userId } = requireUser(req)

  await Promise.all([
    Transaction.deleteMany({ userId }),
    Budget.deleteMany({ userId }),
    Goal.deleteMany({ userId }),
    Notification.deleteMany({ userId }),
    EmailLog.deleteMany({ userId }),
  ])

  res.json({ ok: true })
}))

// NOTIFICATIONS
app.get('/api/notifications', authRequired, asyncRoute(async (req, res) => {
  const { userId } = requireUser(req)

  res.json({
    notifications: await Notification.find({ userId })
      .sort({ createdAt: -1 })
      .limit(200)
      .lean(),
  })
}))

app.patch('/api/notifications/:id', authRequired, asyncRoute(async (req, res) => {
  const { userId } = requireUser(req)
  const id = parse(objectIdParam, req.params.id)

  const { read } = parse(
    z.object({
      read: z.boolean(),
    }),
    req.body,
  )

  const notification = await Notification.findOneAndUpdate(
    { _id: id, userId },
    { $set: { read } },
    { returnDocument: 'after' },
  )

  if (!notification) {
    res.status(404).json({
      error: 'Notification not found.',
    })
    return
  }

  res.json({ notification })
}))

app.delete('/api/notifications/:id', authRequired, asyncRoute(async (req, res) => {
  const { userId } = requireUser(req)
  const id = parse(objectIdParam, req.params.id)

  const result = await Notification.deleteOne({
    _id: id,
    userId,
  })

  if (!result.deletedCount) {
    res.status(404).json({
      error: 'Notification not found.',
    })
    return
  }

  res.json({ ok: true })
}))

app.post('/api/notifications/read-all', authRequired, asyncRoute(async (req, res) => {
  const { userId } = requireUser(req)

  await Notification.updateMany(
    { userId },
    { $set: { read: true } },
  )

  res.json({ ok: true })
}))

// PREFERENCES
app.get('/api/preferences', authRequired, asyncRoute(async (req, res) => {
  const { user } = requireUser(req)

  res.json({
    preferences: user.preferences,
    mailConfigured: isMailConfigured(),
  })
}))

app.put('/api/preferences', authRequired, asyncRoute(async (req, res) => {
  const { user } = requireUser(req)
  const preferences = parse(preferencesInput, req.body)

  user.preferences = preferences

  await user.save()

  res.json({
    preferences: user.preferences,
    mailConfigured: isMailConfigured(),
  })
}))

// MONTHLY REPORT
app.get('/api/reports/monthly', authRequired, asyncRoute(async (req, res) => {
  const { userId } = requireUser(req)

  const { year, month } = parse(
    z.object({
      year: z.coerce.number().int().min(2000).max(2200)
        .default(new Date().getFullYear()),
      month: z.coerce.number().int().min(1).max(12)
        .default(new Date().getMonth() + 1),
    }),
    req.query,
  )

  const start = new Date(year, month - 1, 1)
  const end = new Date(year, month, 1)

  const transactions = await Transaction.find({
    userId,
    date: {
      $gte: start,
      $lt: end,
    },
  }).sort({ date: -1 }).lean()

  const incomePaise = transactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amountPaise, 0)

  const expensePaise = transactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amountPaise, 0)

  res.json({
    year,
    month,
    incomePaise,
    expensePaise,
    netPaise: incomePaise - expensePaise,
    transactionCount: transactions.length,
    transactions,
  })
}))

// TEST EMAIL
app.post('/api/reports/test-email', authRequired, asyncRoute(async (req, res) => {
  const { user } = requireUser(req)

  if (!isMailConfigured()) {
    res.status(503).json({
      error: 'Email is not configured. Set SMTP settings on the server.',
    })
    return
  }

  const id = crypto.randomUUID()

  try {
    await sendEmail(
      user.email,
      'Finova email setup test',
      `<p>Hello ${escapeHtml(user.fullName)},</p><p>Email delivery is working for your Finova account.</p>`,
    )
  } catch (error) {
    console.error('Test email failed.', error)

    res.status(502).json({
      error: 'Email provider rejected the test message. Check SMTP configuration and server logs.',
    })

    return
  }

  await EmailLog.create({
    userId: user._id,
    eventKey: `test:${id}`,
    status: 'sent',
  })

  res.json({ ok: true })
}))

// FRONTEND STATIC FILES
if (process.env.NODE_ENV === 'production') {
  const frontendDist = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    '../../frontend/dist',
  )

  app.use(express.static(frontendDist, { index: false }))

  app.get('/{*path}', (req, res, next) => {
    if (req.path.startsWith('/api/')) {
      next()
      return
    }

    res.sendFile(path.join(frontendDist, 'index.html'))
  })
}

// 404 HANDLER
app.use((req, res) => {
  res.status(404).json({
    error: `No API route for ${req.method} ${req.path}.`,
  })
})

// ERROR HANDLER
app.use((
  error: unknown,
  _req: express.Request,
  res: express.Response,
  _next: express.NextFunction,
) => {
  if (error instanceof z.ZodError) {
    res.status(400).json({
      error: 'Invalid request data.',
      details: error.issues.map(
        (issue) => `${issue.path.join('.')}: ${issue.message}`,
      ),
    })
    return
  }

  if (
    error instanceof mongoose.Error.ValidationError ||
    error instanceof mongoose.Error.CastError
  ) {
    res.status(400).json({
      error: error.message,
    })
    return
  }

  if ((error as { code?: number }).code === 11000) {
    res.status(409).json({
      error: 'That record already exists.',
    })
    return
  }

  console.error('Unhandled API error.', error)

  res.status(500).json({
    error: 'An unexpected server error occurred.',
  })
})

// HELPERS
function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function advanceDate(
  date: Date,
  frequency: NonNullable<TransactionShape['recurring']>,
) {
  if (frequency === 'daily') {
    date.setDate(date.getDate() + 1)
  }

  if (frequency === 'weekly') {
    date.setDate(date.getDate() + 7)
  }

  if (frequency === 'monthly') {
    date.setMonth(date.getMonth() + 1)
  }

  if (frequency === 'yearly') {
    date.setFullYear(date.getFullYear() + 1)
  }
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char] ?? char)
}

// SERVER START
const start = async () => {
  const mongoUri = process.env.MONGODB_URI

  if (process.env.NODE_ENV === 'production' && !mongoUri) {
    throw new Error('MONGODB_URI must be set in production.')
  }

  await mongoose.connect(
    mongoUri || 'mongodb://127.0.0.1:27017/finova',
  )

  console.log('MongoDB connected.')

  await new Promise<void>((resolve, reject) => {
    const server = app.listen(port, host, () => resolve())
    server.once('error', reject)
  })

  console.log(
    `Finova API listening on http://${host}:${port}`,
  )

  if (!process.env.JWT_ACCESS_SECRET) {
    console.warn(
      'Using an ephemeral development session secret; sessions expire when this API process restarts.',
    )
  }

  if (isMailConfigured()) {
    const timezone = process.env.REPORT_TIMEZONE || 'Asia/Kolkata'

    cron.schedule(
      '* * * * *',
      () => void deliverDueReports().catch(
        (error) => console.error('Scheduled reports failed.', error),
      ),
      { timezone },
    )

    console.log(
      `SMTP is configured. Scheduled email reports are active (${timezone}).`,
    )
  } else {
    console.warn(
      'SMTP is not configured; email notifications are disabled until server SMTP variables are set.',
    )
  }
}

void start().catch((error: unknown) => {
  console.error('Unable to start Finova API.', error)
  process.exitCode = 1
})