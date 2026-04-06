import mongoose from "mongoose";
import dotenv from "dotenv";
import { randomBytes, createHash } from "crypto";

import User from "../models/user.model.js";
import { asyncHandler } from "../utils/async-handler.js";
import {
	userLoginValidator,
	userRegisterValidator,
} from "../validator/index.js";
import ApiResponse from "../utils/api-response.js";
import {
	sendMail,
	emailVerificationMailgenContent,
	forgetPasswordMailgenContent,
} from "../utils/mail.js";
import { log } from "console";

dotenv.config();

const registerUser = asyncHandler(async (req, res) => {
	//destructure the request body
	const { email, password, username, fullname } = req.body;

	// Validate the request body
	await userRegisterValidator(req.body);

	// Find if the user already exists or not
	const existingUser = await User.findOne({ email });
	// If user already exists, send a response with an message
	if (existingUser) {
		return res
			.status(400)
			.json(new ApiResponse(400, { message: "User already exist" }));
	}

	// If user does not exist, create a new user with help of email, password and username, fullname
	const user = await User.create({
		username,
		email,
		password,
		fullname,
	});

	console.log(user);

	// If user is null after saving, send a response with an error message
	if (!user) {
		return res
			.status(400)
			.json(new ApiResponse(400, { message: "User not found" }));
	}

	// Create a token for the user with help of crypto module
	const token = randomBytes(32).toString("hex");
	// set that token into the email verification token field of the user
	user.emailVerificationToken = token;
	// Save the user
	await user.save();

	// Send the varification main with help of nodemailer and mailgen
	// First create a varification url with help of the token
	const varificationUrl = `${process.env.BASE_URL}/api/v1/users/verify/${token}`;

	// create a option to send the email with help of nodemailer and mailgen
	const options = {
		email,
		subject: "Varify your account",
		mailgenContent: emailVerificationMailgenContent(username, varificationUrl),
	};
	// send the email with help of nodemailer and mailgen
	await sendMail(options);

	// send a response with a success message
	res
		.status(200)
		.json(new ApiResponse(200, user, "User registered successfully"));
});

const loginUser = asyncHandler(async (req, res) => {
	// destructure the request body email and password
	const { email, password } = req.body;

	// Validate the request body
	await userLoginValidator(req.body);

	// Find the one user with the given email
	const user = await User.findOne({ email });

	// If user does not exist, send a response with an error message
	if (!user) {
		return res.status(404).json({ message: "User not found" });
	}

	// If the user exist, first compare the password with the hashed password in the database
	const isMatch = await user.isPasswordCorrect(password);

	// If the password is not correct, send a response with an error message
	if (!isMatch) {
		return res.status(400).json({ message: "Invalid credentials" });
	}

	// If the password is correct then create an jsonwebtoken for the user
	const token = await user.generateAccessToken();

	// Store the token inside the cookie with the help of cookie-parser
	// For this first set the cookie options
	const cookieOptions = {
		httpOnly: true,
		secure: true,
		maxAge: 24 * 60 * 600 * 1000, // 10 days in millisecond
	};

	// Store the token inside the response cookie with help of name, token and options
	res.cookie("token", token, cookieOptions);

	// Send a response with a success message and user data
	res
		.status(200)
		.json(
			new ApiResponse(
				200,
				{ id: user._id, name: user.username },
				"User logged in successfully",
			),
		);
});

const getMe = asyncHandler(async (req, res) => {
	if (!req.user) {
		return res.status(404).json({ message: "Token not found from user" });
	}

	// console.log("user from cookiw", req.user);

	const user = await User.findById(req.user._id).select("-password");

	if (!user) {
		return res.status(404).json({ message: "User not found on getme" });
	}

	res
		.status(200)
		.json(new ApiResponse(200, user, "User data fetched successfully"));
});

const logoutUser = asyncHandler(async (req, res) => {
	res.cookie("token", "", { expires: new Date(0) });

	res
		.status(200)
		.json(new ApiResponse(200, undefined, "User logged out successfully"));
});

const verifyUser = asyncHandler(async (req, res) => {
	// Get the token from the url
	const { token } = req.params;

	// If token is not present, send a response with an error message
	if (!token) {
		return res.status(400).json({ message: "Token is required" });
	}

	// If token is present, find the user with the help of that token
	const user = await User.findOne({ emailVerificationToken: token });

	// If user is not found, send a response with an error message
	if (!user) {
		return res.status(404).json({ message: "User not found" });
	}

	// If the user is found, set isEmailVerified field to true
	user.isEmailVerified = true;
	// Set the email verification token to undefined
	user.emailVerificationToken = undefined;
	// Save the user
	await user.save();
	// Send a response with a success message
	res
		.status(200)
		.json(
			new ApiResponse(
				200,
				{ name: user.username, isEmailVerified: user.isEmailVerified },
				"Email verified successfully",
			),
		);
});

const forgotPassword = asyncHandler(async (req, res) => {
	//try block for error handling
	try {
		// Get the email from the request body
		const { email } = req.body;
		// console.log(email);

		// Find the user with the help of that email
		const user = await User.findOne({ email });

		// Create a token for the user with help of crypto module
		const resetToken = randomBytes(32).toString("hex");

		// set that token into the password reset token field of the user
		user.forgetPasswordToken = resetToken;

		// reset the password reset token expire time field of the user with help of Date.now() and add 10 minutes in it
		user.forgetPasswordExpiry = Date.now() + 10 * 60 * 1000;

		// Save the user
		await user.save();

		const forgetPasswordUrl = `${process.env.BASE_URL}/api/v1/users/reset-password/${resetToken}`;

		// Create a mail options with help of nodemailer and mailgen
		const mailOptions = {
			email,
			subject: "Password Reset",
			mailgenContent: forgetPasswordMailgenContent(
				user.username,
				forgetPasswordUrl,
			),
		};

		await sendMail(mailOptions);

		// Send a response with a success message
		res
			.status(200)
			.json(new ApiResponse(200, undefined, "Password reset email sent"));

		//catch block for error handling
	} catch (error) {
		// send a response with an error message
		return res
			.status(400)
			.json(new ApiResponse(400, error, "Something went wrong"));
	}
});

const resetPassword = asyncHandler(async (req, res) => {
	try {
		// Get the token from the url
		const { token } = req.params;

		// If token is not present, send a response with an error message
		if (!token) {
			return res.status(400).json({ message: "Token is required" });
		}

		const { password, confirmPass } = req.body;

		// Validate for password and confirmPass
		if (password !== confirmPass) {
			return res.status(400).json({
				message: "Password and confirm password not same",
			});
		}
		// find the user in db based on resetPasswordToken and password reset expiry
		const user = await User.findOne({
			forgetPasswordToken: token,
			forgetPasswordExpiry: { $gt: Date.now() },
		});
		// if user not found return res
		if (!user) {
			return res.status(400).json({
				message: "User not found for password reset",
			});
		}

		user.password = password;
		user.forgetPasswordToken = undefined;
		user.forgetPasswordExpiry = undefined;

		await user.save();

		res
			.status(200)
			.json(new ApiResponse(200, undefined, "Password reset successfully"));
	} catch (error) {
		return res
			.status(400)
			.json(
				new ApiResponse(
					400,
					error,
					"Something went wrong while resetting password",
				),
			);
	}
});

export {
	registerUser,
	loginUser,
	logoutUser,
	verifyUser,
	forgotPassword,
	resetPassword,
	getMe,
};
