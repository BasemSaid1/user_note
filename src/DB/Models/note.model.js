import mongoose, { Schema } from "mongoose";

const noteSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, "title is required"],
      validate: {
        validator: function (value) {
          return value !== value.toUpperCase();
        },
        message:
          "Title must not be entirely uppercase (e.g. 'FIRST NOTE' is invalid)",
      },
    },
    content: {
      type: String,
      required: [true, "content is required"],
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, "userId is required"],
      ref: "user",
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
    strict: true,
  },
);

const noteModel = mongoose.model("note", noteSchema);

export default noteModel;
