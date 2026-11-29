// One stroke per portion of station work. The blade rises slowly, cuts quickly,
// rests on the board and rebounds. Distances are in kitchen tiles.
export function chopStroke(progress,total,reduced){
    const phase=reduced?.14:(8*progress/Math.max(1,total))%1;
    const knots=[[0,.02],[.16,.05],[.48,.92],[.57,1],[.73,0],[.83,0],[.92,.10],[1,.02]];
    const i=knots.findIndex(([time])=>time>phase);
    const [a,low]=knots[i-1],[b,high]=knots[i];
    const t=(phase-a)/(b-a);
    return low+(high-low)*t*t*(3-2*t);
}

export function boardPosition(cook,station,width){
    const x=station.tile%width+.5,z=Math.floor(station.tile/width)+.5;
    const distance=Math.hypot(x-cook.x,z-cook.y)||1;
    const dx=(x-cook.x)/distance,dz=(z-cook.y)/distance;
    return {x:x-.21*dx,z:z-.21*dz,dx,dz};
}
