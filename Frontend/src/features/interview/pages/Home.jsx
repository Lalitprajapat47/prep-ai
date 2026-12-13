import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import toast from 'react-hot-toast'
import { useAuth } from '../../auth/hookes/useAuth'
import { useInterview } from '../hooks/useInterview'
import InterviewLoader from './InterviewLoader'
import { getAiProviders } from '../../auth/services/interview.api'
import '../../../style/home.scss'

const Home = () => {
    const { user } = useAuth()
    const { loading, generateReport, reports } = useInterview()
    const [jobDescription, setJobDescription] = useState('')
    const [selfDescription, setSelfDescription] = useState('')
    const [fileName, setFileName] = useState('')
    const [providers, setProviders] = useState([])
    const input = useRef(null)
    const navigate = useNavigate()
    useEffect(() => { getAiProviders().then(setProviders).catch(() => setProviders([])) }, [])
    const plans = reports || []
    const average = plans.length ? Math.round(plans.reduce((sum, item) => sum + (item.matchScore || 0), 0) / plans.length) : 0
    const best = plans.length ? Math.max(...plans.map(item => item.matchScore || 0)) : 0

    const chooseFile = file => {
        if (!file) return
        if (file.type !== 'application/pdf' || file.size > 3 * 1024 * 1024) {
            toast.error('Choose a PDF smaller than 3 MB.')
            if (input.current) input.current.value = ''
            setFileName('')
            return
        }
        setFileName(file.name)
    }
    const submit = async event => {
        event.preventDefault()
        const resumeFile = input.current?.files?.[0]
        if (!jobDescription.trim()) return toast.error('Paste the job description to get started.')
        if (!resumeFile && !selfDescription.trim()) return toast.error('Add a resume or describe your experience.')
        const report = await generateReport({ jobDescription, selfDescription, resumeFile })
        if (report?._id) navigate(`/interview/${report._id}`)
    }
    if (loading) return <InterviewLoader />

    return <main className="home-page v2-home">
        <header className="v2-welcome">
            <div><div className="v2-eyebrow"><span /> YOUR CAREER WORKSPACE</div>
                <h1>Make your next interview <em>count.</em></h1>
                <p>Turn a job description and your experience into a focused, practical preparation plan.</p>
            </div>
            <div className="welcome-note"><span className="welcome-note__icon">✦</span><div><b>Good to have you, {user?.username?.split(' ')[0] || 'there'}.</b><small>Your next opportunity starts with a little preparation.</small></div></div>
        </header>

        <section className="v2-stats" aria-label="Preparation overview">
            <article><span className="stat-icon stat-icon--blue">↗</span><div><small>Plans created</small><strong>{plans.length}</strong></div><span className="stat-foot">Your preparation history</span></article>
            <article><span className="stat-icon stat-icon--mint">◎</span><div><small>Average match</small><strong>{average}<i>%</i></strong></div><span className="stat-foot">Across all your plans</span></article>
            <article><span className="stat-icon stat-icon--amber">✦</span><div><small>Best match</small><strong>{best}<i>%</i></strong></div><span className="stat-foot">Your strongest role fit</span></article>
            <article className="stat-tip"><div className="tip-orbit">✳</div><div><small>Prep tip</small><strong>Be specific</strong></div><span className="stat-foot">Add measurable outcomes to your experience.</span></article>
        </section>

        <section className="v2-workspace">
            <form className="v2-create" onSubmit={submit}>
                <div className="section-heading"><div><span className="step-label">01 / BUILD YOUR PLAN</span><h2>Start with the role</h2><p>We’ll tailor questions and a study roadmap to this opportunity.</p></div><span className="heading-spark">✳</span></div>
                <label className="v2-label" htmlFor="job-description">Job description <span>Required</span></label>
                <textarea id="job-description" className="v2-textarea v2-job" placeholder="Paste the job description here… Include responsibilities, requirements, and skills." maxLength={5000} value={jobDescription} onChange={event => setJobDescription(event.target.value)} />
                <div className="v2-field-meta"><span>Role details help us make your plan more relevant.</span><span>{jobDescription.length}/5000</span></div>
                <div className="v2-form-grid">
                    <div><label className="v2-label" htmlFor="resume-file">Your resume <span>PDF · up to 3 MB</span></label>
                        <label className={`v2-upload ${fileName ? 'is-ready' : ''}`} htmlFor="resume-file" onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); const file = event.dataTransfer.files[0]; if (!file) return; const transfer = new DataTransfer(); transfer.items.add(file); input.current.files = transfer.files; chooseFile(file) }}>
                            <input ref={input} id="resume-file" type="file" accept=".pdf,application/pdf" onChange={event => chooseFile(event.target.files[0])} />
                            <span className="upload-symbol">{fileName ? '✓' : '↑'}</span><span><b>{fileName || 'Upload your resume'}</b><small>{fileName ? 'Ready to use' : 'Browse files or drag and drop'}</small></span><span className="upload-browse">Browse</span>
                        </label>
                    </div>
                    <div><label className="v2-label" htmlFor="self-description">Or describe your experience <span>Optional with resume</span></label><textarea id="self-description" className="v2-textarea v2-about" placeholder="Your years of experience, strengths, and what you’ve worked on…" maxLength={2000} value={selfDescription} onChange={event => setSelfDescription(event.target.value)} /></div>
                </div>
                <div className="v2-submit-row"><div className="privacy-note"><span>◈</span> Your information is used to prepare this plan.</div><button className="v2-generate" type="submit">Create my prep plan <span>↗</span></button></div>
            </form>

            <aside className="v2-side-info"><div className="side-info-top"><span className="side-kicker">YOUR PLAN INCLUDES</span><span className="side-count">01—04</span></div><h3>Preparation that’s built around you.</h3>
                <div className="feature-list"><div><span className="feature-number">01</span><div><b>Role match score</b><small>See how your profile aligns with the role.</small></div></div><div><span className="feature-number">02</span><div><b>Targeted questions</b><small>Technical and behavioural practice prompts.</small></div></div><div><span className="feature-number">03</span><div><b>Skill gap analysis</b><small>Know which areas deserve your attention.</small></div></div><div><span className="feature-number">04</span><div><b>Day-by-day roadmap</b><small>Make steady progress before interview day.</small></div></div></div>
                <div className="provider-row"><span>AI ROUTING</span>{providers.length ? providers.map(provider => <i className={provider.configured ? 'is-configured' : ''} key={provider.name} title={`${provider.model} · ${provider.configured ? 'ready' : 'not configured'}`}>{provider.name}</i>) : <small>Provider status unavailable</small>}</div>
                <div className="side-quote"><span>“</span><p>A good plan turns preparation into progress.</p></div>
            </aside>
        </section>

        <section className="v2-recent"><div className="recent-heading"><div><span className="step-label">YOUR WORK</span><h2>Recent preparation plans</h2></div><span className="recent-total">{plans.length} {plans.length === 1 ? 'plan' : 'plans'}</span></div>
            {plans.length ? <div className="recent-grid">{plans.slice(0, 6).map((plan, index) => <button className="recent-card" key={plan._id || index} onClick={() => navigate(`/interview/${plan._id}`)}><span className="recent-card-icon">{String(index + 1).padStart(2, '0')}</span><span className="recent-card-main"><b>{plan.jobTitle || 'Interview preparation'}</b><small>{plan.createdAt ? new Date(plan.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Your preparation plan'}</small></span><span className="recent-score">{plan.matchScore ?? 0}<i>%</i></span><span className="recent-arrow">↗</span></button>)}</div> : <div className="v2-empty"><span>✳</span><div><b>Your preparation plans will appear here</b><small>Create your first plan above to see your role match, questions and roadmap.</small></div></div>}
        </section>
        <footer className="v2-footer"><span>PrepAI <b>V2</b></span><span>Thoughtful preparation. Better conversations.</span><span>Built for your next step ↗</span></footer>
    </main>
}

export default Home
