import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    brand: {
      type: String,
      default: null,
      trim: true,
    },
    category_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },
    description: {
      type: String,
      default: null,
    },
    mrp: {
      type: Number,
      required: true,
      default: 0,
    },
    offer_price: {
      type: Number,
      default: null,
    },
    offer_enabled: {
      type: Boolean,
      default: false,
    },
    in_stock: {
      type: Boolean,
      default: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    images: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret._id.toString();
        // Map category_id to categories for Supabase compatibility
        if (ret.category_id) {
          if (ret.category_id.name) {
            ret.categories = {
              id: ret.category_id._id ? ret.category_id._id.toString() : ret.category_id.toString(),
              name: ret.category_id.name,
              slug: ret.category_id.slug,
            };
            ret.category_id = ret.category_id._id ? ret.category_id._id.toString() : ret.category_id.toString();
          } else {
            ret.category_id = ret.category_id.toString();
          }
        }
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret._id.toString();
        if (ret.category_id) {
          if (ret.category_id.name) {
            ret.categories = {
              id: ret.category_id._id ? ret.category_id._id.toString() : ret.category_id.toString(),
              name: ret.category_id.name,
              slug: ret.category_id.slug,
            };
            ret.category_id = ret.category_id._id ? ret.category_id._id.toString() : ret.category_id.toString();
          } else {
            ret.category_id = ret.category_id.toString();
          }
        }
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

const Product = mongoose.model("Product", productSchema);

export default Product;
