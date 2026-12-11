
import { connect } from "@/dbConfig/dbConfig";
import User from "@/models/userModel.models";
import { NextRequest, NextResponse } from "next/server";
import bcryptjs from "bcryptjs";
import { sendMail } from "@/helper/mailer";

export async function POST(request: NextRequest) {
    try {
        // Connect to MongoDB
        await connect();

        // Get request body
        const reqBody = await request.json();
        const { username, email, password } = reqBody;

        console.log("Signup request:", { username, email });

        // Check if user already exists
        const user = await User.findOne({ email });

        if (user) {
            return NextResponse.json(
                { error: "User already exists" },
                { status: 400 }
            );
        }

        // Hash password
        const salt = await bcryptjs.genSalt(10);
        const hashedPassword = await bcryptjs.hash(password, salt);

        // Create new user
        const newUser = new User({
            username,
            email,
            password: hashedPassword
        });

        const savedUser = await newUser.save();

        console.log("User saved successfully:", savedUser._id);

        // Send verification email
        await sendMail({
            email,
            emailType: "VERIFY",
            userId: savedUser._id
        });

        // Return success response
        return NextResponse.json(
            {
                message: "User created successfully",
                success: true
            },
            { status: 201 }
        );

    } catch (error: unknown) {
        console.error("SIGNUP ERROR:", error);

        const errorMessage =
            error instanceof Error
                ? error.message
                : "Something went wrong during signup";

        return NextResponse.json(
            { error: errorMessage },
            { status: 500 }
        );
    }
}
