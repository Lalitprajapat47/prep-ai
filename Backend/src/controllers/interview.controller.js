const pdfParse = require("pdf-parse")
const {generateInterviewReport, generateResumePdf } = require("../services/ai.service")
const interviewReportModel = require("../model/interviewReport.model")

/**
 * @description generate new interview report on the basis of user self description,resume pdf and job description.
 * @access private
 */
async function generateInterViewReportController(req, res) {
    try {
        const { selfDescription = "", jobDescription = "" } = req.body
        if (!jobDescription.trim()) {
            return res.status(400).json({ success: false, message: "Please provide a job description." })
        }
        if (jobDescription.length > 5000 || selfDescription.length > 5000) {
            return res.status(400).json({ success: false, message: "Job description and self-description must be 5,000 characters or less." })
        }
        if (!req.file && !selfDescription.trim()) {
            return res.status(400).json({ success: false, message: "Upload a PDF resume or add a short self-description." })
        }
        let resume = ""
        if (req.file) {
            const parsed = await (new pdfParse.PDFParse(Uint8Array.from(req.file.buffer))).getText()
            resume = parsed.text.trim()
            if (!resume) return res.status(400).json({ success: false, message: "We could not read text from this PDF. Try a text-based PDF or add a self-description." })
        }

        const interViewReportByAi =
            await generateInterviewReport({
                resume,
                selfDescription,
                jobDescription
            })

        const interviewReport =
            await interviewReportModel.create({
                user: req.user.id,
                resume,
                selfDescription,
                jobDescription,

                jobTitle: interViewReportByAi.title,

                ...interViewReportByAi
            })

        return res.status(201).json({
            success: true,
            message: "Interview report generated successfully.",
            interviewReport
        })

    } catch (error) {

        console.error("Interview report generation failed:", error.message)
        return res.status(503).json({
            success: false,
            message: "AI service is temporarily unavailable. Please try again later."
        })
    }
}

async function getInterviewByidController(req, res) {
    const { interviewId } = req.params

    if (!/^[a-f\d]{24}$/i.test(interviewId)) return res.status(404).json({ message: "Interview report not found." })
    const interviewReport = await interviewReportModel.findOne({ _id: interviewId, user: req.user.id })

    if (!interviewReport) {
        return res.status(404).json({
            message: "Interview report not found."
        })
    }

    res.status(200).json({
        message: "Interview report retrieved successfully.",
        interviewReport
    })
}

async function getAllInterviewsReportsController(req, res) {
    const userId = req.user.id

    const interviewReports = await interviewReportModel.find({ user: userId }).sort({ createdAt: -1 }).select("-resume -selfDescription -jobDescription")

    res.status(200).json({
        message: "Interview reports retrieved successfully.",
        interviewReports
    })
}


/**
 * @description Controller to generate resume PDF based on user self description, resume and job description.
 */
async function generateResumePdfController(req, res) {
    const { interviewReportId } = req.params

    if (!/^[a-f\d]{24}$/i.test(interviewReportId)) return res.status(404).json({ message: "Interview report not found." })
    const interviewReport = await interviewReportModel.findOne({ _id: interviewReportId, user: req.user.id })

    if (!interviewReport) {
        return res.status(404).json({
            message: "Interview report not found."
        })
    }

    const { resume, jobDescription, selfDescription } = interviewReport

    const pdfBuffer = await generateResumePdf({ resume, jobDescription, selfDescription })

    res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename=resume_${interviewReportId}.pdf`
    })

    res.send(pdfBuffer)
}



module.exports = { generateInterViewReportController, generateResumePdfController, getInterviewByidController, getAllInterviewsReportsController }
