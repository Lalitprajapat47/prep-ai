const multer = require('multer')

const upload = multer({
    storage: multer.memoryStorage(),
    fileFilter(req, file, callback) {
        if (file.mimetype !== "application/pdf" || !file.originalname.toLowerCase().endsWith(".pdf")) {
            return callback(new Error("Only PDF resumes are supported right now."))
        }
        callback(null, true)
    },
    limits: {
        fileSize: 3 * 1024 * 1024, // 3MB limit
    },
})

module.exports = upload
