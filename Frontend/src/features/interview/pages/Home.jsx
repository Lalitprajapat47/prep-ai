import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import toast from 'react-hot-toast'
import { useAuth } from '../../auth/hookes/useAuth'
import { useInterview } from '../hooks/useInterview'
import InterviewLoader from './InterviewLoader'
import { getAiProviders } from '../../auth/services/interview.api'
import '../../../style/home.scss'

function useCountUp(target, duration = 900) {
    const [value, setValue] = useState(0)
    useEffect(() => {
        let frame
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        if (reduceMotion) {
            frame = requestAnimationFrame(() => setValue(target))
            return () => cancelAnimationFrame(frame)
        }
        let start
        const tick = time => {
            if (start === undefined) start = time
            const progress = Math.min((time - start) / duration, 1)
            const eased = 1 - Math.pow(1 - progress, 3)
            setValue(Math.round(target * eased))
            if (progress < 1) frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(frame)
    }, [target, duration])
    return value
}

const Home = () => {
    const { user } = useAuth()
    const { loading, generateReport, reports } = useInterview()
    const [jobDescription, setJobDescription] = useState('')
    const [selfDescription, setSelfDescription] = useState('')
    const [fileName, setFileName] = useState('')
    const [providers, setProviders] = useState([])
    const fileInput = useRef(null)
    const heroRef = useRef(null)
    const navigate = useNavigate()
    const plans = reports || []
    const average = plans.length ? Math.round(plans.reduce((sum, item) => sum + (item.matchScore || 0), 0) / plans.length) : 0
    const best = plans.length ? Math.max(...plans.map(item => item.matchScore || 0)) : 0
    const animatedPlans = useCountUp(plans.length)
    const animatedAverage = useCountUp(average)
    const animatedBest = useCountUp(best)

    useEffect(() => { getAiProviders().then(setProviders).catch(() => setProviders([])) }, [])

    const moveAmbient = event => {
        if (!heroRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
        const box = heroRef.current.getBoundingClientRect()
        heroRef.current.style.setProperty('--pointer-x', (((event.clientX - box.left) / box.width) - 0.5).toFixed(2))
        heroRef.current.style.setProperty('--pointer-y', (((event.clientY - box.top) / box.height) - 0.5).toFixed(2))
    }
    const resetAmbient = () => {
        heroRef.current?.style.setProperty('--pointer-x', '0')
        heroRef.current?.style.setProperty('--pointer-y', '0')
    }
    const chooseFile = file => {
        if (!file) return
        if (file.type !== 'application/pdf' || file.size > 3 * 1024 * 1024) {
            toast.error('Choose a PDF smaller than 3 MB.')
            if (fileInput.current) fileInput.current.value = ''
            setFileName('')
            return
        }
        setFileName(file.name)
    }
    const submit = async event => {
        event.preventDefault()
        const resumeFile = fileInput.current?.files?.[0]
        if (!jobDescription.trim()) return toast.error('Paste the job description to get started.')
        if (!resumeFile && !selfDescription.trim()) return toast.error('Add a resume or describe your experience.')
        const report = await generateReport({ jobDescription, selfDescription, resumeFile })
        if (report?._id) navigate(`/interview/${report._id}`)
    }
    if (loading) return <InterviewLoader />

    return <main className="home-page v2-home">
        <header className="studio-hero" ref={heroRef} onPointerMove={moveAmbient} onPointerLeave={resetAmbient}>
            <div className="hero-grain" aria-hidden="true" />
            <div className="hero-copy">
                <div className="studio-eyebrow"><span className="live-pulse" /> PREPAI CAREER STUDIO <span className="eyebrow-divider" /> YOUR NEXT MOVE STARTS HERE</div>
                <h1>Show up ready<br />for <em>what's next.</em></h1>
                <p>Make every minute of interview prep count. Get a clear view of your fit, your focus areas, and what to practise next.</p>
                <div className="hero-actions"><a className="hero-primary" href="#create-plan">Build your prep plan <span>↗</span></a><span className="hero-promise"><b>01</b> tailored to the role</span></div>
                <div className="hero-signals"><span><i>✳</i> Role-specific questions</span><span><i>◌</i> Practical seven-day roadmap</span></div>
            </div>
            <div className="hero-visual" aria-hidden="true">
                <div className="hero-orbit hero-orbit--one" /><div className="hero-orbit hero-orbit--two" /><div className="hero-orbit hero-orbit--three" />
                <div className="hero-parallax"><div className="hero-aura"><div className="aura-core"><span>PAI</span><i>✳</i></div><div className="aura-glint" /></div></div>
                <div className="hero-float hero-float--match"><span className="float-icon">◎</span><div><small>ROLE MATCH</small><b>{plans.length ? `${best}%` : 'Ready'}</b></div><span className="float-trend">↗</span></div>
                <div className="hero-float hero-float--prep"><span className="prep-bars"><i /><i /><i /><i /></span><div><small>YOUR NEXT STEP</small><b>Prepare with purpose</b></div></div>
                <span className="hero-star hero-star--a">✧</span><span className="hero-star hero-star--b">✦</span><span className="hero-star hero-star--c">·</span>
            </div>
            <div className="hero-greeting"><span className="greeting-orb">{user?.username?.trim()?.[0]?.toUpperCase() || '✳'}</span><div><small>YOUR PERSONAL WORKSPACE</small><b>Welcome back, {user?.username?.split(' ')[0] || 'there'}</b></div><span className="greeting-arrow">↗</span></div>
        </header>

        <section className="metric-row" aria-label="Your preparation progress">
            <article className="metric-card metric-card--plans"><div className="metric-top"><span>PREP SESSIONS</span><span className="metric-symbol">↗</span></div><div className="metric-value">{animatedPlans}<small>plans</small></div><div className="mini-chart" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div><p>{plans.length ? 'Every plan is another step forward.' : 'Your first interview plan is one step away.'}</p></article>
            <article className="metric-card metric-card--average"><div className="metric-top"><span>AVERAGE ROLE MATCH</span><span className="metric-symbol">◎</span></div><div className="metric-meter" style={{ '--meter-value': `${animatedAverage}%` }}><div><b>{animatedAverage}<small>%</small></b><span>AVERAGE</span></div></div><p>{plans.length ? 'A snapshot of your role alignment.' : 'Your match score appears after your first plan.'}</p></article>
            <article className="metric-card metric-card--best"><div className="metric-top"><span>BEST ROLE MATCH</span><span className="metric-symbol">✦</span></div><div className="metric-value metric-value--best">{animatedBest}<small>%</small><span className="best-spark">✧</span></div><div className="metric-rule"><span style={{ width: `${best}%` }} /></div><p>{plans.length ? 'Your strongest match so far.' : 'Build a plan to see where you shine.'}</p></article>
            <article className="metric-card metric-card--tip"><div className="tip-orbit"><span>✳</span></div><div className="metric-top"><span>SMALL ADVANTAGE</span><span className="metric-symbol">✧</span></div><div className="tip-title">Be specific.<br /><em>Be remembered.</em></div><p>Bring one measurable result into every answer.</p><span className="tip-trail">A PREP NOTE FROM PREPAI <b>↗</b></span></article>
        </section>

        <section className="plan-section" id="create-plan">
            <div className="section-titlebar"><div><span className="section-kicker"><i>01</i> / START WITH THE ROLE</span><h2>Build your preparation plan</h2><p>Share the role and a little about you. We'll shape the practice around both.</p></div><span className="section-index">NEW SESSION <b>✳</b></span></div>
            <div className="plan-layout">
                <form className="plan-form" onSubmit={submit}>
                    <div className="form-step"><span className="form-step__number">01</span><div><b>The opportunity</b><small>Paste the job description so we can spot what matters most.</small></div><span className="step-required">REQUIRED</span></div>
                    <label className="studio-label" htmlFor="job-description">JOB DESCRIPTION <span>{jobDescription.length.toLocaleString()} / 5,000</span></label>
                    <textarea id="job-description" className="studio-textarea studio-textarea--job" placeholder="Paste the role details here... responsibilities, requirements, and the skills they value." maxLength={5000} value={jobDescription} onChange={event => setJobDescription(event.target.value)} />
                    <div className="form-step form-step--second"><span className="form-step__number">02</span><div><b>Your experience</b><small>Use your resume, a short summary, or both.</small></div><span className="step-optional">RESUME OR SUMMARY</span></div>
                    <div className="input-pair">
                        <div><label className="studio-label" htmlFor="resume-file">RESUME <span>PDF · MAX 3 MB</span></label>
                            <label className={`resume-drop ${fileName ? 'is-ready' : ''}`} htmlFor="resume-file" onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); const file = event.dataTransfer.files[0]; if (!file) return; const transfer = new DataTransfer(); transfer.items.add(file); fileInput.current.files = transfer.files; chooseFile(file) }}>
                                <input ref={fileInput} id="resume-file" type="file" accept=".pdf,application/pdf" onChange={event => chooseFile(event.target.files[0])} />
                                <span className="drop-glyph">{fileName ? '✓' : '↑'}</span><span className="drop-copy"><b>{fileName || 'Drop your resume here'}</b><small>{fileName ? 'Ready for analysis' : 'Browse files or drag and drop'}</small></span><span className="browse-control">Browse</span>
                            </label>
                        </div>
                        <div><label className="studio-label" htmlFor="self-description">A QUICK SUMMARY <span>OPTIONAL</span></label><textarea id="self-description" className="studio-textarea studio-textarea--summary" placeholder="Your strengths, years of experience, and a project you're proud of..." maxLength={2000} value={selfDescription} onChange={event => setSelfDescription(event.target.value)} /></div>
                    </div>
                    <div className="form-end"><span className="privacy-cue"><i>◈</i> Your resume is used to build this private plan.</span><button className="plan-submit" type="submit">Create my plan <span>↗</span></button></div>
                </form>

                <aside className="plan-preview">
                    <div className="preview-halo" aria-hidden="true"><span>✳</span></div>
                    <div className="preview-heading"><span>THE PREPAI METHOD</span><i>4 PARTS</i></div>
                    <h3>Less guessing.<br /><em>More intention.</em></h3>
                    <div className="preview-steps"><div><span>01</span><b>Read the role</b><small>Find your strongest points of alignment.</small></div><div><span>02</span><b>Practise the right questions</b><small>Technical and behavioural prompts with coaching.</small></div><div><span>03</span><b>Close skill gaps</b><small>Focus your effort where it matters.</small></div><div><span>04</span><b>Follow your roadmap</b><small>A practical seven-day path to interview day.</small></div></div>
                    <div className="provider-status"><div><span className="provider-live" /><b>AI ROUTING</b><small>Automatic provider fallback</small></div><div className="provider-chips">{providers.length ? providers.map(provider => <span className={provider.configured ? 'is-configured' : ''} key={provider.name} title={`${provider.model} · ${provider.configured ? 'ready' : 'not configured'}`}>{provider.name}</span>) : <small>Provider status unavailable</small>}</div></div>
                </aside>
            </div>
        </section>

        <section className="history-section">
            <div className="section-titlebar section-titlebar--history"><div><span className="section-kicker"><i>02</i> / KEEP YOUR MOMENTUM</span><h2>Your preparation history</h2><p>Pick up where you left off, or start fresh for your next opportunity.</p></div><span className="history-count">{String(plans.length).padStart(2, '0')} <small>SESSIONS</small></span></div>
            {plans.length ? <div className="history-list">{plans.slice(0, 6).map((plan, index) => <button className="history-item" key={plan._id || index} onClick={() => navigate(`/interview/${plan._id}`)}><span className="history-number">{String(index + 1).padStart(2, '0')}</span><span className="history-copy"><b>{plan.jobTitle || 'Interview preparation'}</b><small>{plan.createdAt ? new Date(plan.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Preparation plan'}</small></span><span className="history-match"><small>ROLE MATCH</small><b>{plan.matchScore ?? 0}<i>%</i></b></span><span className="history-open">↗</span></button>)}</div> : <div className="history-empty"><div className="empty-star">✳</div><div><span>YOUR STORY STARTS HERE</span><b>No preparation plans yet</b><small>Create your first one above. Your tailored questions, match analysis, and roadmap will live here.</small></div><a href="#create-plan">Create the first plan <span>↑</span></a></div>}
        </section>
        <footer className="v2-footer"><div className="v2-footer__brand"><b>prepai <i>V2</i></b><small>Thoughtful preparation for your next conversation.</small></div><div><b>WORKSPACE</b><Link to="/">Overview</Link><Link to="/profile">My profile</Link></div><div><b>YOUR PLAN</b><span>Role match insights</span><span>Interview practice</span><span>Seven-day roadmap</span></div><div><b>KEEP MOVING</b><span>One focused step can change the conversation.</span><span className="v2-footer__accent">Built for your next step ↗</span></div></footer>
    </main>
}

export default Home
