// Original sixteen-bar cues. Motifs are scale degrees (negative = a rest).
// Harmony is voiced rootless above the bass so the moving crew's impacts retain space.
export type Lead = 'felt' | 'mallet' | 'guitar' | 'vibes' | 'reed';
export type Voice = Lead | 'bass' | 'keys' | 'kick' | 'rim' | 'shaker';
interface Track {
  title:string; bpm:number; tonic:number; lead:Lead;
  chords:readonly number[]; motif:readonly number[]; onsets:readonly number[];
  bass:readonly number[]; kick:readonly number[]; rim:readonly number[]; swing:number;
}
const tracks:readonly Track[]=[
  {title:'Keys in the Bowl',bpm:106,tonic:50,lead:'felt',chords:[0,5,3,4],motif:[4,2,1,2,5,4,2,0],onsets:[.5,1.25,2.5,3.5],bass:[0,1.75,3],kick:[0,2.5],rim:[1,3],swing:.06},
  {title:'Kopi on the Five-Foot Way',bpm:104,tonic:48,lead:'guitar',chords:[3,0,1,4],motif:[2,4,5,2,1,0,2,3],onsets:[0,.75,1.75,3],bass:[0,1.5,2.75],kick:[0,2],rim:[1.5,3],swing:.045},
  {title:'Postmark Shuffle',bpm:115,tonic:53,lead:'mallet',chords:[1,4,0,5],motif:[0,2,4,1,4,5,2,1],onsets:[.25,1,2.25,3],bass:[0,1.5,3.25],kick:[0,2.75],rim:[1,3],swing:.07},
  {title:'Market Canopy',bpm:119,tonic:46,lead:'mallet',chords:[0,3,5,4],motif:[4,5,7,4,2,0,1,2],onsets:[.5,1.5,2,3.25],bass:[0,1.25,2.5],kick:[0,1.75,3.25],rim:[1,3],swing:.04},
  {title:'Carbon Copy',bpm:110,tonic:52,lead:'felt',chords:[5,1,3,4],motif:[2,1,4,2,1,-1,0,4],onsets:[0,1.5,2.25,3.5],bass:[0,1.75,2.5],kick:[0,2],rim:[1,3.5],swing:.02},
  {title:'Orchid Linen',bpm:90,tonic:51,lead:'vibes',chords:[3,2,1,0],motif:[7,5,4,2,4,2,0,-1],onsets:[0,1.5,2.5,3.5],bass:[0,2.5],kick:[0],rim:[2,3.75],swing:.07},
  {title:'Under the Awning',bpm:96,tonic:50,lead:'guitar',chords:[5,3,1,4],motif:[0,2,1,-1,2,4,3,1],onsets:[.5,1.75,2.75,3.5],bass:[0,2.25],kick:[0,2.75],rim:[1.5,3],swing:.09},
  {title:'Curtain Call',bpm:122,tonic:48,lead:'reed',chords:[1,4,2,5],motif:[0,4,3,2,7,5,4,2],onsets:[0,.75,2,3.25],bass:[0,1.5,2.75],kick:[0,2,3.5],rim:[1,3],swing:.065},
  {title:'Crockery Run',bpm:114,tonic:53,lead:'vibes',chords:[0,2,3,4],motif:[2,4,1,0,5,4,2,4],onsets:[.5,1.25,2,3.5],bass:[0,.75,2.5],kick:[0,2.5],rim:[1,2.75],swing:.05},
  {title:'The Welcome Mat',bpm:94,tonic:49,lead:'felt',chords:[0,5,1,3],motif:[2,-1,4,2,1,0,2,-1],onsets:[.5,1.5,2.25,3.25],bass:[0,2.75],kick:[0,2.5],rim:[1,3],swing:.07},
];
export const scoreBeats=64;
export const liftStageMusic=tracks.map(({title,bpm})=>({title,bpm}));
const scale=[0,2,4,5,7,9,11] as const;
function degreeToMidi(degree:number) {return 12*Math.floor(degree/7)+(scale[degree%7]??0);}
export const pitch=(key:number)=>440*2**((key-69)/12);
export interface Note {voice:Voice; at:number; frequency:number; length:number; volume:number}
function compose(track:Track) {
  const beats:Note[][]=Array.from({length:scoreBeats},()=>[]);
  const second=60/track.bpm;
  for(let bar=0;bar<16;bar++){
    const chord=track.chords[(bar>>1)%4]??0;
    const put=(at:number,voice:Voice,key:number,duration:number,volume:number)=>{
      const shuffle=at%1===.5?track.swing:0;
      beats[bar*4+Math.floor(at)]?.push({voice,at:(at%1+shuffle)*second,frequency:pitch(key),length:duration*second,volume});
    };
    for(const at of track.kick) put(at,'kick',36,.35,.28);
    for(const at of track.rim) put(at,'rim',61,.19,at===3?.105:.08);
    for(const at of [.5,1.5,2.5,3.5]) if(bar%4!==3 || at<2)
      put(at,'shaker',78,.17,at===2.5?.067:.045);
    for(const [i,at] of track.bass.entries()){
      const interval=i===0?0:i===2?2:4;
      put(at,'bass',track.tonic-12+degreeToMidi(chord+interval),i===0?.91:.63,i===0?.25:.19);
    }
    // Stagger the inner voices of a ninth chord as a player would roll a hand.
    for(const at of (bar%2===0?[.25,2.75]:[1,3.25])){
      for(const [i,d] of [2,4,6,8].entries())
        put(at+i*.019,'keys',track.tonic+degreeToMidi(chord+d),at<2?1.45:.76,.068-i*.006);
    }
    // First phrase calls, second responds; the bridge leaves two bars for rhythm alone.
    if(bar===8 || bar===9) continue;
    for(const [i,at] of track.onsets.entries()){
      const d=track.motif[(i+4*(bar%2)+(bar>=10?2:0))%8]??-1;
      if(d<0 || (bar%4===3 && i>1)) continue;
      put(at,track.lead,track.tonic+12+degreeToMidi(d+(bar>=10?2:0)),i===0?.88:.53,i===0?.18:.145);
    }
    if(bar%4===3) put(2.5,track.lead,track.tonic+12+degreeToMidi(bar===15?0:chord+2),1.36,.14);
  }
  return beats;
}
export const scores=tracks.map(compose);
