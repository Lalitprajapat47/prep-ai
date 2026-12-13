const express = require('express')
const app = express()
app.use(express.json({ limit: "1mb" }))
const cookieParser = require('cookie-parser')
app.use(cookieParser())
const cors = require('cors')
app.use(cors({
   origin: [
        'http://localhost:5173',
        'https://prep-ai-navy-nine.vercel.app'
    ],
    
    credentials:true
}))

// require all route here
const authRouter = require('./routes/auth.route')
const interviewRouter = require('./routes/interview.route')

// using all routes here
app.use('/api/auth', authRouter)
app.use('/api/interview', interviewRouter)

app.get('/api/ai/providers', require('./middlewares/auth.middleware').authUser, (req, res) => {
    const { getAvailableProviders } = require('./services/ai.service')
    res.json({ providers: getAvailableProviders().map(({ name, configured, model }) => ({ name, configured, model })) })
})

app.get('/api/health', (req, res) => res.json({ status: 'ok', version: '2.0.0' }))

app.use((err, req, res, next) => {
    if (err?.name === 'MulterError' || err?.message?.includes('Only PDF')) {
        return res.status(400).json({ success: false, message: err.message })
    }
    console.error('Unhandled request error:', err)
    res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' })
})

module.exports = app
