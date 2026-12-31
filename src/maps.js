// Battlefield scenery: the landscape behind each battle and the works you defend.
window.HometreeMaps = (() => {
  "use strict";

  const W = 1800, H = 700, TAU = Math.PI * 2;
  const {handset, rise:RISE} = window.HometreeGround;
  const {drawFlag} = window.HometreeUniforms;

  const themes = {
    forest:{sky:["#c6d9c4","#e2e5ca"], sun:"#f3edcf", halo:"#eee9c7", far:"#aabfa5", mid:"#94ad93", ground:["#b4c6a3","#c7d0ac","#b4c39d"], tuft:"#8fa881", trees:["#789779","#829f81"], tree:"pine", note:"the old woods"},
    alamo:{sky:["#a9c2d8","#f6ddb6"], sun:"#fdeab0", halo:"#f9dc9c", far:"#bda98c", mid:"#a99670", ground:["#cdb27c","#d8c08a","#bfa36e"], tuft:"#8f8448", trees:["#687a44","#7c8a50"], tree:"thorn", note:"the road to Béxar"},
    crimea:{sky:["#b9c2cc","#ead9c2"], sun:"#f4dfb4", halo:"#efd3a4", far:"#a8a49c", mid:"#97907a", ground:["#b2a983","#c2b78e","#a49a75"], tuft:"#837b55", trees:["#7b7a4e","#8d8150"], tree:"autumn", note:"the Malakoff road", sea:"#7c98a8"},
    pennsylvania:{sky:["#b5d0e0","#ecead4"], sun:"#f8f1cc", halo:"#f3ecbf", far:"#93aab2", mid:"#7f9a78", ground:["#a9b97c","#bec687","#9aab70"], tuft:"#738a4a", trees:["#4f7350","#66824f"], tree:"pine", note:"the Devil's Den"},
    lorraine:{sky:["#bfd0da","#e9e5cf"], sun:"#f4efd4", halo:"#eeeacb", far:"#a9b9a4", mid:"#8ea482", ground:["#b9bd82","#d2c585","#aeb476"], tuft:"#8f9455", trees:["#5f7f58","#6d8b60"], tree:"poplar", note:"the Mance ravine"},
    balkan:{sky:["#c3c9d6","#efdcc0"], sun:"#f7e3ae", halo:"#f3d9a4", far:"#b3a4a0", mid:"#a0876f", ground:["#b49a6c","#c2a877","#a68d62"], tuft:"#8a6f45", trees:["#b0763c","#8f7a45"], tree:"autumn", note:"the road to Pleven"},
    natal:{sky:["#b9d3dc","#f4e6c0"], sun:"#fbeeb8", halo:"#f7e6ae", far:"#bfae8c", mid:"#a99368", ground:["#c9b57c","#d4c28c","#bda76e"], tuft:"#9a8a4d", trees:["#7d8350","#8b8f58"], tree:"thorn", note:"the Oskarsberg"},
    sudan:{sky:["#a8c4d6","#f6dfb0"], sun:"#fff0b8", halo:"#fbe29c", far:"#d2b78a", mid:"#c4a26f", ground:["#dcc185","#e5cd93","#d2b477"], tuft:"#a98f55", trees:["#5f7a45","#74894c"], tree:"palm", note:"the Blue Nile", sea:"#6f9bad"},
    peking:{sky:["#c9c6bd","#ecd9bd"], sun:"#f6d9a0", halo:"#f0cc96", far:"#aaa297", mid:"#938a7d", ground:["#b3a68a","#c0b294","#a5987d"], tuft:"#7f765a", trees:["#64785a","#758663"], tree:"willow", note:"the Tartar Wall"},
    liaodong:{sky:["#aebfcb","#e8d9c5"], sun:"#f2d9b0", halo:"#eecfa2", far:"#96a0a4", mid:"#8d8a78", ground:["#a9a284","#b9b092","#9b9477"], tuft:"#7a7758", trees:["#667458","#727d5f"], tree:"pine", note:"the harbour heights", sea:"#7f9aa8"},
    mons:{sky:["#b8c5cc","#e3dfcc"], sun:"#f0ead0", halo:"#e9e4c8", far:"#9aa6a4", mid:"#849482", ground:["#a7b085","#b8bd90","#98a178"], tuft:"#6f7d52", trees:["#566f50","#65805a"], tree:"poplar", note:"the Mons canal", sea:"#7d98a0"},
    liege:{sky:["#b2c6d4","#e8e4cf"], sun:"#f4eed2", halo:"#ede7c6", far:"#97a9ab", mid:"#7f977c", ground:["#a3b27e","#b7c08b","#95a472"], tuft:"#6c8050", trees:["#4b6b4e","#5c7b55"], tree:"pine", note:"the valley of the Meuse", sea:"#769aa6"},
    shandong:{sky:["#b4cdd8","#e6e3d0"], sun:"#f5efd8", halo:"#efe9cc", far:"#9fb0b4", mid:"#8b9c87", ground:["#aaad86","#bbba95","#9ca07c"], tuft:"#7d8560", trees:["#5d7a63","#6b8669"], tree:"pine", note:"Kiautschou bay", sea:"#7ea0b0"},
    bighorn:{sky:["#a9c8dd","#f1e6c4"], sun:"#fdf1bd", halo:"#f8eab2", far:"#b7ad8b", mid:"#a59c6c", ground:["#c2b473","#d0c384","#b3a564"], tuft:"#8d8445", trees:["#5f7d45","#728c4e"], tree:"willow", note:"the Greasy Grass", sea:"#7a9ca8"},
    samana:{sky:["#9dbbd6","#f3ddba"], sun:"#fff0c0", halo:"#fbe4a8", far:"#a99a94", mid:"#97806a", ground:["#bfa276","#cbaf80","#b09468"], tuft:"#85774c", trees:["#66703f","#77814a"], tree:"thorn", note:"the Samana Ridge"},
    baler:{sky:["#a3cbd8","#efe9c6"], sun:"#fdf2b8", halo:"#f8ecac", far:"#7f9f8c", mid:"#5f8a63", ground:["#9db36c","#b2c279","#8ea45e"], tuft:"#5f7d3c", trees:["#3f6e3c","#548246"], tree:"palm", note:"the bay of Baler", sea:"#5f9bab"},
    elherri:{sky:["#b5cad8","#eedcc0"],sun:"#f9e6b9",halo:"#f3dbac",far:"#a99a83",mid:"#968b69",ground:["#b6a477","#c4b487","#a8996b"],tuft:"#887c50",trees:["#687650","#78835b"],tree:"thorn",note:"the Middle Atlas",sea:"#819ba0"},
    paardenberg:{sky:["#adc9d9","#f0dfc0"],sun:"#fbebba",halo:"#f6e0a9",far:"#aa9e83",mid:"#9b906e",ground:["#b9aa78","#c8b98a","#a99a6b"],tuft:"#8b8055",trees:["#707b4c","#818a59"],tree:"willow",note:"the Modder River",sea:"#819895"},
    tannenberg:{sky:["#aecbe0","#eee8cd"], sun:"#f9efc4", halo:"#f4e9bd", far:"#8ea4a2", mid:"#728c72", ground:["#b6b77a","#cbc286","#a3a96d"], tuft:"#77824a", trees:["#3f6048","#52714f"], tree:"pine", note:"the Masurian lakes", sea:"#6f97ad"},
    morhange:{sky:["#b4c9d6","#eee5c8"], sun:"#f8ecbc", halo:"#f3e6b4", far:"#98a89c", mid:"#86955f", ground:["#b9b46f","#ccbd78","#a5a562"], tuft:"#7d7f45", trees:["#506b42","#647d4b"], tree:"poplar", note:"the Morhange heights", sea:"#7599a6"},
    kotetsu:{sky:["#8fb4d0","#f6d9bd"], sun:"#fde6ae", halo:"#f8d59a", far:"#8ea0b4", mid:"#5f7a78", ground:["#b08a5c","#bd9868","#a67f52"], tuft:"#6f5636", trees:["#3f6048","#52714f"], tree:"pine", note:"Miyako harbour", sea:"#3f7590"}
  };

  // Stone, earth or concrete of each position, and the outline of the mass behind the guns.
  const materials = {
    alamo:{face:"#cbb58c", dark:"#a08a64", light:"#e3d2ac", mass:[0,452, 190,452, 300,490, 420,548, 444,H]},
    crimea:{face:"#a8906a", dark:"#80694a", light:"#c7b189", mass:[0,330, 90,292, 250,318, 330,372, 420,500, 452,H]},
    pennsylvania:{face:"#8f918a", dark:"#676a65", light:"#b6b8ad", mass:[0,330, 70,300, 150,322, 214,268, 300,330, 372,318, 420,470, 450,H]},
    lorraine:{face:"#b7ab92", dark:"#8c806a", light:"#d3c9b0", mass:[0,430, 360,430, 420,520, 436,H]},
    balkan:{face:"#a2805a", dark:"#795c3f", light:"#c3a277", mass:[0,350, 120,300, 250,336, 350,420, 424,540, 446,H]},
    natal:{face:"#b59b6a", dark:"#8d744b", light:"#d0ba88", mass:[0,470, 330,480, 430,560, 448,H]},
    samana:{face:"#ab9270", dark:"#7f6a4e", light:"#cbb48f", mass:[0,380, 100,350, 260,372, 368,430, 432,550, 448,H]},
    baler:{face:"#bcae92", dark:"#8c8069", light:"#dbd0b6", mass:[0,440, 300,440, 400,500, 436,600, 446,H]},
    elherri:{face:"#ac9772",dark:"#807052",light:"#cebd99",mass:[0,370, 120,350, 260,384, 370,440, 430,550, 448,H]},
    paardenberg:{face:"#ae986f",dark:"#826e4d",light:"#ceb990",mass:[0,400, 140,390, 270,410, 380,470, 436,560, 450,H]},
    sudan:{face:"#c19a68", dark:"#96734a", light:"#dcbc89", mass:[0,400, 340,400, 372,470, 432,560, 446,H]},
    peking:{face:"#8d8b84", dark:"#696862", light:"#b0aea5", mass:[0,320, 190,320, 190,372, 340,372, 392,450, 430,H]},
    liaodong:{face:"#a6a79c", dark:"#7c7e75", light:"#c5c6b9", mass:[0,290, 120,276, 240,318, 340,374, 430,500, 450,H]},
    mons:{face:"#a2654d", dark:"#794938", light:"#c28c73", mass:[0,470, 300,470, 420,560, 440,H]},
    liege:{face:"#9da095", dark:"#74776e", light:"#bfc2b5", mass:[0,400, 110,360, 270,390, 380,450, 446,600, 456,H]},
    shandong:{face:"#9b9a86", dark:"#74735f", light:"#bcbaa2", mass:[0,330, 130,300, 250,360, 372,412, 432,540, 448,H]},
    bighorn:{face:"#b29a66", dark:"#8a7346", light:"#cdb985", mass:[0,300, 90,262, 200,254, 300,322, 384,424, 440,548, 450,H]},
    tannenberg:{face:"#a39062", dark:"#776744", light:"#c5b485", mass:[0,420, 140,392, 260,430, 372,470, 434,560, 448,H]},
    morhange:{face:"#a89260", dark:"#7c6943", light:"#cab884", mass:[0,400, 130,372, 270,418, 380,465, 434,556, 448,H]},
    kotetsu:{face:"#4f585e", dark:"#353c42", light:"#7a858b", mass:[0,400, 450,400, 450,H]}
  };

  function box(c, color, x, y, w, h) { c.fillStyle = color; c.fillRect(x, y, w, h); }
  function oval(c, color, x, y, rx, ry = rx) { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); }
  function trace(c, points) {
    c.beginPath(); c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i+1]);
    c.closePath();
  }
  function shape(c, color, points) { c.fillStyle = color; trace(c, points); c.fill(); }
  function line(c, x1, y1, x2, y2, color, width = 1) {
    c.strokeStyle = color; c.lineWidth = width; c.lineCap = "round"; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  }
  function ridge(c, color, start, curves, bottom) {
    c.fillStyle = color; c.beginPath(); c.moveTo(0, start);
    for (const curve of curves) c.bezierCurveTo(...curve);
    c.lineTo(W, bottom); c.lineTo(0, bottom); c.fill();
  }

  const trees = {
    pine(c, color, x, y, h) { shape(c, color, [x, y - h, x - 11, y, x + 11, y]); box(c, color, x - 2, y - 2, 4, 8); },
    thorn(c, color, x, y, h) {
      line(c, x, y + 4, x + 3, y - h * .6, "#7a6547", 3);
      oval(c, color, x + 3, y - h * .7, h * .75, h * .22); oval(c, color, x - 6, y - h * .55, h * .4, h * .15);
    },
    poplar(c, color, x, y, h) { line(c, x, y + 4, x, y - h * .3, "#6d5a40", 3); oval(c, color, x, y - h * .8, h * .18, h * .65); },
    autumn(c, color, x, y, h) { line(c, x, y + 4, x, y - h * .4, "#6d5a40", 3); oval(c, color, x, y - h * .6, h * .38, h * .45); },
    willow(c, color, x, y, h) {
      line(c, x, y + 4, x, y - h * .6, "#6d5a40", 3); oval(c, color, x, y - h * .7, h * .5, h * .32);
      for (let i = -2; i <= 2; i++) line(c, x + i * h * .18, y - h * .65, x + i * h * .24, y - h * .2, color, 2);
    },
    palm(c, color, x, y, h) {
      line(c, x, y + 4, x + 5, y - h, "#86673f", 3);
      for (const [dx, dy] of [[-18,2], [-13,-11], [2,-15], [16,-8], [19,5]]) {
        c.strokeStyle = color; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 5, y - h); c.quadraticCurveTo(x + 5 + dx * .6, y - h + dy - 7, x + 5 + dx, y - h + dy + 3); c.stroke();
      }
    }
  };

  function liegeField(c, theme) {
    const bushes=[[844,311],[1012,346],[1250,313],[1515,333],[1730,303],
      [914,405],[1135,393],[1392,429],[1648,410],[1020,493],[1285,512],
      [1518,478],[1752,530],[858,592],[1120,626],[1402,607],[1655,634]];
    for (let i=0;i<bushes.length;i++) {
      const [x,y]=bushes[i], s=i%3===0?1.15:.85;
      oval(c,"#465b3944",x+3,y+3,18*s,5*s);
      oval(c,theme.trees[0],x-8*s,y-3*s,9*s,7*s);
      oval(c,theme.trees[0],x+6*s,y-4*s,10*s,8*s);
      oval(c,theme.trees[1],x,y-8*s,10*s,8*s);
    }
    for (const [x,y,h] of [[1090,325,27],[1460,369,32],[1720,465,25],[1210,577,29],[1560,571,26]])
      trees.poplar(c,theme.trees[0],x,y,h);
  }

  function pekingDistrict(c) {
    const top=handset?130:185, base=top+105;
    for (const [left,right] of [[830,1210],[1320,1800]]) {
      box(c,"#77756f",left,top,right-left,base-top);
      for(let y=top+12;y<base;y+=15) {
        line(c,left,y,right,y,"#a19d90",1);
        for(let x=left+(Math.floor((y-top)/15)%2)*16;x<right;x+=32) line(c,x,y,x,y+14,"#64625d",1);
      }
      for(let x=left;x<right;x+=27) box(c,"#77756f",x,top-12,16,13);
    }
    shape(c,"#77756f",[1190,top,1210,top,1220,top+30,1238,top+48,1250,base,1190,base]);
    shape(c,"#77756f",[1320,top,1340,top,1340,base,1280,base,1300,top+48,1310,top+28]);
    for(let i=0;i<18;i++) oval(c,i%2?"#868279":"#aaa59a",1220+i*5,base-(i%3)*3,8+i%4,5);
    pagoda(c,1050,top-12,.75); pagoda(c,1620,top-12,.85);
    for(const [x,w,h] of [[850,104,48],[970,86,56],[1390,100,48],[1505,100,55]]) {
      house(c,x,base,w,h,"#d1c2a8","#75564d");
      for(let wx=x+12;wx<x+w-10;wx+=24) box(c,"#bea981",wx-2,base-h+21,13,4);
    }
  }

  function warship(c, x, y, s) {
    shape(c, "#56626a", [x - 70*s, y - 9*s, x + 62*s, y - 9*s, x + 78*s, y - 14*s, x + 62*s, y, x - 66*s, y]);
    box(c, "#69767e", x - 34*s, y - 20*s, 62*s, 11*s);
    for (const at of [-22, -2, 18]) { box(c, "#3f484f", x + at*s, y - 37*s, 8*s, 18*s); box(c, "#b8a06a", x + at*s, y - 37*s, 8*s, 3*s); }
    line(c, x - 44*s, y - 9*s, x - 44*s, y - 46*s, "#56626a", 2);
    line(c, x + 40*s, y - 9*s, x + 40*s, y - 44*s, "#56626a", 2);
  }

  function house(c, x, y, w, h, wall, roof) {
    box(c, wall, x, y - h, w, h);
    shape(c, roof, [x - 7, y - h + 2, x + w * .18, y - h - h * .6, x + w * .82, y - h - h * .6, x + w + 7, y - h + 2]);
    for (let i = x + 9; i < x + w - 10; i += 24) box(c, "#4a4438", i, y - h + 11, 8, 13);
  }

  function wagon(c, x, y, s) {
    box(c,"#76593a",x-40*s,y-27*s,80*s,19*s);
    for(let i=-32;i<40;i+=14) line(c,x+i*s,y-25*s,x+i*s,y-9*s,"#a48258",2*s);
    shape(c,"#d4c6a5",[x-38*s,y-28*s,x-30*s,y-50*s,x+27*s,y-50*s,x+39*s,y-28*s]);
    for(const dx of [-24,0,24]) line(c,x+dx*s,y-49*s,x+dx*s,y-28*s,"#aa9a7b",1.5*s);
    for(const dx of [-26,27]) {
      oval(c,"#493c2b",x+dx*s,y-7*s,10*s,10*s);
      oval(c,"#b49a70",x+dx*s,y-7*s,7*s,7*s);
      for(const [a,b] of [[-7,0],[0,-7],[7,0],[0,7]]) line(c,x+dx*s,y-7*s,x+(dx+a)*s,y+(-7+b)*s,"#5b4933",1.5*s);
    }
    line(c,x+40*s,y-14*s,x+59*s,y-18*s,"#5b4933",3*s);
  }

  function spire(c, x, y, h) {
    box(c, "#d8ccb0", x - 12, y - h, 24, h); shape(c, "#5d6470", [x - 16, y - h + 3, x, y - h - 48, x + 16, y - h + 3]);
  }

  // A Chinese gate tower with its two upturned roofs.
  function pagoda(c, x, y, s) {
    for (let level = 0; level < 2; level++) {
      const top = y - level * 34 * s, half = (52 - level * 13) * s;
      box(c, "#9c4a3a", x - half * .7, top - 24 * s, half * 1.4, 24 * s);
      shape(c, "#5c6a58", [x - half - 8*s, top - 20*s, x - half * .6, top - 38*s, x + half * .6, top - 38*s, x + half + 8*s, top - 20*s, x, top - 27*s]);
    }
  }

  function slag(c, x, y, w, h) {
    shape(c, "#5d5a58", [x - w, y, x - w * .12, y - h, x + w * .1, y - h + 4, x + w, y]);
    shape(c, "#4a4847", [x + w * .1, y - h + 4, x + w, y, x + w * .25, y]);
  }

  function water(c, theme, x, w) {
    box(c, theme.sea, x, 372, w, 26);
    for (let i = 0; i < w; i += 70) line(c, x + i + (i % 3) * 9, 381 + i % 11, x + i + 30, 381 + i % 11, "#ffffff55");
  }

  // Distant features that make each theatre recognisable.
  const features = {
    // Béxar across the river, with the red flag of no quarter on the church tower.
    alamo(c) {
      for (let i = 0; i < 9; i++) house(c, 960 + i * 52 + (i > 3 ? 46 : 0), 402 - i % 3 * 4, 42, 22 + i % 4 * 5, i % 2 ? "#e6d3ac" : "#d3b98c", "#a9694a");
      spire(c, 1190, 398, 70);
      line(c, 1190, 280, 1190, 244, "#5f4a2f", 3); shape(c, "#b8261f", [1191,244, 1232,250, 1222,258, 1234,266, 1191,268]);
    },
    crimea(c, theme) {
      box(c, theme.sea, 760, 330, 1040, 62); warship(c, 980, 368, .7); warship(c, 1220, 378, .9);
      for (let i = 0; i < 9; i++) house(c, 1390 + i * 42, 400 - i % 3 * 5, 34, 24 + i % 4 * 7, "#e6dcc4", "#8c7b66");
      for (const [x, y] of [[1460,358], [1610,350]]) { box(c, "#e6dcc4", x - 16, y, 32, 40); oval(c, "#7f9a8c", x, y, 18, 16); line(c, x, y - 14, x, y - 28, "#b89a55", 2); }
    },
    pennsylvania(c, theme) {
      shape(c, theme.mid, [1120,400, 1280,262, 1360,244, 1470,278, 1640,400]);
      house(c, 930, 402, 78, 34, "#9c4f3c", "#6b625a"); house(c, 1030, 400, 44, 26, "#d9d0b8", "#5f6058");
      for (let x = 640; x < 1760; x += 15) oval(c, x % 2 ? "#a3a59b" : "#8c8f87", x, 414 + Math.sin(x * .02) * 4, 9, 5);
    },
    lorraine(c) {
      for (let i = 0; i < 9; i++) trees.poplar(c, "#56774f", 980 + i * 34, 412 - i % 2 * 5, 66);
      house(c, 1400, 404, 90, 38, "#d8ccb0", "#a4503b"); house(c, 1500, 398, 56, 30, "#cfc2a4", "#8f4636"); spire(c, 1581, 398, 58);
    },
    balkan(c) {
      for (const [x, s] of [[1330,1], [1385,.8], [1440,.9], [1500,.7]]) house(c, x, 396, 50 * s, 26 * s, "#d9c9a8", "#9d5a3c");
      box(c, "#e3d7bb", 1550, 310, 11, 86); box(c, "#c4b597", 1545, 340, 21, 5); shape(c, "#5f6b72", [1548,311, 1555.5,282, 1563,311]);
      oval(c, "#cbbd9d", 1590, 385, 28, 22);
      for (let x = 700; x < 1150; x += 44) oval(c, "#8a7155", x, 404 - (x % 3) * 3, 30, 9);
    },
    natal(c) {
      shape(c, "#9c8763", [520,400, 600,300, 660,286, 760,292, 850,330, 960,405]);
      shape(c, "#b19c74", [600,300, 660,286, 690,330, 640,370]);
      for (const x of [1180, 1240, 1310]) { oval(c, "#a98d5c", x, 428, 24, 17); box(c, "#8d744b", x - 24, 428, 48, 12); box(c, "#4a3a28", x - 5, 430, 10, 10); }
    },
    sudan(c, theme) {
      water(c, theme, 560, 1240);
      for (const x of [760, 940]) { shape(c, "#6b4e33", [x - 34,384, x + 34,384, x + 24,392, x - 26,392]); shape(c, "#f1e8cf", [x,330, x + 34,378, x - 4,378]); line(c, x, 326, x, 384, "#6b4e33", 2); }
      for (let i = 0; i < 8; i++) box(c, i % 2 ? "#e9d9b4" : "#d9c296", 1300 + i * 52, 368 - i % 3 * 12, 46, 28 + i % 3 * 12);
      box(c, "#f0e4c6", 1500, 292, 15, 80); oval(c, "#f0e4c6", 1507.5, 290, 11, 13); box(c, "#b89a68", 1494, 322, 27, 5);
    },
    peking(c) {
      box(c, "#8a877f", 560, 356, 1240, 46);
      for (let x = 562; x < W; x += 26) box(c, "#8a877f", x, 346, 15, 11);
      pagoda(c, 1180, 350, 1); pagoda(c, 1650, 352, .75);
      for (const x of [840, 920, 1000]) { box(c, "#a2503f", x, 398, 54, 22); shape(c, "#6f705a", [x - 10,400, x + 8,382, x + 46,382, x + 64,400]); }
    },
    liaodong(c, theme) {
      box(c, theme.sea, 820, 330, 980, 62);
      warship(c, 1050, 372, 1); warship(c, 1370, 358, .7); warship(c, 1630, 376, .9);
      shape(c, theme.mid, [760,400, 860,286, 930,300, 1010,400]);
      box(c, "#777a70", 872, 284, 46, 12); line(c, 895, 284, 895, 250, "#565a52", 3);
    },
    mons(c, theme) {
      slag(c, 780, 402, 110, 118); slag(c, 900, 404, 80, 74);
      for (const x of [1010, 1620]) { // pit head winding gear
        line(c, x - 22, 402, x, 318, "#4c4a46", 4); line(c, x + 22, 402, x, 318, "#4c4a46", 4); line(c, x - 14, 372, x + 14, 372, "#4c4a46", 3);
        c.strokeStyle = "#3b3936"; c.lineWidth = 3; c.beginPath(); c.arc(x, 314, 12, 0, TAU); c.stroke();
      }
      for (let i = 0; i < 9; i++) house(c, 1100 + i * 54, 396, 42, 26 + i % 3 * 5, "#a2654d", "#55565c");
      box(c, "#6e5f52", 1220, 250, 12, 146);
      water(c, theme, 560, 1240);
      for (let x = 1360; x < 1500; x += 24) line(c, x, 396, x + 24, 374, "#4c4a46", 3);
      line(c, 1352, 374, 1508, 374, "#4c4a46", 5);
    },
    liege(c, theme) {
      for (let i = 0; i < 12; i++) house(c, 1130 + i * 46, 392 - i % 2 * 6, 38, 24 + i % 3 * 8, "#d3c6a6", "#566070");
      spire(c, 1260, 390, 74); spire(c, 1520, 390, 56);
      water(c, theme, 560, 1240);
      for (const x of [820, 960]) { oval(c, theme.mid, x, 404, 78, 28); oval(c, "#6f746b", x, 380, 24, 13); box(c, "#565a52", x + 14, 374, 30, 5); }
    },
    // Fort Lockhart and Fort Gulistan on their crags either side, and the tribal camps below.
    samana(c, theme) {
      shape(c, theme.far, [430,400, 640,190, 700,236, 760,168, 900,400]);
      shape(c, theme.far, [1280,400, 1470,176, 1530,226, 1590,200, 1790,400]);
      shape(c, "#e9e4da", [735,196, 760,168, 790,204, 772,199, 761,210, 750,196]);
      for (const [x, y] of [[640,192], [1590,202]]) {
        box(c, "#8a7560", x - 34, y - 4, 68, 30); box(c, "#77634f", x - 40, y - 18, 18, 44); box(c, "#77634f", x + 22, y - 18, 18, 44);
        for (let i = x - 40; i < x + 40; i += 12) box(c, "#77634f", i, y - 23, 7, 6);
        line(c, x, y - 4, x, y - 34, "#5f4a2f", 2); box(c, "#b8322c", x, y - 34, 17, 10);
      }
      shape(c, theme.mid, [820,400, 1000,314, 1100,352, 1210,306, 1330,400]);
      for (let i = 0; i < 9; i++) {
        const x = 960 + i * 44, y = 394 - (i % 2) * 9;
        shape(c, i % 3 ? "#d9ccae" : "#8d7a62", [x - 17, y, x - 4, y - 19, x + 6, y - 19, x + 18, y]);
        if (i % 2) line(c, x + 24, y, x + 24, y - 34, "#5a4a35", 2), box(c, i % 4 === 1 ? "#2f5d42" : "#9e2f27", x + 24, y - 34, 15, 9);
      }
    },
    // The bay, the nipa huts of the village and the siege trenches.
    baler(c, theme) {
      water(c, theme, 620, 720);
      for (const x of [700, 760, 1300, 1356, 1600]) trees.palm(c, "#3f6e3c", x, 398, 80 + x % 37);
      for (let i = 0; i < 8; i++) {
        const x = 900 + i * 62, y = 398 - (i % 2) * 7;
        for (const at of [x + 5, x + 35]) line(c, at, y - 12, at, y, "#6b4a2c", 3);
        box(c, "#a98a58", x, y - 30, 40, 19); box(c, "#4a3726", x + 15, y - 25, 10, 14);
        shape(c, "#8a7340", [x - 9, y - 28, x + 20, y - 54, x + 49, y - 28]);
        for (let k = x - 4; k < x + 44; k += 7) line(c, k, y - 30, x + 20 + (k - x - 20) * .3, y - 46, "#6d5a30", 1);
      }
      for (let x = 1420; x < 1570; x += 24) oval(c, "#8a7348", x, 400, 17, 8);
    },
    elherri(c, theme) {
      shape(c,theme.far,[500,400,700,245,785,288,910,210,1110,400]);
      shape(c,theme.mid,[1000,400,1200,300,1330,318,1460,260,1640,400]);
      water(c,theme,750,1050);
      for(let i=0;i<7;i++) {
        const x=1060+i*65, y=396-(i%2)*6;
        shape(c,i%2?"#a99777":"#d4c4a4",[x-22,y,x-5,y-23,x+10,y-23,x+24,y]);
        line(c,x-2,y-22,x-2,y-30,"#67553b",2);
      }
    },
    paardenberg(c, theme) {
      shape(c,theme.mid,[650,400,780,308,910,320,1040,400]);
      shape(c,theme.far,[1200,400,1390,295,1500,312,1660,400]);
      water(c,theme,560,1240);
      for(const x of [710,890,1100,1480,1650]) trees.willow(c,"#69794d",x,400,55);
      for(let i=0;i<5;i++) wagon(c,950+i*75,400-(i%2)*7,.45);
    },
    bighorn(c, theme) {
      shape(c, theme.mid, [520,402, 660,322, 760,312, 900,362, 1010,402]);
      water(c, theme, 800, 1000);
      // The great village in the river bottom.
      for (let i = 0; i < 17; i++) {
        const x = 1030 + i * 43 + (i % 3) * 7, y = 392 - (i % 2) * 7, h = 34 + (i * 7) % 14;
        for (const lean of [-7, 0, 7]) line(c, x, y - h + 6, x + lean, y - h - 9, "#6d5a40", 1.5);
        shape(c, i % 3 ? "#efe4c8" : "#d9c6a0", [x - h * .42, y, x, y - h, x + h * .42, y]);
        shape(c, "#8a5a3a", [x - 4, y, x, y - 13, x + 4, y]);
      }
    },
    tannenberg(c, theme) {
      water(c, theme, 560, 420); water(c, theme, 1420, 380);
      // Pine woods between the lakes, then the village and its windmill.
      for (let i = 0; i < 26; i++) trees.pine(c, theme.trees[i % 2], 570 + i * 15, 374 - (i * 11) % 9, 26 + (i * 17) % 30);
      for (let i = 0; i < 6; i++) house(c, 1040 + i * 56, 398 - i % 2 * 6, 44, 24 + i % 3 * 6, i % 2 ? "#d9ccad" : "#a2654d", "#a4503b");
      spire(c, 1176, 394, 66);
      shape(c, "#8a6b47", [1376,400, 1388,336, 1412,336, 1424,400]); oval(c, "#5f4a2f", 1400, 336, 14, 9);
      for (const [dx, dy] of [[34,-30], [30,34], [-34,30], [-30,-34]]) { line(c, 1400, 338, 1400 + dx, 338 + dy, "#4f3f2a", 3); line(c, 1400 + dx * .35, 338 + dy * .35, 1400 + dx - dy * .18, 338 + dy + dx * .18, "#e6dcc0", 6); }
    },
    morhange(c, theme) {
      // Rolling Lorraine: a pond in the Dieuze flats, the village on its ridge and August stooks in the fields.
      water(c, theme, 1400, 300);
      shape(c, theme.mid, [560,402, 700,352, 860,330, 1010,350, 1150,402]);
      for (let i = 0; i < 7; i++) house(c, 760 + i * 44, 358 - (i % 3) * 5, 36, 22 + i % 2 * 7, i % 2 ? "#e0d3b4" : "#c9a27c", "#a4503b");
      spire(c, 912, 352, 70);
      for (let i = 0; i < 9; i++) {
        const x = 610 + i * 38 + (i % 3) * 9, y = 400 - (i % 2) * 6;
        shape(c, "#d8bd66", [x - 9, y, x - 2, y - 17, x + 2, y - 17, x + 9, y]); line(c, x - 4, y - 11, x + 4, y - 11, "#9a7d38", 2);
      }
    },
    shandong(c, theme) {
      box(c, theme.sea, 700, 330, 1100, 62);
      warship(c, 1160, 364, .65); warship(c, 1560, 374, .8);
      for (const [x, w] of [[760,70], [842,54], [906,82], [1000,48]]) house(c, x, 400, w, 30, "#e2d6b6", "#a94d36");
      box(c, "#e2d6b6", 1060, 346, 24, 54); shape(c, "#a94d36", [1054,348, 1072,314, 1090,348]);
    }
  };

  // Courses of blocks, filling whatever outline is currently clipped.
  function masonry(c, m, x, y, w, h, bw, bh) {
    for (let row = 0; row * bh < h; row++) for (let i = x - (row % 2) * bw / 2; i < x + w; i += bw) {
      box(c, (Math.round(i) + row) % 3 ? m.face : m.light, i + 1, y + row * bh + 1, bw - 2, bh - 2);
    }
  }
  function sacks(c, m, x, y, w, rows) {
    for (let row = 0; row < rows; row++) for (let i = x + (row % 2) * 13; i < x + w - 8; i += 27) {
      oval(c, m.dark, i + 14, y + 7 + row * 12, 15, 7.5); oval(c, m.light, i + 14, y + 5.5 + row * 12, 13, 6);
      line(c, i + 5, y + 5 + row * 12, i + 8, y + 5 + row * 12, m.dark, 2);
    }
  }
  function gabions(c, x, y, w, h) {
    for (let i = x; i < x + w - 10; i += 25) {
      box(c, "#8a6b40", i + 1, y, 22, h);
      for (let j = y + 4; j < y + h - 3; j += 6) line(c, i + 1, j, i + 23, j + 3, "#5f4628", 2);
      oval(c, "#c3a277", i + 12, y, 11, 4);
    }
  }
  // Fills a tapering column from the platform to the foot of the works, then textures it.
  function column(c, color, x, top, w, texture, flare = 10) {
    const outline = [x - w/2, top, x + w/2, top, x + w/2 + flare, H, x - w/2 - flare, H];
    c.save(); shape(c, color, outline); trace(c, outline); c.clip();
    texture?.();
    box(c, "#00000024", x + w/2 - 9, top, 9 + flare, H - top);
    c.restore();
  }

  // What stands under each gun. (x, top) is the middle of its platform.
  const pedestals = {
    wall(c, m, x, top, w) { column(c, m.dark, x, top, w, () => masonry(c, m, x - w, top + 6, w * 2, H - top, 30, 15)); box(c, m.light, x - w/2 - 4, top, w + 8, 7); },
    brick(c, m, x, top, w) {
      column(c, "#c9b7a0", x, top, w, () => masonry(c, {face:"#a2654d", light:"#b0765c"}, x - w, top + 5, w * 2, H - top, 19, 9), 2);
      for (let y = top + 30; y < top + 100; y += 40) { box(c, "#e0d5bd", x - 9, y - 3, 18, 25); box(c, "#3b342e", x - 6, y, 12, 19); }
      box(c, "#8f8578", x - w/2 - 3, top, w + 6, 6);
    },
    mud(c, m, x, top, w) {
      column(c, m.face, x, top, w, () => { for (let y = top + 18; y < H; y += 26) line(c, x - w, y, x + w, y + 3, m.dark + "88", 2); }, 14);
      for (let i = x - w/2; i < x + w/2; i += 18) oval(c, m.light, i + 9, top + 2, 10, 5);
      for (let y = top + 30; y < top + 90; y += 36) box(c, "#4a3726", x - 5, y, 9, 13);
    },
    tower(c, m, x, top, w) {
      column(c, m.dark, x, top, w, () => masonry(c, m, x - w, top + 14, w * 2, H - top, 25, 14), 8);
      box(c, m.light, x - w/2 - 8, top, w + 16, 9);
      for (let i = x - w/2 - 8; i < x + w/2; i += 18) box(c, m.dark, i + 2, top + 9, 11, 9);
      for (let y = top + 36; y < top + 130; y += 44) { oval(c, "#24251f", x, y, 4, 4); box(c, "#24251f", x - 4, y, 8, 14); }
    },
    deck(c, m, x, top, w) {
      for (const at of [x - w/2 + 5, x + w/2 - 5]) line(c, at, top, at, H, "#6c5233", 6);
      for (let y = top + 8; y < H - 60; y += 58) { line(c, x - w/2 + 5, y, x + w/2 - 5, y + 50, "#8a6b40", 3); line(c, x + w/2 - 5, y, x - w/2 + 5, y + 50, "#8a6b40", 3); }
      box(c, "#8a6b40", x - w/2 - 5, top, w + 10, 9);
      for (let i = x - w/2 - 5; i < x + w/2; i += 11) line(c, i, top, i, top + 8, "#5f4628");
    },
    rock(c, m, x, top, w) {
      const left = x - w/2, right = x + w/2;
      shape(c, m.face, [left, top, right, top, right + 20, top + 34, right + 6, top + 84, right + 24, H, left - 22, H, left - 8, top + 70, left - 18, top + 28]);
      shape(c, m.light, [left, top, right, top, x + 6, top + 20, left - 18, top + 28]);
      shape(c, m.dark, [right, top, right + 20, top + 34, right + 6, top + 84, right + 24, H, x + 8, H, x + 16, top + 40]);
      line(c, x - 8, top + 26, x + 2, top + 70, m.dark, 2);
    },
    roof(c, m, x, top, w) {
      column(c, "#cdbc98", x, top + 36, w - 16, null, 0);
      for (let y = top + 58; y < top + 150; y += 46) for (let i = x - w/2 + 20; i < x + w/2 - 28; i += 34) box(c, "#4a4438", i, y, 12, 18);
      // A flat gun floor cut into the tiles.
      shape(c, "#a4503b", [x - w/2, top + 4, x + w/2, top + 4, x + w/2 + 12, top + 40, x - w/2 - 12, top + 40]);
      for (let i = x - w/2; i <= x + w/2; i += 11) line(c, i, top + 6, i + (i - x) * .2, top + 39, "#7c3a2c");
      box(c, "#7a5a3b", x - w/2 - 2, top, w + 4, 6);
    },
    mound(c, m, x, top, w) {
      c.fillStyle = m.face; c.beginPath(); c.moveTo(x - w * .95, H);
      c.bezierCurveTo(x - w * .7, top + 30, x - w * .55, top, x - w * .4, top); c.lineTo(x + w * .4, top);
      c.bezierCurveTo(x + w * .55, top, x + w * .7, top + 30, x + w * .95, H); c.fill();
      for (let i = 0; i < 12; i++) oval(c, i % 2 ? m.dark : m.light, x - w * .4 + (i * 29) % (w * .8), top + 16 + (i * 37) % 90, 5, 3);
      sacks(c, m, x - w * .45, top, w * .9, 1);
    },
    sacks(c, m, x, top, w) { column(c, m.dark, x, top, w, () => sacks(c, m, x - w, top, w * 2, Math.ceil((H - top) / 12))); sacks(c, m, x - w/2 - 4, top - 4, w + 14, 1); },
    boxes(c, m, x, top, w) {
      // Biscuit boxes and ammunition crates.
      column(c, "#6f5130", x, top, w, () => masonry(c, {face:"#9b7444", light:"#b08a57"}, x - w, top, w * 2, H - top, 34, 19), 4);
      for (let y = top + 9; y < top + 90; y += 38) line(c, x - w/2 + 6, y, x - w/2 + 20, y, "#5a4128", 2);
    },
    gabion(c, m, x, top, w) {
      column(c, m.face, x, top + 34, w, null, 16);
      gabions(c, x - w/2, top + 4, w + 6, 38); box(c, m.light, x - w/2 - 3, top, w + 6, 7);
    },
    casemate(c, m, x, top, w) {
      column(c, m.face, x, top, w, () => {
        for (let i = x - w/2 + 18; i < x + w/2; i += 31) line(c, i, top + 24, i + 2, H, "#6c6e6644", 3);
      }, 6);
      box(c, m.light, x - w/2 - 6, top, w + 12, 11); box(c, m.dark, x - w/2, top + 11, w, 4);
      box(c, m.dark, x - 24, top + 24, 48, 17); box(c, "#22241f", x - 18, top + 29, 36, 8);
    },
    cupola(c, m, x, top, w) {
      column(c, m.face, x, top + 30, w + 10, null, 18);
      box(c, m.light, x - w/2 - 12, top + 30, w + 24, 8);
      c.fillStyle = "#6c726c"; c.beginPath(); c.ellipse(x, top + 30, w/2, 28, 0, Math.PI, TAU); c.fill();
      c.strokeStyle = "#a9afa6"; c.lineWidth = 2; c.beginPath(); c.ellipse(x, top + 30, w/2 - 6, 21, 0, Math.PI * 1.1, Math.PI * 1.55); c.stroke();
      for (let i = x - w/2 + 10; i < x + w/2; i += 17) oval(c, "#4b504b", i, top + 25, 1.8);
      box(c, "#565c56", x - 30, top, 60, 8);
    },
    slag(c, m, x, top, w) {
      shape(c, "#5d5a58", [x - w * .9, H, x - w * .32, top, x + w * .34, top, x + w * .9, H]);
      shape(c, "#4a4847", [x + w * .14, top, x + w * .34, top, x + w * .9, H, x + w * .3, H]);
      for (let i = 0; i < 18; i++) oval(c, i % 2 ? "#706c69" : "#3f3d3c", x - w * .3 + (i * 31) % (w * .6), top + 14 + (i * 43) % 130, 4, 3);
      box(c, "#8a6b40", x - w * .34, top, w * .7, 6);
    }
  };

  // Buildings and walls crowning the position, behind the guns.
  const crowns = {
    // The mission church: the curved parapet, arched door, niches and twin windows.
    alamo(c, m) {
      c.fillStyle = m.face; c.beginPath(); c.moveTo(8, 460); c.lineTo(8, 262); c.lineTo(66, 262);
      c.bezierCurveTo(92, 262, 90, 236, 108, 232); c.bezierCurveTo(116, 204, 176, 204, 184, 232);
      c.bezierCurveTo(202, 236, 200, 262, 226, 262); c.lineTo(286, 262); c.lineTo(286, 460); c.fill();
      c.strokeStyle = m.light; c.lineWidth = 7; c.stroke();
      for (let i = 0; i < 60; i++) box(c, i % 2 ? m.dark + "66" : m.light + "99", 14 + (i * 47) % 252, 268 + (i * 29) % 180, 16, 8);
      box(c, m.light, 8, 328, 278, 7);
      const arch = (x, y, w, h) => { box(c, "#4a3b2a", x - w / 2, y, w, h); oval(c, "#4a3b2a", x, y, w / 2); };
      c.strokeStyle = m.dark; c.lineWidth = 9; c.beginPath(); c.arc(146, 386, 34, Math.PI, TAU); c.stroke();
      arch(146, 386, 50, 74);
      for (const x of [62, 230]) { arch(x, 290, 22, 26); arch(x, 372, 18, 34); }
      arch(146, 290, 24, 28);
    },
    // The stone blockhouse of the post, its signal tower and the heliograph on top.
    samana(c, m) {
      const stones = (x, y, w, h) => {
        box(c, m.face, x, y, w, h);
        for (let row = 0; row * 17 < h - 8; row++) for (let i = x + 3 + (row % 2) * 11; i < x + w - 14; i += 25) box(c, (i + row) % 3 ? m.dark + "77" : m.light, i, y + 4 + row * 17, 20, 12);
      };
      stones(6, 290, 262, 190);
      for (let x = 6; x < 260; x += 32) box(c, m.face, x, 272, 20, 19);
      for (let x = 30; x < 250; x += 46) box(c, "#2f261b", x, 318, 6, 20);
      stones(32, 176, 92, 116);
      box(c, m.light, 26, 170, 104, 9);
      for (let x = 30; x < 124; x += 24) box(c, m.face, x, 156, 15, 15);
      for (const y of [204, 244]) box(c, "#2f261b", 74, y, 8, 22);
      // Heliograph: a mirror on a tripod, flashing the news to Lockhart.
      for (const x of [104, 112, 122]) line(c, 113, 142, x, 170, "#4c4132", 2);
      oval(c, "#fdfbe8", 113, 139, 8); oval(c, "#cfe0e6", 113, 139, 5);
      for (const [dx, dy] of [[22,-6], [16,-18], [18,8]]) line(c, 122, 136, 122 + dx, 136 + dy, "#fff7c8", 1.5);
    },
    // The church of San Luis de Tolosa: a plain stone front with its gable, arched door and belfry.
    baler(c, m) {
      box(c, m.face, 96, 250, 184, 224);
      shape(c, m.face, [90,252, 188,190, 286,252]); line(c, 90, 252, 188, 190, m.dark, 7); line(c, 188, 190, 286, 252, m.dark, 7);
      box(c, m.face, 10, 164, 88, 310); box(c, m.light, 4, 158, 100, 9); box(c, m.light, 4, 240, 100, 6);
      shape(c, "#8d5a3f", [6,160, 54,118, 102,160]);
      line(c, 54, 120, 54, 90, "#3f2e22", 4); line(c, 44, 100, 64, 100, "#3f2e22", 4);
      line(c, 188, 190, 188, 162, "#3f2e22", 4); line(c, 179, 172, 197, 172, "#3f2e22", 4);
      for (let i = 0; i < 70; i++) box(c, i % 2 ? m.dark + "55" : m.light + "99", 14 + (i * 47) % 252, 254 + (i * 29) % 200, 17, 8);
      const arch = (x, y, w, h) => { box(c, "#3b2f24", x - w / 2, y, w, h); oval(c, "#3b2f24", x, y, w / 2); };
      arch(54, 196, 30, 34); oval(c, "#c9a13f", 54, 206, 9, 11); box(c, "#c9a13f", 44, 214, 20, 4);
      arch(188, 392, 56, 82);
      c.strokeStyle = m.dark; c.lineWidth = 8; c.beginPath(); c.arc(188, 392, 34, Math.PI, TAU); c.stroke();
      arch(188, 290, 30, 30);
      for (const x of [128, 248]) arch(x, 326, 18, 34);
      for (const x of [34, 74]) arch(x, 300, 14, 28);
      // Sandbags in the windows.
      for (const [x, y] of [[188,318], [128,360], [248,360]]) sacks(c, m, x - 20, y - 10, 46, 1);
    },
    elherri(c) {
      for(const [x,y,s] of [[80,360,1.05],[235,389,.8]]) wagon(c,x,y,s);
      for(const [x,y] of [[20,366],[284,410],[340,435]]) { oval(c,"#887457",x,y,32,12); oval(c,"#b8a786",x-3,y-4,25,7); }
    },
    paardenberg(c) {
      for(const [x,y,s] of [[75,395,1.2],[228,414,1.05]]) wagon(c,x,y,s);
      for(let x=10;x<290;x+=38) oval(c,"#7e6a49",x,405+(x%3)*3,24,8);
    },
    pennsylvania(c, m) { for (const [x, y, rx] of [[20,344,48], [150,326,38], [234,296,30], [360,330,34]]) { oval(c, m.dark, x, y, rx, rx * .7); oval(c, m.face, x - 4, y - 4, rx * .8, rx * .52); } },
    lorraine(c) { house(c, 16, 432, 150, 150, "#d5c8ab", "#a4503b"); house(c, 182, 432, 96, 96, "#c8bb9d", "#8f4636"); spire(c, 64, 282, 40); },
    balkan(c, m) { gabions(c, 4, 282, 116, 26); },
    natal(c) {
      house(c, 6, 472, 190, 120, "#c9ad7c", "#9c8246");
      for (let x = 14; x < 196; x += 9) line(c, x, 352, x - 6, 284, "#b59a58", 2);
      house(c, 208, 476, 96, 62, "#b8996a", "#8a7340");
    },
    sudan(c, m) {
      // The Governor-General's palace.
      box(c, "#efe3c4", 6, 214, 190, 190); box(c, "#dccb9f", 0, 206, 202, 10); box(c, "#dccb9f", 6, 300, 190, 7);
      for (let row = 0; row < 2; row++) for (let x = 18; x < 180; x += 33) { const y = 232 + row * 90; box(c, "#5a4a35", x, y + 9, 19, 38); oval(c, "#5a4a35", x + 9.5, y + 10, 9.5, 10); }
      trees.palm(c, "#5f7a45", 250, 400, 112);
    },
    peking(c, m) {
      pagoda(c, 92, 320, 1.15);
      for (let x = 0; x < 190; x += 30) box(c, m.face, x, 306, 18, 15);
      c.save(); trace(c, materials.peking.mass); c.clip(); masonry(c, m, 0, 322, 440, H - 322, 36, 17); c.restore();
    },
    liaodong(c, m) { shape(c, m.face, [0,292, 0,226, 40,210, 130,210, 168,280]); box(c, m.light, 0, 206, 138, 9); box(c, "#22241f", 30, 236, 60, 14); },
    tannenberg(c) { house(c, 8, 430, 150, 112, "#a2654d", "#a4503b"); house(c, 178, 440, 104, 76, "#d5c8ab", "#8f4636"); spire(c, 130, 300, 34); },
    morhange(c) { house(c, 8, 420, 140, 106, "#d5c8ab", "#a4503b"); house(c, 170, 444, 108, 80, "#c9a27c", "#8f4636"); spire(c, 140, 312, 46); },
    mons(c) { house(c, 4, 474, 128, 120, "#a2654d", "#55565c"); house(c, 148, 474, 110, 86, "#b0765c", "#4c4d52"); box(c, "#7a4a3a", 22, 260, 18, 70); },
    liege(c, m) { oval(c, m.face, 120, 374, 120, 34); oval(c, "#6c726c", 70, 344, 38, 24); box(c, "#4b504b", 96, 332, 46, 7); },
    shandong(c, m) { shape(c, m.face, [0,332, 0,238, 40,222, 140,222, 180,318]); box(c, m.light, 0, 218, 150, 9); oval(c, "#6f7268", 76, 222, 36, 22); box(c, "#565a52", 104, 208, 46, 6); }
  };

  function works(c, scenario) {
    const m = materials[scenario.theme];
    if (!m) return;
    crowns[scenario.theme]?.(c, m);
    shape(c, m.dark, m.mass);
    c.save(); trace(c, m.mass); c.clip();
    for (let i = 0; i < 90; i++) oval(c, i % 3 ? m.face : m.light + "66", (i * 89) % 450, 300 + (i * 53) % 390, 16 + i % 13, 5 + i % 4);
    c.restore();
    if (scenario.theme === "peking") crowns.peking(c, m);
    // Higher positions first so the lower ones stand in front of them.
    for (const [x, y, kind, width] of [...scenario.spots].sort((a, b) => a[1] - b[1])) (pedestals[kind] || pedestals.wall)(c, m, x, y + 5, width);
    // Spoil and debris at the foot of the works.
    for (let i = 0; i < 46; i++) oval(c, i % 2 ? m.dark : m.light, (i * 97) % 450, 668 + (i * 31) % 32, 4 + i % 6, 3 + i % 4);
  }

  // What the sky turns to when the weather does. Night is painted lighter than it looks: the game lays its dark veil over it.
  const skies = {
    night:{sky:["#3c5288","#7d8fb4"]},
    fog:{sky:["#b4babb","#dcded8"], cloud:"#c9cdc9", sun:"#e9e9e0", haze:"216,219,212"},
    dust:{sky:["#bda27c","#e3cfa6"], cloud:"#cdb38699", sun:"#efdcae", haze:"212,188,146"},
    rain:{sky:["#8b96a3","#c2c7c6"], cloud:"#747f8c", haze:"170,178,182"}
  };
  // Where the sun and moon go down behind the hills.
  const HORIZON = 250;
  // The moon hangs where the sun does by day.
  const moon = handset ? {x:1170, y:105 * .35, r:29} : {x:1170, y:105 * .6, r:36};
  const clamp01 = n => Math.max(0, Math.min(1, n));
  // It climbs out of the hills in the second half of dusk.
  const moonAt = night => ({x:moon.x, r:moon.r, y:HORIZON + (moon.y - HORIZON) * Math.sin(clamp01((night - .4) / .6) * Math.PI / 2)});

  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const paint = (colour, alpha = 1) => `rgba(${colour.map(Math.round)},${alpha})`;
  // Dawn, day, sundown and night. `sunk` is how low the sun has gone: past 1.2 it is out of sight.
  const hours = [
    {night:.25, glow:.7, sunk:.55, sunX:1520, sky:["#8d86ae","#f5c6a0"]},
    {night:0, glow:0, sunk:0, sunX:1370},
    {night:.25, glow:1, sunk:.6, sunX:950, sky:["#66598c","#f0975c"]},
    {night:1, glow:0, sunk:1.35, sunX:950, sky:skies.night.sky}
  ];

  // The light at any moment: each whole step of the clock is the next time of day, starting at dawn.
  function hour(scenario, clock) {
    const step = Math.floor(clock) % 4, t = clock % 1, f = t * t * (3 - 2 * t);
    const from = hours[step], to = hours[(step + 1) % 4], mix = key => from[key] + (to[key] - from[key]) * f;
    const colours = time => (time.sky || themes[scenario.theme].sky).map(rgb), next = colours(to);
    return {night:mix("night"), glow:mix("glow"), sunk:mix("sunk"),
      // The sun crosses back to the east while it is out of sight.
      sunX:step === 3 ? to.sunX : mix("sunX"),
      sky:colours(from).map((colour, i) => blend(colour, next[i], f))};
  }

  // The sky's two colours at this time of day, part way into any weather. Murk shows less after dark.
  function skyColours(air, day) {
    let colours = day.sky;
    for (const kind of ["fog", "dust", "rain"]) if (air[kind]) colours = colours.map((colour, i) => blend(colour, rgb(skies[kind].sky[i]), air[kind] * (1 - .75 * air.night)));
    return colours;
  }

  function puff(c, x, y, s) {
    c.beginPath();
    for (const [dx, dy, rx, ry] of [[0, 0, 55, 12], [35, -9, 38, 15], [-30, -5, 29, 10]]) {
      c.moveTo(x + (dx + rx) * s, y + dy * s); c.ellipse(x + dx * s, y + dy * s, rx * s, ry * s, 0, 0, TAU);
    }
    c.fill();
  }

  // Painted afresh every frame, so the sun can set and the clouds roll in. `air` holds how far night and each weather have set in, 0 to 1.
  function paintSky(c, scenario, air, time, day) {
    const theme = themes[scenario.theme], n = air.night, murk = Math.max(air.fog, air.dust, air.rain), glow = day.glow;
    const [top, bottom] = skyColours(air, day);
    const gradient = c.createLinearGradient(0, 0, 0, 500 - 240 * n); gradient.addColorStop(0, paint(top)); gradient.addColorStop(1, paint(bottom)); box(c, gradient, 0, 0, W, H);
    // There is only a strip of sky, so the sun and clouds sit higher and smaller, on phones most of all.
    const [high, small] = handset ? [.35, .7] : [.6, .85];
    c.save();
    if (n > .55) {
      c.globalAlpha = clamp01((n - .55) / .4) * (1 - murk);
      for (let i = 0; i < 150; i++) oval(c, i % 4 ? "#dfe6ff" : "#ffffff", (i * 733 + i * i * 17) % W, (i * 89 + i * i * 7) % (handset ? 130 : 240), i % 13 ? 1.2 : 2.3);
    }
    if (n > .4) {
      const {x, y, r} = moonAt(n);
      c.globalAlpha = 1 - murk;
      oval(c, "#c9d6ff2e", x, y, r * 1.7); oval(c, "#fbf8e6", x, y, r);
      for (const [dx, dy, size] of [[-.35,-.2,.24], [.22,.3,.18], [.3,-.38,.11], [-.12,.45,.09], [.55,.05,.08]]) oval(c, "#d9d6c4", x + dx * r, y + dy * r, size * r);
    }
    if (day.sunk < 1.2) {
      const sink = day.sunk, x = day.sunX, y = 105 * high + (HORIZON - 105 * high) * sink * sink;
      const setting = colour => paint(blend(rgb(colour), rgb("#ef7f3d"), glow));
      const thin = 1 - Math.max(air.fog, air.dust), up = clamp01((1.2 - sink) / .2);
      c.globalAlpha = up * (1 - murk); oval(c, setting(theme.halo), x, y, (66 + 20 * sink) * small);
      c.globalAlpha = up * thin * (1 - air.rain); oval(c, setting(theme.sun), x, y, 49 * small);
      for (const kind of ["fog", "dust"]) if (air[kind]) { c.globalAlpha = up * air[kind] * (1 - air.rain); oval(c, setting(skies[kind].sun), x, y, 49 * small); }
    }
    c.globalAlpha = 1;
    const fair = (1 - n) * (1 - murk);
    if (fair > 0) {
      c.fillStyle = paint(blend(rgb("#f0eedd"), rgb("#f4a47c"), glow), .6 * fair);
      for (const [x, y, s] of [[770,87,1.3], [1580,185,.9], [1080,180,.7]]) puff(c, (x + time * 3 + 100) % (W + 200) - 100, y * high, s * small);
    }
    // Overcast: a bank of cloud that drifts in from the right until it covers the sky.
    for (const kind of ["fog", "dust", "rain"]) {
      const w = air[kind];
      if (!w) continue;
      c.globalAlpha = w * (skies[kind].cloud.length > 7 ? parseInt(skies[kind].cloud.slice(7), 16) / 255 : 1);
      c.fillStyle = skies[kind].cloud.slice(0, 7);
      for (let i = 0; i < 16; i++) puff(c, i * 125 + (i * 61) % 70 + (1 - w) * (W + 200 - i * 40), (25 + (i * 53) % 130) * high, (1.5 + i % 3 * .4) * small);
    }
    c.restore();
  }

  // Murk swallows the distance.
  const HAZE = {top:180-RISE,height:360,ramp:.4,shoulder:.75};
  const hazeStrength = (kind,strength) => (kind==="rain"?.35:.8)*strength;
  function haze(c, air) {
    for (const kind of ["fog", "dust", "rain"]) {
      if (!air[kind]) continue;
      const murk = c.createLinearGradient(0, HAZE.top, 0, HAZE.top+HAZE.height), thick = hazeStrength(kind,air[kind]);
      for (const [stop, alpha] of [[0, 0], [HAZE.ramp, thick * HAZE.shoulder], [.65, thick], [1, 0]]) murk.addColorStop(stop, `rgba(${skies[kind].haze},${alpha})`);
      c.fillStyle = murk; c.fillRect(0, HAZE.top, W, HAZE.height);
    }
  }

  const layer = () => { const canvas = document.createElement("canvas"); canvas.width = W; canvas.height = H; return canvas; };

  // The parts that never change: the land, clear above the hills, and the works in front of the haze.
  function scenery(scenario) {
    if (scenario.ship) return window.HometreeShip.scenery();
    const theme = themes[scenario.theme];
    const land = layer(), front = layer();
    const c = land.getContext("2d");
    // The landscape is painted low and then raised, to give the battle more ground and less sky.
    c.save(); c.translate(0, -RISE);
    const foot = H + RISE;
    ridge(c, theme.far, 355, [[240,270,375,350,575,290], [850,200,1010,355,1230,275], [1460,205,1630,310,1800,260]], 500);
    ridge(c, theme.mid, 390, [[250,320,350,425,570,345], [780,275,960,380,1160,340], [1410,285,1580,405,1800,320]], 505);
    features[scenario.theme]?.(c, theme);
    const spacing = scenario.theme === "forest" ? 1 : 3;
    for (let i = 0; i < 100; i += spacing) {
      trees[theme.tree](c, theme.trees[i % 3 === 0 ? 0 : 1], i * 20 + ((i * 37) % 13), 390 + Math.sin(i * .27) * 11, 20 + (i * 19) % 37);
    }
    ridge(c, theme.ground[0], 425, [[410,383,635,450,900,409], [1230,363,1530,430,1800,395]], foot);
    ridge(c, theme.ground[1], 500, [[360,452,650,505,950,465], [1250,440,1570,488,1800,453]], foot);
    ridge(c, theme.ground[2], 615, [[340,570,580,640,950,595], [1300,560,1580,620,1800,580]], foot);
    c.strokeStyle = theme.tuft + "88"; c.lineWidth = 2;
    for (let i = 0; i < Math.ceil((225 + RISE) / 12); i++) { const y = 475 + i * 12; c.beginPath(); c.moveTo(490 + (i*179) % 1000, y); c.quadraticCurveTo(700 + (i*179) % 800, y - 5, 850 + (i*179) % 800, y); c.stroke(); }
    for (let i = 0; i < 340; i++) {
      const x = 410 + (i * 137) % 1390, y = 455 + (i * i * 31 + i * 73) % (235 + RISE), s = 2 + (i * 17) % 5;
      line(c, x, y, x - 2, y - s, theme.tuft); line(c, x, y, x + 3, y - s * .7, theme.tuft);
      if (i % 11 === 0) oval(c, i % 2 ? "#eee6bd" : "#d6b77d", x + 2, y - s, 2);
    }
    c.fillStyle = "#f7f3e0"; c.font = "italic 15px Georgia"; c.fillText(theme.note, 1500, 423);
    c.restore();
    if (scenario.theme==="peking") pekingDistrict(c);
    if (scenario.fort) liegeField(c, theme);
    if (scenario.mission) window.HometreeRorke.paint(front.getContext("2d"));
    else if (scenario.camp) { window.HometreeCamp.hill(c, theme); window.HometreeCamp.camp(front.getContext("2d")); }
    else if (scenario.fort) window.HometreeLiege.paint(front.getContext("2d"), materials[scenario.theme]);
    else works(front.getContext("2d"), scenario);
    return {land, front};
  }

  // The colours flying over the works; drop lowers them down the pole.
  function banner(c, scenario, time, army = scenario.defender, drop = 0, draw = drawFlag) {
    if (!scenario.flagAt) return;
    const [x, y] = scenario.flagAt;
    line(c, x, y + 108, x, y, "#5f4a2f", 4); oval(c, "#d4ad51", x, y - 2, 4);
    draw(c, army, x + 2, y + 4 + drop, 62, 40, time * 5);
  }

  // Where smoke rises in the distance, per theatre.
  const smoke = {crimea:[1500,370], pennsylvania:[960,370], lorraine:[1530,372], balkan:[1410,370], sudan:[1400,360], peking:[900,380], liaodong:[895,270], mons:[1226,252], liege:[960,374], shandong:[842,372], bighorn:[1290,352], tannenberg:[1100,366], alamo:[1080,378], samana:[1150,370], baler:[1470,375], morhange:[1240,372]};

  // Small signs of life drawn over the still landscape every frame.
  // `clear` fades the birds away as the weather closes in.
  function ambient(c, scenario, time, clear) {
    const at = smoke[scenario.theme] && [smoke[scenario.theme][0], smoke[scenario.theme][1] - (smoke[scenario.theme][0] > 450 ? RISE : 0)];
    if (at) for (let i = 0; i < 6; i++) {
      const age = (time * .09 + i / 6) % 1;
      c.globalAlpha = .34 * (1 - age);
      oval(c, "#6f6e68", at[0] + age * 70 + Math.sin(age * 8 + i) * 5, at[1] - age * 110, 6 + age * 20, 5 + age * 15);
    }
    c.globalAlpha = 1;
    // Birds keep to the strip of sky above the hills.
    const [ceiling, spread] = handset ? [14, 7] : [22, 9];
    c.globalAlpha = clear;
    for (let i = 0; i < (clear > 0 ? 5 : 0); i++) {
      const x = (time * (14 + i * 3) + i * 397) % (W + 120) - 60, y = ceiling + i * spread + Math.sin(time * .7 + i) * 6, wing = Math.sin(time * 6 + i * 2) * 3;
      line(c, x - 6, y - wing, x, y, "#59665a", 1.5); line(c, x, y, x + 6, y - wing, "#59665a", 1.5);
    }
    c.globalAlpha = 1;
    // Drifting dust, petals or leaves.
    const fleck = {balkan:"#b0763c", pennsylvania:"#c9d59a", forest:"#8faf6f", sudan:"#e9d29a", natal:"#d9c486", bighorn:"#d8c58a", alamo:"#d9c08a", samana:"#d9c08a", baler:"#8fbf6a"}[scenario.theme];
    if (fleck) for (let i = 0; i < 18; i++) {
      const x = W - (time * (22 + i % 5 * 7) + i * 211) % (W + 40), y = 200 + (i * 73) % 440 + Math.sin(time * 1.3 + i) * 14;
      oval(c, fleck, x, y, 3, 1.7);
    }
  }

  // Stakes around the Hometree have no entry of their own.
  const material = theme => materials[theme] || {face:"#8a6a42", dark:"#5f4628", light:"#b08a55"};

  // The colour at the top of the painted sky, under the same veil the weather lays over the field.
  const sunset = {colour:"#ffa66b",alpha:.45};
  const veils = {night:[10,18,44,.64], rain:[48,62,86,.2]};
  function sky(air, day) {
    let top = skyColours(air, day)[0];
    // The raised horizon lets the leading edge of ground haze overlap the sky.
    const mist=HAZE.shoulder*Math.max(0,-HAZE.top)/(HAZE.height*HAZE.ramp);
    for (const kind of ["fog","dust","rain"]) if (air[kind]) top=blend(top,skies[kind].haze.split(",").map(Number),mist*hazeStrength(kind,air[kind]));
    const tint=rgb(sunset.colour), strength=day.glow*sunset.alpha;
    top=top.map((value,i)=>value*(1-strength+strength*tint[i]/255));
    for (const [kind, [r, g, b, alpha]] of Object.entries(veils)) top = blend(top, [r, g, b], alpha * (kind === "night" ? clamp01((air.night - .2) / .8) : air[kind]));
    return paint(top);
  }

  return {scenery, paintSky, haze, banner, ambient, material, sky, moonAt, hour, sunset};
})();
