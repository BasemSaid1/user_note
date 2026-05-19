import mongoose, { Schema } from "mongoose";

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "firstName is required"],
      minLength: [3, "firstName must be at least 3 characters long"],
      maxLength: [20, "firstName must be at most 20 characters long"],
      trim: true,
      lowercase: true,
    },
    email: {
      type: String,
      required: [true, "email is required"],
      unique: true,
    },
    password: {
      type: String,
      required: [true, "password is required"],
    },
    phone: {
      type: String,
      required: [true, "phone is required"],
      // validate: {
      //   validator: (value) => {
      //     return /^01[0125][0-9]{8}$/.test(value);
      //   },
      //   message: (props) =>
      //     `${props.value} is not a valid  egyption phone number `,
      // },
    },
    age: {
      type: Number,
      min: [18, "age must be >= 18 not {VALUE}"],
      max: [60, "age must be <= 60 not {VALUE}"],
    },
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
    strict: true,
  },
);

const userModel = mongoose.model("user", userSchema);

export default userModel;
