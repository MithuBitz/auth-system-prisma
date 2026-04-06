class ApiError extends Error {
	// Add constructor with all required parameter like
	//message,success, statusCode, error and stack
	constructor(
		statusCode,
		message = "Something went wrong",
		error = [],
		stack = "",
	) {
		//super for the message bcoz it is neccessary or mandetory field
		super(message);
		//fill the statusCode
		this.statusCode = statusCode;
		//message
		this.message = message;
		//success with default as false
		this.success = false;
		//error
		this.error = error;
		// For stack use if else
		//if ther is  stack then set it to stack
		if (stack) {
			this.stack = stack;
		} else {
			//else Error.captureStackTrace(this, this.constructor)
			Error.captureStackTrace(this, this.constructor);
		}
	}
}

export { ApiError };