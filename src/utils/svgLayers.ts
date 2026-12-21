import DOMPurify from 'dompurify';
import type { DiagramLayerItem, DiagramTextItem } from '../types';

/**
 * Sanitizes untrusted SVG strings before mounting into the DOM.
 * Uses DOMPurify in browser environments and a strict fallback tag/attribute stripper
 * when executed in Node unit tests without a DOM window.
 */
export function sanitizeSvg(rawSvg: string): string {
  if (!rawSvg || typeof rawSvg !== 'string') return '';

  const preCleaned = rawSvg
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript\s*:/gi, '');

  if (typeof window !== 'undefined' && typeof DOMPurify?.sanitize === 'function') {
    return DOMPurify.sanitize(preCleaned, {
      USE_PROFILES: { svg: true },
      ADD_ATTR: ['data-layer-name', 'data-label-index', 'data-original-text', 'viewBox', 'preserveAspectRatio'],
    });
  }

  return preCleaned;
}

function humanizeLayerId(id: string): string {
  return id
    .replace(/^layer[-_]?/i, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim() || 'Layer';
}

function unescapeXmlText(text: string): string {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

function escapeXmlText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function getAttr(tag: string, attrName: string): string | null {
  const regex = new RegExp(`\\b${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i');
  const match = tag.match(regex);
  if (!match) return null;
  return unescapeXmlText(match[1] ?? match[2] ?? '');
}

function setAttr(openTag: string, attrName: string, value: string): string {
  const escaped = escapeXmlText(value).replace(/"/g, '&quot;');
  const regex = new RegExp(`(\\b${attrName}\\s*=\\s*)(?:"[^"]*"|'[^']*')`, 'i');
  if (regex.test(openTag)) {
    return openTag.replace(regex, `$1"${escaped}"`);
  }
  const insertAt = openTag.endsWith('/>') ? openTag.length - 2 : openTag.length - 1;
  return `${openTag.slice(0, insertAt)} ${attrName}="${escaped}"${openTag.slice(insertAt)}`;
}

interface ParsedSvgStructure {
  svgOpenTag: string;
  svgCloseTag: string;
  preamble: string;
  layers: Array<{
    id: string;
    name: string;
    openTag: string;
    inner: string;
  }>;
  epilogue: string;
}

/**
 * Parses top-level <g> layers using a balanced tag depth scanner so nested <g> groups
 * inside a layer stay intact inside their parent layer.
 */
function parseTopLevelLayers(svg: string): ParsedSvgStructure | null {
  const openMatch = svg.match(/<svg\b[^>]*>/i);
  const closeIdx = svg.toLowerCase().lastIndexOf('</svg>');
  if (!openMatch || openMatch.index === undefined || closeIdx === -1) return null;

  const svgOpenTag = openMatch[0];
  const bodyStart = openMatch.index + svgOpenTag.length;
  const body = svg.slice(bodyStart, closeIdx);
  const svgCloseTag = svg.slice(closeIdx);

  const layers: ParsedSvgStructure['layers'] = [];
  let preamble = '';
  let epilogue = '';
  let cursor = 0;
  let foundAnyLayer = false;

  while (cursor < body.length) {
    const nextOpen = body.slice(cursor).search(/<g\b/i);
    if (nextOpen === -1) {
      if (!foundAnyLayer) {
        preamble += body.slice(cursor);
      } else {
        epilogue += body.slice(cursor);
      }
      break;
    }

    const startIdx = cursor + nextOpen;
    if (!foundAnyLayer) {
      preamble += body.slice(cursor, startIdx);
    } else if (startIdx > cursor) {
      epilogue += body.slice(cursor, startIdx);
    }

    const tagEnd = body.indexOf('>', startIdx);
    if (tagEnd === -1) break;
    const openTag = body.slice(startIdx, tagEnd + 1);
    const selfClosing = openTag.endsWith('/>');

    if (selfClosing) {
      const id = getAttr(openTag, 'id') || `layer-${layers.length + 1}`;
      const name = getAttr(openTag, 'data-layer-name') || humanizeLayerId(id);
      layers.push({ id, name, openTag: setAttr(openTag, 'id', id), inner: '' });
      cursor = tagEnd + 1;
      foundAnyLayer = true;
      continue;
    }

    let depth = 1;
    let scan = tagEnd + 1;
    let closeStart = -1;
    let closeEnd = -1;

    while (scan < body.length && depth > 0) {
      const rest = body.slice(scan);
      const openRel = rest.search(/<g\b/i);
      const closeRel = rest.search(/<\/g\s*>/i);

      if (closeRel === -1) break;

      if (openRel !== -1 && openRel < closeRel) {
        const nestedTagStart = scan + openRel;
        const nestedTagEnd = body.indexOf('>', nestedTagStart);
        if (nestedTagEnd === -1) break;
        const nestedTag = body.slice(nestedTagStart, nestedTagEnd + 1);
        if (!nestedTag.endsWith('/>')) {
          depth += 1;
        }
        scan = nestedTagEnd + 1;
      } else {
        depth -= 1;
        const matchEnd = body.indexOf('>', scan + closeRel);
        if (depth === 0) {
          closeStart = scan + closeRel;
          closeEnd = matchEnd + 1;
        }
        scan = matchEnd + 1;
      }
    }

    if (closeStart === -1) break;

    const inner = body.slice(tagEnd + 1, closeStart);
    const id = getAttr(openTag, 'id') || `layer-${layers.length + 1}`;
    const name = getAttr(openTag, 'data-layer-name') || humanizeLayerId(id);
    const normalizedOpenTag = setAttr(setAttr(openTag, 'id', id), 'data-layer-name', name);

    layers.push({ id, name, openTag: normalizedOpenTag, inner });
    cursor = closeEnd;
    foundAnyLayer = true;
  }

  return { svgOpenTag, svgCloseTag, preamble, layers, epilogue };
}

function serializeStructure(parsed: ParsedSvgStructure): string {
  const layerXml = parsed.layers
    .map((layer) => `${layer.openTag}${layer.inner}</g>`)
    .join('\n  ');
  return `${parsed.svgOpenTag}${parsed.preamble}\n  ${layerXml}\n${parsed.epilogue}${parsed.svgCloseTag}`;
}

export function extractDiagramLayers(svg: string): DiagramLayerItem[] {
  const parsed = parseTopLevelLayers(svg);
  if (!parsed) return [];

  return parsed.layers.map((layer) => {
    const display = getAttr(layer.openTag, 'display');
    const style = getAttr(layer.openTag, 'style') || '';
    const hiddenByStyle = /display\s*:\s*none/i.test(style);
    const opacityAttr = getAttr(layer.openTag, 'opacity');
    const opacity = opacityAttr !== null && !Number.isNaN(Number(opacityAttr)) ? Number(opacityAttr) : 1;

    const fillMatch = layer.inner.match(/\bfill="(#[0-9a-fA-F]{3,8})"/i);
    const strokeMatch = layer.inner.match(/\bstroke="(#[0-9a-fA-F]{3,8})"/i);
    const textTag = layer.inner.match(/<text\b[^>]*>/i)?.[0] ?? '';
    const textFillMatch = textTag.match(/\bfill="(#[0-9a-fA-F]{3,8})"/i);

    return {
      id: layer.id,
      name: layer.name,
      visible: display !== 'none' && !hiddenByStyle,
      fillColor: fillMatch?.[1] ?? '#2563EB',
      strokeColor: strokeMatch?.[1] ?? '#0F172A',
      textColor: textFillMatch?.[1] ?? '#0F172A',
      opacity,
    };
  });
}

export function toggleDiagramLayerVisibility(svg: string, layerId: string): string {
  const parsed = parseTopLevelLayers(svg);
  if (!parsed) return svg;

  parsed.layers = parsed.layers.map((layer) => {
    if (layer.id !== layerId) return layer;
    const currentlyHidden = getAttr(layer.openTag, 'display') === 'none';
    const nextOpenTag = setAttr(layer.openTag, 'display', currentlyHidden ? 'inline' : 'none');
    return { ...layer, openTag: nextOpenTag };
  });

  return serializeStructure(parsed);
}

export function reorderDiagramLayer(
  svg: string,
  layerId: string,
  direction: 'up' | 'down'
): string {
  const parsed = parseTopLevelLayers(svg);
  if (!parsed) return svg;

  const idx = parsed.layers.findIndex((l) => l.id === layerId);
  if (idx === -1) return svg;

  // "up" moves layer later in SVG DOM (rendered visually on top); "down" moves earlier (behind).
  const targetIdx = direction === 'up' ? idx + 1 : idx - 1;
  if (targetIdx < 0 || targetIdx >= parsed.layers.length) return svg;

  const next = [...parsed.layers];
  const [moved] = next.splice(idx, 1);
  next.splice(targetIdx, 0, moved);
  parsed.layers = next;

  return serializeStructure(parsed);
}

export function setDiagramLayerOpacity(svg: string, layerId: string, opacity: number): string {
  const parsed = parseTopLevelLayers(svg);
  if (!parsed) return svg;
  const clamped = Math.max(0.1, Math.min(1, Number(opacity.toFixed(2))));

  parsed.layers = parsed.layers.map((layer) => {
    if (layer.id !== layerId) return layer;
    return { ...layer, openTag: setAttr(layer.openTag, 'opacity', String(clamped)) };
  });

  return serializeStructure(parsed);
}

export function restyleDiagramLayerColors(
  svg: string,
  layerId: string,
  updates: { fillColor?: string; strokeColor?: string; textColor?: string }
): string {
  const parsed = parseTopLevelLayers(svg);
  if (!parsed) return svg;

  parsed.layers = parsed.layers.map((layer) => {
    if (layer.id !== layerId) return layer;
    let nextInner = layer.inner;

    if (updates.fillColor) {
      nextInner = nextInner.replace(
        /<(rect|circle|ellipse|polygon|path)\b([^>]*?)>/gi,
        (fullMatch, tagName: string, attrs: string) => {
          if (/\bfill="none"/i.test(attrs) || /\bfill="url\(/i.test(attrs)) return fullMatch;
          if (/\bfill="[^"]*"/i.test(attrs)) {
            return `<${tagName}${attrs.replace(/\bfill="[^"]*"/i, `fill="${updates.fillColor}"`)}>`;
          }
          return `<${tagName}${attrs} fill="${updates.fillColor}">`;
        }
      );
    }

    if (updates.strokeColor) {
      nextInner = nextInner.replace(
        /<(rect|circle|ellipse|polygon|path|line|polyline)\b([^>]*?)>/gi,
        (fullMatch, tagName: string, attrs: string) => {
          if (/\bstroke="none"/i.test(attrs)) return fullMatch;
          if (/\bstroke="[^"]*"/i.test(attrs)) {
            return `<${tagName}${attrs.replace(/\bstroke="[^"]*"/i, `stroke="${updates.strokeColor}"`)}>`;
          }
          return fullMatch;
        }
      );
    }

    if (updates.textColor) {
      nextInner = nextInner.replace(/<text\b([^>]*?)>/gi, (_fullMatch, attrs: string) => {
        if (/\bfill="[^"]*"/i.test(attrs)) {
          return `<text${attrs.replace(/\bfill="[^"]*"/i, `fill="${updates.textColor}"`)}>`;
        }
        return `<text${attrs} fill="${updates.textColor}">`;
      });
    }

    return { ...layer, inner: nextInner };
  });

  return serializeStructure(parsed);
}

export function extractDiagramTexts(svg: string): DiagramTextItem[] {
  const parsed = parseTopLevelLayers(svg);
  if (!parsed) return [];

  const items: DiagramTextItem[] = [];
  let globalIdx = 0;

  for (const layer of parsed.layers) {
    const textRegex = /<text\b([^>]*)>([\s\S]*?)<\/text>/gi;
    let match: RegExpExecArray | null;
    while ((match = textRegex.exec(layer.inner)) !== null) {
      const attrs = match[1];
      const rawContent = match[2].replace(/<[^>]+>/g, '');
      const cleanText = unescapeXmlText(rawContent).trim();
      if (!cleanText) continue;

      const id = getAttr(`<text ${attrs}>`, 'id') || `${layer.id}-text-${globalIdx}`;
      const original = getAttr(`<text ${attrs}>`, 'data-original-text') || cleanText;
      const x = getAttr(`<text ${attrs}>`, 'x') || '0';
      const y = getAttr(`<text ${attrs}>`, 'y') || '0';

      items.push({
        index: globalIdx,
        id,
        layerId: layer.id,
        text: cleanText,
        originalText: unescapeXmlText(original),
        x,
        y,
      });
      globalIdx += 1;
    }
  }

  return items;
}

export function updateDiagramText(svg: string, targetIndex: number, newText: string): string {
  const parsed = parseTopLevelLayers(svg);
  if (!parsed) return svg;

  let currentIdx = 0;
  parsed.layers = parsed.layers.map((layer) => {
    const nextInner = layer.inner.replace(
      /<text\b([^>]*)>([\s\S]*?)<\/text>/gi,
      (fullMatch, attrs: string, innerContent: string) => {
        const cleanText = unescapeXmlText(innerContent.replace(/<[^>]+>/g, '')).trim();
        if (!cleanText) return fullMatch;

        const isTarget = currentIdx === targetIndex;
        currentIdx += 1;
        if (!isTarget) return fullMatch;

        const safeOriginal = getAttr(`<text ${attrs}>`, 'data-original-text') ?? cleanText;
        const nextAttrs = setAttr(`<text ${attrs}>`, 'data-original-text', safeOriginal)
          .replace(/^<text\s*/i, '')
          .replace(/>$/, '');
        return `<text ${nextAttrs}>${escapeXmlText(newText || ' ')}</text>`;
      }
    );
    return { ...layer, inner: nextInner };
  });

  return serializeStructure(parsed);
}

/**
 * Replaces visible text labels with numbered blanks (1, 2, 3...) for self-testing Label Quiz mode.
 */
export function buildMaskedQuizSvg(svg: string): string {
  const parsed = parseTopLevelLayers(svg);
  if (!parsed) return svg;

  let labelNum = 0;
  parsed.layers = parsed.layers.map((layer) => {
    if (layer.id.toLowerCase().includes('backdrop') || layer.id.toLowerCase().includes('title')) {
      return layer;
    }
    const nextInner = layer.inner.replace(
      /<text\b([^>]*)>([\s\S]*?)<\/text>/gi,
      (fullMatch, attrs: string, innerContent: string) => {
        const clean = unescapeXmlText(innerContent.replace(/<[^>]+>/g, '')).trim();
        if (!clean) return fullMatch;
        labelNum += 1;
        const nextAttrs = attrs.replace(/\bfill="[^"]*"/i, 'fill="#1D4ED8"');
        return `<text ${nextAttrs}>[${labelNum}] ____</text>`;
      }
    );
    return { ...layer, inner: nextInner };
  });

  return serializeStructure(parsed);
}

export function addAnnotationLayer(svg: string, noteText: string, color = '#2563EB'): string {
  const parsed = parseTopLevelLayers(svg);
  if (!parsed) return svg;

  const customCount = parsed.layers.filter((l) => l.id.startsWith('layer-note-')).length;
  const id = `layer-note-${Date.now().toString(36)}`;
  const name = `Note: ${noteText.slice(0, 18)}${noteText.length > 18 ? '…' : ''}`;
  const yPos = 450 - (customCount % 4) * 38;
  const escaped = escapeXmlText(noteText.trim() || 'Study note');

  parsed.layers.push({
    id,
    name,
    openTag: `<g id="${id}" data-layer-name="${name.replace(/"/g, '&quot;')}">`,
    inner: `<rect x="44" y="${yPos - 22}" width="${Math.min(700, Math.max(180, escaped.length * 8 + 36))}" height="32" rx="8" fill="#EFF6FF" stroke="${color}" stroke-width="1.5" /><text x="60" y="${yPos - 1}" font-family="DM Sans, sans-serif" font-size="13" font-weight="600" fill="${color}">${escaped}</text>`,
  });

  return serializeStructure(parsed);
}

export function removeDiagramLayer(svg: string, layerId: string): string {
  const parsed = parseTopLevelLayers(svg);
  if (!parsed || parsed.layers.length <= 1) return svg;
  parsed.layers = parsed.layers.filter((l) => l.id !== layerId);
  return serializeStructure(parsed);
}
