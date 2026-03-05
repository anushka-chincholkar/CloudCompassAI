import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Cloud, 
  Compass, 
  Cpu, 
  Github, 
  Lock, 
  MessageSquare, 
  Play, 
  Users, 
  Zap, 
  ChevronRight, 
  ArrowRight,
  BarChart3,
  Slack,
  LayoutGrid,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Mail
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { GoogleGenAI } from "@google/genai";
import Markdown from 'react-markdown';

// --- Utility ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---
interface DemoData {
  purpose: string;
  traffic: string;
  latency: string;
  features: string;
  githubLink?: string;
  engineers: string;
  skills: string;
  bandwidth: string;
}

// --- Components ---

const Navbar = ({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) => (
  <nav className="fixed top-0 left-0 right-0 z-50 px-4 py-6">
    <div className="max-w-7xl mx-auto flex justify-between items-center glass rounded-3xl px-8 py-4 shadow-2xl shadow-black/5">
      <div 
        className="flex items-center gap-2 cursor-pointer" 
        onClick={() => setActiveTab('home')}
      >
        <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center">
          <Compass className="text-white w-6 h-6" />
        </div>
        <span className="font-bold text-xl tracking-tight text-zinc-900">Cloud Compass</span>
      </div>
      
      <div className="hidden md:flex items-center gap-8">
        {['home', 'demo', 'contact'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "text-sm font-medium transition-colors capitalize",
              activeTab === tab ? "text-zinc-900" : "text-zinc-500 hover:text-zinc-900"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      <button 
        onClick={() => setActiveTab('demo')}
        className="bg-zinc-900 text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-zinc-800 transition-all flex items-center gap-2 hover:scale-105 active:scale-95 shadow-lg shadow-black/10"
      >
        Get Started <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  </nav>
);

const Hero = ({ onStartDemo }: { onStartDemo: () => void }) => (
  <section className="pt-48 pb-24 px-4">
    <div className="max-w-7xl mx-auto text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-100 rounded-full text-zinc-600 text-sm font-medium mb-10 border border-zinc-200">
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
          AI-Powered Cloud Orchestration
        </div>
        <h1 className="text-6xl md:text-8xl font-bold tracking-tight text-zinc-900 mb-8 leading-[0.9]">
          Scale your cloud <br />
          <span className="text-gradient">with intelligence.</span>
        </h1>
        <p className="text-xl text-zinc-600 mb-12 max-w-2xl mx-auto leading-relaxed">
          Cloud Compass uses autonomous AI agents to design, deploy, and optimize 
          your infrastructure across AWS, GCP, and Azure.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button 
            onClick={onStartDemo}
            className="w-full sm:w-auto px-10 py-5 bg-zinc-900 text-white rounded-2xl font-bold text-lg hover:bg-zinc-800 transition-all hover:scale-105 active:scale-95 shadow-2xl shadow-black/10"
          >
            Try Interactive Demo
          </button>
          <button className="w-full sm:w-auto px-10 py-5 bg-white text-zinc-900 border border-zinc-200 rounded-2xl font-bold text-lg hover:bg-zinc-50 transition-all hover:scale-105 active:scale-95">
            Book a Strategy Call
          </button>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3, duration: 1 }}
        className="mt-24 relative"
      >
        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-emerald-500/10 blur-3xl opacity-50 -z-10"></div>
        <div className="bg-white rounded-[3rem] border border-zinc-200 shadow-2xl overflow-hidden aspect-video flex items-center justify-center group relative">
          <img 
            src="https://picsum.photos/seed/dashboard/1920/1080?blur=2" 
            alt="Dashboard Preview" 
            className="absolute inset-0 w-full h-full object-cover opacity-10 group-hover:scale-105 transition-transform duration-1000"
            referrerPolicy="no-referrer"
          />
          <div className="text-zinc-400 flex flex-col items-center gap-6 relative z-10 group-hover:scale-110 transition-transform duration-500">
            <div className="w-24 h-24 bg-white/80 backdrop-blur-md rounded-3xl flex items-center justify-center border border-zinc-200 shadow-xl">
              <Zap className="w-12 h-12 text-zinc-900" />
            </div>
            <p className="font-bold tracking-widest uppercase text-xs text-zinc-900">Watch Platform Tour</p>
          </div>
        </div>
      </motion.div>
    </div>
  </section>
);

const DemoSection = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [emailStatus, setEmailStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState('');
  const [formData, setFormData] = useState<DemoData>({
    purpose: '',
    traffic: '',
    latency: '',
    features: '',
    githubLink: '',
    engineers: '',
    skills: '',
    bandwidth: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const generateStrategy = async () => {
    setLoading(true);
    setResult(null);
    setErrorMessage(null);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `
        As a Cloud Compass AI agent, provide a detailed cloud infrastructure strategy for the following project:
        
        Project Purpose: ${formData.purpose}
        Expected Traffic: ${formData.traffic}
        Latency Requirements: ${formData.latency}
        Planned Features: ${formData.features}
        
        Company Context:
        GitHub Link (Optional): ${formData.githubLink || 'Not provided'}
        Engineering Team: ${formData.engineers} engineers
        Skill Sets: ${formData.skills}
        Bandwidth: ${formData.bandwidth}
        
        Please include:
        1. Recommended Cloud Provider (AWS/GCP/Azure) with reasoning.
        2. Architecture overview (Serverless vs K8s vs Monolith).
        3. Detailed Cost Analysis & Simulation:
           - Provide simulated monthly cost estimates for the proposed architecture.
           - Compare guesstimated costs across at least two major providers (e.g., AWS vs GCP).
           - Break down costs by service category (Compute, Storage, Networking, Database).
           - Include a "Cost per 1000 users" metric if applicable.
        4. Implementation roadmap based on the team's skills.
        5. Potential risks and mitigation.
        
        Format the response using Markdown with clear headings and tables for cost comparisons.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      setResult(response.text || "Failed to generate strategy.");
      setStep(5); // Show results
    } catch (error) {
      console.error(error);
      setResult("An error occurred while generating the strategy. Please try again.");
      setStep(5);
    } finally {
      setLoading(false);
    }
  };

  const sendEmailReport = async () => {
    if (!userEmail || !result) return;
    setEmailStatus('sending');
    setErrorMessage(null);
    try {
      const response = await fetch('/api/send-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: userEmail,
          report: result,
          projectName: formData.purpose.slice(0, 30) + '...'
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setEmailStatus('success');
      } else {
        setEmailStatus('error');
        setErrorMessage(data.error || "Failed to send report.");
      }
    } catch (error) {
      console.error(error);
      setEmailStatus('error');
      setErrorMessage("Network error. Please try again.");
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-zinc-900 text-white rounded-full flex items-center justify-center text-sm font-bold">1</div>
              <h3 className="text-xl font-bold text-zinc-900">Project Requirements (Compulsory)</h3>
            </div>
            <div className="grid gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-zinc-700">Purpose of the feature/product</label>
                <textarea 
                  name="purpose"
                  value={formData.purpose}
                  onChange={handleInputChange}
                  placeholder="e.g., Building a real-time analytics dashboard for e-commerce"
                  className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none min-h-[100px]"
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-zinc-700">Expected Traffic</label>
                  <input 
                    name="traffic"
                    value={formData.traffic}
                    onChange={handleInputChange}
                    placeholder="e.g., 100k DAU"
                    className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-zinc-700">Latency Requirements</label>
                  <input 
                    name="latency"
                    value={formData.latency}
                    onChange={handleInputChange}
                    placeholder="e.g., < 200ms"
                    className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-zinc-700">Set of features planned</label>
                <textarea 
                  name="features"
                  value={formData.features}
                  onChange={handleInputChange}
                  placeholder="e.g., User auth, Data ingestion, Real-time charts"
                  className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none min-h-[100px]"
                />
              </div>
            </div>
            <button 
              disabled={!formData.purpose || !formData.traffic || !formData.latency || !formData.features}
              onClick={() => setStep(2)}
              className="w-full py-4 bg-zinc-900 text-white rounded-xl font-bold hover:bg-zinc-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Continue to Step 2
            </button>
          </motion.div>
        );
      case 2:
        return (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-zinc-900 text-white rounded-full flex items-center justify-center text-sm font-bold">2</div>
              <h3 className="text-xl font-bold text-zinc-900">Codebase Context (Optional)</h3>
            </div>
            <div className="space-y-4">
              <div className="p-6 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-start gap-4">
                <Github className="w-6 h-6 text-indigo-600 mt-1" />
                <div>
                  <h4 className="font-bold text-indigo-900">Connect GitHub</h4>
                  <p className="text-sm text-indigo-700">Providing your codebase link helps our agents understand your current tech stack and patterns.</p>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-zinc-700">GitHub Repository URL</label>
                <input 
                  name="githubLink"
                  value={formData.githubLink}
                  onChange={handleInputChange}
                  placeholder="https://github.com/org/repo"
                  className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none"
                />
              </div>
            </div>
            <div className="flex gap-4">
              <button onClick={() => setStep(1)} className="flex-1 py-4 bg-white border border-zinc-200 rounded-xl font-bold hover:bg-zinc-50">Back</button>
              <button onClick={() => setStep(3)} className="flex-1 py-4 bg-zinc-900 text-white rounded-xl font-bold hover:bg-zinc-800">Continue</button>
            </div>
          </motion.div>
        );
      case 3:
        return (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-zinc-900 text-white rounded-full flex items-center justify-center text-sm font-bold">3</div>
              <h3 className="text-xl font-bold text-zinc-900">Internal Resources</h3>
            </div>
            <div className="grid gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-zinc-700">Number of Engineers</label>
                <input 
                  name="engineers"
                  value={formData.engineers}
                  onChange={handleInputChange}
                  placeholder="e.g., 5"
                  className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-zinc-700">Skill Sets & Tech Stack</label>
                <textarea 
                  name="skills"
                  value={formData.skills}
                  onChange={handleInputChange}
                  placeholder="e.g., React, Node.js, AWS basics, Python"
                  className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none min-h-[100px]"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-zinc-700">Bandwidth for next period</label>
                <input 
                  name="bandwidth"
                  value={formData.bandwidth}
                  onChange={handleInputChange}
                  placeholder="e.g., 40 hours/week per dev for 2 months"
                  className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none"
                />
              </div>
            </div>
            <div className="flex gap-4">
              <button onClick={() => setStep(2)} className="flex-1 py-4 bg-white border border-zinc-200 rounded-xl font-bold hover:bg-zinc-50">Back</button>
              <button onClick={() => setStep(4)} className="flex-1 py-4 bg-zinc-900 text-white rounded-xl font-bold hover:bg-zinc-800">Continue</button>
            </div>
          </motion.div>
        );
      case 4:
        return (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-zinc-900 text-white rounded-full flex items-center justify-center text-sm font-bold">4</div>
                <h3 className="text-xl font-bold text-zinc-900">Premium Connectors</h3>
              </div>
              <span className="px-2 py-1 bg-amber-100 text-amber-700 text-[10px] font-bold uppercase tracking-wider rounded">Premium Only</span>
            </div>
            
            <div className="relative group">
              <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center rounded-2xl border border-zinc-200">
                <Lock className="w-8 h-8 text-zinc-400 mb-2" />
                <p className="font-bold text-zinc-900">Locked Feature</p>
                <p className="text-xs text-zinc-500">Upgrade to Enterprise for full org context</p>
                <button className="mt-4 px-4 py-2 bg-zinc-900 text-white text-xs font-bold rounded-lg">View Pricing</button>
              </div>
              
              <div className="grid grid-cols-2 gap-4 opacity-40 grayscale pointer-events-none">
                <div className="p-4 border border-zinc-200 rounded-xl flex items-center gap-3">
                  <Slack className="w-5 h-5" />
                  <span className="text-sm font-medium">Slack</span>
                </div>
                <div className="p-4 border border-zinc-200 rounded-xl flex items-center gap-3">
                  <LayoutGrid className="w-5 h-5" />
                  <span className="text-sm font-medium">Jira</span>
                </div>
                <div className="p-4 border border-zinc-200 rounded-xl flex items-center gap-3">
                  <Github className="w-5 h-5" />
                  <span className="text-sm font-medium">GitHub Enterprise</span>
                </div>
                <div className="p-4 border border-zinc-200 rounded-xl flex items-center gap-3">
                  <BarChart3 className="w-5 h-5" />
                  <span className="text-sm font-medium">Telemetry</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-200 opacity-50">
              <h4 className="text-sm font-bold text-zinc-900 mb-2">Continuous Monitoring</h4>
              <p className="text-xs text-zinc-600">Real-time cloud performance monitoring and automated cost optimization agents.</p>
            </div>

            <div className="flex gap-4">
              <button onClick={() => setStep(3)} className="flex-1 py-4 bg-white border border-zinc-200 rounded-xl font-bold hover:bg-zinc-50">Back</button>
              <button 
                onClick={generateStrategy}
                className="flex-[2] py-4 bg-zinc-900 text-white rounded-xl font-bold hover:bg-zinc-800 transition-all flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Generate Cloud Plan Report"}
              </button>
            </div>
          </motion.div>
        );
      case 5:
        return (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle2 className="w-8 h-8 text-emerald-500" />
              <h3 className="text-2xl font-bold text-zinc-900">Your Cloud Compass Strategy</h3>
            </div>
            
            <div className="bg-white border border-zinc-200 rounded-3xl p-8 shadow-sm max-h-[600px] overflow-y-auto prose prose-zinc prose-sm max-w-none">
              <Markdown>{result || ''}</Markdown>
            </div>

            <div className="p-6 bg-zinc-50 border border-zinc-200 rounded-3xl space-y-4">
              <div className="flex items-center gap-2 text-zinc-900">
                <MessageSquare className="w-5 h-5" />
                <h4 className="font-bold">Email this report</h4>
              </div>
              <div className="flex gap-2">
                <input 
                  type="email" 
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  placeholder="Enter your work email"
                  className="flex-1 p-3 bg-white border border-zinc-200 rounded-xl outline-none focus:ring-2 focus:ring-zinc-900"
                />
                <button 
                  onClick={sendEmailReport}
                  disabled={emailStatus === 'sending' || !userEmail}
                  className="px-6 py-3 bg-zinc-900 text-white rounded-xl font-bold hover:bg-zinc-800 disabled:opacity-50 flex items-center gap-2"
                >
                  {emailStatus === 'sending' ? <Loader2 className="w-4 h-4 animate-spin" /> : "Send PDF Report"}
                </button>
              </div>
              {emailStatus === 'success' && <p className="text-xs text-emerald-600 font-medium flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Report sent successfully!</p>}
              {emailStatus === 'error' && <p className="text-xs text-rose-600 font-medium flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {errorMessage || "Failed to send email. Check server logs."}</p>}
            </div>

            <div className="flex gap-4">
              <button onClick={() => setStep(1)} className="flex-1 py-4 bg-white border border-zinc-200 rounded-xl font-bold hover:bg-zinc-50">Start New Analysis</button>
              <button className="flex-1 py-4 bg-zinc-900 text-white rounded-xl font-bold hover:bg-zinc-800">Download PDF</button>
            </div>
          </motion.div>
        );
      default:
        return null;
    }
  };

  return (
    <section className="pt-40 pb-20 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-zinc-900 mb-6">Interactive Demo</h2>
          <p className="text-zinc-600 text-lg">Experience how Cloud Compass analyzes your needs and generates a production-ready roadmap.</p>
        </div>

        <div className="glass rounded-[3rem] p-8 md:p-12 shadow-2xl shadow-black/5 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-zinc-100">
            <motion.div 
              className="h-full bg-zinc-900"
              initial={{ width: "0%" }}
              animate={{ width: `${(step / 5) * 100}%` }}
            />
          </div>
          
          <div className="mb-12 flex justify-between items-center">
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <div 
                  key={s}
                  className={cn(
                    "w-10 h-1.5 rounded-full transition-all duration-500",
                    step >= s ? "bg-zinc-900" : "bg-zinc-100"
                  )}
                />
              ))}
            </div>
            <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">Step {step} of 5</span>
          </div>

          {renderStep()}
        </div>
      </div>
    </section>
  );
};

const ContactSection = () => (
  <section className="py-32 px-4">
    <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-20 items-center">
      <div>
        <h2 className="text-6xl font-bold text-zinc-900 mb-8 leading-tight">Let's optimize your <br /><span className="text-zinc-400">cloud together.</span></h2>
        <p className="text-xl text-zinc-600 mb-12 max-w-md leading-relaxed">Our team of cloud architects and AI engineers are ready to help you scale efficiently.</p>
        
        <div className="space-y-8">
          <div className="flex items-center gap-6 group">
            <div className="w-14 h-14 bg-white border border-zinc-200 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
              <Mail className="text-zinc-900 w-6 h-6" />
            </div>
            <div>
              <p className="font-bold text-zinc-900 text-lg">Email us</p>
              <a href="mailto:cloudcompass@ai" className="text-zinc-500 hover:text-zinc-900 transition-colors">cloudcompass@ai</a>
            </div>
          </div>
          <div className="flex items-center gap-6 group">
            <div className="w-14 h-14 bg-white border border-zinc-200 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
              <MessageSquare className="text-zinc-900 w-6 h-6" />
            </div>
            <div>
              <p className="font-bold text-zinc-900 text-lg">Chat with us</p>
              <p className="text-zinc-500">Available 24/7 for Enterprise</p>
            </div>
          </div>
          <div className="flex items-center gap-6 group">
            <div className="w-14 h-14 bg-white border border-zinc-200 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
              <Users className="text-zinc-900 w-6 h-6" />
            </div>
            <div>
              <p className="font-bold text-zinc-900 text-lg">Join our Discord</p>
              <p className="text-zinc-500">Connect with 5,000+ Cloud PMs</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-zinc-900 rounded-[3rem] p-12 text-white shadow-2xl shadow-black/20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 blur-3xl rounded-full -mr-32 -mt-32"></div>
        <form className="space-y-6 relative z-10" onSubmit={(e) => e.preventDefault()}>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Full Name</label>
              <input type="text" placeholder="John Doe" className="w-full bg-zinc-800/50 border border-zinc-700 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-white/20 transition-all" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Work Email</label>
              <input type="email" placeholder="john@company.com" className="w-full bg-zinc-800/50 border border-zinc-700 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-white/20 transition-all" />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Company Name</label>
            <input type="text" placeholder="Acme Inc." className="w-full bg-zinc-800/50 border border-zinc-700 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-white/20 transition-all" />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">How can we help?</label>
            <textarea placeholder="Tell us about your cloud challenges..." className="w-full bg-zinc-800/50 border border-zinc-700 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-white/20 min-h-[140px] transition-all" />
          </div>
          <button className="w-full py-5 bg-white text-zinc-900 rounded-2xl font-bold text-lg hover:bg-zinc-100 transition-all hover:scale-[1.02] active:scale-[0.98]">Send Message</button>
        </form>
      </div>
    </div>
  </section>
);

const Footer = () => (
  <footer className="py-20 border-t border-zinc-100 bg-white">
    <div className="max-w-7xl mx-auto px-4">
      <div className="flex flex-col md:flex-row justify-between items-center gap-12">
        <div className="flex flex-col items-center md:items-start gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center">
              <Compass className="text-white w-5 h-5" />
            </div>
            <span className="font-bold text-xl tracking-tight">Cloud Compass</span>
          </div>
          <p className="text-zinc-500 text-sm max-w-xs text-center md:text-left">The autonomous AI platform for modern cloud orchestration and cost optimization.</p>
        </div>
        
        <div className="flex flex-wrap justify-center gap-x-12 gap-y-6">
          <div className="flex flex-col gap-4">
            <p className="text-xs font-bold uppercase tracking-widest text-zinc-400">Platform</p>
            <a href="#" className="text-zinc-600 hover:text-zinc-900 text-sm transition-colors">Features</a>
            <a href="#" className="text-zinc-600 hover:text-zinc-900 text-sm transition-colors">Pricing</a>
            <a href="#" className="text-zinc-600 hover:text-zinc-900 text-sm transition-colors">Demo</a>
          </div>
          <div className="flex flex-col gap-4">
            <p className="text-xs font-bold uppercase tracking-widest text-zinc-400">Company</p>
            <a href="#" className="text-zinc-600 hover:text-zinc-900 text-sm transition-colors">About</a>
            <a href="#" className="text-zinc-600 hover:text-zinc-900 text-sm transition-colors">Blog</a>
            <a href="#" className="text-zinc-600 hover:text-zinc-900 text-sm transition-colors">Careers</a>
          </div>
          <div className="flex flex-col gap-4">
            <p className="text-xs font-bold uppercase tracking-widest text-zinc-400">Legal</p>
            <a href="#" className="text-zinc-600 hover:text-zinc-900 text-sm transition-colors">Privacy</a>
            <a href="#" className="text-zinc-600 hover:text-zinc-900 text-sm transition-colors">Terms</a>
            <a href="#" className="text-zinc-600 hover:text-zinc-900 text-sm transition-colors">Security</a>
          </div>
        </div>
      </div>
      
      <div className="mt-20 pt-8 border-t border-zinc-100 flex flex-col md:flex-row justify-between items-center gap-6">
        <p className="text-zinc-400 text-xs">© 2026 Cloud Compass AI. All rights reserved.</p>
        <div className="flex gap-6">
          <div className="w-8 h-8 bg-zinc-50 rounded-lg border border-zinc-100 flex items-center justify-center hover:bg-zinc-100 transition-colors cursor-pointer">
            <Github className="w-4 h-4 text-zinc-600" />
          </div>
          <div className="w-8 h-8 bg-zinc-50 rounded-lg border border-zinc-100 flex items-center justify-center hover:bg-zinc-100 transition-colors cursor-pointer">
            <Slack className="w-4 h-4 text-zinc-600" />
          </div>
        </div>
      </div>
    </div>
  </footer>
);

export default function App() {
  const [activeTab, setActiveTab] = useState('home');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-white font-sans text-zinc-900 selection:bg-zinc-900 selection:text-white">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main>
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Hero onStartDemo={() => setActiveTab('demo')} />
              
              {/* Features Grid */}
              <section className="py-32 bg-zinc-50/50">
                <div className="max-w-7xl mx-auto px-4">
                  <div className="text-center mb-20">
                    <h2 className="text-4xl md:text-5xl font-bold text-zinc-900 mb-6">Engineered for <span className="text-zinc-400">Scale.</span></h2>
                    <p className="text-zinc-600 max-w-2xl mx-auto text-lg">Our platform combines deep cloud expertise with autonomous AI to deliver production-ready infrastructure in minutes.</p>
                  </div>
                  <div className="grid md:grid-cols-3 gap-8">
                    <div className="group p-10 bg-white rounded-[2.5rem] border border-zinc-200 shadow-sm hover:shadow-2xl hover:shadow-black/5 transition-all duration-500 hover:-translate-y-2">
                      <div className="w-16 h-16 bg-zinc-900 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500">
                        <Zap className="text-white w-8 h-8" />
                      </div>
                      <h3 className="text-2xl font-bold mb-4">Parallel Agents</h3>
                      <p className="text-zinc-600 leading-relaxed">Our AI agents run in parallel to evaluate hundreds of cloud configurations simultaneously, finding the optimal path for your specific workload.</p>
                    </div>
                    <div className="group p-10 bg-white rounded-[2.5rem] border border-zinc-200 shadow-sm hover:shadow-2xl hover:shadow-black/5 transition-all duration-500 hover:-translate-y-2">
                      <div className="w-16 h-16 bg-zinc-900 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500">
                        <BarChart3 className="text-white w-8 h-8" />
                      </div>
                      <h3 className="text-2xl font-bold mb-4">Cost Optimization</h3>
                      <p className="text-zinc-600 leading-relaxed">Real-time cost analysis across AWS, GCP, and Azure. We don't just find what works; we find what's most efficient for your bottom line.</p>
                    </div>
                    <div className="group p-10 bg-white rounded-[2.5rem] border border-zinc-200 shadow-sm hover:shadow-2xl hover:shadow-black/5 transition-all duration-500 hover:-translate-y-2">
                      <div className="w-16 h-16 bg-zinc-900 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500">
                        <Users className="text-white w-8 h-8" />
                      </div>
                      <h3 className="text-2xl font-bold mb-4">Talent-Aware</h3>
                      <p className="text-zinc-600 leading-relaxed">We suggest technologies based on your team's current skills and hiring roadmap, ensuring your team can actually maintain what we build.</p>
                    </div>
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {activeTab === 'demo' && (
            <motion.div
              key="demo"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <DemoSection />
            </motion.div>
          )}

          {activeTab === 'contact' && (
            <motion.div
              key="contact"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <ContactSection />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}
