// Rorke's Drift mission station: the hospital, storehouse and improvised redoubt.
window.HometreeRorke = (() => {
  "use strict";
  const {lanes} = window.HometreeGround;
  const HOSPITAL = {x:270, y:lanes[0]+22}, STORE = {x:270, y:lanes[2]-22};
  const PATIENTS = 6, FIRE_INTERVAL = 18, EXTINGUISH_COST = 120, REWARD = 60;
  const spots = [[370,lanes[0]+35,"sacks",70],[290,lanes[0]+65,"boxes",70],
    [370,lanes[1]+15,"boxes",70],[290,lanes[1]+45,"sacks",70],
    [370,lanes[2]-35,"sacks",70],[290,lanes[2]-5,"boxes",70]];
  const box = (c,color,x,y,w,h) => { c.fillStyle=color; c.fillRect(x,y,w,h); };
  const line = (c,color,x,y,x2,y2,width=1) => { c.strokeStyle=color; c.lineWidth=width; c.beginPath(); c.moveTo(x,y); c.lineTo(x2,y2); c.stroke(); };
  const oval = (c,color,x,y,rx,ry) => { c.fillStyle=color; c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2); c.fill(); };
  function house(c,x,y,w,h,label) {
    oval(c,"#4c3b2433",x+w/2,y+5,w*.57,13);
    box(c,"#8e7753",x+5,y-h+7,w,h);
    box(c,"#e1cf9d",x,y-h,w,h);
    c.fillStyle="#76603b"; c.beginPath(); c.moveTo(x-12,y-h); c.lineTo(x+18,y-h-40); c.lineTo(x+w-16,y-h-40); c.lineTo(x+w+12,y-h); c.closePath(); c.fill();
    c.fillStyle="#b89c58"; c.beginPath(); c.moveTo(x-8,y-h-4); c.lineTo(x+20,y-h-36); c.lineTo(x+w-18,y-h-36); c.lineTo(x+w+8,y-h-4); c.closePath(); c.fill();
    for(let i=12;i<w-10;i+=13) line(c,"#8e7849",x+i,y-h-34,x+i-15,y-h-4,1);
    for(const dx of [24,w-43]) { box(c,"#66482c",x+dx,y-h+28,20,25); line(c,"#d4be8d",x+dx+10,y-h+28,x+dx+10,y-h+53,2); }
    box(c,"#553d2b",x+w/2-13,y-42,26,42); box(c,"#81623e",x+w/2-10,y-40,20,38);
    c.textAlign="center"; c.font="bold 12px Georgia"; c.fillStyle="#f6e8be"; c.strokeStyle="#59452b"; c.lineWidth=3;
    c.strokeText(label,x+w/2,y-h-48); c.fillText(label,x+w/2,y-h-48);
  }
  function paint(c) {
    c.fillStyle="#b3a073"; c.beginPath(); c.moveTo(0,lanes[0]-75); c.lineTo(685,lanes[0]-65); c.lineTo(710,668); c.lineTo(0,700); c.closePath(); c.fill();
    for(let i=0;i<140;i++) oval(c,i%2?"#c2af7f":"#9d8c65",20+(i*83)%660,lanes[0]-45+(i*67)%(720-lanes[0]),3+i%5,1.5+i%2);
    house(c,28,HOSPITAL.y,225,95,"HOSPITAL");
    house(c,28,STORE.y,225,94,"STOREHOUSE");
    for(let i=0;i<5;i++) {
      const x=275+i*22, y=lanes[1]+53;
      box(c,"#704c2d",x,y-13,22,18); box(c,"#a77a47",x+2,y-11,18,14); line(c,"#654529",x+3,y-3,x+19,y-3,1.5);
    }
    c.textAlign="start";
  }
  function flames(c,x,y,time,scale=1) {
    for(let i=0;i<7;i++) {
      const dx=(i-3)*13*scale, rise=(17+7*Math.sin(time*8+i*2))*scale;
      oval(c,"#6b4c4055",x+dx,y-rise-20*scale,14*scale,18*scale);
      c.fillStyle=i%2?"#f07e2c":"#ffc65b"; c.beginPath(); c.moveTo(x+dx-7*scale,y);
      c.quadraticCurveTo(x+dx-9*scale,y-rise*.5,x+dx+Math.sin(time*7+i)*5*scale,y-rise);
      c.quadraticCurveTo(x+dx+10*scale,y-rise*.45,x+dx+7*scale,y); c.closePath(); c.fill();
    }
  }
  function torch(c,x,y,time,size=1) {
    line(c,"#694426",x,y,x+12*size,y-34*size,4*size);
    flames(c,x+12*size,y-34*size,time,.35*size);
  }
  return {HOSPITAL, STORE, PATIENTS, FIRE_INTERVAL, EXTINGUISH_COST, REWARD, spots, paint, flames, torch};
})();
