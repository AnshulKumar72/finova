import mongoose, { model, Schema, Types } from 'mongoose'
import type { HydratedDocument } from 'mongoose'

export type MailPreferences = {
  emailEnabled: boolean
  expenseEmails: boolean
  budgetAlertEmails: boolean
  recommendationEmails: boolean
  dailyReport: boolean
  weeklyReport: boolean
  monthlyReport: boolean
  dailyReportTime: string
  weeklyReportDay: string
  monthlyReportDate: number
  monthlyReportTime: string
  timezone: string
  budgetThresholds: number[]
}

export type UserShape = {
  email: string
  fullName: string
  passwordHash: string
  passwordResetHash?: string
  passwordResetExpiresAt?: Date
  preferences: MailPreferences
}

const mailPreferenceSchema = new Schema<MailPreferences>({
  emailEnabled: { type: Boolean, default: false },
  expenseEmails: { type: Boolean, default: false },
  budgetAlertEmails: { type: Boolean, default: false },
  recommendationEmails: { type: Boolean, default: false },
  dailyReport: { type: Boolean, default: false },
  weeklyReport: { type: Boolean, default: false },
  monthlyReport: { type: Boolean, default: false },
  dailyReportTime: { type: String, default: '20:00' },
  weeklyReportDay: { type: String, default: 'Sunday' },
  monthlyReportDate: { type: Number, default: 1, min: 1, max: 28 },
  monthlyReportTime: { type: String, default: '09:00' },
  timezone: { type: String, default: 'Asia/Kolkata' },
  budgetThresholds: { type: [Number], default: [50, 75, 90, 100] },
}, { _id: false })

const userSchema = new Schema<UserShape>({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  fullName: { type: String, required: true, trim: true, maxlength: 100 },
  passwordHash: { type: String, required: true, select: false },
  passwordResetHash: { type: String, select: false },
  passwordResetExpiresAt: { type: Date, select: false },
  preferences: { type: mailPreferenceSchema, default: () => ({}) },
}, { timestamps: true })

export type UserDocument = HydratedDocument<UserShape>
export const User = mongoose.models.User ?? model<UserShape>('User', userSchema)

export type SessionShape = { userId: Types.ObjectId; refreshTokenHash: string; expiresAt: Date }
const sessionSchema = new Schema<SessionShape>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  refreshTokenHash: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true },
}, { timestamps: true })
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })
export const Session = mongoose.models.Session ?? model<SessionShape>('Session', sessionSchema)

export type TransactionShape = {
  _id?: Types.ObjectId
  userId: Types.ObjectId
  title: string
  type: 'income' | 'expense'
  category: string
  date: Date
  amountPaise: number
  method: string
  notes: string
  recurring?: 'daily' | 'weekly' | 'monthly' | 'yearly'
  nextDate?: Date
  sourceTransactionId?: Types.ObjectId
  sourceOccurrenceKey?: string
}
const transactionSchema = new Schema<TransactionShape>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 140 },
  type: { type: String, enum: ['income', 'expense'], required: true, index: true },
  category: { type: String, required: true, trim: true, maxlength: 80 },
  date: { type: Date, required: true, index: true },
  amountPaise: { type: Number, required: true, min: 1, validate: Number.isSafeInteger },
  method: { type: String, required: true, trim: true, maxlength: 50 },
  notes: { type: String, default: '', maxlength: 1000 },
  recurring: { type: String, enum: ['daily', 'weekly', 'monthly', 'yearly'] },
  nextDate: { type: Date },
  sourceTransactionId: { type: Schema.Types.ObjectId, ref: 'Transaction' },
  sourceOccurrenceKey: { type: String },
}, { timestamps: true })
transactionSchema.index({ userId: 1, date: -1 })
transactionSchema.index(
  { userId: 1, sourceTransactionId: 1, sourceOccurrenceKey: 1 },
  { unique: true, partialFilterExpression: { sourceTransactionId: { $type: 'objectId' } } },
)
export const Transaction = mongoose.models.Transaction ?? model<TransactionShape>('Transaction', transactionSchema)

export type BudgetShape = { userId: Types.ObjectId; category: string; limitPaise: number }
const budgetSchema = new Schema<BudgetShape>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  category: { type: String, required: true, trim: true, maxlength: 80 },
  limitPaise: { type: Number, required: true, min: 1, validate: Number.isSafeInteger },
}, { timestamps: true })
budgetSchema.index({ userId: 1, category: 1 }, { unique: true })
export const Budget = mongoose.models.Budget ?? model<BudgetShape>('Budget', budgetSchema)

export type GoalShape = {
  userId: Types.ObjectId
  name: string
  targetPaise: number
  savedPaise: number
  targetDate?: Date
  monthlyPaise: number
}
const goalSchema = new Schema<GoalShape>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  targetPaise: { type: Number, required: true, min: 1, validate: Number.isSafeInteger },
  savedPaise: { type: Number, required: true, min: 0, validate: Number.isSafeInteger },
  targetDate: { type: Date },
  monthlyPaise: { type: Number, required: true, min: 0, validate: Number.isSafeInteger },
}, { timestamps: true })
export const Goal = mongoose.models.Goal ?? model<GoalShape>('Goal', goalSchema)

export type NotificationShape = {
  userId: Types.ObjectId
  title: string
  body: string
  read: boolean
  level?: number
  eventKey?: string
}
const notificationSchema = new Schema<NotificationShape>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, maxlength: 140 },
  body: { type: String, required: true, maxlength: 1000 },
  read: { type: Boolean, default: false },
  level: { type: Number, min: 1, max: 100 },
  eventKey: { type: String },
}, { timestamps: true })
notificationSchema.index({ userId: 1, createdAt: -1 })
notificationSchema.index({ userId: 1, eventKey: 1 }, { unique: true, partialFilterExpression: { eventKey: { $type: 'string' } } })
export const Notification = mongoose.models.Notification ?? model<NotificationShape>('Notification', notificationSchema)

export type EmailLogShape = {
  userId: Types.ObjectId
  eventKey: string
  status: 'pending' | 'sent' | 'failed'
  messageId?: string
  error?: string
}
const emailLogSchema = new Schema<EmailLogShape>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  eventKey: { type: String, required: true },
  status: { type: String, enum: ['pending', 'sent', 'failed'], required: true },
  messageId: String,
  error: { type: String, maxlength: 500 },
}, { timestamps: true })
emailLogSchema.index({ userId: 1, eventKey: 1 }, { unique: true })
export const EmailLog = mongoose.models.EmailLog ?? model<EmailLogShape>('EmailLog', emailLogSchema)
