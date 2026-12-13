require('dotenv').config()
const app = require('./src/app')
const connectToDb = require('./src/config/database')

connectToDb().then(() => {
    const port = Number(process.env.PORT) || 3000
    app.listen(port, () => console.log(`PrepAI API listening on port ${port}`))
}).catch((error) => {
    console.error('Database connection failed:', error.message)
    process.exit(1)
})
