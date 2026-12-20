import narration from './flowNarration.json';

let cursor=18;
export const FLOW_CUES=narration.map(line=>{
  const from=cursor;
  const duration=Math.ceil(line.durationSec*30);
  cursor+=duration+10;
  return {...line,from,duration};
});
export const FLOW_FRAMES=cursor+14;
