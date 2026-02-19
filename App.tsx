import React, { useState } from 'react';
import Layout from './components/Layout';
import { UserStory, AcceptanceCriterion, Step, StoryAnalysis } from './types';
import { analyzeStory, generateDraftStory, generateAcceptanceCriteria } from './services/geminiService';
import { CheckCircle, AlertCircle, Sparkles, ChevronRight, ChevronLeft, Plus, Trash2, Loader2, Info, X, Wand2, CopyCheck, Gauge } from 'lucide-react';

interface FieldExplanation {
  title: string;
  description: string;
  goodExample: string;
  badExample: string;
}

const explanations: Record<string, FieldExplanation> = {
  role: {
    title: "The Persona (Role)",
    description: "Who is the protagonist of this story? Avoid generic 'User' whenever possible. Specificity helps the team understand the context and technical constraints of the person using the feature.",
    goodExample: "As a 'Premium Subscriber' or 'First-time Visitor'",
    badExample: "As a 'User' (Too vague)"
  },
  goal: {
    title: "The Intent (Goal)",
    description: "What action is being taken? This should describe a capability or a result, not a specific UI element. Focus on what the user needs to achieve, not how they achieve it.",
    goodExample: "I want to 'filter my search results by date'",
    badExample: "I want to 'click a blue dropdown menu' (This is implementation, not a goal)"
  },
  benefit: {
    title: "The Value (Benefit)",
    description: "Why does this matter? The 'So That' clause is the most important part for prioritization. It helps stakeholders understand the underlying value and impact of the work.",
    goodExample: "so that 'I can find the most relevant information quickly'",
    badExample: "so that 'the page looks better' (Lacks functional value)"
  }
};

