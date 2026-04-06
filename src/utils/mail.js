import Mailgen from "mailgen";
import nodemailer from "nodemailer";

const sendMail = async (options) => {
	var mailGenerator = new Mailgen({
		theme: "default",
		product: {
			// Appears in header & footer of e-mails
			name: "Task Management",
			link: "https://taskmanagerm.app/",
			// Optional product logo
			// logo: 'https://mailgen.js/img/logo.png'
		},
	});

	// Generate an HTML email with the provided contents
	var emailHtml = mailGenerator.generate(options.mailgenContent);

	// Generate the plaintext version of the e-mail (for clients that do not support HTML)
	var emailText = mailGenerator.generatePlaintext(options.mailgenContent);

	// send email
	const transporter = nodemailer.createTransport({
		host: process.env.MAILTRAP_HOST,
		port: 587,
		secure: false, // true for port 465, false for other ports
		auth: {
			user: process.env.MAILTRAP_USER,
			pass: process.env.MAILTRAP_PASS,
		},
	});

	const mail = {
		from: process.env.MAILTRAP_SENDEREMAIL,
		to: options.email,
		subject: options.subject, // Subject line
		text: emailText, // For Plain text if mail not render html
		html: emailHtml, // For html and wellstructured email
	};

	try {
		await transporter.sendMail(mail);
	} catch (error) {
		console.error("Mail server failed silently");
		console.error("Error : ", error);
	}
};

const emailVerificationMailgenContent = (username, verifictionUrl) => {
	return {
		body: {
			name: username,
			intro:
				"Welcome to Task Mangement App! We're very excited to have you on board.",
			action: {
				instructions: "To verify your email, please click here:",
				button: {
					color: "#22BC66", // Optional action button color
					text: "Verify your Email",
					link: verifictionUrl,
				},
			},
			outro:
				"Need help, or have questions? Just reply to this email, we'd love to help.",
		},
	};
};

const forgetPasswordMailgenContent = (username, passwordResetUrl) => {
	return {
		body: {
			name: username,
			intro: "We got a request to reset your password",
			action: {
				instructions: "To reset password click on following link or button",
				button: {
					color: "#22BC66", // Optional action button color
					text: "Reset Password",
					link: passwordResetUrl,
				},
			},
			outro:
				"Need help, or have questions? Just reply to this email, we'd love to help.",
		},
	};
};

export {
	sendMail,
	emailVerificationMailgenContent,
	forgetPasswordMailgenContent,
};
