const fs = require('fs');
const ts = require('typescript');
const path = require('path');
const Module = require('module');
const resolve = Module._resolveFilename;
Module._resolveFilename = function(request, parent, ...rest) {
  if (request.startsWith('.') && parent) {
    const candidate = path.resolve(path.dirname(parent.filename), request + '.ts');
    if (fs.existsSync(candidate)) return candidate;
  }
  return resolve.call(this, request, parent, ...rest);
};
require.extensions['.ts'] = (module, filename) => {
  const code = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: {module: ts.ModuleKind.CommonJS, esModuleInterop: true}
  }).outputText;
  module._compile(code, filename);
};
const {SCENE_SEQUENCE, VO_SCENES} = require('../src/data/voTimings.ts');
const {SKIT_TIMELINE} = require('../src/data/skitTimings.ts');
const {ACTIVE_LINES} = require('../src/data/recordedAudio.ts');
const events = [];
for (const scene of SCENE_SEQUENCE) {
  if (scene.id === 'S01B') {
    for (const line of SKIT_TIMELINE.lines)
      if (ACTIVE_LINES[line.id]) events.push({frame: scene.from + line.audioFromFrame, file: ACTIVE_LINES[line.id].file});
  } else if (scene.id === 'S08A') {
    for (const [id, offset] of [['s08_webcam', 15], ['s08_upload', 547]])
      if (ACTIVE_LINES[id]) events.push({frame: scene.from + offset, file: ACTIVE_LINES[id].file});
  } else if (VO_SCENES[scene.id] && !['S00','S02'].includes(scene.id)) {
    for (const line of VO_SCENES[scene.id].lines)
      if (ACTIVE_LINES[line.id]) events.push({frame: scene.from + line.audioFromFrame, file: ACTIVE_LINES[line.id].file});
    if (scene.id === 'S08' && ACTIVE_LINES.s08_night)
      events.push({frame: scene.from + scene.durationInFrames - 360 + 12, file: ACTIVE_LINES.s08_night.file});
  }
}
fs.writeFileSync('out/audio-timeline.json', JSON.stringify({scenes: SCENE_SEQUENCE, events}, null, 2));
