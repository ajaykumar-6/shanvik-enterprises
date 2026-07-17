import mongoose from "mongoose";

const contactInfoSchema = new mongoose.Schema(
  {
    shopName: {
      type: String,
      default: "Shanvik Enterprises",
    },
    phone: {
      type: String,
      default: null,
    },
    whatsapp: {
      type: String,
      default: null,
    },
    email: {
      type: String,
      default: null,
    },
    address: {
      type: String,
      default: null,
    },
    hours: {
      type: String,
      default: null,
    },
    instagram: {
      type: String,
      default: null,
    },
    facebook: {
      type: String,
      default: null,
    },
    youtube: {
      type: String,
      default: null,
    },
    map_embed_url: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        // Map _id to 1 to mimic a singleton record ID of 1 from PostgreSQL
        ret.id = 1;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = 1;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

const ContactInfo = mongoose.model("ContactInfo", contactInfoSchema);

export default ContactInfo;
