// Shared verbatim entry source for the browser test and its Node-only bundle guard.
export function tutorialRingFixture(path: (value: string) => string): string {
  return `
      import {createTutorial,TUTORIAL_OFFSET} from '${path('../../../games/tabao-rush/host/tutorial.ts')}';
      import {tutorialKitchenFit,kitchenDrawnBounds} from '${path('../../../games/tabao-rush/host/content-bounds.ts')}';
      import {TUTORIAL_LEVEL,TUTORIAL_STEPS} from '${path('../../../games/tabao-rush/src/rules/tutorial.ts')}';
      import {projectX,projectY,TILE} from '${path('../../../games/tabao-rush/host/model.ts')}';
      import {nameText,labelOrigin} from '${path('../../../games/tabao-rush/host/text.ts')}';
      import {stationLabel} from '${path('../../../games/tabao-rush/src/rules/route.ts')}';
      let tv=createTutorial(document.body);
      const labels=document.createElement('div');
      labels.style.cssText='position:absolute;left:50%;top:0;width:1920px;height:1080px;transform-origin:top center';
      document.body.append(labels);
      const ctx=document.createElement('canvas').getContext('2d');
      // Mirror the actual canvas glyph bounds as DOM rectangles: names use the
      // production fitter, neighbour insets and camera, including the TV shift.
      window.draw=async(step,peak=false)=>{
        tv.destroy();tv=createTutorial(document.body);
        const field=document.createElement('div');
        const fit=tutorialKitchenFit(kitchenDrawnBounds(TUTORIAL_LEVEL.width,TUTORIAL_LEVEL.height));
        field.style.transformOrigin='0 0';
        field.style.transform='translate('+(fit.x+TUTORIAL_OFFSET*fit.scale)+'px,'+fit.y+'px) scale('+fit.scale+')';
        labels.replaceChildren(field);
        const scale=Math.min(innerWidth/1920,innerHeight/1080);
        labels.style.transform='translateX(-50%) scale('+scale+')';
        labels.style.top=((innerHeight-1080*scale)/2)+'px';
        for(const [tile,cell] of TUTORIAL_LEVEL.tiles.entries()){
          if(cell.kind!=='station' && !cell.label)continue;
          const x=projectX(tile%TUTORIAL_LEVEL.width,TUTORIAL_LEVEL.width)-TUTORIAL_OFFSET;
          const y=projectY(Math.floor(tile/TUTORIAL_LEVEL.width),TUTORIAL_LEVEL.height);
          ctx.fillText=(value,l,t,maxWidth)=>{
            const m=ctx.measureText(value),node=document.createElement('div');
            const fit=maxWidth===undefined?1:Math.min(1,maxWidth/m.width);
            node.dataset.tile=String(tile);node.dataset.label=value;
            node.style.cssText='position:absolute;left:'+(l-m.actualBoundingBoxLeft*fit)+'px;top:'+(t-m.actualBoundingBoxAscent)+'px;width:'+(m.actualBoundingBoxLeft+m.actualBoundingBoxRight)*fit+'px;height:'+(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)+'px';
            field.append(node);
          };
          const origin=labelOrigin(TUTORIAL_LEVEL,tile,cell.kind==='counter'?'counter':cell.ingredient?'ingredient':'station');
          nameText(ctx,cell.kind==='counter'?cell.label:stationLabel(TUTORIAL_LEVEL,tile),x+origin.x,y+origin.y,origin.width,origin.maxLines);
        }
        tv.update({phase:'tutorial',tutorial:{step},level:TUTORIAL_LEVEL},innerWidth,innerHeight);
        if(peak){
          const ring=document.querySelector('.tr-tutorial-ring');
          const animation=ring.getAnimations()[0];
          if(!animation)throw Error('Expected full-motion arrival pulse');
          animation.pause();
          const frames=animation.effect.getKeyframes();
          const peak=frames.find(frame=>frame.transform!=='scale(1)');
          if(!peak)throw Error('Expected pulse peak keyframe');
          // Seek through the production easing to the exact peak keyframe.
          let low=0,high=Number(animation.effect.getTiming().duration);
          for(let i=0;i<40;i++){
            const time=(low+high)/2;animation.currentTime=time;
            if(animation.effect.getComputedTiming().progress<peak.computedOffset)low=time;else high=time;
          }
          animation.currentTime=(low+high)/2;
        }
      };
      window.advance=step=>tv.update({phase:'tutorial',tutorial:{step},level:TUTORIAL_LEVEL},innerWidth,innerHeight);
      window.steps=TUTORIAL_STEPS.length;
    `;
}
