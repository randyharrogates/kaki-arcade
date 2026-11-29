// Food models share dimensions across crates, work surfaces, hands and plates.
export function drawFood(part,x,y,z,ingredient,state='raw',scale=1,heat=0,fold=0) {
    const burnt=state==='burnt';
    const piece=(kind,dx,h,dz,w,height,d,colour,yaw=0,pitch=0)=>
        part(kind,x+dx*scale,y+h*scale,z+dz*scale,w*scale,height*scale,d*scale,burnt?'46302a':colour,yaw,pitch);
    const cut=state==='chopped', cooked=state==='cooked'||heat>.55;
    switch(ingredient){
    case 'kway-teow': case 'noodles':
        for(let n=0;n<9;n++){
            const angle=[.65,-.24,.14,1.55,-.60,2.5,.18,-1.30,2.1][n];
            const spread=n*2.4;
            const sauce=cooked?['a75e32','ca8244','bc703d']:['efd69d','f8e3ba','efd2a2'];
            piece('ribbon',Math.cos(spread)*.095+fold*.06,.035+n*.003+fold*(n%3)*.028,Math.sin(spread)*.085,
                cut?.25:.35,.035,ingredient==='noodles'?.058:.104,sauce[n%3],angle+.48*fold,fold*(n%2?.51:-.25));
        }
        break;
    case 'cucumber':
        if(!cut){
            piece('oval',0,.075,0,.39,.14,.15,'447743',.35);
            piece('oval',0,.128,0,.31,.025,.056,'739653',.35);
            break;
        }
        for(let n=0;n<4;n++){
            const dx=(n-1.5)*.057, dz=Math.sin(n)*.06;
            piece('roll',dx,.033+n*.014,dz,.15,.05,.15,'527c3b');
            piece('roll',dx,.061+n*.014,dz,.118,.012,.118,'c8d796');
        }break;
    case 'pineapple':
        if(!cut){
            piece('oval',0,.12,0,.23,.25,.23,'db963b');
            for(let n=0;n<5;n++){const a=n*1.26;piece('oval',.043*Math.cos(a),.26,.043*Math.sin(a),.18,.05,.054,'508247',a,.8);}
            break;
        }
        for(let n=0;n<4;n++)piece('box',(n%2-.5)*.12,.066,(n>>1)*.10-.05,.12,.11,.10,'f7cc55',n*.52);
        break;
    case 'bread':
        piece('box',0,.05,0,.34,.10,.26,cooked?'a46336':'aa7548');
        piece('box',0,.10,0,.30,.018,.22,state==='spread'?'a2ad55':cooked?'d1985b':'f0d8a5');
        if(cooked && state!=='spread'){
            for(let n=0;n<3;n++)piece('box',(n-1)*.07,.11,0,.014,.006,.18,'95633e',.16);
        }
        break;
    case 'satay':
        for(let n=0;n<2;n++){
            const dz=(n-.5)*.10;
            piece('box',0,.048,dz,.42,.023,.022,'cc9d65');
            for(let j=0;j<3;j++)piece('oval',(j-1)*.082+.04,.074,dz,.11,.10,.088,cooked?'9b502c':'ce8352',j);
        }break;
    case 'chicken':
        if(!cut){piece('oval',-.04,.08,0,.23,.16,.20,'e5a781');piece('oval',.092,.062,0,.18,.09,.077,'f4d5ac');break;}
        for(let n=0;n<4;n++)piece('oval',(n-1.5)*.061,.051,Math.sin(n)*.025,.084,.09,.21,'f0cb9b',.23);
        break;
    case 'turnip':
        if(!cut){piece('oval',0,.105,0,.26,.21,.25,'e9d7ad');piece('oval',0,.225,0,.12,.07,.07,'6e8b4c');break;}
        for(let n=0;n<4;n++)piece('box',(n-1.5)*.065,.05,Math.sin(n)*.045,.056,.09,.17,'f4e1b7',n*.12);
        break;
    case 'rice':
        piece('oval',0,.066,0,.31,.13,.26,'f4e6c3');
        for(let n=0;n<8;n++)piece('oval',Math.sin(n*2.4)*.104,.105+(n%3)*.009,Math.cos(n*2.4)*.08,.06,.025,.027,'fff3d7',n);
        break;
    case 'kopi': case 'teh':
        if(state==='raw'){
            if(ingredient==='kopi'){
                for(let n=0;n<3;n++){
                    const dx=(n-1)*.09,dz=(n%2-.5)*.11,yaw=n*.8;
                    piece('oval',dx,.055,dz,.16,.10,.11,'68402d',yaw);
                    piece('oval',dx,.102,dz,.10,.012,.016,'38291f',yaw);
                }
            }else{
                for(let n=0;n<3;n++){
                    const dx=(n-1)*.064,dz=(n%2-.5)*.06,yaw=n*1.1;
                    piece('oval',dx,.052+n*.015,dz,.23,.036,.10,'6c8043',yaw);
                    piece('box',dx,.07+n*.015,dz,.18,.009,.012,'a4a86a',yaw);
                }
            }
            break;
        }
        // A brewed portion stays in its tumbler until poured into the serving cup.
        piece('roll',0,.11,0,.21,.22,.21,'ddcdb2');
        piece('roll',0,.223,0,.19,.014,.19,ingredient==='teh'?'ad734e':'613c2b');break;
    default:{
        const liquid=ingredient==='laksa-broth'?'d36b38':ingredient==='teh'?'ad734e':'613c2b';
        piece('bowl',0,.065,0,.25,.13,.25,'e8ddbb');piece('roll',0,.115,0,.21,.016,.21,liquid);
    }}
}
