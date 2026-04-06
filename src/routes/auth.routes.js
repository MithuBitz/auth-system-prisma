import { Router } from "express";

import {
	registerUser,
	loginUser,
	logoutUser,
	verifyUser,
	forgotPassword,
	resetPassword,
	getMe,
} from "../controller/auth.controller.js";
import {
	userRegisterValidator,
	userLoginValidator,
} from "../validator/index.js";
import validator from "../middleware/validator.middleware.js";
import { isLoggedIn } from "../middleware/auth.middleware.js";

const router = Router();

router
	.route("/register")
	.post(userRegisterValidator(), validator, registerUser);

router.route("/login").post(userLoginValidator(), validator, loginUser);
router.route("/me").get(isLoggedIn, getMe);

router.route("/logout").get(logoutUser);

router.route("/users/verify/:token").get(verifyUser);

router.route("/users/forget-password").post(forgotPassword);

router.route("/users/reset-password/:token").post(resetPassword);

export default router;
