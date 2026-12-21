import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Layers,
  Loader2,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Type,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { SUBJECTS, getSubjectMeta } from '../data/subjects';
import type { StudyDiagram, SubjectId } from '../types';
import {
  addAnnotationLayer,
  buildMaskedQuizSvg,
  extractDiagramLayers,
  extractDiagramTexts,
  removeDiagramLayer,
  reorderDiagramLayer,
  restyleDiagramLayerColors,
  sanitizeSvg,
  setDiagramLayerOpacity,
  toggleDiagramLayerVisibility,
  updateDiagramText,
} from '../utils/svgLayers';

interface DiagramLabViewProps {
  diagrams: StudyDiagram[];
  initialDiagramId?: string;
  onSaveDiagram: (diagram: StudyDiagram) => void;
}

const COLOR_SWATCHES = [
  '#2563EB',
  '#4F46E5',
  '#059669',
  '#0D9488',
  '#D97706',
  '#E11D48',
  '#BAE6FD',
  '#BBF7D0',
  '#FDE68A',
  '#FECDD3',
  '#E2E8F0',
  '#0F172A',
];

export function DiagramLabView({
  diagrams,
  initialDiagramId,
  onSaveDiagram,
}: DiagramLabViewProps) {
  const initial =
    diagrams.find((d) => d.id === initialDiagramId) ?? diagrams[0];

  const [activeDiagram, setActiveDiagram] = useState<StudyDiagram>(initial);
  const [svgCode, setSvgCode] = useState<string>(initial.svg);
  const [selectedLayerId, setSelectedLayerId] = useState<string>('');
  const [panelTab, setPanelTab] = useState<'layers' | 'text' | 'style' | 'generate'>('layers');
  const [zoom, setZoom] = useState(1);
  const [labelQuizMode, setLabelQuizMode] = useState(false);
  const [newNoteText, setNewNoteText] = useState('');
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  // AI Diagram generator form state
  const [genSubject, setGenSubject] = useState<SubjectId>(initial.subject);
  const [genTopic, setGenTopic] = useState('');
  const [genLabelCount, setGenLabelCount] = useState(6);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState('');

  const layers = useMemo(() => extractDiagramLayers(svgCode), [svgCode]);
  const textItems = useMemo(() => extractDiagramTexts(svgCode), [svgCode]);

  const effectiveSelectedLayerId = useMemo(() => {
    if (layers.some((l) => l.id === selectedLayerId)) return selectedLayerId;
    return layers.find((l) => !l.id.includes('backdrop'))?.id ?? layers[0]?.id ?? '';
  }, [layers, selectedLayerId]);

  const selectedLayer = layers.find((l) => l.id === effectiveSelectedLayerId) ?? null;

  const displaySvg = useMemo(() => {
    const raw = labelQuizMode ? buildMaskedQuizSvg(svgCode) : svgCode;
    return sanitizeSvg(raw);
  }, [svgCode, labelQuizMode]);

  const loadDiagram = (diagram: StudyDiagram) => {
    setActiveDiagram(diagram);
    setSvgCode(diagram.svg);
    setSelectedLayerId('');
    setLabelQuizMode(false);
    setZoom(1);
    setSavedNotice('');
  };

  const handleExportSvg = () => {
    const clean = sanitizeSvg(svgCode);
    const blob = new Blob([clean], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeDiagram.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopySvg = async () => {
    try {
      await navigator.clipboard.writeText(sanitizeSvg(svgCode));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in some headless browsers
    }
  };

  const handleSaveCopy = () => {
    const saved: StudyDiagram = {
      ...activeDiagram,
      id: activeDiagram.isBuiltIn ? `diag-custom-${Date.now()}` : activeDiagram.id,
      svg: sanitizeSvg(svgCode),
      isBuiltIn: false,
      createdAt: new Date().toISOString(),
    };
    onSaveDiagram(saved);
    setActiveDiagram(saved);
    setSavedNotice('Saved to My Diagrams');
    window.setTimeout(() => setSavedNotice(''), 2200);
  };

  const handleGenerateDiagram = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenError('');
    if (genTopic.trim().length < 2) {
      setGenError('Enter a Class 7 diagram topic (for example, "Human Digestive System" or "Parts of a Leaf").');
      return;
    }

    setIsGenerating(true);
    try {
      const res = await fetch('/api/diagram/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: genSubject,
          topic: genTopic.trim(),
          labelCount: genLabelCount,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate diagram.');
      }
      const created: StudyDiagram = data.diagram;
      onSaveDiagram(created);
      loadDiagram(created);
      setPanelTab('layers');
      setGenTopic('');
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Diagram generation failed.');
    } finally {
      setIsGenerating(false);
    }
  };

  const activeMeta = getSubjectMeta(activeDiagram.subject);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            <span className={`font-semibold ${activeMeta.textClass}`}>{activeMeta.label}</span>
            {' · '}
            Editable Layered SVG Studio
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
            {activeDiagram.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setLabelQuizMode((prev) => !prev)}
            className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
              labelQuizMode
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {labelQuizMode ? 'Reveal Labels' : 'Label Quiz Mode'}
          </button>
          <button
            type="button"
            onClick={handleSaveCopy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold bg-white text-slate-800 border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save
          </button>
          <button
            type="button"
            onClick={handleCopySvg}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold bg-white text-slate-800 border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied' : 'Copy SVG'}
          </button>
          <button
            type="button"
            onClick={handleExportSvg}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export .svg
          </button>
        </div>
      </div>

      {savedNotice && (
        <div role="status" className="text-sm font-medium text-emerald-700">
          {savedNotice}
        </div>
      )}

      {/* Diagram Picker Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {diagrams.map((diagram) => {
          const isCurrent = diagram.id === activeDiagram.id;
          return (
            <button
              key={diagram.id}
              type="button"
              onClick={() => loadDiagram(diagram)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isCurrent
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              {diagram.title}
            </button>
          );
        })}
      </div>

      {/* Two-Zone Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Interactive SVG Stage */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 bg-slate-50/70">
            <span className="text-xs font-medium text-slate-600">
              {labelQuizMode
                ? 'Quiz Mode: Labels hidden — try naming each numbered part!'
                : `${layers.filter((l) => l.visible).length} of ${layers.length} layers visible`}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))}
                className="p-1.5 rounded-md hover:bg-slate-200 text-slate-700 cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="font-mono text-xs text-slate-600 w-12 text-center tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.15).toFixed(2))))}
                className="p-1.5 rounded-md hover:bg-slate-200 text-slate-700 cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Reset diagram to original"
                onClick={() => {
                  setSvgCode(activeDiagram.originalSvg);
                  setZoom(1);
                  setLabelQuizMode(false);
                }}
                className="ml-1 inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200 rounded-md cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </div>

          <div className="diagram-grid min-h-[380px] sm:min-h-[460px] p-4 sm:p-6 overflow-auto flex items-center justify-center">
            <div
              data-testid="diagram-svg-stage"
              style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
              className="w-full max-w-[780px] transition-transform duration-150 rounded-xl shadow-sm bg-white overflow-hidden [&>svg]:w-full [&>svg]:h-auto [&>svg]:block"
              dangerouslySetInnerHTML={{ __html: displaySvg }}
            />
          </div>
        </div>

        {/* Right Control Deck */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div role="tablist" aria-label="Diagram tools" className="grid grid-cols-4 border-b border-slate-200 bg-slate-50/70">
            {(
              [
                { id: 'layers', label: 'Layers', icon: Layers },
                { id: 'text', label: 'Text', icon: Type },
                { id: 'style', label: 'Style', icon: Palette },
                { id: 'generate', label: 'AI', icon: Sparkles },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={panelTab === id}
                onClick={() => setPanelTab(id)}
                className={`py-3 text-xs font-semibold flex flex-col items-center gap-1 border-b-2 transition-colors cursor-pointer ${
                  panelTab === id
                    ? 'text-blue-600 border-blue-600 bg-white'
                    : 'text-slate-600 border-transparent hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>

          <div className="p-4 sm:p-5 max-h-[520px] overflow-y-auto space-y-4">
            {/* LAYERS TAB */}
            {panelTab === 'layers' && (
              <>
                <div className="space-y-2">
                  {[...layers].reverse().map((layer, revIdx) => {
                    const realIdx = layers.length - 1 - revIdx;
                    const isSelected = layer.id === effectiveSelectedLayerId;
                    return (
                      <div
                        key={layer.id}
                        className={`p-3 rounded-xl border transition-colors ${
                          isSelected ? 'border-blue-500 bg-blue-50/50' : 'border-slate-200 bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedLayerId(layer.id)}
                            className="text-left text-sm font-semibold text-slate-900 truncate flex-1 cursor-pointer"
                          >
                            {layer.name}
                          </button>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              aria-label={`${layer.visible ? 'Hide' : 'Show'} layer ${layer.name}`}
                              onClick={() =>
                                setSvgCode((prev) => toggleDiagramLayerVisibility(prev, layer.id))
                              }
                              className="p-1.5 rounded-md hover:bg-slate-200 text-slate-700 cursor-pointer"
                            >
                              {layer.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4 text-slate-400" />}
                            </button>
                            <button
                              type="button"
                              disabled={realIdx === layers.length - 1}
                              aria-label={`Move layer ${layer.name} forward`}
                              onClick={() =>
                                setSvgCode((prev) => reorderDiagramLayer(prev, layer.id, 'up'))
                              }
                              className="p-1.5 rounded-md hover:bg-slate-200 text-slate-700 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowUp className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              disabled={realIdx === 0}
                              aria-label={`Move layer ${layer.name} backward`}
                              onClick={() =>
                                setSvgCode((prev) => reorderDiagramLayer(prev, layer.id, 'down'))
                              }
                              className="p-1.5 rounded-md hover:bg-slate-200 text-slate-700 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowDown className="w-4 h-4" />
                            </button>
                            {layer.id.startsWith('layer-note-') && (
                              <button
                                type="button"
                                aria-label={`Delete layer ${layer.name}`}
                                onClick={() =>
                                  setSvgCode((prev) => removeDiagramLayer(prev, layer.id))
                                }
                                className="p-1.5 rounded-md hover:bg-rose-100 text-rose-600 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>

                        {isSelected && (
                          <div className="mt-3 pt-2 border-t border-slate-200/70 flex items-center gap-3">
                            <label
                              htmlFor={`opacity-${layer.id}`}
                              className="text-xs text-slate-600 whitespace-nowrap"
                            >
                              Opacity: <span className="font-mono tabular-nums">{Math.round(layer.opacity * 100)}%</span>
                            </label>
                            <input
                              id={`opacity-${layer.id}`}
                              type="range"
                              min={0.1}
                              max={1}
                              step={0.05}
                              value={layer.opacity}
                              onChange={(e) =>
                                setSvgCode((prev) =>
                                  setDiagramLayerOpacity(prev, layer.id, Number(e.target.value))
                                )
                              }
                              className="flex-1 accent-blue-600"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Add Note Layer */}
                <div className="pt-3 border-t border-slate-200 space-y-2">
                  <label htmlFor="new-note-layer" className="block text-xs font-semibold text-slate-700">
                    Add study note layer
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="new-note-layer"
                      type="text"
                      value={newNoteText}
                      onChange={(e) => setNewNoteText(e.target.value)}
                      placeholder="e.g., Remember: occurs in daylight"
                      className="flex-1 min-w-0 px-3 py-2 text-xs rounded-lg border border-slate-300 focus:border-blue-500 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newNoteText.trim()) return;
                        setSvgCode((prev) => addAnnotationLayer(prev, newNoteText.trim()));
                        setNewNoteText('');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shrink-0 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* TEXT TAB */}
            {panelTab === 'text' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-600">
                  Edit any label below to update the diagram live, translate terms, or create study hints.
                </p>
                {textItems.length === 0 ? (
                  <p className="text-xs text-slate-500">No editable text labels found in this SVG.</p>
                ) : (
                  textItems.map((item) => (
                    <div key={`${item.id}-${item.index}`} className="space-y-1">
                      <label
                        htmlFor={`svg-text-${item.index}`}
                        className="block text-xs font-medium text-slate-500"
                      >
                        Label {item.index + 1} (original: {item.originalText})
                      </label>
                      <input
                        id={`svg-text-${item.index}`}
                        type="text"
                        value={item.text}
                        onChange={(e) =>
                          setSvgCode((prev) => updateDiagramText(prev, item.index, e.target.value))
                        }
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-500 outline-none"
                      />
                    </div>
                  ))
                )}
              </div>
            )}

            {/* STYLE TAB */}
            {panelTab === 'style' && (
              <div className="space-y-5">
                <div className="space-y-1.5">
                  <label htmlFor="style-layer-select" className="block text-xs font-semibold text-slate-700">
                    Selected layer
                  </label>
                  <select
                    id="style-layer-select"
                    value={effectiveSelectedLayerId}
                    onChange={(e) => setSelectedLayerId(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:border-blue-500 outline-none"
                  >
                    {layers.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedLayer && (
                  <>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label htmlFor="layer-fill-picker" className="text-xs font-semibold text-slate-700">
                          Fill color
                        </label>
                        <input
                          id="layer-fill-picker"
                          type="color"
                          value={selectedLayer.fillColor}
                          onChange={(e) =>
                            setSvgCode((prev) =>
                              restyleDiagramLayerColors(prev, selectedLayer.id, {
                                fillColor: e.target.value,
                              })
                            )
                          }
                          className="w-8 h-7 rounded cursor-pointer border border-slate-200"
                        />
                      </div>
                      <div className="grid grid-cols-6 gap-2">
                        {COLOR_SWATCHES.map((hex) => (
                          <button
                            key={`fill-${hex}`}
                            type="button"
                            aria-label={`Set fill color to ${hex}`}
                            onClick={() =>
                              setSvgCode((prev) =>
                                restyleDiagramLayerColors(prev, selectedLayer.id, {
                                  fillColor: hex,
                                })
                              )
                            }
                            style={{ backgroundColor: hex }}
                            className="w-full h-7 rounded-md border border-slate-300 hover:scale-105 transition-transform cursor-pointer"
                          />
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label htmlFor="layer-stroke-picker" className="text-xs font-semibold text-slate-700">
                          Outline / line color
                        </label>
                        <input
                          id="layer-stroke-picker"
                          type="color"
                          value={selectedLayer.strokeColor}
                          onChange={(e) =>
                            setSvgCode((prev) =>
                              restyleDiagramLayerColors(prev, selectedLayer.id, {
                                strokeColor: e.target.value,
                              })
                            )
                          }
                          className="w-8 h-7 rounded cursor-pointer border border-slate-200"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label htmlFor="layer-text-picker" className="text-xs font-semibold text-slate-700">
                          Text label color
                        </label>
                        <input
                          id="layer-text-picker"
                          type="color"
                          value={selectedLayer.textColor}
                          onChange={(e) =>
                            setSvgCode((prev) =>
                              restyleDiagramLayerColors(prev, selectedLayer.id, {
                                textColor: e.target.value,
                              })
                            )
                          }
                          className="w-8 h-7 rounded cursor-pointer border border-slate-200"
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* GENERATE TAB */}
            {panelTab === 'generate' && (
              <form onSubmit={handleGenerateDiagram} className="space-y-4">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Ask AI to draw a fresh multi-layer SVG study diagram for any Class 7 topic. Once created, you can toggle layers, edit labels, and export `.svg`.
                </p>

                <div className="space-y-1.5">
                  <label htmlFor="gen-diag-subject" className="block text-xs font-semibold text-slate-700">
                    Subject
                  </label>
                  <select
                    id="gen-diag-subject"
                    value={genSubject}
                    onChange={(e) => setGenSubject(e.target.value as SubjectId)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:border-blue-500 outline-none"
                  >
                    {SUBJECTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="gen-diag-topic" className="block text-xs font-semibold text-slate-700">
                    Diagram topic
                  </label>
                  <input
                    id="gen-diag-topic"
                    type="text"
                    value={genTopic}
                    onChange={(e) => setGenTopic(e.target.value)}
                    placeholder="e.g., Layers of the Earth, Electric Circuit"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-500 outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="gen-diag-labels" className="block text-xs font-semibold text-slate-700">
                    Number of labels: <span className="font-mono tabular-nums">{genLabelCount}</span>
                  </label>
                  <input
                    id="gen-diag-labels"
                    type="range"
                    min={4}
                    max={9}
                    value={genLabelCount}
                    onChange={(e) => setGenLabelCount(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </div>

                {genError && (
                  <div role="alert" className="flex items-start gap-2 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{genError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isGenerating}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 rounded-xl cursor-pointer disabled:cursor-wait"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Drawing layered SVG…
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Generate Layered SVG
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
