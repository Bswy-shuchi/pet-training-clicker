
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Settings, RotateCcw, Sparkles, X, ChevronRight, Info, History, Volume2, CheckCircle2, Languages, Sun, Moon, Laptop } from 'lucide-react';
import { audioService } from './services/audioService';
import { getTrainingAdvice } from './services/geminiService';
import { SoundType, HistoryItem, Language, Theme } from './types';

const STORAGE_KEY = 'clicker_app_pro_v5';

const translations: Record<Language, any> = {
  'en': {
    title: 'Pet Clicker Pro',
    subtitle: 'Training Assistant',
    currentSession: 'Current Session',
    tapToUnlock: 'TAP TO UNLOCK',
    proTips: 'Professional Tips',
    mode: 'Mode',
    feedback: 'Feedback',
    history: 'History',
    noHistory: 'No clicks recorded yet.',
    startTraining: 'Start training your pet!',
    preferences: 'Preferences',
    sound: 'Feedback Sound',
    appearance: 'Appearance',
    language: 'Language',
    reset: 'Reset Counter',
    confirm: 'Confirm',
    cancel: 'Cancel',
    aiTitle: 'AI Trainer',
    aiInfo: 'Enter a command you\'re teaching your pet (like "Roll Over") and get precision advice.',
    aiLabel: 'Training Command',
    aiPlaceholder: 'e.g. Spin, Sit...',
    aiButton: 'Get Pro Tips',
    aiRetry: 'Try Another Command',
    themes: { light: 'Light', dark: 'Dark', system: 'System' }
  },
  'zh-CN': {
    title: '宠训响片 Pro',
    subtitle: '训练助手',
    currentSession: '本次训练',
    tapToUnlock: '点击开启声音',
    proTips: '专业响片建议',
    mode: '模式',
    feedback: '反馈',
    history: '记录',
    noHistory: '暂无点击记录',
    startTraining: '开始训练你的宠物吧！',
    preferences: '应用设置',
    sound: '提示音类型',
    appearance: '主题外观',
    language: '语言设置',
    reset: '重置计数',
    confirm: '确认',
    cancel: '取消',
    aiTitle: 'AI 训宠师',
    aiInfo: '输入你正在教学的指令（如“翻滚”），获取精准的按响片时机建议。',
    aiLabel: '训练指令',
    aiPlaceholder: '例如：转圈、坐下...',
    aiButton: '获取专业建议',
    aiRetry: '尝试其他指令',
    themes: { light: '浅色', dark: '深色', system: '跟随系统' }
  },
  'zh-TW': {
    title: '寵訓響片 Pro',
    subtitle: '訓練助手',
    currentSession: '本次訓練',
    tapToUnlock: '點擊開啟聲音',
    proTips: '專業響片建議',
    mode: '模式',
    feedback: '回饋',
    history: '紀錄',
    noHistory: '暫無點擊紀錄',
    startTraining: '開始訓練你的寵物吧！',
    preferences: '應用設定',
    sound: '提示音類型',
    appearance: '主題外觀',
    language: '語言設定',
    reset: '重置計數',
    confirm: '確認',
    cancel: '取消',
    aiTitle: 'AI 訓寵師',
    aiInfo: '輸入你正在教學的指令（如「翻滾」），獲取精準的按響片時機建議。',
    aiLabel: '訓練指令',
    aiPlaceholder: '例如：轉圈、坐下...',
    aiButton: '獲取專業建議',
    aiRetry: '嘗試其他指令',
    themes: { light: '淺色', dark: '深色', system: '跟隨系統' }
  },
  'fr': {
    title: 'Clicker Pro',
    subtitle: 'Assistant de Dressage',
    currentSession: 'Session Actuelle',
    tapToUnlock: 'TAP POUR DÉBLOQUER',
    proTips: 'Conseils Pro',
    mode: 'Mode',
    feedback: 'Retour',
    history: 'Historique',
    noHistory: 'Aucun clic enregistré.',
    startTraining: 'Commencez à dresser votre animal !',
    preferences: 'Préférences',
    sound: 'Son de Retour',
    appearance: 'Apparence',
    language: 'Langue',
    reset: 'Réinitialiser',
    confirm: 'Confirmer',
    cancel: 'Annuler',
    aiTitle: 'Coach IA',
    aiInfo: 'Entrez une commande (ex: "Assis") pour obtenir des conseils précis.',
    aiLabel: 'Commande de Dressage',
    aiPlaceholder: 'ex: Tourne, Assis...',
    aiButton: 'Obtenir des conseils',
    aiRetry: 'Autre Commande',
    themes: { light: 'Clair', dark: 'Sombre', system: 'Système' }
  },
  'ja': {
    title: 'クリッカー Pro',
    subtitle: 'トレーニング助手',
    currentSession: '現在のセッション',
    tapToUnlock: 'タップして解除',
    proTips: 'プロのアドバイス',
    mode: 'モード',
    feedback: 'フィードバック',
    history: '履歴',
    noHistory: '記録なし',
    startTraining: 'トレーニングを始めましょう！',
    preferences: '設定',
    sound: '通知音',
    appearance: '外観',
    language: '言語',
    reset: 'リセット',
    confirm: '確認',
    cancel: 'キャンセル',
    aiTitle: 'AI トレーナー',
    aiInfo: '教えたいコマンド（例：「お座り」）を入力してアドバイスを受けましょう。',
    aiLabel: 'トレーニングコマンド',
    aiPlaceholder: '例：まわれ、お座り...',
    aiButton: 'アドバイスをもらう',
    aiRetry: '別のコマンド',
    themes: { light: 'ライト', dark: 'ダーク', system: 'システム' }
  },
  'ko': {
    title: '클리커 Pro',
    subtitle: '훈련 도우미',
    currentSession: '현재 세션',
    tapToUnlock: '탭하여 잠금 해제',
    proTips: '전문가 팁',
    mode: '모드',
    feedback: '피드백',
    history: '히스토리',
    noHistory: '기록이 없습니다.',
    startTraining: '훈련을 시작해보세요!',
    preferences: '설정',
    sound: '효과음',
    appearance: '테마',
    language: '언어',
    reset: '초기화',
    confirm: '확인',
    cancel: '취소',
    aiTitle: 'AI 트레이너',
    aiInfo: '가르치고 싶은 명령어(예: "앉아")를 입력하고 팁을 받으세요.',
    aiLabel: '훈련 명령어',
    aiPlaceholder: '예: 돌아, 앉아...',
    aiButton: '팁 받기',
    aiRetry: '다른 명령어 시도',
    themes: { light: '라이트', dark: '다크', system: '시스템' }
  }
};