const App: React.FC = () => {
  const [step, setStep] = useState<Step>(Step.INTRODUCTION);
  const [story, setStory] = useState<UserStory>({ role: '', goal: '', benefit: '' });
  const [criteria, setCriteria] = useState<AcceptanceCriterion[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGeneratingCriteria, setIsGeneratingCriteria] = useState(false);
  const [analysis, setAnalysis] = useState<StoryAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeExplanation, setActiveExplanation] = useState<keyof typeof explanations | null>(null);
  
  // Helper state
  const [isHelperOpen, setIsHelperOpen] = useState(false);
  const [helperInput, setHelperInput] = useState('');
  const [isGeneratingHelper, setIsGeneratingHelper] = useState(false);
  const [helperDraft, setHelperDraft] = useState<UserStory | null>(null);

  const addCriterion = () => {
    setCriteria([...criteria, { id: crypto.randomUUID(), text: '' }]);
  };

  const removeCriterion = (id: string) => {
    setCriteria(criteria.filter(c => c.id !== id));
  };

  const updateCriterion = (id: string, text: string) => {
    setCriteria(criteria.map(c => c.id === id ? { ...c, text } : c));
  };

  const handleAnalysis = async () => {
    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await analyzeStory(story, criteria);
      setAnalysis(result);
      setStep(Step.REVIEW);
    } catch (err) {
      setError("The system is momentarily occupied. Please try refining your inputs.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGenerateCriteria = async () => {
    setIsGeneratingCriteria(true);
    setError(null);
    try {
      const generated = await generateAcceptanceCriteria(story);
      const newCriteria = generated.map(text => ({ id: crypto.randomUUID(), text }));
      setCriteria(newCriteria);
    } catch (err) {
      setError("Failed to generate criteria. Please try again.");
    } finally {
      setIsGeneratingCriteria(false);
    }
  };

  const handleGenerateDraft = async () => {
    if (!helperInput.trim()) return;
    setIsGeneratingHelper(true);
    try {
      const draft = await generateDraftStory(helperInput);
      setHelperDraft(draft);
    } catch (err) {
      setError("Failed to generate a draft. Please try again.");
    } finally {
      setIsGeneratingHelper(false);
    }
  };

  const applyHelperDraft = () => {
    if (helperDraft) {
      setStory(helperDraft);
      setIsHelperOpen(false);
      setHelperDraft(null);
      setHelperInput('');
    }
  };

  const renderExplanationModal = () => {
    if (!activeExplanation) return null;
    const info = explanations[activeExplanation];

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setActiveExplanation(null)}>
        <div 
          className="bg-slate-900 w-full max-w-lg rounded-[2.5rem] border border-slate-800 p-8 shadow-2xl relative animate-in zoom-in-95 duration-300"
          onClick={(e) => e.stopPropagation()}
        >
          <button 
            onClick={() => setActiveExplanation(null)}
            className="absolute top-6 right-6 p-2 text-slate-500 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="space-y-6">
            <div className="flex items-center space-x-3 text-blue-500">
              <Info className="w-5 h-5" />
              <h3 className="text-sm uppercase tracking-widest font-bold">Concept Guide</h3>
            </div>
            
            <h2 className="text-3xl font-serif text-slate-100">{info.title}</h2>
            <p className="text-slate-400 leading-relaxed font-light">{info.description}</p>
            
            <div className="grid grid-cols-1 gap-4 pt-4">
              <div className="bg-slate-950/50 p-4 rounded-2xl border border-green-900/20">
                <p className="text-[10px] uppercase tracking-widest text-green-500 font-bold mb-1">Good Practice</p>
                <p className="text-sm text-slate-300 italic">{info.goodExample}</p>
              </div>
              <div className="bg-slate-950/50 p-4 rounded-2xl border border-red-900/20">
                <p className="text-[10px] uppercase tracking-widest text-red-400 font-bold mb-1">Common Pitfall</p>
                <p className="text-sm text-slate-300 italic">{info.badExample}</p>
              </div>
            </div>

            <button 
              onClick={() => setActiveExplanation(null)}
              className="w-full py-4 mt-4 bg-slate-800 hover:bg-slate-700 text-white rounded-full font-bold text-xs uppercase tracking-widest transition-all"
            >
              Got it
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderHelperModal = () => {
    if (!isHelperOpen) return null;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-300" onClick={() => setIsHelperOpen(false)}>
        <div 
          className="bg-slate-900 w-full max-w-2xl rounded-[3rem] border border-slate-800 p-10 shadow-[0_0_100px_rgba(30,58,138,0.2)] relative animate-in zoom-in-95 duration-300"
          onClick={(e) => e.stopPropagation()}
        >
          <button 
            onClick={() => setIsHelperOpen(false)}
            className="absolute top-8 right-8 p-2 text-slate-500 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="space-y-8">
            <div className="space-y-2">
              <div className="flex items-center space-x-3 text-blue-400">
                <Wand2 className="w-5 h-5" />
                <h3 className="text-sm uppercase tracking-widest font-black">AI Story Assistant</h3>
              </div>
              <h2 className="text-4xl font-serif text-slate-100">Drafting Companion</h2>
              <p className="text-slate-500 font-light">Describe your idea simply. We'll show you how to structure it, then you can refine it in the builder.</p>
            </div>

            {!helperDraft ? (
              <div className="space-y-6">
                <textarea 
                  value={helperInput}
                  onChange={(e) => setHelperInput(e.target.value)}
                  placeholder="e.g. I want to let users save items to a wishlist so they can buy them later when they have more money..."
                  className="w-full h-32 bg-slate-950 border border-slate-800 rounded-3xl p-6 text-slate-300 outline-none focus:border-blue-500 transition-all resize-none placeholder:text-slate-800"
                />
                <button 
                  onClick={handleGenerateDraft}
                  disabled={isGeneratingHelper || !helperInput.trim()}
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white py-4 rounded-full font-bold uppercase tracking-widest flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
                >
                  {isGeneratingHelper ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  <span>Generate Structure</span>
                </button>
              </div>
            ) : (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="bg-slate-950 p-8 rounded-3xl border border-blue-900/30 space-y-6">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase tracking-widest text-blue-500 font-black">Role</p>
                    <p className="text-xl text-slate-200 italic">"As a {helperDraft.role}"</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase tracking-widest text-blue-500 font-black">Goal</p>
                    <p className="text-xl text-slate-200 italic">"I want to {helperDraft.goal}"</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase tracking-widest text-blue-500 font-black">Benefit</p>
                    <p className="text-xl text-slate-200 italic">"So that {helperDraft.benefit}"</p>
                  </div>
                </div>

                <div className="flex flex-col space-y-4">
                  <button 
                    onClick={applyHelperDraft}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white py-5 rounded-full font-bold uppercase tracking-widest text-sm flex items-center justify-center space-x-3 transition-all shadow-xl shadow-blue-900/40 border border-blue-400/20 active:scale-[0.98]"
                  >
                    <CopyCheck className="w-5 h-5" />
                    <span>Apply to Builder & Refine</span>
                  </button>
                  <button 
                    onClick={() => {
                      setIsHelperOpen(false);
                      setHelperDraft(null);
                      setHelperInput('');
                    }}
                    className="w-full bg-slate-800 hover:bg-slate-700 text-white py-4 rounded-full font-bold uppercase tracking-widest text-xs transition-all"
                  >
                    I'll draft a different version now
                  </button>
                  <div className="pt-4 border-t border-slate-800 text-center">
                    <p className="text-slate-400 text-sm leading-relaxed max-w-md mx-auto">
                      "Seeing the pattern? Apply this draft to the builder, then try to make it even more specific. Great stories are rewritten, not just written."
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderStep = () => {
    switch (step) {
      case Step.INTRODUCTION:
        return (
          <div className="max-w-2xl text-center space-y-8 mt-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <h1 className="text-5xl md:text-7xl font-serif leading-tight">
              The <span className="text-blue-500">Anatomy</span> of a Story
            </h1>
            <p className="text-xl text-slate-400 leading-relaxed max-w-xl mx-auto font-light">
              Great products are built on clarity. We help you transform vague ideas into precise, actionable user stories using the INVEST framework.
            </p>
            <div className="pt-4">
              <button 
                onClick={() => setStep(Step.BUILDER)}
                className="bg-white text-slate-950 px-8 py-4 rounded-full font-semibold flex items-center space-x-2 mx-auto hover:bg-blue-50 transition-all group"
              >
                <span>Start Building</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        );

      case Step.BUILDER:
        return (
          <div className="w-full max-w-4xl space-y-12 animate-in fade-in slide-in-from-right-4 duration-700">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-4">
                <h2 className="text-3xl font-serif">The Core Narrative</h2>
                <p className="text-slate-500">Define the who, what, and why of your feature. Click the labels for expert guidance.</p>
              </div>
              
              <button 
                onClick={() => setIsHelperOpen(true)}
                className="shrink-0 flex items-center space-x-2 bg-blue-900/20 hover:bg-blue-900/40 text-blue-400 px-5 py-3 rounded-2xl border border-blue-800/50 transition-all group shadow-inner"
              >
                <Wand2 className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                <span className="text-xs uppercase tracking-widest font-black">Need Help?</span>
              </button>
            </div>

            <div className="space-y-10 bg-slate-900/50 p-10 rounded-[3rem] border border-slate-800 backdrop-blur-sm shadow-2xl relative overflow-hidden">
               {/* Inner glow accent */}
               <div className="absolute top-0 left-1/4 w-1/2 h-[1px] bg-gradient-to-r from-transparent via-blue-500/20 to-transparent"></div>

              {/* Role Input Area */}
              <div className="space-y-4 group">
                <div className="flex items-center justify-between">
                  <button 
                    onClick={() => setActiveExplanation('role')}
                    className="flex items-center space-x-2 text-[10px] uppercase tracking-[0.2em] text-blue-500 font-black hover:text-blue-400 transition-colors"
                  >
                    <span>Persona / Role</span>
                    <Info className="w-3 h-3 opacity-50 group-hover:opacity-100 transition-opacity" />
                  </button>
                </div>
                <div className="flex flex-col md:flex-row md:items-start space-y-2 md:space-y-0 md:space-x-4">
                  <span className="text-3xl font-serif text-slate-600 shrink-0 mt-2">As a</span>
                  <textarea 
                    placeholder="e.g. Registered User"
                    value={story.role}
                    rows={1}
                    onChange={(e) => setStory({ ...story, role: e.target.value })}
                    className="w-full bg-slate-950/30 border-b-2 border-slate-800 focus:border-blue-500 outline-none text-2xl md:text-4xl py-3 px-4 transition-all placeholder:text-slate-800/50 resize-none rounded-t-xl"
                  />
                  <span className="hidden md:block text-3xl font-serif text-slate-600 mt-2">,</span>
                </div>
              </div>

              {/* Goal Input Area */}
              <div className="space-y-4 group">
                <div className="flex items-center justify-between">
                  <button 
                    onClick={() => setActiveExplanation('goal')}
                    className="flex items-center space-x-2 text-[10px] uppercase tracking-[0.2em] text-blue-500 font-black hover:text-blue-400 transition-colors"
                  >
                    <span>Intent / Goal</span>
                    <Info className="w-3 h-3 opacity-50 group-hover:opacity-100 transition-opacity" />
                  </button>
                </div>
                <div className="flex flex-col md:flex-row md:items-start space-y-2 md:space-y-0 md:space-x-4">
                  <span className="text-3xl font-serif text-slate-600 shrink-0 mt-2">I want to</span>
                  <textarea 
                    placeholder="e.g. view my transaction history"
                    value={story.goal}
                    rows={2}
                    onChange={(e) => setStory({ ...story, goal: e.target.value })}
                    className="w-full bg-slate-950/30 border-b-2 border-slate-800 focus:border-blue-500 outline-none text-2xl md:text-4xl py-3 px-4 transition-all placeholder:text-slate-800/50 resize-none rounded-t-xl leading-relaxed"
                  />
                </div>
              </div>

              {/* Benefit Input Area */}
              <div className="space-y-4 group">
                <div className="flex items-center justify-between">
                  <button 
                    onClick={() => setActiveExplanation('benefit')}
                    className="flex items-center space-x-2 text-[10px] uppercase tracking-[0.2em] text-blue-500 font-black hover:text-blue-400 transition-colors"
                  >
                    <span>Value / Benefit</span>
                    <Info className="w-3 h-3 opacity-50 group-hover:opacity-100 transition-opacity" />
                  </button>
                </div>
                <div className="flex flex-col md:flex-row md:items-start space-y-2 md:space-y-0 md:space-x-4">
                  <span className="text-3xl font-serif text-slate-600 shrink-0 mt-2">so that</span>
                  <textarea 
                    placeholder="e.g. I can track my spending"
                    value={story.benefit}
                    rows={2}
                    onChange={(e) => setStory({ ...story, benefit: e.target.value })}
                    className="w-full bg-slate-950/30 border-b-2 border-slate-800 focus:border-blue-500 outline-none text-2xl md:text-4xl py-3 px-4 transition-all placeholder:text-slate-800/50 resize-none rounded-t-xl leading-relaxed"
                  />
                  <span className="hidden md:block text-3xl font-serif text-slate-600 mt-2">.</span>
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center pt-8">
              <button 
                onClick={() => setStep(Step.INTRODUCTION)}
                className="text-slate-500 hover:text-white flex items-center space-x-2 text-sm uppercase tracking-widest transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button 
                disabled={!story.role || !story.goal || !story.benefit}
                onClick={() => setStep(Step.CRITERIA)}
                className="bg-blue-600 disabled:bg-slate-800 disabled:text-slate-600 px-10 py-4 rounded-full font-bold flex items-center space-x-2 hover:bg-blue-500 transition-all shadow-xl shadow-blue-900/40 active:scale-95"
              >
                <span>Add Acceptance Criteria</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        );

      case Step.CRITERIA:
        return (
          <div className="w-full max-w-3xl space-y-12 animate-in fade-in slide-in-from-right-4 duration-700">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-4">
                <h2 className="text-3xl font-serif">Acceptance Criteria</h2>
                <p className="text-slate-500">How will we know when this story is complete? Define the boundaries of success.</p>
              </div>
              
              <button 
                onClick={handleGenerateCriteria}
                disabled={isGeneratingCriteria}
                className="shrink-0 flex items-center space-x-2 bg-blue-900/20 hover:bg-blue-900/40 text-blue-400 px-5 py-3 rounded-2xl border border-blue-800/50 transition-all group shadow-inner disabled:opacity-50"
              >
                {isGeneratingCriteria ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4 group-hover:rotate-12 transition-transform" />}
                <span className="text-xs uppercase tracking-widest font-black">Help me Generate</span>
              </button>
            </div>

            <div className="space-y-4">
              {criteria.map((c, index) => (
                <div key={c.id} className="group flex items-center space-x-4 bg-slate-900/40 p-4 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all">
                  <span className="text-slate-600 font-serif text-lg w-6">{index + 1}.</span>
                  <input 
                    type="text" 
                    value={c.text}
                    placeholder="Criteria for success..."
                    onChange={(e) => updateCriterion(c.id, e.target.value)}
                    className="flex-grow bg-transparent outline-none text-slate-200 placeholder:text-slate-700"
                  />
                  <button 
                    onClick={() => removeCriterion(c.id)}
                    className="opacity-0 group-hover:opacity-100 p-2 text-slate-600 hover:text-red-400 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              
              <button 
                onClick={addCriterion}
                className="w-full py-4 border-2 border-dashed border-slate-800 rounded-2xl text-slate-600 hover:border-blue-900 hover:text-blue-400 transition-all flex items-center justify-center space-x-2 group"
              >
                <Plus className="w-4 h-4" />
                <span className="text-sm font-bold uppercase tracking-widest">Add Criterion</span>
              </button>
            </div>

            <div className="flex justify-between items-center pt-8">
              <button 
                onClick={() => setStep(Step.BUILDER)}
                className="text-slate-500 hover:text-white flex items-center space-x-2 text-sm uppercase tracking-widest transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button 
                onClick={handleAnalysis}
                disabled={isAnalyzing || criteria.length === 0}
                className="bg-blue-600 px-8 py-3 rounded-full font-semibold flex items-center space-x-2 hover:bg-blue-500 transition-all disabled:opacity-50"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Audit with INVEST</span>
                  </>
                )}
              </button>
            </div>
          </div>
        );

      case Step.REVIEW:
        if (!analysis) return null;
        return (
          <div className="w-full max-w-6xl space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000 pb-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Column: Final Story & Feedback (Col 1-8) */}
              <div className="lg:col-span-8 space-y-8">
                <div className="bg-slate-900/50 p-10 rounded-[3rem] border border-slate-800 backdrop-blur-md relative overflow-hidden shadow-2xl">
                  <div className="absolute top-0 right-0 p-8">
                    <CheckCircle className="w-12 h-12 text-blue-500/20" />
                  </div>
                  <h3 className="text-xs uppercase tracking-[0.2em] text-blue-500 font-black mb-8">The Final Narrative</h3>
                  <p className="text-3xl md:text-4xl font-serif leading-relaxed text-slate-200">
                    As a <span className="text-blue-400 underline decoration-blue-900 underline-offset-8 decoration-2">{story.role}</span>, 
                    I want to <span className="text-blue-400 underline decoration-blue-900 underline-offset-8 decoration-2">{story.goal}</span> 
                    so that <span className="text-blue-400 underline decoration-blue-900 underline-offset-8 decoration-2">{story.benefit}</span>.
                  </p>
                  
                  {analysis.refinedStory && (
                    <div className="mt-12 pt-8 border-t border-slate-800">
                      <p className="text-xs uppercase tracking-widest text-slate-600 mb-4 font-bold flex items-center space-x-2">
                        <Sparkles className="w-3 h-3" />
                        <span>System Refined Version</span>
                      </p>
                      <p className="text-xl text-slate-400 italic leading-relaxed">"{analysis.refinedStory}"</p>
                    </div>
                  )}
                </div>

                {/* Feedback items */}
                <div className="space-y-4">
                  <h4 className="text-xs uppercase tracking-widest text-slate-500 font-bold ml-4">Architectural Feedback</h4>
                  <div className="grid grid-cols-1 gap-4">
                    {analysis.feedback.map((f, i) => (
                      <div key={i} className={`p-6 rounded-3xl border flex items-start space-x-4 transition-all hover:scale-[1.01] ${
                        f.type === 'success' ? 'bg-green-500/5 border-green-900/30' : 
                        f.type === 'warning' ? 'bg-amber-500/5 border-amber-900/30' : 
                        'bg-blue-500/5 border-blue-900/30'
                      }`}>
                        {f.type === 'success' ? <CheckCircle className="w-5 h-5 text-green-500 shrink-0" /> : 
                         f.type === 'warning' ? <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" /> : 
                         <Info className="w-5 h-5 text-blue-500 shrink-0" />}
                        <div className="space-y-1">
                          <p className="font-semibold text-slate-200">{f.message}</p>
                          <p className="text-sm text-slate-500 leading-relaxed">{f.suggestion}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Estimation Section */}
                {analysis.estimation && (
                  <div className="bg-slate-900/40 p-8 rounded-[2.5rem] border border-slate-800 shadow-xl space-y-8">
                    <div className="flex items-center space-x-4 text-blue-400">
                      <Gauge className="w-6 h-6" />
                      <h3 className="text-sm uppercase tracking-widest font-black">Estimation Guidance</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                      <div className="md:col-span-1 flex flex-col items-center justify-center p-6 bg-blue-600/10 rounded-3xl border border-blue-500/20">
                        <span className="text-xs uppercase tracking-widest text-blue-500 font-bold mb-2">Points</span>
                        <span className="text-7xl font-serif text-white">{analysis.estimation.points}</span>
                        <span className="text-[10px] text-slate-500 uppercase mt-2 tracking-tighter">Fibonacci</span>
                      </div>
                      
                      <div className="md:col-span-3 space-y-6">
                        <div className="grid grid-cols-3 gap-4">
                          {Object.entries(analysis.estimation.breakdown).map(([key, val]) => (
                            <div key={key} className="bg-slate-950/50 p-4 rounded-2xl border border-slate-800 flex flex-col items-center">
                              <span className="text-[10px] uppercase tracking-widest text-slate-600 font-black mb-1">{key}</span>
                              <span className={`text-sm font-bold ${
                                val === 'Low' ? 'text-green-500' : 
                                val === 'Medium' ? 'text-amber-500' : 
                                'text-red-500'
                              }`}>{val}</span>
                            </div>
                          ))}
                        </div>
                        <div className="p-4 bg-slate-950/30 rounded-2xl border border-slate-800/50">
                           <p className="text-xs text-slate-400 italic leading-relaxed">"{analysis.estimation.reasoning}"</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: INVEST Checklist (Col 9-12) */}
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-slate-900/30 p-8 rounded-[2.5rem] border border-slate-800/50 sticky top-8">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-sm uppercase tracking-widest text-slate-400 font-bold">INVEST Audit</h3>
                    <div className="px-3 py-1 bg-blue-500/10 text-blue-500 text-[10px] font-black rounded-full border border-blue-500/20">
                      {Math.round((analysis.investChecks.filter(c => c.passed).length / 6) * 100)}% PASS
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    {analysis.investChecks.map(check => (
                      <div key={check.id} className="group">
                        <div className="flex items-center justify-between p-2">
                          <div className="flex items-center space-x-3">
                            <div className={`w-2 h-2 rounded-full ${check.passed ? 'bg-green-500' : 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]'}`}></div>
                            <span className="font-bold text-xs uppercase tracking-widest text-slate-300">{check.label}</span>
                          </div>
                          {!check.passed && <AlertCircle className="w-3 h-3 text-red-500" />}
                        </div>
                        <div className="ml-5 overflow-hidden max-h-0 group-hover:max-h-40 transition-all duration-500">
                          <div className="p-4 bg-slate-950/50 rounded-xl mt-2 space-y-2 border border-slate-800">
                            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">Evaluation</p>
                            <p className="text-xs text-slate-400 leading-relaxed">{check.reasoning}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-12 pt-8 border-t border-slate-800/50 space-y-6 text-center">
                    <button 
                      onClick={() => setStep(Step.BUILDER)}
                      className="w-full py-4 text-slate-400 hover:text-white text-xs uppercase tracking-[0.2em] font-bold transition-all"
                    >
                      Re-Draft Story
                    </button>
                    <button 
                      onClick={() => window.print()}
                      className="w-full bg-slate-100 text-slate-950 py-4 rounded-full font-bold uppercase tracking-widest text-xs hover:bg-white transition-all shadow-xl active:scale-95"
                    >
                      Export Specification
                    </button>
                  </div>
                </div>
              </div>

            </div>
          </div>
        );
    }
  };

  return (
    <Layout>
      {error && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 bg-red-500/10 border border-red-500/20 text-red-500 px-6 py-3 rounded-full flex items-center space-x-3 backdrop-blur-md z-50">
          <AlertCircle className="w-4 h-4" />
          <span className="text-sm font-medium">{error}</span>
          <button onClick={() => setError(null)} className="ml-2 p-1 hover:text-red-300 transition-colors">
            <X className="w-3 h-3" />
          </button>
        </div>
      )}
      
      {/* Progress Indicator */}
      {step !== Step.INTRODUCTION && (
        <div className="w-full max-w-xl mx-auto flex items-center justify-between mb-16 px-4">
          {[Step.BUILDER, Step.CRITERIA, Step.REVIEW].map((s, i) => {
            const steps = [Step.BUILDER, Step.CRITERIA, Step.REVIEW];
            const currentIndex = steps.indexOf(step);
            const active = steps.indexOf(s) <= currentIndex;
            return (
              <React.Fragment key={s}>
                <div 
                  className={`relative flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-500 ${
                    active ? 'border-blue-500 bg-blue-500/10 text-blue-400' : 'border-slate-800 text-slate-700'
                  }`}
                >
                  <span className="text-xs font-black">{i + 1}</span>
                  {active && <div className="absolute inset-0 rounded-full animate-ping bg-blue-500/20"></div>}
                </div>
                {i < 2 && (
                  <div className={`flex-grow h-[1px] mx-4 transition-all duration-1000 ${
                    steps.indexOf(steps[i+1]) <= currentIndex ? 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.3)]' : 'bg-slate-800'
                  }`}></div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      )}

      {renderStep()}
      {renderExplanationModal()}
      {renderHelperModal()}
    </Layout>
  );
};

export default App;