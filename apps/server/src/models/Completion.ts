import mongoose, { Document, Schema } from 'mongoose';

export interface ICompletion extends Document {
  _id: mongoose.Types.ObjectId;
  habitId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  date: Date;
  createdAt: Date;
}

const completionSchema = new Schema<ICompletion>(
  {
    habitId: {
      type: Schema.Types.ObjectId,
      ref: 'Habit',
      required: [true, 'Habit ID is required'],
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
    },
    date: {
      type: Date,
      required: [true, 'Completion date is required'],
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

// Prevent duplicate completions for same habit on same day
completionSchema.index({ habitId: 1, date: 1 }, { unique: true });
completionSchema.index({ userId: 1, date: -1 });
completionSchema.index({ habitId: 1, date: -1 });

export const Completion = mongoose.model<ICompletion>('Completion', completionSchema);
