const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb' }));
app.use(express.static('frontend'));

// Create uploads directory
if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');

// Multer configuration for resume uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage, fileFilter: (req, file, cb) => {
    const allowed = /\.(pdf|doc|docx|txt)$/i;
    if (allowed.test(file.originalname)) cb(null, true);
    else cb(new Error('Only PDF, DOC, DOCX, TXT files allowed'));
}});

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/internship-tracker')
    .then(() => console.log('✅ MongoDB Connected'))
    .catch(err => console.log('❌ DB Error:', err.message));

const JWT_SECRET = process.env.JWT_SECRET || 'secret123';

// ============ SCHEMAS ============

const userSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    password: String,
    resumeSkills: [String],
    resumePath: String,
    createdAt: { type: Date, default: Date.now }
});

const appSchema = new mongoose.Schema({
    userId: String,
    company: String,
    position: String,
    status: String,
    appliedDate: { type: Date, default: Date.now },
    salary: Number,
    location: String,
    notes: String,
    eligibility: String,
    deadline: Date,
    interviewDate: Date,
    interviewDetails: String,
    requiredSkills: [String],
    details: String
});

const User = mongoose.model('User', userSchema);
const Application = mongoose.model('Application', appSchema);

// ============ ROUTES ============

// Auth Routes
app.post('/api/auth/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({ name, email, password: hashedPassword });
        await user.save();
        const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ token, user: { id: user._id, name, email } });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user || !await bcrypt.compare(password, user.password)) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ token, user: { id: user._id, name: user.name, email } });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Demo Login
