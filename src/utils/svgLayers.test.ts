import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeSvg,
  extractDiagramLayers,
  toggleDiagramLayerVisibility,
  reorderDiagramLayer,
  restyleDiagramLayerColors,
  extractDiagramTexts,
  updateDiagramText,
  buildMaskedQuizSvg,
  addAnnotationLayer,
  removeDiagramLayer,
} from './svgLayers';

const sampleSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
  <g id="layer-backdrop" data-layer-name="Background">
    <rect x="0" y="0" width="800" height="500" fill="#F8FAFC" />
    <text x="40" y="40" fill="#0F172A">Cell Diagram</text>
  </g>
  <g id="layer-body" data-layer-name="Cell Body">
    <circle cx="400" cy="250" r="90" fill="#BBF7D0" stroke="#15803D" stroke-width="4" />
  </g>
  <g id="layer-labels" data-layer-name="Labels">
    <text x="520" y="250" fill="#0F172A">Nucleus</text>
    <text x="520" y="290" fill="#0F172A">Chloroplast</text>
  </g>
</svg>`;

test('sanitizeSvg strips scripts, foreignObject, and inline event handlers', () => {
  const dirty = `<svg viewBox="0 0 100 100"><script>alert(1)</script><foreignObject><div>bad</div></foreignObject><rect onclick="evil()" width="10" height="10" fill="red"/></svg>`;
  const clean = sanitizeSvg(dirty);
  assert.equal(clean.includes('<script'), false);
  assert.equal(clean.includes('<foreignObject'), false);
  assert.equal(clean.includes('onclick'), false);
  assert.equal(clean.includes('<rect'), true);
});

test('extractDiagramLayers reads id, name, and visibility', () => {
  const layers = extractDiagramLayers(sampleSvg);
  assert.equal(layers.length, 3);
  assert.deepEqual(
    layers.map((l) => l.name),
    ['Background', 'Cell Body', 'Labels']
  );
  assert.equal(layers[1].visible, true);
});

test('toggleDiagramLayerVisibility hides and restores a layer', () => {
  const hidden = toggleDiagramLayerVisibility(sampleSvg, 'layer-body');
  const layersAfterHide = extractDiagramLayers(hidden);
  assert.equal(layersAfterHide.find((l) => l.id === 'layer-body')?.visible, false);

  const restored = toggleDiagramLayerVisibility(hidden, 'layer-body');
  const layersAfterRestore = extractDiagramLayers(restored);
  assert.equal(layersAfterRestore.find((l) => l.id === 'layer-body')?.visible, true);
});

test('reorderDiagramLayer moves a layer up and down in DOM stack order', () => {
  const movedUp = reorderDiagramLayer(sampleSvg, 'layer-body', 'up');
  assert.deepEqual(
    extractDiagramLayers(movedUp).map((l) => l.id),
    ['layer-backdrop', 'layer-labels', 'layer-body']
  );

  const movedBack = reorderDiagramLayer(movedUp, 'layer-body', 'down');
  assert.deepEqual(
    extractDiagramLayers(movedBack).map((l) => l.id),
    ['layer-backdrop', 'layer-body', 'layer-labels']
  );
});

test('restyleDiagramLayerColors updates fill and stroke colors inside targeted layer only', () => {
  const restyled = restyleDiagramLayerColors(sampleSvg, 'layer-body', {
    fillColor: '#BFDBFE',
    strokeColor: '#1D4ED8',
  });
  const layers = extractDiagramLayers(restyled);
  assert.equal(layers.find((l) => l.id === 'layer-body')?.fillColor, '#BFDBFE');
  assert.equal(layers.find((l) => l.id === 'layer-body')?.strokeColor, '#1D4ED8');
  assert.equal(layers.find((l) => l.id === 'layer-backdrop')?.fillColor, '#F8FAFC');
});

test('extractDiagramTexts and updateDiagramText support live label editing', () => {
  const texts = extractDiagramTexts(sampleSvg);
  assert.equal(texts.length, 3);
  assert.equal(texts[1].text, 'Nucleus');

  const updated = updateDiagramText(sampleSvg, 1, 'Control Center');
  const nextTexts = extractDiagramTexts(updated);
  assert.equal(nextTexts[1].text, 'Control Center');
  assert.equal(nextTexts[1].originalText, 'Nucleus');
});

test('buildMaskedQuizSvg hides label text behind numbered blanks while preserving title', () => {
  const masked = buildMaskedQuizSvg(sampleSvg);
  assert.equal(masked.includes('Cell Diagram'), true);
  assert.equal(masked.includes('Nucleus'), false);
  assert.equal(masked.includes('[1] ____'), true);
  assert.equal(masked.includes('[2] ____'), true);
});

test('addAnnotationLayer and removeDiagramLayer work cleanly', () => {
  const withNote = addAnnotationLayer(sampleSvg, 'Remember chlorophyll!');
  const layers = extractDiagramLayers(withNote);
  assert.equal(layers.length, 4);
  const noteLayer = layers[3];
  assert.ok(noteLayer.id.startsWith('layer-note-'));

  const removed = removeDiagramLayer(withNote, noteLayer.id);
  assert.equal(extractDiagramLayers(removed).length, 3);
});

test('extractDiagramLayers decodes XML entities and toggle does not double-escape', () => {
  const svgWithAmp = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <g id="layer-a" data-layer-name="Cell Wall &amp; Membrane">
      <rect width="10" height="10" fill="#fff" />
    </g>
  </svg>`;
  assert.equal(extractDiagramLayers(svgWithAmp)[0].name, 'Cell Wall & Membrane');
  const toggled = toggleDiagramLayerVisibility(svgWithAmp, 'layer-a');
  assert.equal(toggled.includes('&amp;amp;'), false);
  assert.equal(extractDiagramLayers(toggled)[0].name, 'Cell Wall & Membrane');
});
