import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";

const userSchema = new mongoose.Schema(
	{
		avatar: {
			type: {
				url: String,
				localPath: String,
			},
			default: {
				url: `https://placehold.co/600x400`,
				localPath: "",
			},
		},
		username: {
			type: String,
			required: true,
			lowercase: true,
			unique: true,
			trim: true,
		},
		email: {
			type: String,
			required: true,
			lowercase: true,
			unique: true,
			trim: true,
		},
		fullname: {
			type: String,
			required: true,
		},
		password: {
			type: String,
			required: [true, "Password is required"],
		},
		isEmailVerified: {
			type: Boolean,
			default: false,
		},
		refreshToken: {
			type: String,
		},
		forgetPasswordToken: {
			type: String,
		},
		forgetPasswordExpiry: {
			type: Date,
		},
		emailVerificationToken: {
			type: String,
		},
		emailVerificationExpiry: {
			type: Date,
		},
	},
	{ timestamps: true },
);

// Pre-save hook to hash the password before saving the user document
userSchema.pre("save", async function () {
	if (!this.isModified("password")) return;

	this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.isPasswordCorrect = async function (password) {
	return await bcrypt.compare(password, this.password);
};

userSchema.methods.generateAccessToken = async function () {
	return await jwt.sign(
		{
			_id: this._id,
			email: this.email,
			username: this.username,
		},
		process.env.ACCESS_TOKEN_SECREAT,
		{ expiresIn: process.env.ACCESS_TOKEN_EXPIRY },
	);
};

userSchema.methods.generateRefreshToken = async function () {
	return await jwt.sign(
		{
			_id: this._id,
			email: this.email,
			username: this.username,
		},
		process.env.REFRESH_TOKEN_SECREAT,
		{ expiresIn: process.env.REFRESH_TOKEN_EXPIRY },
	);
};

userSchema.methods.generateTemporaryToken = async function () {
	const unhashedToken = crypto.randomBytes(20).toString("hex");
	const hashedToken = crypto
		.createHash("sha256")
		.update(unhashedToken)
		.digest("hex");
	const tokenExpiry = Date.now() + 10 * 60 * 1000;

	return { unhashedToken, hashedToken, tokenExpiry };
};

const User = mongoose.model("User", userSchema);

export default User;