app.post('/api/auth/demo', async (req, res) => {
    try {
        let user = await User.findOne({ email: 'demo@test.com' });
        let isNewUser = false;
        
        if (!user) {
            isNewUser = true;
            user = new User({
                name: 'Demo User',
                email: 'demo@test.com',
                password: await bcrypt.hash('demo123', 10)
            });
            await user.save();
            
            // Auto-load sample data for new demo user
            const sampleApps = [
                {
                    userId: user._id,
                    company: '🔴 Google',
                    position: 'Backend Engineer Intern',
                    location: 'Mountain View, CA',
                    status: 'Interview',
                    salary: 25000,
                    appliedDate: new Date(Date.now() - 15*24*60*60*1000),
                    notes: 'Round 1: Online Coding - PASSED ✅\nRound 2: System Design - SCHEDULED\nInterviewers: Senior Engineers from Cloud team\nTopic: Design a load balancer for video streaming',
                    details: 'Work on Google Cloud Platform (GCP), Kubernetes, Microservices. Mentorship from Google engineers. Free lunch, gym, transportation.',
                    interviewDate: '2025-12-20'
                },
                {
                    userId: user._id,
                    company: '💻 Microsoft',
                    position: 'Full Stack Developer Intern',
                    location: 'Redmond, WA',
                    status: 'Offer',
                    salary: 28000,
                    appliedDate: new Date(Date.now() - 25*24*60*60*1000),
                    notes: 'OFFER RECEIVED! 🎉\nCompensation: $28,000 + Housing + Gym\nTeam: Azure Services Division\nStart: June 15, 2025\nFinal Round Score: 95/100',
                    details: 'Work on Azure Cloud Services. Build scalable applications. Access to Microsoft mentorship program.',
                    interviewDate: '2025-12-10'
                },
                {
                    userId: user._id,
                    company: '🔶 Amazon',
                    position: 'Data Science Intern',
                    location: 'Seattle, WA',
                    status: 'Interview',
                    salary: 26000,
                    appliedDate: new Date(Date.now() - 20*24*60*60*1000),
                    notes: 'Round 1: Coding Challenge - PASSED ✅\nRound 2: Data Analysis - PASSED ✅\nRound 3: Bar Raiser Round - IN PROGRESS\nTopic: ML Model for recommendation systems\nCompany: Amazon Retail Division',
                    details: 'Work on ML pipelines using SageMaker. Analyze millions of transactions. Work with real datasets.',
                    interviewDate: '2025-12-22'
                },
                {
                    userId: user._id,
                    company: '📘 Meta (Facebook)',
                    position: 'Frontend Engineer Intern',
                    location: 'Menlo Park, CA',
                    status: 'Applied',
                    salary: 27000,
                    appliedDate: new Date(Date.now() - 5*24*60*60*1000),
                    notes: 'Status: Application Under Review\nNext Steps: Should hear back by Dec 22\nRole Focus: React.js, GraphQL\nTeam: Instagram Discovery Team',
                    details: 'Build features for 2B+ users. Work with React, GraphQL, TypeScript. Collaborate with product team.',
                    interviewDate: null
                },
                {
                    userId: user._id,
                    company: '🍎 Apple',
                    position: 'iOS Developer Intern',
                    location: 'Cupertino, CA',
                    status: 'Rejected',
                    salary: 25000,
                    appliedDate: new Date(Date.now() - 30*24*60*60*1000),
                    notes: 'Rejection Email Received\nReason: Looking for more Swift experience\nFeedback: Good coding skills, improve iOS specifics\nTry Again: Yes, encouraged to apply next year',
                    details: 'Would have worked on iOS apps for iPhone/iPad using Swift and Objective-C.',
                    interviewDate: null
                },
                {
                    userId: user._id,
                    company: '⚡ Tesla',
                    position: 'Full Stack Software Engineer',
                    location: 'Palo Alto, CA',
                    status: 'Applied',
                    salary: 29000,
                    appliedDate: new Date(Date.now() - 8*24*60*60*1000),
                    notes: 'Application Status: In Screening Phase\nTeam: Vehicle Control Systems\nExciting Opportunity: Work on Autopilot features!',
                    details: 'Work on real-time vehicle control systems, Python/C++, embedded systems.',
                    interviewDate: null
                },
                {
                    userId: user._id,
                    company: '📺 Netflix',
                    position: 'Backend Infrastructure Intern',
                    location: 'Los Gatos, CA',
                    status: 'Offer',
                    salary: 27000,
                    appliedDate: new Date(Date.now() - 18*24*60*60*1000),
                    notes: 'OFFER RECEIVED! 🎉\nCompensation: $27,000 + Stock Options\nTeam: Streaming Infrastructure\nStart: June 1, 2025\nBonus: Netflix Premium Account + Family Plan',
                    details: 'Build systems that stream to 250M+ users. Work on microservices, distributed systems.',
                    interviewDate: '2025-12-12'
                },
                {
                    userId: user._id,
                    company: '🚕 Uber',
                    position: 'DevOps & Platform Engineer',
                    location: 'San Francisco, CA',
                    status: 'Interview',
                    salary: 26500,
                    appliedDate: new Date(Date.now() - 12*24*60*60*1000),
                    notes: 'Round 1: Technical Assessment - PASSED ✅\nRound 2: Infrastructure Design - SCHEDULED\nTopic: Design a deployment system for global scale\nTeam: Platform & Infrastructure',
                    details: 'Work on infrastructure that powers rides in 60+ countries. Docker, Kubernetes, CI/CD.',
                    interviewDate: '2025-12-21'
                },
                {
                    userId: user._id,
                    company: '🔍 Google Cloud',
                    position: 'DevOps Intern',
                    location: 'Sunnyvale, CA',
                    status: 'Interview',
                    salary: 25500,
                    appliedDate: new Date(Date.now() - 10*24*60*60*1000),
                    notes: 'Round 1: Container Technology - PASSED ✅\nRound 2: Kubernetes Scenarios - TODAY!\nExpectation: Focus on production issues\nDifficulty: Hard',
                    details: 'Manage Google Cloud infrastructure. Work with GKE, Cloud Run, Cloud Functions.',
                    interviewDate: '2025-12-18'
                },
                {
                    userId: user._id,
                    company: '🎮 Discord',
                    position: 'Backend Engineer Intern',
                    location: 'San Francisco, CA',
                    status: 'Applied',
                    salary: 26000,
                    appliedDate: new Date(Date.now() - 3*24*60*60*1000),
                    notes: 'Early Stage: Initial Screening\nRole: Build features for 200M+ users\nFocus: Real-time communication systems',
                    details: 'Work on real-time messaging, voice/video infrastructure, WebSockets.',
                    interviewDate: null
                }
            ];
            
            await Application.insertMany(sampleApps);
        }
        
        const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ 
            token, 
            user: { id: user._id, name: user.name, email: user.email },
            message: isNewUser ? 'Demo data loaded successfully!' : 'Welcome back!'
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Resume Upload & Skill Extraction
app.post('/api/upload-resume', upload.single('resume'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
        
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) return res.status(401).json({ error: 'No token' });
        
        const decoded = jwt.verify(token, JWT_SECRET);
        const userId = decoded.userId;
        
        // Try to read file content
        let fileContent = '';
        try {
            fileContent = fs.readFileSync(req.file.path, 'utf8').toLowerCase();
        } catch (e) {
            // If file read fails, just use filename
            fileContent = req.file.originalname.toLowerCase();
        }
        
        // Extract skills using keyword matching
        const skillKeywords = [
            'javascript', 'python', 'java', 'c++', 'react', 'nodejs', 'node.js', 'express', 'mongodb', 
            'sql', 'html', 'css', 'typescript', 'angular', 'vue', 'aws', 'azure', 'gcp',
            'docker', 'kubernetes', 'git', 'linux', 'machine learning', 'ai', 'data science',
            'tensorflow', 'pandas', 'numpy', 'django', 'flask', 'spring boot', 'rest api',
            'microservices', 'ci/cd', 'devops', 'agile', 'scrum', 'mysql', 'postgresql',
            'redis', 'elasticsearch', 'rabbitmq', 'kafka', 'firebase', 'graphql', 'golang', 'go',
            'rust', 'kotlin', 'swift', 'objective-c', 'php', 'ruby', 'scala', 'r programming'
        ];
        
        const extractedSkills = skillKeywords.filter(skill => 
            fileContent.includes(skill.toLowerCase())
        );
        
        // If no skills found, assign default based on common keywords
        const finalSkills = extractedSkills.length > 0 ? extractedSkills : ['javascript', 'python', 'nodejs'];
        
        // Update user's resume skills
        await User.findByIdAndUpdate(
            userId,
            { resumeSkills: finalSkills, resumePath: req.file.path },
            { new: true }
        );
        
        res.json({ 
            message: 'Resume uploaded successfully!',
            skills: finalSkills,
            skillCount: finalSkills.length
        });
    } catch (err) {
        console.error('Resume upload error:', err);
        res.status(400).json({ error: err.message || 'Resume upload failed' });
    }
});

// Internship database (available internships with details)
const availableInternships = [
    {
        company: '🔴 Google',
        position: 'Backend Engineer Intern',
        eligibility: 'B.Tech/B.Sc in CS, GPA >= 3.5, C++ or Java knowledge',
        deadline: new Date('2025-12-31'),
        salary: 25000,
        requiredSkills: ['java', 'c++', 'python', 'rest api'],
        interviewDetails: '3 rounds: Online Coding, System Design, Behavioral',
        location: 'Mountain View, CA',
        details: 'Work on Google Cloud Platform infrastructure'
    },
    {
        company: '💻 Microsoft',
        position: 'Full Stack Developer Intern',
        eligibility: 'B.Tech in CS/IT, GPA >= 3.4, Web development experience',
        deadline: new Date('2025-12-25'),
        salary: 28000,
        requiredSkills: ['javascript', 'react', 'nodejs', 'typescript'],
        interviewDetails: '3 rounds: DSA, Full Stack Project, System Design',
        location: 'Redmond, WA',
        details: 'Build Azure cloud services and web applications'
    },
    {
        company: '🔶 Amazon',
        position: 'Data Science Intern',
        eligibility: 'B.Tech/B.Sc, GPA >= 3.6, Python & SQL proficiency',
        deadline: new Date('2026-01-15'),
        salary: 26000,
        requiredSkills: ['python', 'sql', 'machine learning', 'pandas'],
        interviewDetails: '3 rounds: Online Assessment, Technical Interview, Bar Raiser',
        location: 'Seattle, WA',
        details: 'Work on ML models and data pipelines for retail'
    },
    {
        company: '📘 Meta',
        position: 'Frontend Engineer Intern',
        eligibility: 'B.Tech in CS, GPA >= 3.5, JavaScript proficiency',
        deadline: new Date('2025-12-28'),
        salary: 27000,
        requiredSkills: ['javascript', 'react', 'css', 'html'],
        interviewDetails: '2 rounds: Coding, System Design & Behavioral',
        location: 'Menlo Park, CA',
        details: 'Build features for 2B+ users on Instagram & Facebook'
    },
    {
        company: '🍎 Apple',
        position: 'iOS Developer Intern',
        eligibility: 'B.Tech, GPA >= 3.6, Swift or Objective-C knowledge',
        deadline: new Date('2025-12-30'),
        salary: 25000,
        requiredSkills: ['swift', 'javascript', 'python'],
        interviewDetails: '2 rounds: Coding Challenge, App Building',
        location: 'Cupertino, CA',
        details: 'Develop iOS apps for iPhone, iPad, Apple Watch'
    },
    {
        company: '⚡ Tesla',
        position: 'Full Stack Software Engineer',
        eligibility: 'B.Tech in CS, GPA >= 3.5, Python & C++ proficiency',
        deadline: new Date('2026-01-10'),
        salary: 29000,
        requiredSkills: ['python', 'c++', 'javascript', 'linux'],
        interviewDetails: '3 rounds: Coding, System Design, Robotics Concepts',
        location: 'Palo Alto, CA',
        details: 'Work on Autopilot and vehicle control systems'
    },
    {
        company: '📺 Netflix',
        position: 'Backend Infrastructure Intern',
        eligibility: 'B.Tech, GPA >= 3.4, Distributed systems knowledge',
        deadline: new Date('2025-12-29'),
        salary: 27000,
        requiredSkills: ['java', 'python', 'docker', 'kubernetes'],
        interviewDetails: '2 rounds: Infrastructure Design, System Design',
        location: 'Los Gatos, CA',
        details: 'Build systems serving 250M+ streams daily'
    }
];

// Suggest internships based on user skills
app.get('/api/suggest-internships', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        const user = await User.findById(decoded.userId);
        
        if (!user || user.resumeSkills.length === 0) {
            return res.json({ suggestions: [], message: 'Upload resume to get suggestions' });
        }
        
        // Score internships based on skill match
        const suggestions = availableInternships.map(internship => {
            const matchedSkills = internship.requiredSkills.filter(skill =>
                user.resumeSkills.some(userSkill => userSkill.includes(skill) || skill.includes(userSkill))
            );
            const matchPercentage = (matchedSkills.length / internship.requiredSkills.length) * 100;
            
            return {
                ...internship,
                matchPercentage: Math.round(matchPercentage),
                matchedSkills,
                daysUntilDeadline: Math.ceil((internship.deadline - Date.now()) / (1000 * 60 * 60 * 24))
            };
        }).filter(i => i.matchPercentage > 0).sort((a, b) => b.matchPercentage - a.matchPercentage);
        
        res.json({ suggestions, userSkills: user.resumeSkills });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Search internships
app.get('/api/search-internships', (req, res) => {
    try {
        const { query, skill, location } = req.query;
        
        let results = availableInternships;
        
        if (query) {
            results = results.filter(i => 
                i.company.toLowerCase().includes(query.toLowerCase()) ||
                i.position.toLowerCase().includes(query.toLowerCase()) ||
                i.details.toLowerCase().includes(query.toLowerCase())
            );
        }
        
        if (skill) {
            results = results.filter(i => 
                i.requiredSkills.some(s => s.toLowerCase().includes(skill.toLowerCase()))
            );
        }
        
        if (location) {
            results = results.filter(i => 
                i.location.toLowerCase().includes(location.toLowerCase())
            );
        }
        
        const withDaysLeft = results.map(i => ({
            ...i,
            daysUntilDeadline: Math.ceil((i.deadline - Date.now()) / (1000 * 60 * 60 * 24))
        }));
        
        res.json({ internships: withDaysLeft, count: withDaysLeft.length });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Middleware - Define auth before using it
const auth = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token' });
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.userId = decoded.userId;
        next();
    } catch {
        res.status(401).json({ error: 'Invalid token' });
    }
};

// Send interview notification email
app.post('/api/send-notification', auth, async (req, res) => {
    try {
        const { applicationId, type, email } = req.body;
        
        const app = await Application.findById(applicationId);
        if (!app) return res.status(404).json({ error: 'Application not found' });
        
        // Mock email notification (in production, use nodemailer)
        const notifications = {
            interview_scheduled: `Interview scheduled for ${app.company} on ${new Date(app.interviewDate).toDateString()}\n\nDetails: ${app.interviewDetails}`,
            deadline_reminder: `Application deadline for ${app.company} is in 3 days! Deadline: ${new Date(app.deadline).toDateString()}`,
            offer_received: `Congratulations! You received an offer from ${app.company} with salary ₹${app.salary}!`
        };
        
        console.log(`📧 Notification sent to ${email}:\n${notifications[type] || 'Notification'}`);
        
        res.json({ 
            success: true, 
            message: 'Notification sent successfully!',
            content: notifications[type]
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Application Routes
app.get('/api/applications', auth, async (req, res) => {
    try {
        const apps = await Application.find({ userId: req.userId });
        res.json(apps);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.post('/api/applications', auth, async (req, res) => {
    try {
        const app = new Application({ ...req.body, userId: req.userId });
        await app.save();
        res.json(app);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.put('/api/applications/:id', auth, async (req, res) => {
    try {
        const app = await Application.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(app);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.delete('/api/applications/:id', auth, async (req, res) => {
    try {
        await Application.findByIdAndDelete(req.params.id);
        res.json({ success: true });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Analytics
app.get('/api/analytics', auth, async (req, res) => {
    try {
        const apps = await Application.find({ userId: req.userId });
        const total = apps.length;
        const offers = apps.filter(a => a.status === 'Offer').length;
        const rejected = apps.filter(a => a.status === 'Rejected').length;
        const interviews = apps.filter(a => a.status === 'Interview').length;
        
        res.json({
            total,
            offers,
            rejected,
            interviews,
            successRate: total ? ((offers / total) * 100).toFixed(1) : 0
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Notifications endpoint
app.get('/api/notifications', auth, async (req, res) => {
    try {
        const apps = await Application.find({ userId: req.userId });
        const notifications = [];

        // Interview reminders
        apps.forEach(app => {
            if (app.interviewDate) {
                const interviewDate = new Date(app.interviewDate);
                const today = new Date();
                const daysUntil = Math.floor((interviewDate - today) / (1000 * 60 * 60 * 24));
                
                if (daysUntil === 0) {
                    notifications.push({
                        type: 'interview-today',
                        title: `🎯 Interview Today!`,
                        message: `${app.company} interview in a few hours! Good luck!`,
                        urgency: 'high',
                        app: app.company
                    });
                } else if (daysUntil === 1) {
                    notifications.push({
                        type: 'interview-tomorrow',
                        title: `⏰ Interview Tomorrow!`,
                        message: `${app.company} interview tomorrow. Prepare well!`,
                        urgency: 'high',
                        app: app.company
                    });
                } else if (daysUntil <= 3 && daysUntil > 0) {
                    notifications.push({
                        type: 'interview-upcoming',
                        title: `📅 Upcoming Interview`,
                        message: `${app.company} interview in ${daysUntil} days`,
                        urgency: 'medium',
                        app: app.company
                    });
                }
            }

            // Status based notifications
            if (app.status === 'Offer') {
                notifications.push({
                    type: 'offer-received',
                    title: `🎉 Offer Received!`,
                    message: `Congratulations! ${app.company} has extended an offer!`,
                    urgency: 'high',
                    app: app.company
                });
            }
        });

        // Add motivational notifications
        if (apps.length > 0) {
            const offers = apps.filter(a => a.status === 'Offer').length;
            const interviews = apps.filter(a => a.status === 'Interview').length;
            
            if (offers >= 2) {
                notifications.push({
                    type: 'achievement',
                    title: `⭐ Multiple Offers!`,
                    message: `You have ${offers} offers! Great job! Compare and choose wisely.`,
                    urgency: 'info',
                    app: 'System'
                });
            }

            if (interviews >= 3) {
                notifications.push({
                    type: 'achievement',
                    title: `🚀 Interview Momentum!`,
                    message: `You have ${interviews} interviews lined up! Keep crushing it!`,
                    urgency: 'info',
                    app: 'System'
                });
            }
        }

        res.json(notifications);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});
app.post('/api/seed', auth, async (req, res) => {
    try {
        const sampleApps = [
            {
                userId: req.userId,
                company: '🔴 Google',
                position: 'Backend Engineer Intern',
                location: 'Mountain View, CA',
                status: 'Interview',
                salary: 25000,
                appliedDate: new Date(Date.now() - 15*24*60*60*1000),
                notes: 'Round 1: Online Coding - PASSED ✅\nRound 2: System Design - SCHEDULED\nInterviewers: Senior Engineers from Cloud team\nTopic: Design a load balancer for video streaming',
                details: 'Work on Google Cloud Platform (GCP), Kubernetes, Microservices. Mentorship from Google engineers. Free lunch, gym, transportation.',
                interviewDate: '2025-12-20'
            },
            {
                userId: req.userId,
                company: '💻 Microsoft',
                position: 'Full Stack Developer Intern',
                location: 'Redmond, WA',
                status: 'Offer',
                salary: 28000,
                appliedDate: new Date(Date.now() - 25*24*60*60*1000),
                notes: 'OFFER RECEIVED! 🎉\nCompensation: $28,000 + Housing + Gym\nTeam: Azure Services Division\nStart: June 15, 2025\nFinal Round Score: 95/100',
                details: 'Work on Azure Cloud Services. Build scalable applications. Access to Microsoft mentorship program.',
                interviewDate: '2025-12-10'
            },
            {
                userId: req.userId,
                company: '🔶 Amazon',
                position: 'Data Science Intern',
                location: 'Seattle, WA',
                status: 'Interview',
                salary: 26000,
                appliedDate: new Date(Date.now() - 20*24*60*60*1000),
                notes: 'Round 1: Coding Challenge - PASSED ✅\nRound 2: Data Analysis - PASSED ✅\nRound 3: Bar Raiser Round - IN PROGRESS\nTopic: ML Model for recommendation systems\nCompany: Amazon Retail Division',
                details: 'Work on ML pipelines using SageMaker. Analyze millions of transactions. Work with real datasets.',
                interviewDate: '2025-12-22'
            },
            {
                userId: req.userId,
                company: '📘 Meta (Facebook)',
                position: 'Frontend Engineer Intern',
                location: 'Menlo Park, CA',
                status: 'Applied',
                salary: 27000,
                appliedDate: new Date(Date.now() - 5*24*60*60*1000),
                notes: 'Status: Application Under Review\nNext Steps: Should hear back by Dec 22\nRole Focus: React.js, GraphQL\nTeam: Instagram Discovery Team',
                details: 'Build features for 2B+ users. Work with React, GraphQL, TypeScript. Collaborate with product team.',
                interviewDate: null
            },
            {
                userId: req.userId,
                company: '🍎 Apple',
                position: 'iOS Developer Intern',
                location: 'Cupertino, CA',
                status: 'Rejected',
                salary: 25000,
                appliedDate: new Date(Date.now() - 30*24*60*60*1000),
                notes: 'Rejection Email Received\nReason: Looking for more Swift experience\nFeedback: Good coding skills, improve iOS specifics\nTry Again: Yes, encouraged to apply next year',
                details: 'Would have worked on iOS apps for iPhone/iPad using Swift and Objective-C.',
                interviewDate: null
            },
            {
                userId: req.userId,
                company: '⚡ Tesla',
                position: 'Full Stack Software Engineer',
                location: 'Palo Alto, CA',
                status: 'Applied',
                salary: 29000,
                appliedDate: new Date(Date.now() - 8*24*60*60*1000),
                notes: 'Application Status: In Screening Phase\nTeam: Vehicle Control Systems\nExciting Opportunity: Work on Autopilot features!',
                details: 'Work on real-time vehicle control systems, Python/C++, embedded systems.',
                interviewDate: null
            },
            {
                userId: req.userId,
                company: '📺 Netflix',
                position: 'Backend Infrastructure Intern',
                location: 'Los Gatos, CA',
                status: 'Offer',
                salary: 27000,
                appliedDate: new Date(Date.now() - 18*24*60*60*1000),
                notes: 'OFFER RECEIVED! 🎉\nCompensation: $27,000 + Stock Options\nTeam: Streaming Infrastructure\nStart: June 1, 2025\nBonus: Netflix Premium Account + Family Plan',
                details: 'Build systems that stream to 250M+ users. Work on microservices, distributed systems.',
                interviewDate: '2025-12-12'
            },
            {
                userId: req.userId,
                company: '🚕 Uber',
                position: 'DevOps & Platform Engineer',
                location: 'San Francisco, CA',
                status: 'Interview',
                salary: 26500,
                appliedDate: new Date(Date.now() - 12*24*60*60*1000),
                notes: 'Round 1: Technical Assessment - PASSED ✅\nRound 2: Infrastructure Design - SCHEDULED\nTopic: Design a deployment system for global scale\nTeam: Platform & Infrastructure',
                details: 'Work on infrastructure that powers rides in 60+ countries. Docker, Kubernetes, CI/CD.',
                interviewDate: '2025-12-21'
            },
            {
                userId: req.userId,
                company: '🔍 Google Cloud',
                position: 'DevOps Intern',
                location: 'Sunnyvale, CA',
                status: 'Interview',
                salary: 25500,
                appliedDate: new Date(Date.now() - 10*24*60*60*1000),
                notes: 'Round 1: Container Technology - PASSED ✅\nRound 2: Kubernetes Scenarios - TODAY!\nExpectation: Focus on production issues\nDifficulty: Hard',
                details: 'Manage Google Cloud infrastructure. Work with GKE, Cloud Run, Cloud Functions.',
                interviewDate: '2025-12-18'
            },
            {
                userId: req.userId,
                company: '🎮 Discord',
                position: 'Backend Engineer Intern',
                location: 'San Francisco, CA',
                status: 'Applied',
                salary: 26000,
                appliedDate: new Date(Date.now() - 3*24*60*60*1000),
                notes: 'Early Stage: Initial Screening\nRole: Build features for 200M+ users\nFocus: Real-time communication systems',
                details: 'Work on real-time messaging, voice/video infrastructure, WebSockets.',
                interviewDate: null
            }
        ];

        // Delete existing apps for this user
        await Application.deleteMany({ userId: req.userId });

        // Insert sample apps
        await Application.insertMany(sampleApps);

        res.json({ success: true, count: sampleApps.length, message: '✅ 10 Internship Applications Loaded!' });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Serve index.html for all routes
app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
        res.sendFile(path.join(__dirname, 'frontend/index.html'));
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
