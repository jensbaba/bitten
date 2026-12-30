/* src/97-v15-wild-art.js: @chunk wildart. The pictures of the v15 wild pack: icons of the powerups, curses and downgrades, and the
   things they put in a room. Loaded when the first of them has to be drawn (src/95 icon15), so it costs nothing at the start.
   An icon is a list of shapes in hundredths of the radius, separated by '|', drawn in order with a dark outline.
   c circle x,y,r | e ellipse x,y,rx,ry | r box x,y,w,h | p polygon x,y,... | l line width,x,y,... | g glow x,y,r,alpha | t text size,x,y,words */
(function () {
  'use strict';
  const O = '#1a1210';
  const ICON = {
    mug_w: 'r#e8e2d0,-50,-45,80,95|l#e8e2d0,14,30,-20,62,-15,62,20,30,28|r#6a3a1a,-42,-45,64,16|l#b8b0a0,6,-20,-65,-10,-85|l#b8b0a0,6,5,-65,15,-85',
    echo_w: 'c#4a2c18,-45,0,22|l#ffd27a,9,0,-40,18,0,0,40|l#e8b060,7,30,-55,52,0,30,55|l#a87a3a,5,58,-70,84,0,58,70',
    crossfire_w: 'l#e83a50,6,-80,-80,80,80|l#e83a50,6,80,-80,-80,80|c#4a2c18,-70,-70,18|c#4a2c18,70,-70,18|c#4a2c18,-70,70,18|c#4a2c18,70,70,18|c#ffd27a,0,0,14',
    pocket_w: 'g#9a5aff,0,0,95,50|e#2a1040,-45,0,26,60|e#9a5aff,-45,0,14,42|e#2a1040,45,0,26,60|e#5ad8ff,45,0,14,42|c#4a2c18,0,0,14',
    bowling_w: 'c#2a3a8a,0,10,68|c#0a1030,-8,-22,9|c#0a1030,18,-26,9|c#0a1030,8,-2,9|e#8aa0ff,-34,-20,12,20',
    money_w: 'r#3a8a4a,-80,-42,160,84|r#8ad88a,-68,-30,136,60|c#3a8a4a,0,0,24|t#e8ffe8,40,0,2,$',
    breath_w: 'c#e8402e,-20,8,58|e#5a0a10,14,18,16,12|l#dff4ff,8,40,0,85,-20|l#dff4ff,8,42,16,92,16|l#dff4ff,8,40,32,85,52',
    juggler_w: 'l#ece2d4,5,-60,40,-40,-40,0,-65,40,-40,60,40|c#d8c454,-52,-10,18|c#6ad86a,0,-62,18|c#e2604e,52,-10,18|r#f2c8a0,-80,40,34,22|r#f2c8a0,46,40,34,22',
    snowball_w: 'c#dff0ff,20,15,60|c#ffffff,0,-5,20|c#cfe4f8,-55,50,24|c#cfe4f8,-78,72,12',
    mines_w: 'e#3a3a40,0,30,72,34|e#6a6a74,0,18,58,28|c#ff3a2a,0,2,14|l#3a3a40,10,-50,0,-66,-22|l#3a3a40,10,50,0,66,-22|g#ff3a2a,0,0,60,40',
    second_w: 'l#ffd27a,12,-70,40,20,40,55,0,20,-40,-30,-40|p#ffd27a,-70,-40,-24,-66,-24,-14|c#4a2c18,-70,40,16',
    moonwalk_w: 'e#56566a,-20,40,46,20|r#56566a,-10,-60,34,95|r#ffffff,-12,-10,38,26|l#9ab8ff,6,40,62,85,62|l#9ab8ff,6,40,42,70,42|c#fff6c8,60,-55,24',
    voodoo_w: 'e#a87a4a,0,20,36,48|c#a87a4a,0,-40,32|l#1a1210,6,-18,-48,-4,-34|l#1a1210,6,-4,-48,-18,-34|c#1a1210,14,-41,6|l#d8dde6,5,20,0,75,-40|c#e83a50,78,-44,10',
    karma_w: 'c#f2ecd8,0,0,72|p#1a1210,0,-72,40,-60,68,-24,72,0,60,40,28,68,0,72,-20,40,0,0,20,-36|c#1a1210,-4,-36,12|c#f2ecd8,4,36,12',
    glitch_w: 'r#2a5ad8,-75,-55,150,95|t#ffffff,62,-30,-10,:(|r#ff3ad8,-85,-20,50,8|r#3affd8,30,10,60,8|r#6a6a78,-25,40,50,14',
    socks_w: 'p#e8742a,-45,-75,5,-75,8,10,60,30,55,62,-20,62,-48,30|l#f2e6d0,8,-44,-55,6,-55|p#ffe85a,60,-70,34,-20,52,-20,40,20,80,-36,60,-36',
    butterfly_w: 'e#b05aff,-38,-26,36,30|e#ff7af0,-30,30,26,24|e#b05aff,38,-26,36,30|e#ff7af0,30,30,26,24|r#1a1210,-6,-45,12,90|l#1a1210,4,0,-45,-18,-75|l#1a1210,4,0,-45,18,-75',
    domino_w: 'r#f2ecd8,-75,-40,34,85|c#1a1210,-58,-18,6|c#1a1210,-58,24,6|p#f2ecd8,-14,-42,18,-30,-12,50,-42,38|p#f2ecd8,42,-20,64,4,6,60,-14,36|l#1a1210,4,-24,2,0,10',
    pinata_w: 'r#ff5ab4,-55,-20,95,45|r#ffd84a,-55,-5,95,14|p#5ad8ff,40,-20,75,-60,85,-25,50,0|r#ff8a2a,-50,25,16,40|r#5ad85a,20,25,16,40|l#ece2d4,4,0,-20,0,-90',
    dejavu_w: 'c#7a5ad8,-28,0,46|c#b8a0ff,28,0,46|t#ffffff,46,-28,2,1|t#1a1210,46,28,2,1',
    finale_w: 'l#ffd84a,6,0,0,0,-85|l#ff5a8a,6,0,0,60,-60|l#5ad8ff,6,0,0,85,0|l#ffd84a,6,0,0,60,60|l#ff5a8a,6,0,0,-60,-60|l#5ad8ff,6,0,0,-85,0|l#8aff8a,6,0,0,-60,60|c#ffffff,0,0,18',
    boots_w: 'p#5a8a3a,-45,-80,0,-80,4,10,65,28,65,55,-45,55|r#2a1a0c,-48,55,116,14|c#c8e88a,-28,-50,8|c#c8e88a,-12,-25,8|c#c8e88a,-30,0,8|c#c8e88a,-5,24,8',
    lasso_w: 'l#c89a5a,10,-30,-60,20,-75,65,-45,55,0,0,15,-50,-5,-60,-35,-30,-60|l#c89a5a,10,0,15,-10,50,-60,80|l#8a5a2a,4,-20,-62,30,-72,64,-40',
    pacman_w: 'r#3a4ad8,-85,-80,14,160|r#3a4ad8,71,-80,14,160|p#ffd84a,40,-40,0,-55,-45,-30,-50,15,-20,50,25,45,45,25,0,0|c#ffe8a0,62,0,8|c#1a1210,-5,-28,7',
    potato_w: 'e#b87a3a,0,10,66,48|c#8a5a2a,-26,0,6|c#8a5a2a,20,24,6|c#8a5a2a,30,-6,5|l#ff6a2a,8,-20,-48,-10,-70,-22,-90|l#ff6a2a,8,18,-46,28,-68,16,-88',
    rod_w: 'l#a8b0c0,10,0,85,0,-30|c#d8dde6,0,-36,12|r#6a6a78,-34,70,68,16|p#ffe85a,16,-95,-24,-52,0,-52,-8,-26,30,-66,8,-66',
    tornado_w: 'e#c8d8e8,0,-55,64,18|e#a8b8c8,4,-25,46,14|e#c8d8e8,-4,2,32,11|e#a8b8c8,4,26,20,8|e#c8d8e8,-2,48,11,6|c#8a9aa8,0,68,5',
    anvil_w: 'p#5a5f6a,-80,-45,60,-45,60,-20,30,-8,22,20,48,42,48,60,-48,60,-48,42,-22,20,-30,-8,-80,-30|l#9aa0ac,6,-70,-38,52,-38',
    hopscotch_w: 'r#ff7af0,-30,-85,60,50|r#7af0ff,-62,-30,60,50|r#b4ff3a,2,-30,60,50|r#ffd27a,-30,25,60,50|t#1a1210,34,0,-60,3|t#1a1210,34,0,50,1',
    rocks_w: 'p#7a7480,-70,50,-60,-20,-20,-50,35,-45,70,0,65,50|c#1a1210,-22,-8,8|c#1a1210,22,-8,8|e#1a1210,0,22,22,12|l#ffd27a,7,-20,-62,-60,-90|l#ffd27a,7,20,-60,60,-90',
    cement_w: 'r#9a9aa0,-70,15,140,60|e#b8b8be,0,15,70,16|l#5a8a3a,24,-10,10,-20,-30,15,-60|c#5a8a3a,18,-66,20|c#1a1210,24,-70,5',
    charmer_w: 'l#c89a5a,14,-75,60,20,-10|e#c89a5a,38,-28,24,18|c#1a1210,-45,36,5|c#1a1210,-22,16,5|t#ff7af0,60,58,-68,♪|t#7af0ff,50,-40,-50,♫',
    duck_w: 'e#ffd23a,-8,28,60,38|c#ffd23a,28,-28,34|p#ff8a1e,56,-34,92,-22,56,-12|c#1a1210,34,-38,7|e#e8b41e,-20,24,28,16',
    cart15: 'p#c8d0d8,-70,-45,60,-45,45,20,-50,20|l#6a7078,6,-40,-45,-30,20|l#6a7078,6,-5,-45,-3,20|l#6a7078,6,28,-45,22,20|l#e83a50,9,60,-45,85,-70|c#2a2a30,-35,48,14|c#2a2a30,30,48,14',
    lamp_w: 'p#ff8ad8,-30,-60,30,-60,45,45,-45,45|c#ff5a2a,-8,18,17|c#ff8a3a,12,-14,13|c#ffb43a,-6,-40,9|p#8a8f9a,-26,-85,26,-85,30,-60,-30,-60|p#8a8f9a,-45,45,45,45,30,80,-30,80',
    speedrun_w: 'c#ece2d4,0,10,66|c#fbf6ea,0,10,54|r#ece2d4,-12,-85,24,24|l#e83a50,9,0,10,28,-26|l#1a1210,6,0,10,0,-24|t#1a1210,24,0,40,0:08',
    overtime_w: 'r#3a4a6a,-70,-60,140,120|r#9fd8ff,-56,-46,112,50|t#1a1210,44,0,-20,+18|r#e83a50,-50,20,30,24|r#8fc24a,-10,20,30,24|r#ffd23a,30,20,20,24',
    corner_w: 'r#8a6a4a,-80,10,120,20|r#6a4a2a,-74,30,12,45|r#6a4a2a,22,30,12,45|r#cfe4ff,-60,-75,70,60|l#1a1210,5,-25,-75,-25,-15|r#2a2a30,45,-20,35,90',
    centre_w: 'g#fff2a0,0,30,90,55|p#fff2c4,-10,-85,10,-85,60,60,-60,60|e#ffe8a0,0,60,62,20|c#e8402e,0,34,24|r#3a3a44,-20,-98,40,20',
    group_w: 'c#5a8a3a,-45,10,28|c#5a8a3a,45,10,28|c#7ab84a,0,-10,34|c#1a1210,-8,-14,5|c#1a1210,8,-14,5|t#ffd84a,40,0,66,-%',
    lone_w: 'c#e83a50,0,0,75|c#f2ecd8,0,0,55|c#e83a50,0,0,35|c#f2ecd8,0,0,14|l#1a1210,6,0,-95,0,95|l#1a1210,6,-95,0,95,0',
    crystal_w: 'g#b8a0ff,0,-10,95,45|c#c8b8ff,0,-10,58|c#ffffff,-20,-32,14|c#e83a50,8,0,14|p#8a5a2a,-50,50,50,50,65,82,-65,82',
    paper_w: 'p#ffd84a,-75,45,-75,-35,-40,5,0,-55,40,5,75,-35,75,45|p#e83a50,-75,45,75,45,75,62,-75,62|l#e8b41e,5,-40,20,-20,30|l#e8b41e,5,20,12,45,28',
    roulette_w: 'c#8a5a2a,0,0,82|c#1a8a3a,0,0,68|p#e83a50,0,0,-20,-65,20,-65|p#e83a50,0,0,-20,65,20,65|p#1a1210,0,0,65,-20,65,20|p#1a1210,0,0,-65,-20,-65,20|c#ffd84a,0,0,18|c#ffffff,38,-38,8',
    insure_w: 'p#3a6ad8,0,-85,70,-55,62,25,0,85,-62,25,-70,-55|p#8ab0ff,0,-68,54,-44,48,18,0,65,-48,18,-54,-44|c#ffd84a,0,-5,30|t#7a5208,38,0,-3,3',
    loan_w: 'p#6a7a9a,-90,20,-40,-20,0,-75,20,-20,80,-10,95,-35,90,25,40,45,-50,45|p#f2f4ff,-60,30,40,32,-20,45|c#1a1210,-48,8,6|t#ffd84a,44,14,14,$',
    interest_w: 'c#f2c230,-40,42,26|c#f2c230,5,42,26|c#f2c230,-18,10,26|l#8fe07a,11,-60,-10,-15,-45,15,-25,70,-80|p#8fe07a,45,-88,84,-92,78,-52',
    cleaning_w: 'l#c89a5a,10,50,-85,-10,20|p#e8c83a,-10,10,18,34,-20,80,-65,50|l#8a6a1a,4,0,30,-35,66|l#8a6a1a,4,-10,22,-50,55|c#dff4ff,50,30,10|c#dff4ff,70,55,7',
    fortune_w: 'p#e8b060,-75,20,-50,-35,0,-50,50,-35,75,20,30,0,0,30,-30,0|r#fbf6ea,-10,10,75,24|l#c3243a,4,0,18,55,18|l#c3243a,4,0,26,40,26',
    refund_w: 'r#3a6ad8,-75,-40,150,95|p#8ab0ff,-75,-40,75,-40,0,20|c#ffd84a,45,40,28|t#7a5208,34,45,42,+',
    friday_w: 'p#5a5468,-70,-20,-20,-70,60,-70,60,10,10,60|c#f2ecd8,38,-48,9|t#ffd84a,46,2,-6,40%',
    change_w: 'c#f2c230,-30,20,30|c#f2c230,30,-25,24|l#fff2b0,6,-80,60,-60,42|l#fff2b0,6,-10,5,10,-10|p#fff2b0,60,-85,70,-60,90,-50,62,-46',
    heavyair_w: 'e#a8b8c8,0,-40,70,20|e#8a9aa8,0,0,78,20|e#a8b8c8,0,40,70,20|c#d8c454,-10,0,14|l#ece2d4,6,20,0,50,0',
    eye_w: 'g#ff3ad8,0,0,95,40|e#f2ecd8,0,0,80,46|c#b05aff,0,0,34|c#1a0a20,0,0,16|c#ffffff,-10,-12,8|l#1a1210,6,-50,-45,-62,-68|l#1a1210,6,0,-54,0,-80|l#1a1210,6,50,-45,62,-68',
    mob_w: 'c#e8402e,-45,-20,26|c#8fc24a,45,-20,26|c#ffd23a,-30,40,26|c#ff8a1e,32,40,26|c#1a1210,-50,-24,4|c#1a1210,-38,-24,4|c#1a1210,40,-24,4|c#1a1210,52,-24,4',
    button_w: 'r#5a5f6a,-75,10,150,60|e#3a3f4a,0,10,75,22|e#a01020,0,0,50,20|r#e8202e,-50,-30,100,30|e#ff5a5a,0,-30,50,20|g#ff3a2a,0,-20,90,35',
    sender_w: 'r#f2ecd8,-80,-50,160,100|l#1a1210,5,-80,-50,0,10,80,-50|r#e83a50,30,10,40,30|l#e83a50,8,-60,30,-10,30|p#e83a50,-60,14,-85,30,-60,46',
    landlord_w: 'p#8a4a2a,-80,-10,0,-80,80,-10|r#c89a5a,-60,-10,120,85|r#5a3a1a,-16,25,32,50|r#cfe4ff,-48,5,24,24|r#cfe4ff,26,5,24,24|t#ffd84a,44,0,-34,€',
    copier_w: 'r#c8d0d8,-75,-30,150,90|r#8a949e,-75,-45,150,18|r#3ad8ff,-55,-24,60,14|r#ffffff,-40,45,80,34|c#e8402e,0,60,10|c#5ad85a,55,-10,7',
    alien_w: 'g#8aff8a,0,40,80,45|p#c8ffc8,-22,5,22,5,55,90,-55,90|e#8a94a8,0,-10,85,24|e#9fe8ff,0,-28,42,30|c#ffe85a,-50,-8,7|c#ffe85a,0,2,7|c#ffe85a,50,-8,7',
    meter15: 'r#6a7a9a,-34,-80,68,80|c#cfe4ff,0,-44,22|r#8a8f9a,-8,0,16,85|c#f2c230,40,50,24',
    reverse15: 'l#ff5a5a,14,60,0,-55,0|p#ff5a5a,-85,0,-40,-34,-40,34|t#ece2d4,56,50,-52,R',
    recoil15: 'r#5a5f6a,-20,-30,95,30|r#8a5a2a,-45,-10,36,60|l#ffd27a,7,-60,-45,-85,-45|l#ffd27a,7,-62,-20,-92,-20|c#ff8a3a,84,-15,12',
    fanclub15: 'c#5a8a3a,-50,30,26|c#5a8a3a,50,30,26|c#5a8a3a,0,44,26|p#ff5ab4,0,-5,-34,-40,-18,-64,0,-48,18,-64,34,-40',
    deadline15: 'c#ece2d4,0,8,64|l#1a1210,8,0,8,0,-34|l#1a1210,8,0,8,26,24|p#e83a50,-60,-60,-30,-84,-22,-70,-52,-46|p#e83a50,60,-60,30,-84,22,-70,52,-46',
    backfire15: 'l#ff8a3a,12,40,-60,70,-10,40,45,-20,50|p#ff8a3a,-58,50,-16,22,-16,78|c#d8c454,-20,-40,24',
    veggie15: 'p#f6e6b8,-60,-20,60,-20,40,40,0,60,-40,40|l#e8402e,10,-60,-20,-40,40,0,60,40,40,60,-20|t#e83a50,60,0,-55,!',
    hatch15: 'e#e8dcc6,0,10,50,66|p#5a8a3a,-46,0,-20,-14,0,4,20,-14,46,0,40,-44,0,-62,-40,-44|c#1a1210,-14,-34,6|c#1a1210,14,-34,6',
    weather15: 'c#ffd23a,-24,-26,34|e#c8d8e8,10,18,54,28|c#c8d8e8,-12,4,26|l#5ad8ff,7,-20,52,-28,78|l#5ad8ff,7,10,52,2,78|l#5ad8ff,7,40,52,32,78',
    lava15: 'r#7a1a0a,-85,20,170,60|e#ff6a1a,-40,30,40,14|e#ffb43a,36,40,36,12|c#e8402e,0,-34,30|l#ffd36a,6,-24,8,-30,-10|l#ffd36a,6,24,8,30,-10',
    stage15: 'p#a8141c,-85,-80,-40,-80,-56,70,-85,70|p#a8141c,85,-80,40,-80,56,70,85,70|c#e8402e,0,30,28|c#ffffff,-9,26,8|c#ffffff,9,26,8|t#ffd27a,40,0,-40,...',
    overdraft15: 'r#3a8a4a,-75,-45,150,60|c#8ad88a,0,-15,20|l#e83a50,10,-70,62,-20,30,10,55,75,20|p#e83a50,85,4,52,8,78,38',
    hiccup15: 'c#e8402e,0,20,44|e#5a0a10,0,30,14,12|t#9fd8ff,42,0,-55,HIC',
    buffering15: 'c#ffffff,0,-62,14|c#d8d8e0,44,-44,13|c#b0b0bc,62,0,12|c#8a8a98,44,44,11|c#6a6a78,0,62,10|c#50505c,-44,44,9|c#40404a,-62,0,8',
    wetsocks15: 'p#8a9ab8,-40,-75,8,-75,10,10,58,30,52,62,-20,62,-44,30|c#5ad8ff,60,-30,10|c#5ad8ff,40,-60,8',
    crosseyed15: 'c#ffffff,-36,0,34|c#ffffff,36,0,34|c#1a1210,-20,4,14|c#1a1210,20,4,14',
    papercut15: 'p#f2ecd8,-60,-60,40,-75,65,40,-40,60|l#e83a50,7,10,20,50,55|c#e83a50,58,72,9',
    statichair15: 'c#e8402e,0,30,42|l#ffe85a,6,-24,-6,-44,-60|l#ffe85a,6,-8,-12,-12,-80|l#ffe85a,6,8,-12,14,-80|l#ffe85a,6,24,-6,46,-60',
    adhesive15: 'p#3a3a44,-70,-30,20,-30,72,10,72,30,-70,30|p#ff8ab0,-30,30,30,30,16,60,24,84,-20,84,-10,58',
    dizzy15: 'l#ffd27a,8,0,0,14,-12,26,8,8,28,-24,18,-28,-18,4,-40,46,-26,56,24,14,60',
  };
  const parsed = {};
  function shape(c, src, R) {
    const L = parsed[src] || (parsed[src] = src.split('|').map((s) => { const i = s.indexOf(','), p = s.slice(i + 1).split(','); return [s[0], s.slice(1, i), p.map((v) => (v === '' || isNaN(v) ? v : +v))]; }));
    const u = R / 100; c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    for (const [k, col, a] of L) {
      c.beginPath();
      if (k === 'g') { glowDot(c, a[0] * u, a[1] * u, a[2] * u, col, a[3] / 100); continue; }
      if (k === 't') { c.fillStyle = col; c.font = `800 ${a[0] * u}px "Barlow Condensed", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(a[3]), a[1] * u, a[2] * u); continue; }
      if (k === 'l') { c.moveTo(a[1] * u, a[2] * u); for (let i = 3; i < a.length; i += 2) c.lineTo(a[i] * u, a[i + 1] * u); c.strokeStyle = O; c.lineWidth = (a[0] + 8) * u; c.stroke(); c.strokeStyle = col; c.lineWidth = a[0] * u; c.stroke(); continue; }
      if (k === 'c') c.arc(a[0] * u, a[1] * u, a[2] * u, 0, TAU);
      else if (k === 'e') c.ellipse(a[0] * u, a[1] * u, a[2] * u, a[3] * u, 0, 0, TAU);
      else if (k === 'r') c.rect(a[0] * u, a[1] * u, a[2] * u, a[3] * u);
      else { c.moveTo(a[0] * u, a[1] * u); for (let i = 2; i < a.length; i += 2) c.lineTo(a[i] * u, a[i + 1] * u); c.closePath(); }
      c.strokeStyle = O; c.lineWidth = 7 * u; c.stroke(); c.fillStyle = col; c.fill();
    }
    c.restore();
  }
  const MOBCOL = ['#e8402e', '#8fc24a', '#ffd23a', '#ff8a1e'];
  function drawFx(c, f, t) {
    const out = Math.min(1, (f.life - f.t) / 0.25), x = f.x, y = f.y;
    c.save(); c.globalAlpha = clamp(out, 0, 1);
    if (f.icon) {
      const h = f.fall ? (1 - Math.pow(f.t / f.life, 3)) * 190 : f.up || 0;
      c.fillStyle = 'rgba(0,0,0,0.32)'; ell(c, x, y + f.R * 0.7, f.R * (f.fall ? 0.4 + 0.6 * f.t / f.life : 0.8), f.R * 0.3); c.fill();
      if (f.ufo) { c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(140,255,140,${0.2 + 0.08 * Math.sin(t * 20)})`; c.beginPath(); c.moveTo(x - 8, y - h); c.lineTo(x + 8, y - h); c.lineTo(x + 24, y + 8); c.lineTo(x - 24, y + 8); c.closePath(); c.fill(); c.globalCompositeOperation = 'source-over'; }
      c.translate(x, y - h); c.rotate(f.a || 0); if (f.flip) c.scale(-1, 1);
      if (f.mine) { const k = 1 + 0.12 * Math.sin(t * 9 + x); c.scale(k, k); }
      shape(c, ICON[f.icon], f.R);
    } else if (f.storm) {
      for (let i = 0; i < 7; i++) { const u = i / 6, w = 6 + u * 26, o = Math.sin(t * 9 + i * 0.9) * 5; c.strokeStyle = i % 2 ? 'rgba(200,216,232,0.75)' : 'rgba(150,170,190,0.75)'; c.lineWidth = 4; c.beginPath(); c.ellipse(x + o, y + 10 - u * 52, w, w * 0.3, 0, t * 12 + i, t * 12 + i + 5); c.stroke(); }
    } else if (f.blob) {
      c.globalCompositeOperation = 'lighter'; glowDot(c, x, y, 34, '#ff6a2a', 0.5); c.globalCompositeOperation = 'source-over';
      const w = 1 + Math.sin(t * 3 + x) * 0.15; c.fillStyle = '#e8402a'; ell(c, x, y, 13 * w, 13 / w); c.fill(); c.fillStyle = '#ffb43a'; ell(c, x - 2, y - 3, 6 * w, 6 / w); c.fill();
    } else if (f.mob != null) {
      const b = Math.abs(Math.sin(t * 10 + f.mob)) * 3; c.fillStyle = 'rgba(0,0,0,0.3)'; ell(c, x, y + 6, 5, 2); c.fill();
      c.fillStyle = O; circle(c, x, y - b, 6.4); c.fillStyle = MOBCOL[f.mob]; circle(c, x, y - b, 5.4); c.fillStyle = O; circle(c, x - 1.8, y - b - 1, 0.9); circle(c, x + 1.8, y - b - 1, 0.9); c.fillStyle = '#5a8a2a'; ell(c, x + 2, y - b - 6.5, 2.4, 1.1); c.fill();
    } else if (f.slab) { c.fillStyle = O; rrect(c, x - f.r - 1.5, y - 1.5, f.r * 2 + 3, f.r + 7, 3); c.fill(); c.fillStyle = '#a8a8ae'; rrect(c, x - f.r, y, f.r * 2, f.r + 4, 2); c.fill(); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(x - f.r + 2, y + 1, f.r * 2 - 4, 2); }
    else if (f.love) { c.strokeStyle = 'rgba(255,122,240,0.55)'; c.lineWidth = 2; c.setLineDash([5, 6]); c.lineDashOffset = -t * 20; c.beginPath(); c.arc(x, y, 40, 0, TAU); c.stroke(); c.fillStyle = '#ff7af0'; c.font = '700 13px sans-serif'; c.textAlign = 'center'; c.fillText('♪', x + Math.sin(t * 3) * 14, y - 24 - (t * 14) % 14); }
    else if (f.glitch) { for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#ff3ad8' : '#3affd8'; c.fillRect(x + Math.sin(i * 7 + Math.floor(t * 24)) * f.r - 8, y - f.r + i * f.r * 0.36, 18, 2.4); } }
    else if (f.poly) { c.strokeStyle = '#c89a5a'; c.lineWidth = 3.4; c.beginPath(); const k = 1 - 0.35 * f.t / f.life; let mx = 0, my = 0; for (const q of f.poly) { mx += q.x / f.poly.length; my += q.y / f.poly.length; } f.poly.forEach((q, i) => { const a = mx + (q.x - mx) * k, b = my + (q.y - my) * k; if (i) c.lineTo(a, b); else c.moveTo(a, b); }); c.closePath(); c.stroke(); c.fillStyle = 'rgba(200,154,90,0.18)'; c.fill(); }
    else if (f.ghost != null) { c.globalAlpha = 0.5; c.strokeStyle = '#b8a0ff'; c.lineWidth = 1.6; c.beginPath(); c.arc(x, y, 6 + 10 * (1 - f.t / f.life), 0, TAU); c.stroke(); }
    c.restore();
  }
  window.__bitten.WILD15.art = { ICON, shape, drawFx };
  // pictures painted while the art was on its way: once more
  try { ICO15.clear(); for (const cv of document.querySelectorAll('canvas[data-item]')) if (ICON[cv.dataset.item] && cv.clientWidth) { paintBestiary(document.getElementById('how') || document); break; } } catch (e) { errNote14(e, 'wildart'); }
})();
