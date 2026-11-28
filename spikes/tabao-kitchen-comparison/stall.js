// The kopitiam opens onto a covered five-foot way. Diners and decor stay outside the playing floor.
export function surroundings(part, width, height) {
    const box = (x,y,z,w,h,d,c) => part('box',x,y,z,w,h,d,c);
    const round = (x,y,z,w,h,d,c) => part('roll',x,y,z,w,h,d,c);
    const wood = '975f44', enamel = 'a8c7b0', trim = '71432e';
    box(width/2,-.40,height/2,46,.45,36,'bf9f7d');
    box(width/2,-.16,-3.8,42,.10,2.3,'827e73');
    box(width/2,-.14,-2.58,42,.18,.19,'eee0c5');
    box(width/2,-.10,height/2,width+.24,.16,height+.26,'8d795e');

    // Raised glazed dado, timber window heads and louvres give the back wall a readable section.
    box(width/2,.65,-.20,width+.4,1.35,.25,'f0d9b4');
    box(width/2,.26,-.046,width+.4,.51,.07,enamel);
    box(width/2,1.36,-.18,width+.52,.13,.35,trim);
    for(let x=1;x<width;x+=3) {
        box(x,.95,-.044,1.34,.54,.085,trim);
        box(x,.95,.006,1.23,.44,.044,'526e65');
        for(let row=0;row<4;row++)box(x,.80+.095*row,.054,1.19,.046,.08,'94aa91');
    }
    for(const x of [-.11,width+.11]){
        // Low side parapets reveal the aisle even at the near corners.
        box(x,.26,height/2,.18,.55,height+.16,'ceac85');
        box(x,.55,height/2,.22,.07,height+.2,trim);
    }
    for(let x=.3;x<width;x+=.43){
        const colour=Math.round(x/.43)%2?'ca7c52':'ead7ad';
        box(x,1.46,-.48,.431,.07,.65,colour);
        box(x,1.40,-.82,.431,.14,.065,colour);
    }
    for(let x=-3;x<width+4;x+=3.1){
        box(x,.92,-1.68,.21,2.2,.21,'bd9e79');
        box(x,.14,-1.68,.36,.42,.36,'a48968');
    }
    function table(x,z) {
        round(x,.33,z,.19,.74,.19,'71685c');
        round(x,.71,z,1.12,.13,1.12,enamel);
        round(x,.80,z,.20,.08,.20,'f3e5c9');
        round(x+.23,.84,z-.13,.13,.18,.13,'f5dfb6');
        for(const side of [-1,1]){
            round(x,.14,z+side*.84,.16,.49,.16,trim);
            round(x,.40,z+side*.84,.46,.12,.46,'bd7f5e');
        }
    }
    for(const x of [-1.35,width+1.28])for(const z of [.75,3.46,6.24])table(x,z);
    for(const x of [-1.65,3.9,width+1.65]){
        const z=-2.08;
        round(x,.08,z,.64,.48,.64,'b86c4c');
        round(x,.32,z,.70,.09,.70,'d88b65');
        for(let i=0;i<9;i++){
            const angle=i*2.40;
            part('oval',x+.21*Math.cos(angle),.60+.09*(i%3),z+.21*Math.sin(angle),
                .66,.21+i%3*.08,.22,i%2?'7f9e60':'527d55',angle);
        }
    }
}
