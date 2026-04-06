import jwt from "jsonwebtoken";
import dotenv from "dotenv";

import { asyncHandler } from "../utils/async-handler.js";

dotenv.config();

export const isLoggedIn = asyncHandler(async (req, res, next) => {
	const token = req.cookies?.token;

	if (!token) {
		return res.status(401).json({ message: "Unauthorized access" });
	}

	const decodedToken = jwt.verify(token, process.env.JWT_SECREAT);
	console.log(decodedToken);

	req.user = decodedToken;
	next();
});
