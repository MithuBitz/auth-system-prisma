import app from "./app.js";
import dotenv from "dotenv";

import connectDB from "./db/dbConnect.js";

dotenv.config();

const PORT = process.env.PORT || 8000;

connectDB()
	.then(() => {
		app.listen(PORT, () => {
			console.log(`App is listening on PORT :${PORT}`);
		});
	})
	// Catch part with a log and process exit 1
	.catch((err) => {
		console.log("DB connection error", err);
		process.exit(1);
	});
