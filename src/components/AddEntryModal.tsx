'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useVoiceRecognition } from '@/hooks/useVoiceRecognition';
import { parseVoiceInput, ParsedEntry } from '@/lib/voiceParser';
import { useTransactions, TransactionType as TxType } from '@/hooks/useTransactions';

// ─── Types ─────────────────────────────────────────────────────────────────────

interface AddEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type EntryMode = 'manual' | 'voice';
type VoicePhase = 'ready' | 'listening' | 'result' | 'error';
type TransactionType = 'income' | 'debt' | null;

const LANG_MAP: Record<string, string> = {
  en: 'en-US',
  'ur-roman': 'ur-PK',
};

// ─── Component ─────────────────────────────────────────────────────────────────

export default function AddEntryModal({ isOpen, onClose }: AddEntryModalProps) {
  const t = useTranslations('AddEntry');
  const locale = useLocale();
  const speechLang = LANG_MAP[locale] ?? 'en-US';

  // Form state
  const [mode, setMode] = useState<EntryMode>('manual');
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [transactionType, setTransactionType] = useState<TxType | null>(null);

  const { addTransaction } = useTransactions();

  // Voice state
  const [voicePhase, setVoicePhase] = useState<VoicePhase>('ready');
  const [parsedEntry, setParsedEntry] = useState<ParsedEntry | null>(null);

  const {
    transcript,
    interimTranscript,
    isListening,
    isSupported,
    error: voiceError,
    start: startListening,
    stop: stopListening,
    reset: resetVoice,
  } = useVoiceRecognition(speechLang);

  // ── Effects ─────────────────────────────────────────────────────────────────

  // Sync listening state → voicePhase
  useEffect(() => {
    if (isListening) setVoicePhase('listening');
  }, [isListening]);

  // When transcript arrives and recognition has stopped → parse it
  useEffect(() => {
    if (transcript && !isListening) {
      const parsed = parseVoiceInput(transcript);
      setParsedEntry(parsed);
      if (parsed.name) setName(parsed.name);
      if (parsed.amount !== null) setAmount(String(parsed.amount));
      if (parsed.type) setTransactionType(parsed.type);
      setVoicePhase('result');
    }
  }, [transcript, isListening]);

  // Handle voice errors
  useEffect(() => {
    if (voiceError) setVoicePhase('error');
  }, [voiceError]);

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleStartListening = useCallback(() => {
    setVoicePhase('ready');
    resetVoice();
    setParsedEntry(null);
    // Small delay so state resets before recognition starts
    setTimeout(startListening, 80);
  }, [startListening, resetVoice]);

  const handleSwitchToVoice = useCallback(() => {
    setMode('voice');
    setVoicePhase('ready');
    resetVoice();
    setParsedEntry(null);
  }, [resetVoice]);

  const handleSwitchToManual = useCallback(() => {
    stopListening();
    setMode('manual');
  }, [stopListening]);

  const handleClose = useCallback(() => {
    stopListening();
    resetVoice();
    setMode('manual');
    setVoicePhase('ready');
    setParsedEntry(null);
    setName('');
    setAmount('');
    setTransactionType(null);
    onClose();
  }, [stopListening, resetVoice, onClose]);

  const handleSave = (type: TxType) => {
    if (!name.trim() || !amount) return;
    addTransaction(name, parseFloat(amount), type);
    handleClose();
  };

  if (!isOpen) return null;

  // ── Error message map ────────────────────────────────────────────────────────

  const errorKey: Record<string, string> = {
    'not-allowed': 'error_permission',
    'no-speech': 'error_no_speech',
    network: 'error_network',
    not_supported: 'error_not_supported',
    already_started: 'error_try_again',
  };
  const errorMsg = voiceError
    ? t(errorKey[voiceError] ?? 'error_try_again')
    : '';

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div
      id="add-entry-modal-overlay"
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-300"
      onClick={(e) => e.target === e.currentTarget && handleClose()}
    >
      <div
        id="add-entry-modal"
        className="w-full max-w-md bg-surface rounded-t-3xl shadow-2xl animate-in slide-in-from-bottom-64 duration-500"
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-on-surface/10 rounded-full" />
        </div>

        <div className="px-7 pt-4 pb-10">
          {/* ── Header ── */}
          <div className="flex justify-between items-center mb-7">
            <div>
              <h2 className="font-headline font-extrabold text-2xl text-primary">
                {t('title')}
              </h2>
              <span className="font-label text-[10px] text-on-surface-variant uppercase tracking-widest">
                {t('subtitle')}
              </span>
            </div>
            <button
              id="close-entry-modal-btn"
              onClick={handleClose}
              aria-label="Close"
              className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high active:rotate-90 transition-all duration-200"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          {/* ── Mode: MANUAL ── */}
          {mode === 'manual' && (
            <div className="space-y-5 animate-in fade-in duration-300">
              {/* Name */}
              <div className="space-y-1.5">
                <label
                  htmlFor="entry-name-input"
                  className="font-label text-[10px] font-bold text-primary uppercase tracking-widest ml-1"
                >
                  {t('customer_name')}
                </label>
                <input
                  id="entry-name-input"
                  type="text"
                  placeholder="Ali, Ahmed, Usman..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="off"
                  className="w-full p-4 rounded-2xl bg-surface-container-low border-b-2 border-transparent focus:border-primary focus:bg-surface-container-lowest transition-all outline-none font-headline font-bold text-lg"
                />
              </div>

              {/* Amount */}
              <div className="space-y-1.5">
                <label
                  htmlFor="entry-amount-input"
                  className="font-label text-[10px] font-bold text-primary uppercase tracking-widest ml-1"
                >
                  {t('amount')}
                </label>
                <input
                  id="entry-amount-input"
                  type="number"
                  placeholder="500, 1000, 2500..."
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full p-4 rounded-2xl bg-surface-container-low border-b-2 border-transparent focus:border-primary focus:bg-surface-container-lowest transition-all outline-none font-headline font-bold text-2xl text-secondary"
                />
              </div>

              {/* Action buttons */}
              <div className="grid grid-cols-2 gap-4 pt-3">
                <button
                  id="paisa-aaya-btn"
                  onClick={() => handleSave('income')}
                  className={`py-4 rounded-2xl font-headline font-black text-base shadow-lg active:scale-95 transition-all duration-200 ${
                    transactionType === 'income'
                      ? 'bg-secondary text-white shadow-secondary/40 scale-[1.02] ring-2 ring-secondary/30'
                      : 'bg-secondary/12 text-secondary hover:bg-secondary/20'
                  }`}
                >
                  {t('paisa_aaya')}
                </button>
                <button
                  id="udhaar-diya-btn"
                  onClick={() => handleSave('debt')}
                  className={`py-4 rounded-2xl font-headline font-black text-base shadow-lg active:scale-95 transition-all duration-200 ${
                    transactionType === 'debt'
                      ? 'bg-tertiary text-white shadow-tertiary/40 scale-[1.02] ring-2 ring-tertiary/30'
                      : 'bg-tertiary/12 text-tertiary hover:bg-tertiary/20'
                  }`}
                >
                  {t('udhaar_diya')}
                </button>
              </div>
            </div>
          )}

          {/* ── Mode: VOICE ── */}
          {mode === 'voice' && (
            <div className="flex flex-col items-center animate-in fade-in duration-300">

              {/* ── Phase: READY ── */}
              {(voicePhase === 'ready' || voicePhase === 'error') && (
                <div className="flex flex-col items-center space-y-5 py-4">
                  {/* Big mic button */}
                  <button
                    id="start-voice-btn"
                    onClick={handleStartListening}
                    disabled={!isSupported}
                    className={`relative w-28 h-28 rounded-full flex items-center justify-center text-white shadow-2xl transition-all duration-300 active:scale-90 disabled:opacity-40 disabled:cursor-not-allowed ${
                      voicePhase === 'error'
                        ? 'bg-tertiary shadow-tertiary/30 hover:shadow-tertiary/50'
                        : 'bg-primary shadow-primary/30 hover:shadow-primary/50 hover:scale-105'
                    }`}
                  >
                    <span className="material-symbols-outlined text-5xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                      {voicePhase === 'error' ? 'mic_off' : 'mic'}
                    </span>
                  </button>

                  <div className="text-center space-y-1">
                    {voicePhase === 'error' ? (
                      <>
                        <p className="font-headline font-bold text-base text-tertiary">{errorMsg}</p>
                        <p className="font-body text-xs text-on-surface-variant">{t('tap_to_retry')}</p>
                      </>
                    ) : (
                      <>
                        <p className="font-headline font-bold text-lg text-on-surface">{t('tap_to_speak')}</p>
                        <p className="font-body text-sm text-on-surface-variant italic">{t('voice_suggestion')}</p>
                      </>
                    )}
                  </div>

                  {/* Not supported warning */}
                  {!isSupported && (
                    <div className="bg-tertiary/10 border border-tertiary/20 rounded-2xl px-4 py-3 w-full">
                      <p className="font-body text-xs text-tertiary text-center">
                        {t('error_not_supported')}
                      </p>
                    </div>
                  )}

                  {/* Hint examples */}
                  <div className="bg-surface-container rounded-2xl px-4 py-3 w-full">
                    <p className="font-label text-[9px] text-primary uppercase tracking-widest font-bold mb-2">
                      {t('examples_label')}
                    </p>
                    <div className="space-y-1">
                      {(['example_1', 'example_2', 'example_3'] as const).map((key) => (
                        <p key={key} className="font-body text-xs text-on-surface-variant">
                          • {t(key)}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ── Phase: LISTENING ── */}
              {voicePhase === 'listening' && (
                <div className="flex flex-col items-center space-y-6 py-4 w-full">
                  {/* Pulsing mic + waveform rings */}
                  <div className="relative flex items-center justify-center" style={{ width: 140, height: 140 }}>
                    {/* Outer ring 1 */}
                    <div
                      className="absolute inset-0 rounded-full"
                      style={{
                        background: 'radial-gradient(circle, rgba(34,197,94,0.15) 0%, transparent 70%)',
                        animation: 'ping 1.4s cubic-bezier(0,0,0.2,1) infinite',
                      }}
                    />
                    {/* Outer ring 2 */}
                    <div
                      className="absolute inset-0 rounded-full"
                      style={{
                        background: 'radial-gradient(circle, rgba(34,197,94,0.1) 0%, transparent 70%)',
                        animation: 'ping 2s cubic-bezier(0,0,0.2,1) infinite',
                        animationDelay: '0.5s',
                      }}
                    />
                    {/* Stop button */}
                    <button
                      id="stop-voice-btn"
                      onClick={stopListening}
                      className="relative z-10 w-24 h-24 rounded-full flex items-center justify-center text-white shadow-2xl bg-green-500 hover:bg-green-600 shadow-green-500/40 active:scale-95 transition-all"
                    >
                      <span
                        className="material-symbols-outlined text-4xl"
                        style={{
                          fontVariationSettings: "'FILL' 1",
                          animation: 'pulse 1s ease-in-out infinite',
                        }}
                      >
                        mic
                      </span>
                    </button>
                  </div>

                  {/* Status label */}
                  <div className="text-center">
                    <p className="font-headline font-bold text-base text-green-500">
                      {t('listening')}
                    </p>
                    <p className="font-body text-xs text-on-surface-variant mt-0.5">
                      {t('tap_to_stop')}
                    </p>
                  </div>

                  {/* Live interim transcript */}
                  <div className="w-full min-h-[56px] bg-surface-container rounded-2xl px-4 py-3 flex items-center">
                    {interimTranscript ? (
                      <p className="font-body text-sm text-on-surface-variant italic animate-pulse w-full text-center">
                        "{interimTranscript}"
                      </p>
                    ) : (
                      <div className="flex gap-1.5 mx-auto">
                        {[0, 0.2, 0.4].map((delay) => (
                          <div
                            key={delay}
                            className="w-2 h-2 bg-green-400 rounded-full"
                            style={{
                              animation: `bounce 1s infinite`,
                              animationDelay: `${delay}s`,
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ── Phase: RESULT ── */}
              {voicePhase === 'result' && (
                <div className="w-full space-y-4 animate-in slide-in-from-bottom-4 fade-in duration-400">
                  {/* What was heard */}
                  <div className="bg-surface-container px-4 py-3 rounded-2xl">
                    <p className="font-label text-[9px] text-on-surface-variant uppercase tracking-widest mb-1">
                      {t('voice_result')}
                    </p>
                    <p className="font-body text-sm text-on-surface">"{transcript}"</p>
                  </div>

                  {/* Confidence badge */}
                  {parsedEntry && (
                    <div className="flex items-center gap-2 px-1">
                      <div
                        className={`px-2 py-0.5 rounded-full font-label text-[9px] font-bold uppercase tracking-widest ${
                          parsedEntry.confidence === 'high'
                            ? 'bg-secondary/15 text-secondary'
                            : parsedEntry.confidence === 'medium'
                            ? 'bg-primary/15 text-primary'
                            : 'bg-tertiary/15 text-tertiary'
                        }`}
                      >
                        {parsedEntry.confidence === 'high'
                          ? t('confidence_high')
                          : parsedEntry.confidence === 'medium'
                          ? t('confidence_medium')
                          : t('confidence_low')}
                      </div>
                      <span className="font-label text-[9px] text-on-surface-variant">
                        {t('review_edit')}
                      </span>
                    </div>
                  )}

                  {/* Editable fields */}
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="voice-name-input"
                        className="font-label text-[10px] font-bold text-primary uppercase tracking-widest ml-1"
                      >
                        {t('customer_name')}
                      </label>
                      <input
                        id="voice-name-input"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        autoComplete="off"
                        className="w-full p-4 rounded-2xl bg-surface-container-low border-b-2 border-transparent focus:border-primary transition-all outline-none font-headline font-bold text-lg"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="voice-amount-input"
                        className="font-label text-[10px] font-bold text-primary uppercase tracking-widest ml-1"
                      >
                        {t('amount')}
                      </label>
                      <input
                        id="voice-amount-input"
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full p-4 rounded-2xl bg-surface-container-low border-b-2 border-transparent focus:border-primary transition-all outline-none font-headline font-bold text-2xl text-secondary"
                      />
                    </div>
                  </div>

                  {/* Transaction type buttons */}
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      id="voice-paisa-aaya-btn"
                      onClick={() => handleSave('income')}
                      className={`py-4 rounded-2xl font-headline font-black text-base shadow-lg active:scale-95 transition-all duration-200 ${
                        transactionType === 'income'
                          ? 'bg-secondary text-white shadow-secondary/40 scale-[1.02] ring-2 ring-secondary/30'
                          : 'bg-secondary/12 text-secondary hover:bg-secondary/20'
                      }`}
                    >
                      {t('paisa_aaya')}
                    </button>
                    <button
                      id="voice-udhaar-diya-btn"
                      onClick={() => handleSave('debt')}
                      className={`py-4 rounded-2xl font-headline font-black text-base shadow-lg active:scale-95 transition-all duration-200 ${
                        transactionType === 'debt'
                          ? 'bg-tertiary text-white shadow-tertiary/40 scale-[1.02] ring-2 ring-tertiary/30'
                          : 'bg-tertiary/12 text-tertiary hover:bg-tertiary/20'
                      }`}
                    >
                      {t('udhaar_diya')}
                    </button>
                  </div>

                  {/* Re-record button */}
                  <button
                    id="record-again-btn"
                    onClick={handleStartListening}
                    className="w-full py-2.5 flex items-center justify-center gap-2 text-on-surface-variant font-label text-[10px] uppercase tracking-widest hover:text-on-surface transition-colors"
                  >
                    <span className="material-symbols-outlined text-base">refresh</span>
                    {t('record_again')}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ── Mode Toggle Button ── */}
          <button
            id="toggle-voice-mode-btn"
            onClick={mode === 'manual' ? handleSwitchToVoice : handleSwitchToManual}
            className={`w-full mt-6 flex items-center justify-center gap-2 py-3 rounded-xl border-2 transition-all font-label text-xs font-black tracking-widest uppercase ${
              mode === 'voice'
                ? 'border-primary/50 text-primary hover:border-primary'
                : 'border-secondary/50 text-secondary hover:border-secondary'
            }`}
          >
            <span className="material-symbols-outlined text-base">
              {mode === 'voice' ? 'keyboard' : 'mic'}
            </span>
            {mode === 'voice' ? t('switch_to_typing') : t('switch_to_voice')}
          </button>
        </div>
      </div>
    </div>
  );
}
