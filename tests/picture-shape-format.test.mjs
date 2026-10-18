import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ResizableImageExtension,
  computeImageFilterStyle,
} from '../apps/desktop/src/extensions/ResizableImageExtension.ts';
import {
  ShapeExtension,
  renderShapeSvg,
  angleToSvgCoords,
} from '../apps/desktop/src/extensions/ShapeExtension.ts';
import {
  invokeComputeShapeGraphics,
  invokeComputeImageFilters,
} from '../apps/desktop/src/commands/engineBridge.ts';

test('ResizableImageExtension defines inline atom node with full formatting attributes', () => {
  assert.equal(ResizableImageExtension.name, 'image');
  assert.equal(ResizableImageExtension.type, 'node');

  const config = ResizableImageExtension.config;
  assert.equal(config.group, 'inline');
  assert.equal(config.inline, true);
  assert.equal(config.atom, true);
  assert.equal(config.selectable, true);
  assert.equal(config.draggable, true);

  const attrs = config.addAttributes?.call?.(ResizableImageExtension) || {};
  assert.ok('src' in attrs);
  assert.ok('width' in attrs);
  assert.ok('height' in attrs);
  assert.ok('wrap' in attrs);
  assert.ok('borderWidth' in attrs);
  assert.ok('borderColor' in attrs);
  assert.ok('borderStyle' in attrs);
  assert.ok('borderRadius' in attrs);
  assert.ok('shadow' in attrs);
  assert.ok('brightness' in attrs);
  assert.ok('contrast' in attrs);
  assert.ok('grayscale' in attrs);
  assert.ok('sepia' in attrs);
  assert.ok('blur' in attrs);
  assert.ok('opacity' in attrs);

  assert.equal(attrs.wrap.default, 'square');
  assert.equal(attrs.width.default, 260);
  assert.equal(attrs.height.default, 180);
});

test('computeImageFilterStyle generates CSS filter string accurately', () => {
  const defaultFilters = computeImageFilterStyle({});
  assert.equal(defaultFilters, 'none');

  const sepiaVivid = computeImageFilterStyle({
    brightness: 110,
    contrast: 125,
    grayscale: 0,
    sepia: 75,
    blur: 1.5,
    opacity: 90,
  });
  assert.match(sepiaVivid, /brightness\(110%\)/);
  assert.match(sepiaVivid, /contrast\(125%\)/);
  assert.match(sepiaVivid, /sepia\(75%\)/);
  assert.match(sepiaVivid, /blur\(1\.5px\)/);
  assert.match(sepiaVivid, /opacity\(90%\)/);
});

test('ShapeExtension supports solid, gradient, and picture fill rendering', () => {
  // 1. Solid fill
  const solidSvg = renderShapeSvg({
    shapeType: 'rectangle',
    fillType: 'solid',
    fill: '#ff5500',
    stroke: '#000000',
    strokeWidth: 2,
  });
  assert.match(solidSvg, /<rect /);
  assert.match(solidSvg, /fill="#ff5500"/);

  // 2. Linear Gradient fill
  const gradSvg = renderShapeSvg({
    shapeType: 'oval',
    fillType: 'gradient',
    gradientType: 'linear',
    gradientAngle: 45,
    gradientStop1: '#3b82f6',
    gradientStop2: '#1d4ed8',
    stroke: '#185abd',
    strokeWidth: 1.5,
  }, 'oval-grad');
  assert.match(gradSvg, /<defs>/);
  assert.match(gradSvg, /<linearGradient id="grad-oval-grad"/);
  assert.match(gradSvg, /stop-color="#3b82f6"/);
  assert.match(gradSvg, /stop-color="#1d4ed8"/);
  assert.match(gradSvg, /fill="url\(#grad-oval-grad\)"/);

  // 3. Picture as Shape Fill
  const picSvg = renderShapeSvg({
    shapeType: 'rounded-rectangle',
    fillType: 'picture',
    imageFillUrl: 'data:image/png;base64,sample-img-data',
    stroke: '#5c2d91',
    strokeWidth: 3,
    strokeStyle: 'dashed',
    shadow: true,
  }, 'pic-rect');
  assert.match(picSvg, /<defs>/);
  assert.match(picSvg, /<pattern id="pat-pic-rect"/);
  assert.match(picSvg, /href="data:image\/png;base64,sample-img-data"/);
  assert.match(picSvg, /fill="url\(#pat-pic-rect\)"/);
  assert.match(picSvg, /stroke-dasharray=/);
  assert.match(picSvg, /<filter id="shadow-pic-rect"/);
});

