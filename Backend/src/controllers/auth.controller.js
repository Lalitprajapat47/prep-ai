const userModel = require('../model/user.model')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const tokenblacklistModel = require('../model/blacklist.model')

function authCookieOptions() {
    const secure = process.env.NODE_ENV === 'production'
    return {
        httpOnly: true,
        secure,
        sameSite: secure ? 'none' : 'lax',
        maxAge: 24 * 60 * 60 * 1000,
    }
}


/**
 * @name registerUserController
 * @description register a new user, expects username, email and password in the requirments
 * @access Public
 */

async function registerUserController(req, res) {
    const username = typeof req.body.username === 'string' ? req.body.username.trim() : ''
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const password = typeof req.body.password === 'string' ? req.body.password : ''
    if (!username || !email || !password) {
        return res.status(400).json({
            message: "Please provide a username, email, and password"
        })
    }
    if (username.length < 2 || username.length > 40) {
        return res.status(400).json({ message: "Username must be between 2 and 40 characters" })
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
        return res.status(400).json({ message: "Enter a valid email address" })
    }
    if (password.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters" })
    }

    const emailExists = await userModel.findOne({ email: new RegExp(`^${email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') })
    if (emailExists) {
        return res.status(409).json({
            code: "EMAIL_EXISTS",
            field: "email",
            message: "This email already has an account. Sign in with it or use another email."
        })
    }
    const usernameExists = await userModel.findOne({ username: new RegExp(`^${username.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') })
    if (usernameExists) {
        return res.status(409).json({
            code: "USERNAME_TAKEN",
            field: "username",
            message: "That username is already in use. Choose a different username."
        })
    }

    let user
    try {
        const hash = await bcrypt.hash(password, 10)
        user = await userModel.create({ email, username, password: hash })
    } catch (error) {
        // Unique indexes are the final authority if two signups race.
        if (error?.code === 11000) {
            const field = error.keyPattern?.email || error.keyValue?.email ? 'email' : 'username'
            return res.status(409).json({
                code: field === 'email' ? 'EMAIL_EXISTS' : 'USERNAME_TAKEN',
                field,
                message: field === 'email'
                    ? "This email already has an account. Sign in with it or use another email."
                    : "That username is already in use. Choose a different username."
            })
        }
        throw error
    }

    const token = jwt.sign(
        {
            id: user._id,
            username: user.username
        },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
    )

    res.cookie("token", token, authCookieOptions())

    res.status(201).json({
        message: "User register successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email,
        }
    })

}

/**
 * @name loginUserController
 * @description login a user , exppects username and passwordin the requirments
 * @access Public
 */

async function loginUserController(req, res) {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const password = typeof req.body.password === 'string' ? req.body.password : ''
    if (!email || !password) return res.status(400).json({ message: "Enter your email and password" })

    const escapedEmail = email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const user = await userModel.findOne({ email: new RegExp(`^${escapedEmail}$`, 'i') })

    if (!user) {
        return res.status(400).json({
            message: "Invalid email or password"
        })
    }
    const isPasswordValid = await bcrypt.compare(password, user.password)
    if (!isPasswordValid) {
        return res.status(400).json({
            message: "Invalid email or password"
        })
    }

    const token = jwt.sign(
        {
            id: user._id,
            username: user.username
        },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
    )

    res.cookie("token", token, authCookieOptions())
    res.status(200).json({
        message: "User login successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}

/**
 * @name logoutUserController
 * @description logout a user , using blacklisting
 * @access Public
 */

async function logoutUserController(req, res) {

    const token = req.cookies.token
    if (token) {
        await tokenblacklistModel.create({ token })
    }

    const clearOptions = authCookieOptions()
    delete clearOptions.maxAge
    res.clearCookie("token", clearOptions)

    res.status(200).json({
        message: "User logout successfully"
    })
}


/**
 * @name getMeController
 * @description all logged user data fetch from database
 * @access Public
 */

async function getMeController(req, res) {
    const user = await userModel.findById(req.user.id)

    res.status(200).json({
        message: "User data fetched successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}

module.exports = {
    registerUserController,
    loginUserController,
    logoutUserController,
    getMeController
}
