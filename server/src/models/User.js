import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    surname: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    role: { type: String, enum: ['admin', 'manager'], required: true },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    passwordHash: { type: String, required: true, select: false },
    lastLogin: { type: Date, default: null },
  },
  { timestamps: true }
);

export function toPublicUser(doc) {
  if (!doc) return null;
  const user = doc.toObject ? doc.toObject() : doc;
  return {
    id: user._id?.toString() ?? user.id,
    name: user.name,
    surname: user.surname,
    email: user.email,
    role: user.role,
    status: user.status,
    lastLogin: user.lastLogin,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export default mongoose.model('User', userSchema);
