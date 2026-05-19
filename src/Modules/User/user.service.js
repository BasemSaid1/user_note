import userModel from "../../DB/Models/user.model.js";
import bcrypt from "bcrypt";
import CryptoJS from "crypto-js";
import jwt from "jsonwebtoken";

export const signup = async (req, res) => {
  try {
    const { name, email, password, phone, age } = req.body;
    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists." });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const encryptedPhone = CryptoJS.AES.encrypt(
      phone,
      process.env.CRYPTO_SECRET,
    ).toString();
    const newUser = await userModel.create({
      name,
      email,
      password: hashedPassword,
      phone: encryptedPhone,
      age,
    });

    return res
      .status(201)
      .json({ message: "User added successfully.", newUser });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Internal server error.", error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    return res.status(200).json({ message: "Login successful", token, user });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Internal server error.", error: error.message });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { name, email, age } = req.body;

    const existingUser = await userModel.findOne({ email });

    if (existingUser && existingUser._id.toString() !== userId) {
      return res.status(400).json({
        message: "Email already exists.",
      });
    }

    const updatedUser = await userModel.findByIdAndUpdate(
      userId,
      {
        $set: { name, email, age },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "User updated.",
      updatedUser,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error.",
      error: error.message,
    });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const deletedUser = await userModel.findByIdAndDelete(userId);

    if (!deletedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ message: "User deleted" });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Internal server error.", error: error.message });
  }
};

export const getUser = async (req, res) => {
  try {
    const user = await userModel.findById(req.userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const decryptedPhone = CryptoJS.AES.decrypt(
      user.phone,
      process.env.CRYPTO_SECRET,
    ).toString(CryptoJS.enc.Utf8);

    return res.status(200).json({
      message: "fetch successfully",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: decryptedPhone,
        age: user.age,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error." });
  }
};
