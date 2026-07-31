import { model, Schema, models } from "mongoose";

interface IStripeEvent {
  eventId: string;
  type: string;
  createdAt: Date;
}

const StripeEventSchema = new Schema<IStripeEvent>({
  eventId: { type: String, required: true, unique: true },
  type: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const StripeEvent =
  models.StripeEvent || model<IStripeEvent>("StripeEvent", StripeEventSchema);

export default StripeEvent;