test('engineBridge computeShapeGraphics and computeImageFilters handle gradients, patterns, and filters', async () => {
  const shapeRes = await invokeComputeShapeGraphics({
    shape_id: 'sample_shape',
    fill_type: 'gradient',
    gradient: {
      gradient_type: 'linear',
      angle_deg: 90,
      stops: [
        { offset: 0, color: '#f59e0b' },
        { offset: 1, color: '#b45309' },
      ],
    },
    stroke_color: '#000000',
    stroke_width: 2,
    stroke_style: 'dotted',
    shadow: true,
    opacity: 85,
  });

  assert.equal(shapeRes.fill_attribute, 'url(#grad-sample_shape)');
  assert.match(shapeRes.svg_defs, /<linearGradient id="grad-sample_shape"/);
  assert.match(shapeRes.css_fill, /linear-gradient\(90deg/);
  assert.notEqual(shapeRes.stroke_dasharray, 'none');
  assert.match(shapeRes.filter_style, /drop-shadow/);
  assert.match(shapeRes.filter_style, /opacity\(0\.85\)/);

  const filterCss = await invokeComputeImageFilters({
    brightness: 130,
    contrast: 110,
    grayscale: 40,
    sepia: 20,
    blur_px: 1.2,
    opacity: 95,
  });
  assert.match(filterCss, /brightness\(130%\)/);
  assert.match(filterCss, /contrast\(110%\)/);
  assert.match(filterCss, /grayscale\(40%\)/);
  assert.match(filterCss, /sepia\(20%\)/);
  assert.match(filterCss, /blur\(1\.2px\)/);
  assert.match(filterCss, /opacity\(95%\)/);
});

test('angleToSvgCoords calculates percentages in [0, 100]', () => {
  const [x1, y1, x2, y2] = angleToSvgCoords(90);
  assert.equal(x1, 0);
  assert.equal(x2, 100);
  assert.equal(y1, 50);
  assert.equal(y2, 50);

  const [vx1, vy1, vx2, vy2] = angleToSvgCoords(180);
  assert.equal(vx1, 50);
  assert.equal(vx2, 50);
  assert.equal(vy1, 0);
  assert.equal(vy2, 100);
});

test('renderShapeSvg fastWireframe renders shape-only outline skipping heavy pattern defs', () => {
  const wireframeSvg = renderShapeSvg(
    {
      shapeType: 'rounded-rectangle',
      fillType: 'picture',
      imageFillUrl: 'data:image/png;base64,massive_base64_photo_string',
      stroke: '#185abd',
      strokeWidth: 2,
    },
    'wf-test',
    { fastWireframe: true }
  );

  // Fast wireframe must NOT contain pattern, image href, or defs
  assert.equal(wireframeSvg.includes('<pattern'), false);
  assert.equal(wireframeSvg.includes('massive_base64_photo_string'), false);
  assert.equal(wireframeSvg.includes('<defs>'), false);
  // It renders fast geometry with lightweight tint and wireframe stroke
  assert.match(wireframeSvg, /<rect /);
  assert.match(wireframeSvg, /fill="rgba\(24, 90, 189, 0\.08\)"/);
  assert.match(wireframeSvg, /stroke-dasharray="4,3"/);
});

test('invokeComputeShapeGraphics fast_wireframe returns fast blueprint geometry', async () => {
  const res = await invokeComputeShapeGraphics({
    shape_id: 'test_fast',
    fill_type: 'picture',
    image_url: 'data:image/png;base64,large_img',
    stroke_color: '#185abd',
    stroke_width: 2,
    stroke_style: 'solid',
    shadow: true,
    opacity: 100,
    fast_wireframe: true,
  });

  assert.equal(res.svg_defs, '');
  assert.equal(res.fill_attribute, 'rgba(24, 90, 189, 0.08)');
  assert.equal(res.stroke_dasharray, '4,3');
  assert.equal(res.filter_style, '');
});
