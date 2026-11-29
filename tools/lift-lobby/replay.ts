import type { SampledInput } from '../../packages/sim-core/src/index';
import type { StepInputs } from '../../packages/platform/src/index';

interface RecordedJob {
  ticks: number;
  // Each seat has consecutive [stick X, stick Y, newly pressed buttons, duration] runs.
  tracks: number[][][];
}

/** Simultaneous controller recordings, including all set-down and idle frames. */
export function* recordedFrames(job:RecordedJob): Generator<StepInputs['frames']> {
  const seats=job.tracks.map(track=>({track,index:0,end:0,axes:[0,0,0,0] as [number,number,number,number],pressed:0}));
  for(let tick=0;tick<job.ticks;tick++) {
    const frames=new Map<string,SampledInput>();
    for(const [i,seat] of seats.entries()) {
      if(tick===seat.end) {
        const run=seat.track[seat.index++];
        if(run?.length!==4)throw Error('Incomplete recorded controller input');
        const [x,y,pressed,length]=run;
        if(x===undefined || y===undefined || pressed===undefined || !length || !Number.isInteger(length) || length<=0)
          throw Error('Invalid recorded controller input');
        seat.axes=[x,y,0,0];
        seat.pressed=pressed;
        seat.end+=length;
      }
      if(seat.axes[0] || seat.axes[1] || seat.pressed)
        frames.set('p'+String(i+1),{axes:seat.axes,pressed:seat.pressed,held:0,released:0,seq:0,age:0});
    }
    yield frames;
  }
}
