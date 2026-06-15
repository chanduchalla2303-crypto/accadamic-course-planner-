import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    actorEmail: { type: String, required: true, trim: true, lowercase: true, index: true },
    action: { type: String, required: true, trim: true },
    entityType: { type: String, required: true, trim: true },
    entityId: { type: String, trim: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);
