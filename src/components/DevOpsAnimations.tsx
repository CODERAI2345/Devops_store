import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'motion/react';
import { Server, CheckCircle2, Loader2, Container, Terminal as TerminalIcon, ShieldAlert, Cpu, Check, Activity, Rocket, Beaker, FileCode, Globe, Network, Play, Pause, RotateCcw } from 'lucide-react';
import { AlbIcon, Ec2Icon } from './AwsIcons';

// =====================================================================
// 1) KUBERNETES POD SCALING ANIMATION
// =====================================================================

const POD_NAMES = [
  "web-app-7b89f-29xk1",
  "web-app-7b89f-8flp3",
  "web-app-7b89f-m5c4t",
  "web-app-7b89f-p1q9z",
];

export const K8sPods = () => {
  const [activePods, setActivePods] = useState<{index: number, id: string}[]>([]);
  const [runningPods, setRunningPods] = useState<number[]>([]);

  useEffect(() => {
    let timeouts: NodeJS.Timeout[] = [];
    let cycle = 0;
    
    const run = () => {
      cycle++;
      const currentCycle = cycle;
      
      setActivePods([]);
      setRunningPods([]);
      
      for (let i = 0; i < POD_NAMES.length; i++) {
        // Schedule pod
        timeouts.push(
          setTimeout(() => {
            setActivePods((prev) => [...prev, { index: i, id: `${i}-${currentCycle}` }]);
          }, i * 800 + 100) // Staggered start
        );
        
        // Mark as running
        timeouts.push(
          setTimeout(() => {
            setRunningPods((prev) => [...prev, i]);
          }, i * 800 + 2000) // Takes about 1.9s to "start"
        );
      }
    };
    run();
    const intId = setInterval(run, 12000);
    return () => {
      clearInterval(intId);
      timeouts.forEach(clearTimeout);
    };
  }, []);

  return (
    <div className="mx-auto w-full max-w-[420px] overflow-hidden rounded-2xl border border-white/10 bg-[#090d20] p-6 shadow-2xl relative">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">ReplicaSet</div>
          <span className="font-bold text-slate-200 text-lg">web-app-7b89f</span>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
          <Server size={14} className="text-orange-400" /> 
          Cluster 1
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-3 min-h-[220px]">
        <AnimatePresence>
          {activePods.map((pod) => {
            const isRunning = runningPods.includes(pod.index);
            
            return (
              <motion.div
                key={pod.id}
                initial={{ opacity: 0, scale: 0.8, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className={`relative flex flex-col items-center justify-center rounded-xl border p-4 transition-colors duration-500 ${
                  isRunning 
                    ? 'border-green-500/30 bg-green-500/5' 
                    : 'border-orange-500/30 bg-orange-500/5'
                }`}
              >
                {/* Floating animation for running pods */}
                <motion.div 
                  animate={isRunning ? { y: [0, -4, 0] } : { y: 0 }}
                  transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                  className="mb-3 relative"
                >
                  <Container 
                    size={32} 
                    className={`transition-colors duration-500 ${isRunning ? 'text-green-400' : 'text-orange-400'}`} 
                  />
                  {/* Status badge */}
                  <div className="absolute -right-2 -bottom-2 bg-[#090d20] rounded-full p-[2px]">
                    {isRunning ? (
                      <CheckCircle2 size={14} className="text-green-500" />
                    ) : (
                      <Loader2 size={14} className="text-orange-500 animate-spin" />
                    )}
                  </div>
                </motion.div>
                
                <div className="text-center w-full">
                  <div className="text-[10px] text-slate-400 font-mono truncate w-full px-1">
                    {POD_NAMES[pod.index]}
                  </div>
                  <div className={`text-[10px] font-bold uppercase mt-1 tracking-wider ${isRunning ? 'text-green-500' : 'text-orange-500'}`}>
                    {isRunning ? 'Running' : 'Creating...'}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      
      <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-slate-400">
        <span className="flex items-center gap-1.5">
          <motion.div 
            animate={{ opacity: [1, 0.4, 1] }} 
            transition={{ repeat: Infinity, duration: 2 }}
            className="w-2 h-2 rounded-full bg-green-500"
          />
          Live sync
        </span>
        <span>
          <b className="text-green-500">{runningPods.length}</b>/{POD_NAMES.length} Ready
        </span>
      </div>
    </div>
  );
};

// =====================================================================
// 2) KUBERNETES TERMINAL SEQUENTIAL COMMANDS & OUTPUT ANIMATION
// =====================================================================

interface TerminalOutputLine {
  text: string;
  tone?: 'out' | 'success' | 'err' | 'yaml' | 'header';
}

interface TerminalCommandStep {
  num: string;
  cmd: string;
  note: string;
  outputs: TerminalOutputLine[];
}

const K8S_TERMINAL_STEPS: TerminalCommandStep[] = [
  {
    num: "01",
    cmd: "k run web --image=nginx --dry-run=client -o yaml",
    note: "Generate YAML instead of writing it from scratch",
    outputs: [
      { text: "apiVersion: v1", tone: "yaml" },
      { text: "kind: Pod", tone: "yaml" },
      { text: "metadata:", tone: "yaml" },
      { text: "  name: web", tone: "yaml" },
      { text: "spec:", tone: "yaml" },
      { text: "  containers:", tone: "yaml" },
      { text: "  - image: nginx", tone: "yaml" },
      { text: "    name: web", tone: "yaml" },
    ],
  },
  {
    num: "02",
    cmd: "k create deploy web --image=nginx --replicas=3",
    note: "Deployment in one line",
    outputs: [
      { text: "deployment.apps/web created", tone: "success" },
    ],
  },
  {
    num: "03",
    cmd: "k expose deploy web --port=80 --target-port=8080",
    note: "Service with the right selector, no typos",
    outputs: [
      { text: "service/web exposed", tone: "success" },
    ],
  },
  {
    num: "04",
    cmd: "k set image deploy/web nginx=nginx:1.27",
    note: "Rolling update without opening an editor",
    outputs: [
      { text: "deployment.apps/web image updated", tone: "success" },
    ],
  },
  {
    num: "05",
    cmd: "k rollout undo deploy/web",
    note: "Instant rollback to the previous revision",
    outputs: [
      { text: "deployment.apps/web rolled back", tone: "success" },
    ],
  },
  {
    num: "06",
    cmd: "k explain pod.spec.containers --recursive",
    note: "The docs, inside your terminal",
    outputs: [
      { text: "KIND:     Pod", tone: "header" },
      { text: "VERSION:  v1", tone: "header" },
      { text: "FIELD:    containers <[]Container>", tone: "yaml" },
      { text: "FIELDS:", tone: "header" },
      { text: "  args       <[]string>", tone: "out" },
      { text: "  command    <[]string>", tone: "out" },
      { text: "  env        <[]EnvVar>", tone: "out" },
      { text: "  image      <string>", tone: "out" },
      { text: "  ports      <[]ContainerPort>", tone: "out" },
    ],
  },
  {
    num: "07",
    cmd: "k logs web-7d9f -p",
    note: "Logs from the crashed container, not the new one",
    outputs: [
      { text: "2026/12/07 03:18:04 [emerg] 1#1: bind() to 0.0.0.0:80 failed (98: Address in use)", tone: "err" },
      { text: "nginx: [emerg] still could not bind() — container exited (code 1)", tone: "err" },
    ],
  },
  {
    num: "08",
    cmd: "k top pod --sort-by=memory",
    note: "Find the memory hog fast",
    outputs: [
      { text: "NAME             CPU(cores)   MEMORY(bytes)", tone: "header" },
      { text: "web-7d9f-x82kp   42m          286Mi", tone: "yaml" },
      { text: "api-5c4b-91lmq   18m          142Mi", tone: "out" },
      { text: "web-7d9f-3m4rt   11m          64Mi", tone: "out" },
    ],
  },
  {
    num: "09",
    cmd: "k auth can-i list pods --as=jane -n dev",
    note: "Test RBAC before the grader does",
    outputs: [
      { text: "yes", tone: "success" },
    ],
  },
  {
    num: "10",
    cmd: "k drain node01 --ignore-daemonsets",
    note: "Safe node maintenance",
    outputs: [
      { text: "node/node01 cordoned", tone: "out" },
      { text: "evicting pod default/web-7d9f-x82kp", tone: "out" },
      { text: "evicting pod default/web-7d9f-3m4rt", tone: "out" },
      { text: "node/node01 drained", tone: "success" },
    ],
  },
  {
    num: "11",
    cmd: 'export do="--dry-run=client -o yaml" && k run web --image=nginx $do',
    note: "Shortcut variable for instant YAML generation",
    outputs: [
      { text: "apiVersion: v1", tone: "yaml" },
      { text: "kind: Pod", tone: "yaml" },
      { text: "metadata:", tone: "yaml" },
      { text: "  name: web", tone: "yaml" },
      { text: "spec:", tone: "yaml" },
      { text: "  containers:", tone: "yaml" },
      { text: "  - image: nginx", tone: "yaml" },
      { text: "✓ All 11 Kubernetes commands completed", tone: "success" },
    ],
  },
];

function renderHighlightedCmd(cmd: string) {
  const tokens = cmd.split(/(\s+)/);
  let cmdWordCount = 0;
  let afterAnd = false;

  return tokens.map((token, idx) => {
    if (/^\s+$/.test(token)) return <span key={idx}>{token}</span>;

    if (token === "&&") {
      afterAnd = true;
      cmdWordCount = 0;
      return (
        <span key={idx} className="text-slate-400">
          {token}
        </span>
      );
    }

    if (token.startsWith("-") || token === "$do") {
      return (
        <span key={idx} className="text-sky-400">
          {token}
        </span>
      );
    }

    if (token.startsWith('do="') || token.includes('="') || token.endsWith('"')) {
      return (
        <span key={idx} className="text-emerald-300">
          {token}
        </span>
      );
    }

    cmdWordCount++;
    const isVerb =
      cmdWordCount === 1 ||
      (cmdWordCount === 2 && !afterAnd) ||
      (cmdWordCount === 2 && afterAnd) ||
      (cmdWordCount === 3 &&
        ["deploy", "image", "undo", "can-i", "pod"].includes(token));

    if (isVerb) {
      return (
        <span key={idx} className="text-emerald-400 font-semibold">
          {token}
        </span>
      );
    }

    return (
      <span key={idx} className="text-slate-100">
        {token}
      </span>
    );
  });
}

interface CompletedEntry {
  stepIndex: number;
  visibleOutputs: number;
}

export const Terminal = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, margin: "-40px" });

  const [completed, setCompleted] = useState<CompletedEntry[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [typedChars, setTypedChars] = useState<number>(0);
  const [phase, setPhase] = useState<'typing' | 'output' | 'done'>('typing');
  const [activeOutputs, setActiveOutputs] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [cycle, setCycle] = useState<number>(0);

  const handleReplay = () => {
    setCompleted([]);
    setActiveIndex(0);
    setTypedChars(0);
    setActiveOutputs(0);
    setPhase('typing');
    setIsPaused(false);
    setCycle((c) => c + 1);
  };

  useEffect(() => {
    if (!isInView || isPaused) return;

    const step = K8S_TERMINAL_STEPS[activeIndex];
    if (!step) return;

    let timer: ReturnType<typeof setTimeout>;

    if (phase === 'typing') {
      if (typedChars < step.cmd.length) {
        timer = setTimeout(() => {
          setTypedChars((c) => c + 1);
        }, 22);
      } else {
        timer = setTimeout(() => {
          setPhase('output');
          setActiveOutputs(0);
        }, 220);
      }
    } else if (phase === 'output') {
      if (activeOutputs < step.outputs.length) {
        timer = setTimeout(() => {
          setActiveOutputs((o) => o + 1);
        }, 145);
      } else {
        timer = setTimeout(() => {
          setCompleted((prev) => [
            ...prev,
            { stepIndex: activeIndex, visibleOutputs: step.outputs.length },
          ]);

          if (activeIndex < K8S_TERMINAL_STEPS.length - 1) {
            setActiveIndex((i) => i + 1);
            setTypedChars(0);
            setActiveOutputs(0);
            setPhase('typing');
          } else {
            setPhase('done');
          }
        }, 680);
      }
    } else if (phase === 'done') {
      timer = setTimeout(() => {
        setCompleted([]);
        setActiveIndex(0);
        setTypedChars(0);
        setActiveOutputs(0);
        setPhase('typing');
        setCycle((c) => c + 1);
      }, 3600);
    }

    return () => clearTimeout(timer);
  }, [isInView, isPaused, activeIndex, typedChars, phase, activeOutputs, cycle]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [completed.length, typedChars, activeOutputs, phase]);

  const currentStep = K8S_TERMINAL_STEPS[activeIndex];
  const currentNum = phase === 'done' ? K8S_TERMINAL_STEPS.length : activeIndex + 1;

  return (
    <div
      ref={containerRef}
      className="mx-auto w-full max-w-[600px] overflow-hidden rounded-2xl border border-white/10 bg-[#0d1117] shadow-2xl relative"
    >
      {/* Terminal Window Titlebar */}
      <div className="flex h-10 w-full items-center justify-between border-b border-white/10 bg-[#161b22] px-4">
        <div className="flex items-center gap-1.5 min-w-0">
          <div className="h-2.5 w-2.5 rounded-full bg-[#ff5f56] shrink-0" />
          <div className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e] shrink-0" />
          <div className="h-2.5 w-2.5 rounded-full bg-[#27c93f] shrink-0" />
          <div className="ml-2.5 text-[11px] text-slate-400 font-mono truncate">
            devops@k8s-lab: ~ (alias k=kubectl)
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="rounded-md bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-mono font-semibold text-emerald-300">
            {String(currentNum).padStart(2, '0')}/{K8S_TERMINAL_STEPS.length}
          </span>
          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            title={isPaused ? "Resume animation" : "Pause animation"}
            aria-label={isPaused ? "Resume terminal animation" : "Pause terminal animation"}
            className="flex h-6 w-6 items-center justify-center rounded-md border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            {isPaused ? <Play size={11} /> : <Pause size={11} />}
          </button>
          <button
            type="button"
            onClick={handleReplay}
            title="Replay from command 01"
            aria-label="Replay terminal animation"
            className="flex h-6 w-6 items-center justify-center rounded-md border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw size={11} />
          </button>
        </div>
      </div>

      {/* Scrollable Terminal Output Viewport */}
      <div
        ref={scrollRef}
        className="h-[370px] sm:h-[410px] overflow-y-auto custom-scrollbar px-4 py-4 font-mono text-[11px] sm:text-[12px] leading-relaxed space-y-3.5"
      >
        {/* Completed Commands & Their Outputs */}
        {completed.map((entry) => {
          const step = K8S_TERMINAL_STEPS[entry.stepIndex];
          return (
            <div key={`${cycle}-${step.num}`} className="space-y-1">
              <div className="flex items-start gap-2.5">
                <span className="text-[10px] text-slate-500 select-none pt-[2px] shrink-0">
                  {step.num}
                </span>
                <div className="min-w-0 flex-1 break-words">
                  <span className="text-slate-400 mr-1.5 select-none">$</span>
                  {renderHighlightedCmd(step.cmd)}
                  <div className="text-[10.5px] text-slate-500 font-sans mt-0.5">
                    {step.note}
                  </div>
                </div>
              </div>

              <div className="ml-6 rounded-lg bg-[#161b22]/80 border border-white/5 px-3 py-2 space-y-0.5 overflow-x-auto">
                {step.outputs.map((out, oIdx) => (
                  <div
                    key={oIdx}
                    className={`whitespace-pre text-[11px] ${
                      out.tone === 'success'
                        ? 'text-emerald-400 font-semibold'
                        : out.tone === 'err'
                        ? 'text-rose-400'
                        : out.tone === 'yaml'
                        ? 'text-sky-300'
                        : out.tone === 'header'
                        ? 'text-slate-300 font-semibold'
                        : 'text-slate-400'
                    }`}
                  >
                    {out.text}
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {/* Currently Animating Command */}
        {phase !== 'done' && currentStep && (
          <div className="space-y-1">
            <div className="flex items-start gap-2.5">
              <span className="text-[10px] text-emerald-400 font-semibold select-none pt-[2px] shrink-0">
                {currentStep.num}
              </span>
              <div className="min-w-0 flex-1 break-words">
                <span className="text-emerald-400 mr-1.5 select-none">$</span>
                {renderHighlightedCmd(currentStep.cmd.slice(0, typedChars))}
                {phase === 'typing' && (
                  <motion.span
                    animate={{ opacity: [1, 0] }}
                    transition={{ repeat: Infinity, duration: 0.65 }}
                    className="inline-block w-2 h-3.5 bg-emerald-400 ml-0.5 align-middle"
                  />
                )}
                {phase === 'output' && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.2 }}
                    className="text-[10.5px] text-slate-500 font-sans mt-0.5"
                  >
                    {currentStep.note}
                  </motion.div>
                )}
              </div>
            </div>

            {phase === 'output' && activeOutputs > 0 && (
              <div className="ml-6 rounded-lg bg-[#161b22]/90 border border-emerald-500/20 px-3 py-2 space-y-0.5 overflow-x-auto">
                {currentStep.outputs.slice(0, activeOutputs).map((out, oIdx) => (
                  <motion.div
                    key={oIdx}
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.16 }}
                    className={`whitespace-pre text-[11px] ${
                      out.tone === 'success'
                        ? 'text-emerald-400 font-semibold'
                        : out.tone === 'err'
                        ? 'text-rose-400'
                        : out.tone === 'yaml'
                        ? 'text-sky-300'
                        : out.tone === 'header'
                        ? 'text-slate-300 font-semibold'
                        : 'text-slate-400'
                    }`}
                  >
                    {out.text}
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Pro-Tip Banner (from screenshot) */}
      <div className="border-t border-white/10 bg-[#0b0f14] px-4 py-2.5">
        <div className="rounded-lg border border-dashed border-emerald-500/40 bg-emerald-500/5 px-3 py-1.5 font-mono text-[10.5px] text-emerald-400 overflow-x-auto whitespace-nowrap no-scrollbar">
          $ export do=&quot;--dry-run=client -o yaml&quot; <span className="text-slate-500"># then: k run web --image=nginx $do</span>
        </div>
      </div>
    </div>
  );
};
// =====================================================================
// 3) CI/CD PIPELINE FLOW ANIMATION
// =====================================================================
export const Pipeline = () => {
  const stages = ['Build', 'Test', 'Deploy', 'Monitor'];
  const stageNames = [
    'Building application…',
    'Running test suite…',
    'Deploying to production…',
    'Monitoring rollout…',
  ];

  const [activeStage, setActiveStage] = useState(-1);
  const [doneStages, setDoneStages] = useState<number[]>([]);
  const [width, setWidth] = useState(0);
  const [status, setStatus] = useState('Waiting to start…');
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    let timeouts: NodeJS.Timeout[] = [];
    let currentCycle = 0;
    
    const run = () => {
      currentCycle++;
      setCycle(currentCycle);
      setActiveStage(-1);
      setDoneStages([]);
      setWidth(0);
      setStatus('Starting pipeline…');

      for (let i = 0; i < 4; i++) {
        timeouts.push(
          setTimeout(() => {
            setActiveStage(i);
            setStatus(stageNames[i]);
            setWidth(((i + 1) / 4) * 100);
          }, i * 1500 + 100)
        );

        timeouts.push(
          setTimeout(() => {
            setActiveStage(-1);
            setDoneStages((prev) => [...prev, i]);
          }, i * 1500 + 1400)
        );
      }

      timeouts.push(
        setTimeout(() => {
          setStatus('✓ Pipeline completed successfully');
        }, 4 * 1500 + 100)
      );
    };

    run();
    const intId = setInterval(run, 4 * 1500 + 2500);
    return () => {
      clearInterval(intId);
      timeouts.forEach(clearTimeout);
    };
  }, []);

  const getIconForStage = (index: number, isActive: boolean, isDone: boolean) => {
    if (isDone) return <Check size={18} className="text-[#090d20]" />;
    
    let Icon = FileCode;
    if (index === 1) Icon = Beaker;
    if (index === 2) Icon = Rocket;
    if (index === 3) Icon = Activity;

    return (
      <Icon 
        size={18} 
        className={isActive ? 'text-green-500' : 'text-slate-500'} 
      />
    );
  };

  return (
    <div className="mx-auto w-full max-w-[420px] overflow-hidden rounded-2xl border border-white/10 bg-[#090d20] px-6 py-10 shadow-2xl relative">
      <div className="relative flex items-center justify-between">
        <div className="absolute left-[22px] right-[22px] top-[22px] z-0 h-[2px] bg-[#2a3548] overflow-hidden rounded-full">
          <motion.div
            className="h-full bg-gradient-to-r from-green-500 to-emerald-400"
            initial={{ width: 0 }}
            animate={{ width: `${width}%` }}
            transition={{ ease: "linear", duration: 1.4 }}
          />
        </div>
        
        {stages.map((stage, i) => {
          const isActive = activeStage === i;
          const isDone = doneStages.includes(i);
          
          return (
            <div key={stage} className="relative z-10 flex w-[70px] flex-col items-center gap-3">
              <motion.div 
                initial={false}
                animate={{ 
                  scale: isActive ? 1.15 : 1,
                  backgroundColor: isDone ? '#22c55e' : isActive ? '#0d1f14' : '#111827',
                  borderColor: isActive || isDone ? '#22c55e' : '#2a3548'
                }}
                className="flex h-12 w-12 items-center justify-center rounded-full border-2"
              >
                {isActive ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                  >
                    {getIconForStage(i, isActive, isDone)}
                  </motion.div>
                ) : (
                  getIconForStage(i, isActive, isDone)
                )}
              </motion.div>
              
              <div
                className={`text-center text-xs font-medium transition-colors duration-300 ${
                  isActive || isDone ? 'text-slate-200' : 'text-slate-500'
                }`}
              >
                {stage}
              </div>
            </div>
          );
        })}
      </div>
      
    </div>
  );
};

// =====================================================================
// 4) CLOUD TRAFFIC ROUTING ANIMATION
// =====================================================================
export const CloudTraffic = () => {
  const [activePath, setActivePath] = useState(0);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    let timeouts: NodeJS.Timeout[] = [];
    let currentCycle = 0;

    const run = () => {
      currentCycle++;
      setCycle(currentCycle);

      // Path 0 -> Server 1, Path 1 -> Server 2, Path 2 -> Server 3
      const sequence = [0, 1, 2, 0, 2, 1];
      
      sequence.forEach((pathIndex, i) => {
        timeouts.push(
          setTimeout(() => {
            setActivePath(pathIndex);
          }, i * 1500)
        );
      });
    };

    run();
    const intId = setInterval(run, 6 * 1500);
    return () => {
      clearInterval(intId);
      timeouts.forEach(clearTimeout);
    };
  }, []);

  return (
    <div className="mx-auto w-full max-w-[420px] overflow-hidden rounded-2xl border border-white/10 bg-[#090d20] p-6 shadow-2xl relative">
      <div className="mb-4 flex items-center justify-between">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Cloud Traffic Routing
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-blue-500/10 px-2.5 py-1 text-[10px] font-bold text-blue-400 border border-blue-500/20 animate-pulse">
          <Activity size={12} /> Live
        </div>
      </div>

      <div className="relative h-[220px] flex flex-col items-center justify-between py-2">
        {/* User / Gateway */}
        <div className="z-10 flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-[#12182b] shadow-[0_0_15px_rgba(255,255,255,0.05)]">
          <div className="h-5 w-5 rounded-full border-2 border-slate-300" />
        </div>

        {/* Load Balancer */}
        <div className="z-10 mt-6 flex h-10 w-32 items-center justify-center gap-2 rounded-lg border border-blue-500/30 bg-[#0d152a] shadow-[0_0_20px_rgba(59,130,246,0.15)] px-2">
          <AlbIcon className="w-5 h-5 text-cyan-400 shrink-0" />
          <span className="text-xs font-bold text-blue-200">ALB</span>
        </div>

        {/* Servers Grid */}
        <div className="z-10 mt-8 flex w-full justify-between px-4">
          {[0, 1, 2].map((i) => {
            const isActive = activePath === i;
            return (
              <motion.div
                key={`server-${i}`}
                animate={{
                  scale: isActive ? 1.05 : 1,
                  borderColor: isActive ? 'rgba(34, 197, 94, 0.5)' : 'rgba(255,255,255,0.1)',
                  backgroundColor: isActive ? 'rgba(34, 197, 94, 0.1)' : '#12182b',
                }}
                transition={{ duration: 0.3 }}
                className="flex h-14 w-20 flex-col items-center justify-center rounded-xl border border-white/10 bg-[#12182b]"
              >
                <Ec2Icon className={`w-5 h-5 transition-colors ${isActive ? 'text-green-400' : 'text-slate-500'}`} />
                <span className={`mt-1 text-[10px] font-bold ${isActive ? 'text-green-400' : 'text-slate-500'}`}>
                  EC2-{i + 1}
                </span>
              </motion.div>
            );
          })}
        </div>

        {/* Animated Packets (Gateway -> ALB) */}
        <motion.div
          key={`packet-in-${cycle}-${activePath}`}
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 64, opacity: [0, 1, 1, 0] }}
          transition={{ duration: 0.6, ease: "linear" }}
          className="absolute top-4 left-1/2 -ml-1 h-2 w-2 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.8)]"
        />

        {/* Animated Packets (ALB -> Servers) */}
        <motion.div
          key={`packet-out-${cycle}-${activePath}`}
          initial={{ y: 110, x: 0, opacity: 0 }}
          animate={{ 
            y: 160, 
            x: activePath === 0 ? -110 : activePath === 1 ? 0 : 110,
            opacity: [0, 1, 1, 0] 
          }}
          transition={{ duration: 0.6, delay: 0.6, ease: "linear" }}
          className="absolute top-4 left-1/2 -ml-1 h-2 w-2 rounded-full bg-green-400 shadow-[0_0_8px_rgba(34,197,94,0.8)]"
        />

        {/* Connecting Lines */}
        <svg className="absolute inset-0 h-full w-full pointer-events-none z-0" style={{ opacity: 0.15 }}>
          {/* Gateway to ALB */}
          <line x1="50%" y1="56" x2="50%" y2="88" stroke="white" strokeWidth="2" strokeDasharray="4 4" />
          
          {/* ALB to EC2-1 */}
          <path d="M 50% 128 L 22% 128 L 22% 164" fill="none" stroke="white" strokeWidth="2" strokeDasharray="4 4" />
          {/* ALB to EC2-2 */}
          <line x1="50%" y1="128" x2="50%" y2="164" stroke="white" strokeWidth="2" strokeDasharray="4 4" />
          {/* ALB to EC2-3 */}
          <path d="M 50% 128 L 78% 128 L 78% 164" fill="none" stroke="white" strokeWidth="2" strokeDasharray="4 4" />
        </svg>
      </div>
    </div>
  );
};