const App: React.FC = () => {
  const [count, setCount] = useState(0);
  const [soundType, setSoundType] = useState<SoundType>('click');
  const [language, setLanguage] = useState<Language>('zh-CN');
  const [theme, setTheme] = useState<Theme>('system');
  
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [aiInput, setAiInput] = useState('');
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isResetConfirming, setIsResetConfirming] = useState(false);
  const [isAudioUnlocked, setIsAudioUnlocked] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  const t = useMemo(() => translations[language], [language]);

  // Load state
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        if (typeof data.count === 'number') setCount(data.count);
        if (data.soundType) setSoundType(data.soundType);
        if (data.language) setLanguage(data.language);
        if (data.theme) setTheme(data.theme);
      }
    } catch (e) { console.error(e); }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ count, soundType, language, theme }));
    
    // Theme application logic
    const applyTheme = () => {
      const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      if (isDark) {
        document.documentElement.classList.add('dark');
        document.body.style.backgroundColor = '#09090b';
      } else {
        document.documentElement.classList.remove('dark');
        document.body.style.backgroundColor = '#f4f4f5'; // zinc-50
      }
    };
    
    applyTheme();
    
    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const listener = () => applyTheme();
      mediaQuery.addEventListener('change', listener);
      return () => mediaQuery.removeEventListener('change', listener);
    }
  }, [count, soundType, language, theme]);

  const handleInteraction = useCallback(async (e?: React.PointerEvent) => {
    // Visual feedback ripple
    if (e) {
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rippleId = Date.now();
      setRipples(prev => [...prev, { id: rippleId, x, y }]);
      setTimeout(() => setRipples(prev => prev.filter(r => r.id !== rippleId)), 600);
    }

    // Handle Audio Unlock (Does not count as a training click)
    if (!isAudioUnlocked) {
      const success = await audioService.unlock();
      if (success) {
        setIsAudioUnlocked(true);
      }
      return; // CRITICAL: Stop here. The unlock click is not a session click.
    }
    
    // Training Click Logic
    audioService.play(soundType);
    audioService.triggerHaptic();
    setCount(prev => prev + 1);
    
    const newItem: HistoryItem = {
      id: Math.random().toString(36).substr(2, 9),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      sound: soundType
    };
    setHistory(prev => [newItem, ...prev].slice(0, 50));
  }, [soundType, isAudioUnlocked]);

  const fetchAdvice = async () => {
    if (!aiInput.trim()) return;
    setIsAiLoading(true);
    const advice = await getTrainingAdvice(aiInput, language);
    setAiAdvice(advice);
    setIsAiLoading(false);
  };

  return (
    <div className="flex flex-col h-screen max-h-screen overflow-hidden bg-zinc-50 dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 font-sans transition-colors duration-500">
      {/* Header */}
      <header className="safe-top flex items-center justify-between px-6 pt-12 pb-4">
        <div className="flex flex-col">
          <h1 className="text-2xl font-extrabold tracking-tight">{t.title}</h1>
          <p className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">{t.subtitle}</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setIsHistoryOpen(true)}
            className="p-3 rounded-full bg-white dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 shadow-md active:scale-90 transition-all border border-zinc-100 dark:border-zinc-700"
          >
            <History size={20} />
          </button>
          <button 
            onClick={() => { setIsResetConfirming(false); setIsSettingsOpen(true); }}
            className="p-3 rounded-full bg-white dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 shadow-md active:scale-90 transition-all border border-zinc-100 dark:border-zinc-700"
          >
            <Settings size={20} />
          </button>
        </div>
      </header>

      {/* Main Clicker Area */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 gap-12 relative">
        <div className="text-center animate-in fade-in slide-in-from-top-4 duration-700">
            <span className="inline-block px-4 py-1.5 rounded-full bg-indigo-100 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 text-[10px] font-black uppercase tracking-widest mb-4">
              {t.currentSession}
            </span>
            <h2 className="text-9xl font-black tracking-tighter tabular-nums text-zinc-900 dark:text-white drop-shadow-sm">
              {count}
            </h2>
        </div>

        <button onPointerDown={handleInteraction} className="relative outline-none tap-highlight-transparent">
          <div className="w-72 h-72 rounded-full border-[12px] border-white dark:border-zinc-900/50 flex items-center justify-center transition-transform duration-100 active:scale-95 shadow-2xl">
            <div className={`w-60 h-60 rounded-full bg-gradient-to-br transition-all duration-500 shadow-2xl flex flex-col items-center justify-center ring-4 ring-white/10 overflow-hidden relative
              ${isAudioUnlocked ? 'from-indigo-500 via-indigo-600 to-indigo-700' : 'from-amber-400 to-orange-600 animate-pulse'}`}>
              
              {ripples.map(ripple => (
                <span key={ripple.id} style={{ left: ripple.x, top: ripple.y }} className="absolute w-4 h-4 bg-white/40 rounded-full animate-ripple pointer-events-none -translate-x-1/2 -translate-y-1/2" />
              ))}

              {!isAudioUnlocked ? (
                <>
                  <Volume2 className="text-white/80 mb-2 animate-bounce" size={40} />
                  <span className="text-white font-black text-xs select-none tracking-[0.2em]">{t.tapToUnlock}</span>
                </>
              ) : (
                <div className="flex flex-col items-center">
                  <span className="text-white/30 font-black text-3xl select-none tracking-widest mb-1 uppercase">CLICK</span>
                  <div className="w-8 h-1 bg-white/20 rounded-full"></div>
                </div>
              )}
            </div>
          </div>
        </button>

        <button onClick={() => setIsAiOpen(true)} className="group flex items-center gap-3 px-8 py-4 rounded-full bg-indigo-600 dark:bg-indigo-500 text-white font-bold shadow-xl shadow-indigo-600/30 active:scale-95 transition-all">
          <Sparkles size={20} className="group-hover:rotate-12 transition-transform" />
          <span>{t.proTips}</span>
        </button>
      </main>

      {/* Footer Info */}
      <footer className="safe-bottom p-6 bg-white dark:bg-zinc-900/30 border-t border-zinc-100 dark:border-zinc-800/50 shadow-sm transition-colors duration-500">
        <div className="flex justify-around items-center max-w-sm mx-auto">
          <div className="flex flex-col items-center gap-1.5">
            <span className="text-[10px] uppercase font-black text-zinc-400 tracking-widest">{t.mode}</span>
            <span className="text-sm font-bold text-zinc-700 dark:text-zinc-300 capitalize">{soundType.replace('-', ' ')}</span>
          </div>
          <div className="h-10 w-[1px] bg-zinc-200 dark:bg-zinc-800"></div>
          <div className="flex flex-col items-center gap-1.5">
            <span className="text-[10px] uppercase font-black text-zinc-400 tracking-widest">{t.feedback}</span>
            <span className="text-sm font-bold text-zinc-700 dark:text-zinc-300">Taptic Engine</span>
          </div>
        </div>
      </footer>

      {/* Modal containers with white backgrounds for light mode pop */}
      {isHistoryOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-md transition-opacity">
          <div className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-t-[40px] p-8 shadow-2xl animate-in slide-in-from-bottom duration-300 flex flex-col max-h-[75vh]">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <History className="text-indigo-500" size={24} />
                <h2 className="text-2xl font-black">{t.history}</h2>
              </div>
              <button onClick={() => setIsHistoryOpen(false)} className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-full text-zinc-500"><X size={20} /></button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
              {history.length === 0 ? (
                <div className="text-center py-24 text-zinc-400">
                  <p className="font-bold text-lg mb-1">{t.noHistory}</p>
                  <p className="text-sm">{t.startTraining}</p>
                </div>
              ) : (
                history.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-100 dark:border-zinc-800 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-sm"></div>
                      <span className="font-bold text-sm tracking-tight capitalize">{item.sound.replace('-', ' ')}</span>
                    </div>
                    <span className="text-xs font-mono text-zinc-400">{item.time}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-md transition-opacity">
          <div className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-t-[40px] p-8 shadow-2xl animate-in slide-in-from-bottom duration-300 max-h-[90vh] overflow-y-auto custom-scrollbar border-t border-zinc-100 dark:border-zinc-800">
            <div className="flex justify-between items-center mb-10">
              <h2 className="text-2xl font-black">{t.preferences}</h2>
              <button onClick={() => setIsSettingsOpen(false)} className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-full text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"><X size={20} /></button>
            </div>

            <div className="space-y-10">
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <Sun size={14} className="text-indigo-500" />
                  <h3 className="text-[11px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">{t.appearance}</h3>
                </div>
                <div className="grid grid-cols-3 gap-2 p-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-2xl">
                  {([['light', Sun], ['dark', Moon], ['system', Laptop]] as [Theme, any][]).map(([mode, Icon]) => (
                    <button key={mode} onClick={() => setTheme(mode)} className={`flex flex-col items-center gap-1.5 py-4 rounded-xl text-[11px] font-black transition-all border-2 ${theme === mode ? 'bg-white dark:bg-zinc-700 border-indigo-500 shadow-md text-indigo-600 dark:text-indigo-400' : 'border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}>
                      <Icon size={18} />
                      {t.themes[mode]}
                    </button>
                  ))}
                </div>
              </section>

              <section>
                <div className="flex items-center gap-2 mb-4">
                  <Languages size={14} className="text-indigo-500" />
                  <h3 className="text-[11px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">{t.language}</h3>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {(['en', 'zh-CN', 'zh-TW', 'fr', 'ja', 'ko'] as Language[]).map((lang) => (
                    <button key={lang} onClick={() => setLanguage(lang)} className={`py-4 rounded-xl text-xs font-bold transition-all border-2 ${language === lang ? 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-500 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'bg-zinc-50 dark:bg-zinc-800/50 border-transparent text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors'}`}>
                      {lang === 'en' ? 'English' : lang === 'zh-CN' ? '简体中文' : lang === 'zh-TW' ? '繁體中文' : lang === 'fr' ? 'Français' : lang === 'ja' ? '日本語' : '한국어'}
                    </button>
                  ))}
                </div>
              </section>

              <section>
                <div className="flex items-center gap-2 mb-4">
                  <Volume2 size={14} className="text-indigo-500" />
                  <h3 className="text-[11px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">{t.sound}</h3>
                </div>
                <div className="grid grid-cols-3 gap-2 p-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-2xl">
                  {(['click', 'whistle', 'double-click'] as SoundType[]).map((type) => (
                    <button key={type} onClick={() => { setSoundType(type); audioService.play(type); }} className={`py-4 rounded-xl text-xs font-black transition-all border-2 ${soundType === type ? 'bg-white dark:bg-zinc-700 border-indigo-500 shadow-md text-indigo-600 dark:text-indigo-400' : 'border-transparent text-zinc-500'}`}>
                      {type.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                    </button>
                  ))}
                </div>
              </section>

              <section className="pt-6 border-t border-zinc-100 dark:border-zinc-800 pb-8">
                {!isResetConfirming ? (
                  <button onClick={() => setIsResetConfirming(true)} className="w-full flex items-center justify-center gap-3 py-5 rounded-2xl bg-rose-50 dark:bg-rose-900/10 text-rose-600 dark:text-rose-400 font-black active:scale-[0.98] transition-all border border-rose-100 dark:border-rose-900/30 shadow-sm">
                    <RotateCcw size={18} /> {t.reset}
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-3 animate-in zoom-in-95 duration-200">
                    <button onClick={() => { setCount(0); setHistory([]); setIsResetConfirming(false); setIsSettingsOpen(false); audioService.triggerHaptic(); }} className="flex items-center justify-center gap-2 py-5 rounded-2xl bg-rose-600 text-white font-black shadow-lg shadow-rose-600/30 active:scale-[0.98] transition-all">
                      {t.confirm}
                    </button>
                    <button onClick={() => setIsResetConfirming(false)} className="py-5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 font-bold text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors">
                      {t.cancel}
                    </button>
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      )}

      {/* AI Assistant Modal */}
      {isAiOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 transition-opacity">
          <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-[36px] shadow-2xl flex flex-col overflow-hidden max-h-[85vh] animate-in zoom-in-95 duration-300 border border-zinc-100 dark:border-zinc-800">
            <div className="p-7 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg">
              <div className="flex items-center gap-3">
                <Sparkles size={22} className="text-yellow-300 animate-pulse" />
                <h2 className="text-2xl font-black tracking-tight">{t.aiTitle}</h2>
              </div>
              <button onClick={() => { setIsAiOpen(false); setAiAdvice(null); }} className="p-2 hover:bg-white/20 rounded-full transition-colors"><X size={24} /></button>
            </div>

            <div className="p-8 flex-1 overflow-y-auto space-y-8 custom-scrollbar">
              {!aiAdvice ? (
                <div className="space-y-6">
                  <div className="bg-indigo-50 dark:bg-indigo-900/20 p-6 rounded-[28px] flex items-start gap-4 border border-indigo-100 dark:border-indigo-900/30 shadow-sm">
                    <Info className="text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" size={20} />
                    <p className="text-sm font-semibold text-indigo-900/80 dark:text-indigo-100/80 leading-relaxed">{t.aiInfo}</p>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[11px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-widest ml-1">{t.aiLabel}</label>
                    <input 
                      type="text"
                      placeholder={t.aiPlaceholder}
                      className="w-full px-6 py-5 bg-zinc-50 dark:bg-zinc-800/80 border-2 border-zinc-200 dark:border-transparent focus:border-indigo-500 rounded-2xl outline-none transition-all font-bold text-lg dark:text-white shadow-inner"
                      value={aiInput}
                      onChange={(e) => setAiInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && fetchAdvice()}
                    />
                  </div>
                  <button 
                    disabled={isAiLoading || !aiInput.trim()}
                    onClick={fetchAdvice}
                    className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black shadow-xl shadow-indigo-600/40 disabled:opacity-50 flex items-center justify-center gap-3 active:scale-[0.98] transition-all text-lg"
                  >
                    {isAiLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 bg-white rounded-full animate-bounce"></div>
                        <div className="w-2.5 h-2.5 bg-white rounded-full animate-bounce [animation-delay:0.2s]"></div>
                        <div className="w-2.5 h-2.5 bg-white rounded-full animate-bounce [animation-delay:0.4s]"></div>
                      </div>
                    ) : (
                      <>{t.aiButton} <ChevronRight size={20} /></>
                    )}
                  </button>
                </div>
              ) : (
                <div className="space-y-6 animate-in fade-in duration-700">
                  <div className="p-7 bg-zinc-50 dark:bg-zinc-800/40 rounded-[32px] border border-zinc-100 dark:border-zinc-800 shadow-sm">
                    <div className="flex items-center gap-3 mb-5">
                      <CheckCircle2 className="text-green-500" size={24} />
                      <h3 className="text-indigo-600 dark:text-indigo-400 font-black text-xl">
                        {aiInput}
                      </h3>
                    </div>
                    <div className="text-zinc-700 dark:text-zinc-300 text-sm leading-relaxed whitespace-pre-line space-y-4 font-medium">
                      {aiAdvice}
                    </div>
                  </div>
                  <button onClick={() => { setAiAdvice(null); setAiInput(''); }} className="w-full py-5 text-sm font-black text-zinc-500 hover:text-indigo-600 transition-colors bg-zinc-100 dark:bg-zinc-800 rounded-2xl active:scale-[0.98] shadow-sm border border-zinc-200 dark:border-zinc-700">
                    {t.aiRetry}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes ripple { 0% { transform: scale(0); opacity: 1; } 100% { transform: scale(100); opacity: 0; } }
        .animate-ripple { animation: ripple 0.6s cubic-bezier(0, 0, 0.2, 1); }
        .tap-highlight-transparent { -webkit-tap-highlight-color: transparent; }
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(128, 128, 128, 0.2); border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default App;
