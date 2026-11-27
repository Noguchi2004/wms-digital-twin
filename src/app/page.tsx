'use client';
import { useState, useEffect, useCallback } from 'react';
import Scene from './components/Scene';
import BlockClientCard from '@/components/BlockClientCard';
import {
  BlockClientsMap,
  getBlockClients,
  saveBlockClient,
  downloadBlockClientsBackup,
} from '@/services/clientAssignmentService';
import {
  COMPLEX_BLOCKS,
  COMPLEX_METRICS,
  ComplexBlock,
  BlockSubModule,
  STATUS_COLORS,
} from './data/complex-data';

export default function Home() {
  const [selectedBlock, setSelectedBlock] = useState<ComplexBlock | null>(null);
  const [selectedSubModule, setSelectedSubModule] = useState<BlockSubModule | null>(null);
  const [isFragmented, setIsFragmented] = useState(true);
  const [resetTrigger, setResetTrigger] = useState(0);

  // Atribuição desacoplada de clientes por blockId (persistida via clientAssignmentService)
  const [blockClients, setBlockClients] = useState<BlockClientsMap>({});
  const [clientCardTarget, setClientCardTarget] = useState<{
    id: string;
    name: string;
    focusNonce: number;
  } | null>(null);
  const [inlineClientEditId, setInlineClientEditId] = useState<string | null>(null);
  const [backupSaved, setBackupSaved] = useState(false);

  const openFloatingClientCard = useCallback((id: string, name: string) => {
    setInlineClientEditId(null);
    setClientCardTarget((prev) => ({
      id,
      name,
      focusNonce: (prev?.focusNonce ?? 0) + 1,
    }));
  }, []);

  const openInlineClientEditor = useCallback((id: string) => {
    setClientCardTarget(null);
    setInlineClientEditId(id);
  }, []);

  // Modos de Visão da Câmera (Focados no Campus e Instalações)
  const [viewMode, setViewMode] = useState<'Campus' | '2D' | 'Rodovia' | 'Patio'>('Campus');
  const [isOpenRoof, setIsOpenRoof] = useState(false);
  const [isLightBlueprint, setIsLightBlueprint] = useState(false);

  // Responsividade Mobile
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    let active = true;
    getBlockClients().then((data) => {
      if (active) setBlockClients(data);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSelectBlockById = useCallback(
    (blockId: string) => {
      const topBlock = COMPLEX_BLOCKS.find((b) => b.id === blockId);
      if (topBlock) {
        setSelectedBlock(topBlock);
        setSelectedSubModule(null);
        if (topBlock.subModules && topBlock.subModules.length > 0) {
          setIsFragmented(true);
        }
        openFloatingClientCard(topBlock.id, topBlock.name);
        return;
      }

      for (const parent of COMPLEX_BLOCKS) {
        const sub = parent.subModules?.find((s) => s.id === blockId);
        if (sub) {
          setSelectedBlock(parent);
          setSelectedSubModule(sub);
          setIsFragmented(true);
          openFloatingClientCard(sub.id, `${parent.name} • ${sub.name}`);
          return;
        }
      }
    },
    [openFloatingClientCard]
  );

  const handleSaveBlockClient = useCallback(async (blockId: string, clientName: string) => {
    const updated = await saveBlockClient(blockId, clientName);
    setBlockClients(updated);
  }, []);

  const handleDownloadBackup = useCallback(() => {
    downloadBlockClientsBackup(blockClients);
    setBackupSaved(true);
    window.setTimeout(() => setBackupSaved(false), 1800);
  }, [blockClients]);

  const assignedClientsCount = Object.keys(blockClients).length;

  return (
    <main
      style={{
        width: '100vw',
        height: '100dvh',
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: isLightBlueprint ? '#e2e8f0' : '#060a14',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      }}
    >
      {/* 1. CAMADA 3D (CANVAS THREE.JS COM OS GALPÕES E EFEITO DE FRAGMENTAÇÃO) */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0 }}>
        <Scene
          selectedBlock={selectedBlock}
          onSelectBlock={handleSelectBlockById}
          selectedSubModule={selectedSubModule}
          isFragmented={isFragmented}
          resetTrigger={resetTrigger}
          viewMode={viewMode}
          isOpenRoof={isOpenRoof}
          isLightBlueprint={isLightBlueprint}
          blockClients={blockClients}
        />
      </div>

      {/* 2. BARRA SUPERIOR INTEGRADA E RESPONSIVA (HEADER + CONTROLES) */}
      <div
        style={{
          position: 'absolute',
          top: isMobile ? '10px' : '16px',
          left: isMobile ? '10px' : '16px',
          right: isMobile ? '10px' : 'auto',
          zIndex: 40,
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          maxWidth: isMobile ? 'none' : 'calc(100vw - 420px)',
        }}
      >
        {/* LINHA 1: IDENTIFICAÇÃO + BOTÕES DE AÇÃO RÁPIDA */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            background: 'rgba(15, 23, 42, 0.88)',
            padding: isMobile ? '8px 12px' : '10px 18px',
            borderRadius: '12px',
            border: '1px solid rgba(51, 65, 85, 0.65)',
            backdropFilter: 'blur(12px)',
            boxShadow: '0 8px 20px -4px rgba(0, 0, 0, 0.5)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
            <div
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: '#22c55e',
                boxShadow: '0 0 8px #22c55e',
                flexShrink: 0,
              }}
            />
            <div style={{ minWidth: 0 }}>
              <h1
                style={{
                  margin: 0,
                  fontSize: isMobile ? '13px' : '15px',
                  fontWeight: 800,
                  color: '#ffffff',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                C.L.R.C • Grupo MNGT
              </h1>
              {!isMobile && (
                <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8' }}>
                  Centro Logístico Industrial Rio Claro (SP)
                </p>
              )}
            </div>
          </div>

          {/* BOTÕES DE UTILIDADES */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
            {/* Raio-X / Teto Aberto */}
            <button
              onClick={() => setIsOpenRoof(!isOpenRoof)}
              title="Abrir/Fechar Telhados (Ver Interior Limpo)"
              style={{
                padding: isMobile ? '6px 10px' : '6px 12px',
                background: isOpenRoof ? '#8b5cf6' : 'rgba(30, 41, 59, 0.8)',
                color: isOpenRoof ? '#ffffff' : '#cbd5e1',
                borderRadius: '8px',
                border: '1px solid rgba(139, 92, 246, 0.4)',
                cursor: 'pointer',
                fontSize: isMobile ? '11px' : '12px',
                fontWeight: 700,
              }}
            >
              🏢 {isMobile ? (isOpenRoof ? 'Teto ON' : 'Teto') : `Raio-X ${isOpenRoof ? 'ON' : 'OFF'}`}
            </button>

            {/* Dark / Light Toggle */}
            <button
              onClick={() => setIsLightBlueprint(!isLightBlueprint)}
              title="Alternar Tema da Prancha (Escuro / Claro)"
              style={{
                padding: isMobile ? '6px 8px' : '6px 10px',
                background: isLightBlueprint ? '#0284c7' : 'rgba(30, 41, 59, 0.8)',
                color: isLightBlueprint ? '#ffffff' : '#cbd5e1',
                borderRadius: '8px',
                border: '1px solid rgba(56, 189, 248, 0.4)',
                cursor: 'pointer',
                fontSize: isMobile ? '11px' : '12px',
                fontWeight: 700,
              }}
            >
              {isLightBlueprint ? '☀️' : '🌙'}
            </button>

            {/* Backup Rápido em JSON (clrc-clientes-blocos.json) */}
            <button
              onClick={handleDownloadBackup}
              title={`Exportar backup JSON dos clientes (${assignedClientsCount} atribuído${
                assignedClientsCount === 1 ? '' : 's'
              })`}
              aria-label="Exportar backup JSON dos clientes"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: isMobile ? '6px 8px' : '6px 10px',
                background: backupSaved
                  ? 'rgba(16, 185, 129, 0.25)'
                  : 'rgba(30, 41, 59, 0.8)',
                color: backupSaved ? '#34d399' : '#cbd5e1',
                borderRadius: '8px',
                border: `1px solid ${
                  backupSaved
                    ? 'rgba(52, 211, 153, 0.65)'
                    : 'rgba(34, 211, 238, 0.35)'
                }`,
                cursor: 'pointer',
                fontSize: isMobile ? '11px' : '12px',
                fontWeight: 700,
                transition: 'all 0.2s ease',
              }}
            >
              {backupSaved ? (
                <span>✓</span>
              ) : (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
              )}
              {assignedClientsCount > 0 && (
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 800,
                    color: backupSaved ? '#34d399' : '#22d3ee',
                  }}
                >
                  {assignedClientsCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* LINHA 2: CARROSSEL DE CÂMARAS (HORIZONTAL TOUCH) */}
        <div
          className="no-scrollbar"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: 'rgba(15, 23, 42, 0.88)',
            padding: '6px',
            borderRadius: '12px',
            border: '1px solid rgba(51, 65, 85, 0.65)',
            backdropFilter: 'blur(12px)',
            boxShadow: '0 8px 20px -4px rgba(0, 0, 0, 0.5)',
            overflowX: 'auto',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {/* Campus 3D */}
          <button
            onClick={() => {
              setViewMode('Campus');
              setSelectedBlock(null);
              setSelectedSubModule(null);
              setClientCardTarget(null);
              setInlineClientEditId(null);
              setResetTrigger((prev) => prev + 1);
            }}
            style={{
              padding: isMobile ? '6px 12px' : '8px 14px',
              background: viewMode === 'Campus' && !selectedBlock ? '#3b82f6' : 'transparent',
              color: viewMode === 'Campus' && !selectedBlock ? '#ffffff' : '#cbd5e1',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: 700,
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            🌐 Campus 3D
          </button>

          {/* Planta 2D */}
          <button
            onClick={() => {
              setViewMode('2D');
              setSelectedBlock(null);
              setSelectedSubModule(null);
              setClientCardTarget(null);
              setInlineClientEditId(null);
            }}
            style={{
              padding: isMobile ? '6px 12px' : '8px 14px',
              background: viewMode === '2D' ? '#3b82f6' : 'transparent',
              color: viewMode === '2D' ? '#ffffff' : '#cbd5e1',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: 700,
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            📐 Planta 2D
          </button>

          {/* Rodovia */}
          <button
            onClick={() => {
              setViewMode('Rodovia');
              setSelectedBlock(null);
              setSelectedSubModule(null);
              setClientCardTarget(null);
              setInlineClientEditId(null);
            }}
            style={{
              padding: isMobile ? '6px 12px' : '8px 14px',
              background: viewMode === 'Rodovia' ? '#3b82f6' : 'transparent',
              color: viewMode === 'Rodovia' ? '#ffffff' : '#cbd5e1',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: 700,
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            🛣️ Rodovia
          </button>

          {/* Pátio */}
          <button
            onClick={() => {
              setViewMode('Patio');
              setSelectedBlock(null);
              setSelectedSubModule(null);
              setClientCardTarget(null);
              setInlineClientEditId(null);
            }}
            style={{
              padding: isMobile ? '6px 12px' : '8px 14px',
              background: viewMode === 'Patio' ? '#3b82f6' : 'transparent',
              color: viewMode === 'Patio' ? '#ffffff' : '#cbd5e1',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: 700,
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            🚛 Pátio & Docas
          </button>

          {/* Botão rápido de Fragmentação quando um bloco modular (ex: Bloco A) está selecionado */}
          {selectedBlock?.subModules && selectedBlock.subModules.length > 0 && (
            <button
              onClick={() => setIsFragmented(!isFragmented)}
              style={{
                padding: isMobile ? '6px 12px' : '8px 14px',
                background: isFragmented
                  ? 'linear-gradient(135deg, #f43f5e, #e11d48)'
                  : 'rgba(30, 41, 59, 0.9)',
                color: '#ffffff',
                borderRadius: '8px',
                border: '1px solid rgba(244, 63, 94, 0.5)',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 800,
                whiteSpace: 'nowrap',
                flexShrink: 0,
                boxShadow: isFragmented ? '0 0 12px rgba(244, 63, 94, 0.45)' : 'none',
              }}
            >
              🧩 {isFragmented ? 'Fragmentado 3D: ON' : 'Fragmentar 3D'}
            </button>
          )}
        </div>
      </div>

      {/* 4. PAINEL DE DETALHES DO GALPÃO E VISUALIZAÇÃO INDIVIDUAL FRAGMENTADA */}
      {selectedBlock && (
        <aside
          className={isMobile ? 'animate-slide-up' : ''}
          style={{
            position: 'absolute',
            top: isMobile ? 'auto' : '16px',
            bottom: isMobile ? '0' : 'auto',
            left: isMobile ? '0' : 'auto',
            right: isMobile ? '0' : '16px',
            width: isMobile ? '100%' : '390px',
            maxHeight: isMobile ? '60dvh' : 'calc(100dvh - 32px)',
            overflowY: 'auto',
            touchAction: 'pan-y',
            background: 'rgba(15, 23, 42, 0.96)',
            padding: isMobile ? '14px 20px 24px' : '22px',
            borderRadius: isMobile ? '24px 24px 0 0' : '16px',
            borderTop: `1px solid ${
              selectedSubModule
                ? selectedSubModule.accentColor
                : STATUS_COLORS[selectedBlock.status].border
            }`,
            borderRight: `1px solid ${
              selectedSubModule
                ? selectedSubModule.accentColor
                : STATUS_COLORS[selectedBlock.status].border
            }`,
            borderLeft: `1px solid ${
              selectedSubModule
                ? selectedSubModule.accentColor
                : STATUS_COLORS[selectedBlock.status].border
            }`,
            borderBottom: isMobile
              ? 'none'
              : `1px solid ${
                  selectedSubModule
                    ? selectedSubModule.accentColor
                    : STATUS_COLORS[selectedBlock.status].border
                }`,
            color: 'white',
            zIndex: 60,
            boxShadow: '0 -8px 30px rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(16px)',
          }}
        >
          {isMobile && (
            <div
              style={{
                width: '40px',
                height: '4px',
                borderRadius: '2px',
                background: '#64748b',
                margin: '0 auto 12px auto',
              }}
            />
          )}

          {/* CABEÇALHO DO PAINEL */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '6px' }}>
                <span
                  style={{
                    display: 'inline-block',
                    padding: '3px 8px',
                    borderRadius: '4px',
                    fontSize: '10px',
                    fontWeight: 800,
                    background: STATUS_COLORS[selectedBlock.status].bg,
                    color: STATUS_COLORS[selectedBlock.status].text,
                    border: `1px solid ${STATUS_COLORS[selectedBlock.status].border}`,
                  }}
                >
                  {selectedBlock.statusLabel}
                </span>

                {selectedBlock.subModules && (
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '3px 8px',
                      borderRadius: '4px',
                      fontSize: '10px',
                      fontWeight: 800,
                      background: 'rgba(56, 189, 248, 0.15)',
                      color: '#38bdf8',
                      border: '1px solid rgba(56, 189, 248, 0.45)',
                    }}
                  >
                    🧩 PLANTA INDIVIDUAL 3D
                  </span>
                )}
              </div>

              <h2 style={{ margin: 0, fontSize: isMobile ? '19px' : '21px', fontWeight: 800 }}>
                {selectedSubModule
                  ? `${selectedBlock.name} • ${selectedSubModule.name}`
                  : selectedBlock.name}
              </h2>
            </div>

            <button
              onClick={() => {
                setSelectedSubModule(null);
                setSelectedBlock(null);
                setClientCardTarget(null);
                setInlineClientEditId(null);
              }}
              title="Voltar ao Complexo"
              style={{
                background: 'rgba(30, 41, 59, 0.7)',
                border: 'none',
                color: '#cbd5e1',
                cursor: 'pointer',
                fontSize: '16px',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              ✕
            </button>
          </div>

          {/* CONTROLE DE FRAGMENTAÇÃO 3D SUAVE (PARA BLOCOS COM ENGENHARIA REVERSA MODULAR) */}
          {selectedBlock.subModules && selectedBlock.subModules.length > 0 && (
            <div
              style={{
                background: 'rgba(2, 6, 23, 0.65)',
                border: '1px solid rgba(51, 65, 85, 0.8)',
                borderRadius: '12px',
                padding: '12px',
                marginBottom: '14px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '10px',
                }}
              >
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 800,
                    color: '#94a3b8',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  Efeito de Fragmentação 3D ({selectedBlock.subModules.length} Módulos)
                </span>
                <button
                  onClick={() => setIsFragmented(!isFragmented)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    border: 'none',
                    background: isFragmented ? '#f43f5e' : '#334155',
                    color: '#ffffff',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {isFragmented ? '🧩 Fragmentado' : '🧱 Unificado'}
                </button>
              </div>

              {/* GRADE INTERATIVA DOS MÓDULOS (A1 a A7) */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gap: '6px',
                }}
              >
                {selectedBlock.subModules.map((sub) => {
                  const isActive = selectedSubModule?.id === sub.id;
                  const subClient = blockClients[sub.id];
                  return (
                    <button
                      key={sub.id}
                      onClick={() => {
                        setIsFragmented(true);
                        if (isActive) {
                          setSelectedSubModule(null);
                          openFloatingClientCard(selectedBlock.id, selectedBlock.name);
                        } else {
                          setSelectedSubModule(sub);
                          openFloatingClientCard(sub.id, `${selectedBlock.name} • ${sub.name}`);
                        }
                      }}
                      title={subClient ? `${sub.name} — Cliente: ${subClient}` : sub.name}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '7px 4px',
                        borderRadius: '8px',
                        background: isActive
                          ? 'rgba(14, 165, 233, 0.25)'
                          : subClient
                          ? 'rgba(8, 47, 73, 0.72)'
                          : 'rgba(30, 41, 59, 0.85)',
                        border: `1.5px solid ${
                          isActive
                            ? '#38bdf8'
                            : subClient
                            ? 'rgba(34, 211, 238, 0.6)'
                            : 'rgba(71, 85, 105, 0.5)'
                        }`,
                        color: 'white',
                        cursor: 'pointer',
                        transition: 'all 0.18s ease',
                        minWidth: 0,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <span
                          style={{
                            width: '6px',
                            height: '6px',
                            borderRadius: '50%',
                            background: subClient ? '#22d3ee' : sub.accentColor,
                            boxShadow: subClient ? '0 0 6px #22d3ee' : 'none',
                          }}
                        />
                        <span style={{ fontSize: '12px', fontWeight: 900 }}>{sub.code}</span>
                      </div>
                      <span
                        style={{
                          fontSize: '9px',
                          color: subClient ? '#67e8f9' : '#cbd5e1',
                          fontWeight: subClient ? 800 : 600,
                          maxWidth: '100%',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {subClient || `${sub.areaM2.toLocaleString('pt-BR')} m²`}
                      </span>
                    </button>
                  );
                })}

                {/* Botão Visão Geral de todos os módulos */}
                <button
                  onClick={() => {
                    setIsFragmented(true);
                    setSelectedSubModule(null);
                    openFloatingClientCard(selectedBlock.id, selectedBlock.name);
                  }}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '7px 4px',
                    borderRadius: '8px',
                    background: !selectedSubModule
                      ? 'rgba(59, 130, 246, 0.28)'
                      : 'rgba(30, 41, 59, 0.5)',
                    border: `1.5px solid ${
                      !selectedSubModule ? '#3b82f6' : 'rgba(71, 85, 105, 0.4)'
                    }`,
                    color: '#93c5fd',
                    cursor: 'pointer',
                    fontSize: '10px',
                    fontWeight: 800,
                  }}
                >
                  <span>Todos</span>
                  <span style={{ fontSize: '8px', color: '#cbd5e1' }}>
                    {selectedBlock.subModules[0].code}–{selectedBlock.subModules[selectedBlock.subModules.length - 1].code}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* CONTEÚDO DINÂMICO: DETALHE DO SUB-MÓDULO SELECIONADO OU RESUMO DO BLOCO */}
          {selectedSubModule ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
              <p style={{ fontSize: '12px', color: '#cbd5e1', lineHeight: '1.45', margin: '0 0 4px 0' }}>
                {selectedSubModule.description}
              </p>

              {/* Cliente atribuído ao sub-módulo (edição rápida inline ao clicar em + Cliente / Editar) */}
              {inlineClientEditId === selectedSubModule.id ? (
                <BlockClientCard
                  key={`inline:${selectedSubModule.id}:${blockClients[selectedSubModule.id] || ''}`}
                  variant="inline"
                  blockId={selectedSubModule.id}
                  blockName={`${selectedBlock.name} • ${selectedSubModule.name}`}
                  currentClientName={blockClients[selectedSubModule.id] || ''}
                  isMobile={isMobile}
                  onSave={handleSaveBlockClient}
                  onClose={() => setInlineClientEditId(null)}
                />
              ) : (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 10px',
                    borderRadius: '8px',
                    background: blockClients[selectedSubModule.id]
                      ? 'rgba(8, 47, 73, 0.65)'
                      : 'rgba(30, 41, 59, 0.55)',
                    border: `1px solid ${
                      blockClients[selectedSubModule.id]
                        ? 'rgba(34, 211, 238, 0.5)'
                        : 'rgba(71, 85, 105, 0.45)'
                    }`,
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase' }}>
                      Cliente ({selectedSubModule.code})
                    </div>
                    <div
                      style={{
                        fontSize: '13px',
                        fontWeight: 800,
                        color: blockClients[selectedSubModule.id]
                          ? '#67e8f9'
                          : blockClients[selectedBlock.id]
                          ? '#94a3b8'
                          : '#64748b',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {blockClients[selectedSubModule.id]
                        ? blockClients[selectedSubModule.id]
                        : blockClients[selectedBlock.id]
                        ? `${blockClients[selectedBlock.id]} (Bloco)`
                        : 'Livre / Não atribuído'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openInlineClientEditor(selectedSubModule.id)}
                    style={{
                      padding: '5px 9px',
                      borderRadius: '6px',
                      background: 'rgba(14, 165, 233, 0.18)',
                      border: '1px solid rgba(56, 189, 248, 0.45)',
                      color: '#38bdf8',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    {blockClients[selectedSubModule.id] ? 'Editar' : '+ Cliente'}
                  </button>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid #1e293b' }}>
                <span style={{ color: '#94a3b8' }}>Área de Piso ({selectedSubModule.code}):</span>
                <span style={{ fontWeight: 800, color: '#ffffff' }}>
                  {selectedSubModule.areaM2.toLocaleString('pt-BR')} m²
                </span>
              </div>

              {selectedSubModule.mezzanineAreaM2 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid #1e293b' }}>
                  <span style={{ color: '#94a3b8' }}>Mezanino / Superior:</span>
                  <span style={{ fontWeight: 800, color: '#f43f5e' }}>
                    + {selectedSubModule.mezzanineAreaM2.toLocaleString('pt-BR')} m²
                  </span>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid #1e293b', gap: '10px' }}>
                <span style={{ color: '#94a3b8', flexShrink: 0 }}>Cotas da Planta:</span>
                <span style={{ fontWeight: 700, color: '#38bdf8', textAlign: 'right', fontSize: '12px' }}>
                  {selectedSubModule.dimensionsLabel}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid #1e293b' }}>
                <span style={{ color: '#94a3b8' }}>Docas / Acesso:</span>
                <span style={{ fontWeight: 700, color: '#ffffff' }}>
                  {selectedSubModule.docksCount} docas {selectedSubModule.hasRamp ? '+ Rampa' : ''}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid #1e293b' }}>
                <span style={{ color: '#94a3b8' }}>Marquise Coberta:</span>
                <span style={{ fontWeight: 700, color: selectedSubModule.hasMarquise ? '#22c55e' : '#94a3b8' }}>
                  {selectedSubModule.hasMarquise
                    ? `Sim (${selectedSubModule.marquiseWidthM?.toLocaleString('pt-BR')} m)`
                    : 'Não possui'}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid #1e293b', gap: '8px' }}>
                <span style={{ color: '#94a3b8', flexShrink: 0 }}>Segurança / Divisa:</span>
                <span style={{ fontWeight: 600, color: '#fde047', textAlign: 'right', fontSize: '11px' }}>
                  {selectedSubModule.fireProtection}
                </span>
              </div>

              {/* Especificações de Engenharia Reversa da Planta */}
              <div style={{ marginTop: '2px' }}>
                <span style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 800, textTransform: 'uppercase' }}>
                  Especificações da Planta ({selectedSubModule.code})
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginTop: '6px' }}>
                  {selectedSubModule.features.map((feat, i) => (
                    <div
                      key={i}
                      style={{
                        background: 'rgba(30, 41, 59, 0.75)',
                        padding: '6px 9px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        color: '#e2e8f0',
                        borderLeft: `3px solid ${selectedSubModule.accentColor}`,
                      }}
                    >
                      {feat}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                <button
                  onClick={() => {
                    setSelectedSubModule(null);
                    openFloatingClientCard(selectedBlock.id, selectedBlock.name);
                  }}
                  style={{
                    flex: 1,
                    padding: '10px',
                    borderRadius: '10px',
                    background: '#1e293b',
                    color: '#38bdf8',
                    border: '1px solid rgba(56, 189, 248, 0.4)',
                    fontWeight: 800,
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  🔙 Ver Todos ({selectedBlock.subModules?.[0].code}–{selectedBlock.subModules?.[selectedBlock.subModules.length - 1].code})
                </button>
                <button
                  onClick={() => setIsOpenRoof(!isOpenRoof)}
                  style={{
                    padding: '10px 14px',
                    borderRadius: '10px',
                    background: isOpenRoof ? '#8b5cf6' : '#1e293b',
                    color: 'white',
                    border: '1px solid rgba(139, 92, 246, 0.4)',
                    fontWeight: 700,
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  {isOpenRoof ? 'Fechar Teto' : 'Raio-X'}
                </button>
              </div>
            </div>
          ) : (
            <>
              <p style={{ fontSize: '12px', color: '#94a3b8', lineHeight: '1.4', margin: '0 0 14px 0' }}>
                {selectedBlock.description}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
                {/* Cliente atribuído ao bloco (edição rápida inline ao clicar em + Cliente / Editar) */}
                {inlineClientEditId === selectedBlock.id ? (
                  <BlockClientCard
                    key={`inline:${selectedBlock.id}:${blockClients[selectedBlock.id] || ''}`}
                    variant="inline"
                    blockId={selectedBlock.id}
                    blockName={selectedBlock.name}
                    currentClientName={blockClients[selectedBlock.id] || ''}
                    isMobile={isMobile}
                    onSave={handleSaveBlockClient}
                    onClose={() => setInlineClientEditId(null)}
                  />
                ) : (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px 10px',
                      borderRadius: '8px',
                      background: blockClients[selectedBlock.id]
                        ? 'rgba(8, 47, 73, 0.65)'
                        : 'rgba(30, 41, 59, 0.55)',
                      border: `1px solid ${
                        blockClients[selectedBlock.id]
                          ? 'rgba(34, 211, 238, 0.5)'
                          : 'rgba(71, 85, 105, 0.45)'
                      }`,
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase' }}>
                        Cliente Atribuído
                      </div>
                      <div
                        style={{
                          fontSize: '13px',
                          fontWeight: 800,
                          color: blockClients[selectedBlock.id] ? '#67e8f9' : '#64748b',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {blockClients[selectedBlock.id] || 'Livre / Não atribuído'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openInlineClientEditor(selectedBlock.id)}
                      style={{
                        padding: '5px 9px',
                        borderRadius: '6px',
                        background: 'rgba(14, 165, 233, 0.18)',
                        border: '1px solid rgba(56, 189, 248, 0.45)',
                        color: '#38bdf8',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        flexShrink: 0,
                      }}
                    >
                      {blockClients[selectedBlock.id] ? 'Editar' : '+ Cliente'}
                    </button>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid #1e293b' }}>
                  <span style={{ color: '#94a3b8' }}>Área Construída (Piso):</span>
                  <span style={{ fontWeight: 700, color: '#ffffff' }}>
                    {selectedBlock.totalAreaM2.toLocaleString('pt-BR')} m²
                  </span>
                </div>

                {selectedBlock.mezzanineTotalM2 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid #1e293b' }}>
                    <span style={{ color: '#94a3b8' }}>Mezaninos / Superior:</span>
                    <span style={{ fontWeight: 700, color: '#f43f5e' }}>
                      + {selectedBlock.mezzanineTotalM2.toLocaleString('pt-BR')} m² (Total: {(selectedBlock.totalAreaM2 + selectedBlock.mezzanineTotalM2).toLocaleString('pt-BR')} m²)
                    </span>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid #1e293b' }}>
                  <span style={{ color: '#94a3b8' }}>Bateria de Docas:</span>
                  <span style={{ fontWeight: 700, color: '#38bdf8' }}>{selectedBlock.docksCount} docas niveladoras</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid #1e293b' }}>
                  <span style={{ color: '#94a3b8' }}>Pé-direito Livre:</span>
                  <span style={{ fontWeight: 700, color: '#ffffff' }}>{selectedBlock.clearHeightM} metros</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid #1e293b' }}>
                  <span style={{ color: '#94a3b8' }}>Capacidade do Piso:</span>
                  <span style={{ fontWeight: 700, color: '#ffffff' }}>{selectedBlock.details.pisoCapacidade}</span>
                </div>

                {selectedBlock.details.inquilino && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid #1e293b' }}>
                    <span style={{ color: '#94a3b8' }}>Inquilino / Operação:</span>
                    <span style={{ fontWeight: 700, color: '#22c55e' }}>{selectedBlock.details.inquilino}</span>
                  </div>
                )}

                {!selectedBlock.subModules && (
                  <div style={{ marginTop: '4px' }}>
                    <span style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase' }}>
                      Módulos Integrados ({selectedBlock.modules.length})
                    </span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '6px' }}>
                      {selectedBlock.modules.map((mod) => (
                        <span
                          key={mod}
                          style={{
                            background: '#1e293b',
                            padding: '3px 7px',
                            borderRadius: '5px',
                            fontSize: '11px',
                            fontWeight: 600,
                            color: '#cbd5e1',
                          }}
                        >
                          {mod}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Ações do Galpão */}
                <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                  <button
                    onClick={() => {
                      setSelectedSubModule(null);
                      setSelectedBlock(null);
                      setClientCardTarget(null);
                      setInlineClientEditId(null);
                      setResetTrigger((prev) => prev + 1);
                    }}
                    style={{
                      flex: 1,
                      padding: '11px',
                      borderRadius: '10px',
                      background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                      color: 'white',
                      border: 'none',
                      fontWeight: 800,
                      fontSize: '12px',
                      cursor: 'pointer',
                      boxShadow: '0 4px 12px rgba(59, 130, 246, 0.4)',
                    }}
                  >
                    ⬅ Voltar ao Complexo
                  </button>

                  <button
                    onClick={() => setIsOpenRoof(!isOpenRoof)}
                    style={{
                      padding: '11px 14px',
                      borderRadius: '10px',
                      background: isOpenRoof ? '#8b5cf6' : '#1e293b',
                      color: 'white',
                      border: '1px solid rgba(139, 92, 246, 0.4)',
                      fontWeight: 700,
                      fontSize: '12px',
                      cursor: 'pointer',
                    }}
                  >
                    {isOpenRoof ? 'Fechar Teto' : 'Raio-X'}
                  </button>
                </div>
              </div>
            </>
          )}
        </aside>
      )}

      {/* 5. RESUMO EXECUTIVO DO COMPLEXO (DESKTOP: CANTO INFERIOR DIREITO) */}
      {!isMobile && !selectedBlock && (
        <div
          style={{
            position: 'absolute',
            bottom: '20px',
            right: '20px',
            zIndex: 40,
            background: 'rgba(15, 23, 42, 0.88)',
            padding: '14px 18px',
            borderRadius: '12px',
            border: '1px solid rgba(51, 65, 85, 0.65)',
            backdropFilter: 'blur(12px)',
            color: 'white',
            display: 'flex',
            gap: '20px',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)',
          }}
        >
          <div>
            <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>
              Área do Terreno
            </div>
            <div style={{ fontSize: '16px', fontWeight: 800, color: '#38bdf8' }}>
              {(COMPLEX_METRICS.areaTotalTerrenoM2 / 1000).toFixed(0)}k m²
            </div>
          </div>
          <div>
            <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>
              Área Construída
            </div>
            <div style={{ fontSize: '16px', fontWeight: 800, color: '#22c55e' }}>
              {(COMPLEX_METRICS.areaConstruidaM2 / 1000).toFixed(0)}k m²
            </div>
          </div>
          <div>
            <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>
              Docas Totais
            </div>
            <div style={{ fontSize: '16px', fontWeight: 800, color: '#facc15' }}>
              {COMPLEX_METRICS.totalDocas}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>
              Ocupação
            </div>
            <div style={{ fontSize: '16px', fontWeight: 800, color: '#fb7185' }}>
              {COMPLEX_METRICS.taxaOcupacaoAtual}
            </div>
          </div>
        </div>
      )}

      {/* 6. CARD FLUTUANTE DE PREENCHIMENTO RÁPIDO DO CLIENTE (ENTER SALVA E FECHA) */}
      {clientCardTarget && !inlineClientEditId && (
        <BlockClientCard
          key={`${clientCardTarget.id}:${blockClients[clientCardTarget.id] || ''}`}
          blockId={clientCardTarget.id}
          blockName={clientCardTarget.name}
          currentClientName={blockClients[clientCardTarget.id] || ''}
          focusNonce={clientCardTarget.focusNonce}
          isMobile={isMobile}
          onSave={handleSaveBlockClient}
          onClose={() => setClientCardTarget(null)}
        />
      )}
    </main>
  );
}
