import { validationResult } from "express-validator";

import { ApiError } from "../utils/api-error.js";

const validator = (req, res, next) => {
	const errors = validationResult(req);

	if (errors.isEmpty()) {
		return next();
	}

	const extractedErros = [];
	errors.array().map((err) =>
		extractedErros.push({
			[err.path]: err.msg,
		}),
	);

	throw new ApiError(422, "Recieved data not valid", extractedErros);
};

export default validator;