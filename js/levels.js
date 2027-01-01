/* All levels: hand-made Levels 1-10, genLevel() for 11 up, the LEVELS list and boss arenas. */
'use strict';
/* ---------- levels ----------
   A level is { name, pal, segs, plats, grass, signs, lant, pouch, sn, end, gate, spit, boss } (full guide in .claude/skills/level-design/levels.md).
   segs:  [[fromX, toX], ...] solid ground; the space between two segs is a pit (water/lava if the palette has it)
   plats: [x, y, width, sideways swing, up-down swing, period, phase]  logs to stand on; swing > 0 makes it move
   sn:    [x, patrol from, patrol to, ground y, speed, kind]
          kind 0 green snake, 1 sleeping snake (sneak up for a one-hit win), 2 orange spitter (walks its patrol slowly; stops, rears up and spits),
               3 blue cobra (rears up), 8 flying snake (swoops), 9 two-headed snake (bites both ways), 10 rock snake (hides as a boulder)
               4-6 were evil ninjas (now turned into snakes 3, 2, 0), 7 was the ice snake (now a plain green snake) */
const L1 = {
  name: 'The Jungle Floor',
  pal: 'jungle',
  segs: [
    [-200, 900],
    [1020, 1900],
    [2030, 3000],
    [3140, 4350],
    [4480, 5300],
    [5420, 6950],
  ],
  plats: [
    [380, 380, 140],
    [1180, 370, 170],
    [1400, 285, 150],
    [2250, 370, 130],
    [2450, 300, 130],
    [2650, 370, 130],
    [3045, 410, 60],
    [3400, 370, 150],
    [3650, 300, 140],
    [4600, 370, 150],
    [4830, 300, 140],
    [5060, 370, 130],
    [5560, 370, 140],
    [5770, 300, 130],
  ],
  grass: [
    [1600, 1870],
    [3830, 4050],
    [5780, 6000],
  ],
  signs: [
    [250, 'Swing your', 'sword!'],
    [1550, 'Crouch ▼', 'to sneak'],
    [5500, 'Nearly at', 'the boss!'],
  ],
  lant: [
    [2120, GY],
    [3200, GY],
    [4510, GY],
  ],
  pouch: [
    [1530, 245],
    [3530, 335],
    [4900, 235],
  ],
  sn: [
    [650, 520, 860, GY, 1.2, 0],
    [1300, 1060, 1560, GY, 1.5, 0],
    [1760, 1620, 1860, GY, 1.8, 1],
    [2350, 2200, 2560, GY, 1.6, 0],
    [2720, 2580, 2960, GY, 1.9, 0],
    [3500, 3320, 3620, GY, 1.7, 0],
    [3720, 3672, 3768, 300, 1, 0],
    [3940, 3850, 4050, GY, 1.8, 1],
    [3380, 3330, 3480, GY, 1.3, 10],
    [4250, 4080, 4330, GY, 1.6, 0],
    [4750, 4520, 4960, GY, 1.7, 0],
    [5180, 5010, 5280, GY, 1.8, 3],
    [5630, 5580, 5680, 370, 1, 0],
    [5890, 5800, 5990, GY, 1.8, 1],
  ],
  end: 6350,
  gate: 6150,
  spit: 110,
};
const L2 = {
  name: 'The Treetops',
  pal: 'tree',
  segs: [
    [-200, 500],
    [4000, 4400],
    [5950, 7100],
  ],
  plats: [
    [560, 400, 120],
    [760, 330, 120],
    [960, 330, 100],
    [1140, 260, 160],
    [1400, 300, 110, 90, 0, 240, 0],
    [1640, 320, 140],
    [1860, 250, 120],
    [2060, 330, 100, 0, 70, 200, 0],
    [2240, 280, 160],
    [2480, 350, 100],
    [2660, 350, 100, 100, 0, 260, 0],
    [2960, 300, 140],
    [3180, 240, 140],
    [3400, 320, 120],
    [3600, 380, 120],
    [3800, 420, 120],
    [4470, 390, 120],
    [4670, 320, 120],
    [4870, 250, 140],
    [5080, 310, 100, 60, 0, 240, 0],
    [5310, 290, 140],
    [5530, 340, 100, 0, 60, 200, 0],
    [5730, 390, 120],
  ],
  grass: [],
  signs: [[300, 'Jump across', 'the branches!']],
  lant: [
    [1920, 250],
    [3460, 320],
    [4260, GY],
    [5370, 290],
  ],
  pouch: [
    [3250, 200],
    [4940, 185],
  ],
  sn: [
    [400, 250, 470, GY, 1.3, 0],
    [1220, 1180, 1260, 260, 1.3, 3],
    [2320, 2270, 2370, 280, 1.4, 0],
    [3040, 3000, 3060, 300, 1, 3],
    [3250, 3210, 3290, 240, 1.1, 0],
    [4080, 4020, 4160, GY, 1.7, 3],
    [1710, 1665, 1755, 320, 1.1, 7],
    [1300, 1100, 1600, GY, 1.4, 8],
    [2900, 2700, 3200, GY, 1.5, 8],
    [4120, 4060, 4170, GY, 1, 9],
    [4940, 4895, 4985, 250, 1.2, 3],
    [5390, 5335, 5425, 290, 1.2, 0],
    [5150, 4950, 5450, GY, 1.5, 8],
    [6080, 5980, 6180, GY, 1.7, 3],
    [6130, 5990, 6200, GY, 1.2, 9],
  ],
  end: 6500,
  gate: 6300,
  spit: 110,
};
const L3 = {
  name: 'River Crossing',
  pal: 'river',
  segs: [
    [-200, 700],
    [880, 1500],
    [1700, 2300],
    [2560, 3100],
    [3380, 3900],
    [4100, 4560],
    [4860, 5400],
    [5640, 6100],
    [6290, 7200],
  ],
  plats: [
    [745, 445, 90],
    [1560, 445, 90, 50, 0, 200, 0],
    [2340, 445, 80],
    [2440, 445, 80, 40, 0, 180, 0],
    [3180, 445, 90, 70, 0, 220, 0],
    [3955, 430, 50],
    [4030, 410, 50],
    [1000, 360, 140],
    [1850, 350, 140],
    [2700, 340, 150],
    [3500, 350, 140],
    [4610, 445, 90],
    [4745, 445, 80, 25, 0, 180, 0],
    [5470, 445, 90, 45, 0, 200, 0],
    [6165, 440, 70],
    [4270, 350, 140],
    [5000, 350, 140],
    [5210, 280, 130],
    [5750, 350, 150],
    [6380, 350, 130],
  ],
  grass: [
    [1750, 1990],
    [4890, 5140],
  ],
  signs: [[560, 'Don’t fall in', 'the river!']],
  lant: [
    [1720, GY],
    [3420, GY],
    [4890, GY],
  ],
  pouch: [
    [1070, 285],
    [2775, 265],
    [5275, 215],
  ],
  sn: [
    [500, 300, 680, GY, 1.4, 0],
    [1200, 920, 1470, GY, 1.7, 3],
    [1880, 1760, 1990, GY, 1.8, 1],
    [2150, 2010, 2280, GY, 1.8, 0],
    [2950, 2950, 2950, GY, 0, 2],
    [3650, 3420, 3880, GY, 1.9, 4],
    [2770, 2735, 2815, 340, 1, 0],
    [2620, 2580, 2900, GY, 1.9, 6],
    [1920, 1875, 1965, 350, 1, 7],
    [3570, 3525, 3615, 350, 1, 7],
    [1050, 950, 1250, GY, 1.2, 10],
    [4350, 4140, 4530, GY, 1.8, 3],
    [5000, 4910, 5130, GY, 1.8, 1],
    [5270, 5160, 5380, GY, 1.9, 0],
    [5070, 5025, 5115, 350, 1, 7],
    [5800, 5670, 6080, GY, 1.6, 9],
    [6060, 6060, 6060, GY, 0, 2],
    [6420, 6320, 6560, GY, 1.9, 3],
  ],
  end: 6800,
  gate: 6600,
  spit: 110,
};
const L4 = {
  name: 'The Hidden Temple',
  pal: 'temple',
  segs: [
    [-200, 800],
    [940, 1700],
    [1840, 2600],
    [2740, 3500],
    [3640, 4500],
    [4640, 5300],
    [5440, 6000],
    [6140, 7050],
  ],
  plats: [
    [450, 380, 120],
    [620, 300, 120],
    [1150, 370, 150],
    [1350, 290, 130],
    [1550, 370, 100],
    [2000, 360, 140],
    [2200, 280, 140],
    [2420, 360, 120],
    [2900, 370, 120],
    [3080, 300, 120],
    [3260, 230, 130],
    [3800, 360, 140],
    [4720, 370, 130],
    [4910, 290, 130],
    [5120, 370, 120],
    [5520, 360, 130],
    [5710, 280, 140],
    [6230, 360, 130],
  ],
  grass: [
    [1000, 1300],
    [3000, 3400],
    [4680, 4900],
  ],
  signs: [[300, 'Orange snakes', 'spit venom!']],
  lant: [
    [1900, GY],
    [3660, GY],
    [4670, GY],
    [5470, GY],
  ],
  pouch: [
    [680, 230],
    [3320, 165],
    [4975, 225],
    [5780, 215],
  ],
  sn: [
    [700, 500, 780, GY, 1.6, 3],
    [1100, 1010, 1300, GY, 1.7, 1],
    [1250, 1010, 1300, GY, 1.7, 1],
    [1650, 1650, 1650, GY, 0, 2],
    [2100, 1880, 2560, GY, 2, 4],
    [2550, 2550, 2550, GY, 0, 2],
    [2850, 2770, 2980, GY, 1.8, 3],
    [3200, 3020, 3400, GY, 1.8, 1],
    [3450, 3450, 3450, GY, 0, 2],
    [4000, 3760, 4250, GY, 2, 4],
    [2260, 2225, 2315, 280, 1.2, 3],
    [1450, 1360, 1600, GY, 2, 6],
    [2070, 2025, 2115, 360, 1.1, 7],
    [3100, 2820, 3420, GY, 1.3, 9],
    [4800, 4690, 4890, GY, 1.8, 1],
    [5050, 4920, 5230, GY, 2, 3],
    [5270, 5270, 5270, GY, 0, 2],
    [5780, 5780, 5780, 280, 0, 2],
    [5700, 5470, 5970, GY, 1.7, 9],
    [6300, 6170, 6420, GY, 2, 3],
  ],
  end: 6650,
  gate: 6450,
  spit: 100,
};
const L5 = {
  name: 'The Snake Caves',
  pal: 'cave',
  segs: [
    [-200, 700],
    [860, 1500],
    [1800, 2400],
    [2700, 3300],
    [3650, 4550],
    [4800, 5350],
    [5600, 6150],
    [6330, 7350],
  ],
  plats: [
    [760, 420, 60],
    [1560, 400, 100, 80, 0, 220, 0],
    [2470, 380, 90, 0, 60, 200, 0],
    [2600, 330, 80],
    [3360, 400, 90, 50, 0, 200, 0],
    [3520, 340, 90, 50, 0, 200, 3.14],
    [1000, 360, 140],
    [1200, 280, 140],
    [1950, 350, 150],
    [2150, 280, 120],
    [2850, 360, 130],
    [3050, 290, 140],
    [3800, 360, 140],
    [4000, 290, 140],
    [4630, 390, 90, 0, 50, 200, 0],
    [5425, 400, 100, 45, 0, 220, 0],
    [6205, 410, 70],
    [4900, 360, 140],
    [5100, 285, 130],
    [5700, 360, 130],
    [5890, 290, 130],
    [6450, 360, 140],
  ],
  grass: [
    [880, 1180],
    [3740, 3960],
    [4830, 5080],
  ],
  signs: [[300, 'Snake Caves:', 'be brave!']],
  lant: [
    [1850, GY],
    [3680, GY],
    [4830, GY],
    [6360, GY],
  ],
  pouch: [
    [1270, 215],
    [3110, 225],
    [2640, 265],
    [5165, 220],
    [5955, 225],
  ],
  sn: [
    [500, 250, 680, GY, 2, 3],
    [1050, 900, 1180, GY, 1.7, 1],
    [1300, 1000, 1400, GY, 2.2, 4],
    [1450, 1450, 1450, GY, 0, 2],
    [2100, 1840, 2380, GY, 2.2, 0],
    [2210, 2210, 2210, 280, 0, 2],
    [3000, 2730, 3150, GY, 2.2, 4],
    [3250, 3250, 3250, GY, 0, 2],
    [3850, 3760, 3950, GY, 1.9, 1],
    [4060, 4030, 4110, 290, 1.3, 3],
    [4250, 3980, 4450, GY, 2.3, 4],
    [2250, 1840, 2380, GY, 2.1, 6],
    [2020, 1975, 2075, 350, 1.2, 7],
    [3870, 3825, 3915, 360, 1.2, 7],
    [2550, 2400, 2700, GY, 1.6, 8],
    [2250, 2150, 2360, GY, 1.3, 10],
    [4950, 4840, 5070, GY, 1.9, 1],
    [5220, 5090, 5330, GY, 2.2, 3],
    [5165, 5165, 5165, 285, 0, 2],
    [4675, 4560, 4790, GY, 1.6, 8],
    [5750, 5640, 5750, GY, 1.2, 15],
    [5950, 5780, 6130, GY, 1.6, 9],
    [6560, 6380, 6720, GY, 2.3, 3],
  ],
  end: 6950,
  gate: 6750,
  spit: 90,
};
const L6 = {
  name: 'The Dark Fortress',
  pal: 'fortress',
  segs: [
    [-200, 800],
    [930, 1800],
    [1960, 2700],
    [2860, 3600],
    [3780, 4520],
    [4680, 5300],
    [5440, 6060],
    [6210, 7350],
  ],
  plats: [
    [420, 370, 130],
    [640, 290, 130],
    [1100, 360, 140],
    [1300, 280, 140],
    [1520, 360, 120],
    [2050, 350, 150],
    [2250, 270, 130],
    [2460, 350, 120],
    [2900, 370, 120],
    [3060, 290, 120],
    [3260, 360, 130],
    [3450, 280, 120],
    [1830, 400, 90, 0, 50, 200, 0],
    [2740, 400, 80, 50, 0, 220, 0],
    [3650, 380, 90, 50, 0, 200, 0],
    [4760, 360, 140],
    [4960, 280, 130],
    [5540, 350, 140],
    [5740, 270, 130],
    [5930, 350, 110],
    [6320, 360, 130],
  ],
  grass: [],
  signs: [[260, 'Watch out', 'for Venom!']],
  lant: [
    [2000, GY],
    [3820, GY],
    [4710, GY],
    [6240, GY],
  ],
  pouch: [
    [700, 230],
    [2310, 210],
    [3510, 220],
    [5025, 215],
    [5805, 205],
  ],
  sn: [
    [600, 450, 780, GY, 1.8, 6],
    [1250, 980, 1500, GY, 2, 4],
    [1360, 1360, 1360, 280, 0, 5],
    [1700, 1700, 1700, GY, 0, 5],
    [2200, 2080, 2650, GY, 2.1, 4],
    [2300, 2300, 2300, 270, 0, 5],
    [3000, 2880, 3300, GY, 2.2, 4],
    [3480, 3480, 3480, 280, 0, 5],
    [4050, 3900, 4300, GY, 2.3, 4],
    [4250, 3900, 4300, GY, 2, 6],
    [1500, 1100, 1720, GY, 1.4, 9],
    [4850, 4710, 5280, GY, 2.1, 3],
    [5025, 5025, 5025, 280, 0, 2],
    [5200, 5090, 5200, GY, 1.1, 14],
    [5270, 5270, 5270, GY, 0, 2],
    [5600, 5470, 6040, GY, 1.6, 9],
    [5805, 5805, 5805, 270, 0, 2],
    [6450, 6260, 6720, GY, 2.3, 3],
  ],
  end: 6950,
  gate: 6750,
  spit: 100,
  boss: 11,
};
const L7 = {
  name: 'The Volcano',
  pal: 'volcano',
  segs: [
    [-200, 700],
    [880, 1500],
    [1700, 2250],
    [2500, 3100],
    [3350, 3900],
    [4100, 4520],
    [4740, 5280],
    [5520, 6060],
    [6240, 7350],
  ],
  plats: [
    [765, 420, 50],
    [1540, 410, 90, 50, 0, 200, 0],
    [2300, 420, 60],
    [2410, 400, 60],
    [3160, 400, 90, 0, 50, 180, 0],
    [3950, 410, 90, 40, 0, 200, 1.5],
    [1000, 360, 140],
    [1200, 280, 130],
    [1850, 360, 140],
    [2650, 350, 140],
    [2850, 280, 120],
    [3500, 360, 140],
    [3700, 290, 120],
    [4585, 410, 90, 0, 40, 180, 0],
    [5355, 410, 90, 45, 0, 200, 0],
    [6115, 415, 70],
    [4830, 360, 140],
    [5040, 285, 130],
    [5610, 350, 140],
    [5810, 280, 120],
    [6340, 360, 130],
  ],
  grass: [
    [3400, 3650],
    [5560, 5800],
  ],
  signs: [[300, 'Don’t touch', 'the lava!']],
  lant: [
    [1750, GY],
    [3380, GY],
    [4770, GY],
    [6270, GY],
  ],
  pouch: [
    [1260, 215],
    [2910, 215],
    [5105, 220],
    [5870, 215],
  ],
  sn: [
    [500, 300, 680, GY, 1.6, 0],
    [1100, 900, 1480, GY, 1.8, 3],
    [1450, 1450, 1450, GY, 0, 2],
    [1950, 1720, 2230, GY, 1.9, 0],
    [1250, 1215, 1295, 280, 1.1, 0],
    [2700, 2520, 3080, GY, 1.9, 3],
    [3050, 3050, 3050, GY, 0, 2],
    [3600, 3370, 3880, GY, 2, 0],
    [3500, 3420, 3640, GY, 1.8, 1],
    [3750, 3750, 3750, 290, 0, 2],
    [4300, 4120, 4450, GY, 2, 3],
    [2350, 2250, 2500, GY, 1.6, 8],
    [4000, 3900, 4100, GY, 1.6, 8],
    [2050, 1950, 2200, GY, 1.3, 10],
    [4900, 4770, 5090, GY, 2, 3],
    [5105, 5060, 5150, 285, 1.1, 0],
    [5240, 5240, 5240, GY, 0, 2],
    [5680, 5570, 5790, GY, 1.8, 1],
    [5940, 5930, 6040, GY, 1.6, 13],
    [4630, 4520, 4740, GY, 1.6, 8],
    [6150, 6060, 6240, GY, 1.6, 8],
    [6480, 6300, 6700, GY, 1.6, 9],
  ],
  end: 6950,
  gate: 6750,
  spit: 95,
  boss: 8,
};
const L8 = {
  name: 'The Swamp',
  pal: 'swamp',
  segs: [
    [-200, 650],
    [820, 1450],
    [1650, 2250],
    [2450, 3050],
    [3250, 3850],
    [4050, 4520],
    [4740, 5300],
    [5520, 6080],
    [6280, 7350],
  ],
  plats: [
    [700, 445, 80],
    [1490, 445, 90, 45, 0, 200, 0],
    [2290, 445, 70],
    [2370, 445, 70, 25, 0, 160, 0],
    [3100, 445, 90, 40, 0, 220, 0],
    [3895, 445, 60],
    [3980, 445, 60],
    [950, 360, 140],
    [1150, 290, 120],
    [1800, 350, 140],
    [2600, 360, 140],
    [2800, 280, 130],
    [3400, 350, 140],
    [3600, 280, 120],
    [4565, 445, 70],
    [4655, 445, 60],
    [5365, 445, 90, 40, 0, 200, 0],
    [6135, 445, 90, 35, 0, 180, 0],
    [4830, 355, 140],
    [5040, 285, 120],
    [5620, 350, 140],
    [5820, 280, 120],
    [6380, 350, 140],
  ],
  grass: [
    [880, 1150],
    [1700, 2000],
    [2500, 2750],
    [3300, 3550],
    [4790, 5030],
    [5560, 5800],
  ],
  signs: [[300, 'Sneak through', 'the tall grass']],
  lant: [
    [1680, GY],
    [3270, GY],
    [4770, GY],
    [6310, GY],
  ],
  pouch: [
    [1010, 295],
    [3660, 215],
    [5100, 220],
    [6450, 285],
  ],
  sn: [
    [450, 250, 630, GY, 1.6, 3],
    [1000, 890, 1140, GY, 1.7, 1],
    [1300, 1160, 1440, GY, 1.8, 0],
    [1200, 1200, 1200, 290, 0, 2],
    [1850, 1710, 1990, GY, 1.8, 1],
    [2150, 2010, 2240, GY, 1.9, 3],
    [2620, 2510, 2740, GY, 1.8, 1],
    [2860, 2860, 2860, 280, 0, 2],
    [2950, 2760, 3040, GY, 2, 0],
    [3420, 3310, 3540, GY, 1.9, 1],
    [3750, 3560, 3840, GY, 2, 3],
    [4300, 4300, 4300, GY, 0, 2],
    [2100, 1720, 2180, GY, 1.4, 9],
    [4900, 4800, 5020, GY, 1.8, 1],
    [5180, 5060, 5290, GY, 1.9, 3],
    [5680, 5570, 5790, GY, 1.8, 1],
    [5880, 5880, 5880, 280, 0, 2],
    [5950, 5820, 6060, GY, 2, 0],
    [6500, 6330, 6700, GY, 1.5, 9],
  ],
  end: 6950,
  gate: 6750,
  spit: 95,
  boss: 9,
};
const L9 = {
  name: 'The Sky Bridges',
  pal: 'skyp',
  segs: [
    [-200, 500],
    [1900, 2300],
    [4100, 4500],
    [5250, 5600],
    [6180, 7350],
  ],
  plats: [
    [560, 400, 110],
    [740, 340, 100],
    [920, 340, 100, 60, 0, 220, 0],
    [1140, 300, 110],
    [1330, 360, 100, 0, 60, 200, 0],
    [1510, 300, 110],
    [1700, 360, 110],
    [2370, 400, 100],
    [2550, 330, 100, 70, 0, 240, 0],
    [2780, 280, 110],
    [2970, 340, 100],
    [3150, 280, 100, 0, 70, 220, 0],
    [3330, 240, 110],
    [3520, 320, 110],
    [3710, 380, 100, 60, 0, 200, 0],
    [3930, 420, 110],
    [4560, 400, 110],
    [4750, 330, 110],
    [4940, 290, 100, 0, 50, 220, 0],
    [5110, 370, 90],
    [5670, 390, 100],
    [5860, 330, 100, 45, 0, 220, 0],
    [6040, 390, 90],
  ],
  grass: [],
  signs: [[300, 'Don’t look', 'down!']],
  lant: [
    [1950, GY],
    [3355, 240],
    [5280, GY],
    [6210, GY],
  ],
  pouch: [
    [1565, 240],
    [3390, 175],
    [4805, 265],
  ],
  sn: [
    [400, 250, 470, GY, 1.4, 0],
    [1195, 1165, 1225, 300, 1.2, 3],
    [1560, 1525, 1605, 300, 1, 0],
    [2100, 1920, 2280, GY, 2, 3],
    [2200, 2200, 2200, GY, 0, 2],
    [2830, 2795, 2875, 280, 1.1, 0],
    [3000, 3000, 3000, 340, 0, 2],
    [3570, 3535, 3615, 320, 1.2, 3],
    [4300, 4120, 4450, GY, 2, 3],
    [1000, 800, 1300, GY, 1.5, 8],
    [2700, 2500, 3000, GY, 1.6, 8],
    [3600, 3400, 3900, GY, 1.7, 8],
    [2050, 1960, 2260, GY, 1.3, 10],
    [4805, 4775, 4835, 330, 1.2, 3],
    [5430, 5310, 5540, GY, 2, 0],
    [5570, 5570, 5570, GY, 0, 2],
    [4950, 4720, 5200, GY, 1.6, 8],
    [5900, 5650, 6150, GY, 1.7, 8],
    [6380, 6260, 6450, GY, 1.3, 10],
    [6560, 6460, 6720, GY, 2, 3],
  ],
  end: 6950,
  gate: 6750,
  spit: 90,
  boss: 10,
};
const L10 = {
  name: 'The Snake King’s Castle',
  pal: 'castle',
  segs: [
    [-200, 700],
    [860, 1500],
    [1700, 2300],
    [2500, 3100],
    [3300, 3900],
    [4100, 4520],
    [4700, 5300],
    [5500, 6060],
    [6240, 7350],
  ],
  plats: [
    [770, 420, 60],
    [1550, 400, 90, 50, 0, 200, 0],
    [2350, 380, 90, 0, 60, 200, 0],
    [3160, 400, 90, 50, 0, 220, 0],
    [3950, 420, 60],
    [4030, 400, 50],
    [1000, 360, 140],
    [1200, 280, 130],
    [1850, 360, 140],
    [2050, 280, 120],
    [2650, 360, 130],
    [2850, 280, 130],
    [3450, 360, 140],
    [3650, 280, 120],
    [4580, 410, 70],
    [5355, 400, 90, 40, 0, 200, 0],
    [6110, 400, 80, 0, 40, 200, 0],
    [4800, 360, 140],
    [5000, 280, 130],
    [5600, 360, 130],
    [5800, 280, 130],
    [6340, 360, 140],
  ],
  grass: [
    [880, 1150],
    [3330, 3560],
    [4740, 4980],
  ],
  signs: [[300, 'Master Fang’s', 'castle!']],
  lant: [
    [1730, GY],
    [3310, GY],
    [4730, GY],
    [6270, GY],
  ],
  pouch: [
    [1260, 215],
    [3710, 215],
    [5065, 215],
    [5865, 215],
  ],
  sn: [
    [500, 250, 680, GY, 2, 3],
    [1000, 890, 1140, GY, 1.8, 1],
    [1300, 1160, 1480, GY, 2.1, 0],
    [1450, 1450, 1450, GY, 0, 2],
    [1260, 1225, 1305, 280, 1.2, 3],
    [2000, 1720, 2280, GY, 2.2, 3],
    [2110, 2110, 2110, 280, 0, 2],
    [2800, 2520, 3080, GY, 2.2, 0],
    [2900, 2900, 2900, 280, 0, 2],
    [3420, 3340, 3550, GY, 1.9, 1],
    [3700, 3570, 3880, GY, 2.3, 3],
    [3700, 3700, 3700, 280, 0, 2],
    [4300, 4120, 4480, GY, 2.3, 3],
    [2400, 2300, 2500, GY, 1.8, 8],
    [3200, 3100, 3300, GY, 1.8, 8],
    [2800, 2580, 3020, GY, 1.5, 9],
    [4860, 4750, 4970, GY, 1.9, 1],
    [5120, 5000, 5230, GY, 2.2, 3],
    [5270, 5270, 5270, GY, 0, 2],
    [5065, 5065, 5065, 280, 0, 2],
    [5700, 5530, 6040, GY, 1.7, 9],
    [5865, 5865, 5865, 280, 0, 2],
    [5400, 5300, 5500, GY, 1.8, 8],
    [6150, 6060, 6240, GY, 1.8, 8],
    [6500, 6300, 6720, GY, 2.3, 3],
  ],
  end: 6950,
  gate: 6750,
  spit: 85,
  boss: 7,
};
/* level builder for 11-30: gaps never wider than a jump (bigger ones get a stepping log or a moving log). It lays one
   piece after another until GEN_LAST, so making the levels longer only adds pieces at the end. */
const GEN_GATE = 6750,
  GEN_LAST = GEN_GATE - 400; // the piece that reaches this far is the last one, with the gate on it
function genLevel(o) {
  let sd = o.seed;
  const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const segs = [[-200, 650]],
    plats = [],
    sn = [[450, 250, 620, GY, 1.6, 0]],
    grass = [],
    pouch = [];
  let x = 650;
  const pool = [0, 3, 3, 2, 8, 0, 1, 3, 9, 9, 10];
  while (x < GEN_LAST) {
    const gap = Math.min(260, Math.round(120 + r() * (70 + o.diff * 28))),
      g1 = x + gap;
    if (gap > 150) {
      const cx = Math.round(x + gap / 2 - 40);
      if (r() < 0.5) plats.push([cx, 400 + Math.round(r() * 25), 80]);
      else plats.push([cx, 410, 80, Math.round(gap / 2 - 40), 0, 200 + Math.round(r() * 60), 0]);
    }
    const L = Math.round(520 + r() * 260),
      last = g1 + L > GEN_LAST,
      s1 = last ? GEN_GATE + 600 : g1 + L,
      e = last ? GEN_GATE - 50 : s1;
    segs.push([g1, s1]);
    if (!last || g1 < GEN_LAST - 200) {
      plats.push([g1 + 120, 370, 130]);
      if (r() < 0.65) {
        plats.push([g1 + 320, 290, 120]);
        if (r() < 0.4) pouch.push([g1 + 380, 225]);
        if (r() < 0.3 + o.diff * 0.05) sn.push([g1 + 380, g1 + 380, g1 + 380, 290, 0, 2]);
      }
    }
    const k = pool[Math.floor(r() * pool.length)],
      sp = +(1.5 + o.diff * 0.18 + r() * 0.3).toFixed(2);
    if (k === 1) {
      const a = g1 + Math.round(L * 0.25),
        b = Math.min(e - 20, g1 + Math.round(L * 0.7));
      grass.push([a, b]);
      sn.push([Math.round((a + b) / 2), a, b, GY, sp, 1]);
    } else if (k === 2) sn.push([e - 70, e - 70, e - 70, GY, 0, 2]);
    else sn.push([g1 + Math.round(L * 0.55), g1 + 40, e - 40, GY, sp, k]);
    if (r() < 0.45 + o.diff * 0.08)
      sn.push([g1 + Math.round(L * 0.3), g1 + 40, e - 40, GY, +(sp * 0.9).toFixed(2), r() < 0.5 ? 0 : 3]);
    x = s1;
  }
  const lant = [1600, 3100, 4800].map(t => {
    let best = segs[1];
    for (const s of segs) if (Math.abs(s[0] - t) < Math.abs(best[0] - t)) best = s;
    return [best[0] + 30, GY];
  });
  return {
    name: o.name,
    pal: o.pal,
    segs,
    plats,
    grass,
    signs: [[300, o.s1, o.s2]],
    lant,
    pouch,
    sn,
    end: GEN_GATE + 200,
    gate: GEN_GATE,
    spit: Math.max(70, 100 - o.diff * 6),
    boss: o.boss,
  };
}
const L11 = genLevel({
  seed: 111,
  diff: 3,
  pal: 'bamboo',
  name: 'The Bamboo Forest',
  s1: 'Into the',
  s2: 'bamboo!',
  boss: 13,
});
const L12 = genLevel({
  seed: 222,
  diff: 3.5,
  pal: 'desert',
  name: 'The Desert Ruins',
  s1: 'Hot sand',
  s2: 'ahead!',
  boss: 14,
});
const L13 = genLevel({
  seed: 333,
  diff: 4,
  pal: 'crystal',
  name: 'The Crystal Caves',
  s1: 'Shiny',
  s2: 'crystals!',
  boss: 15,
});
const L14 = genLevel({
  seed: 444,
  diff: 4.5,
  pal: 'storm',
  name: 'Thunder Mountain',
  s1: 'A storm',
  s2: 'is coming!',
  boss: 16,
});
const L15 = genLevel({
  seed: 555,
  diff: 5,
  pal: 'sunset',
  name: 'The Sunset Jungle',
  s1: 'Sun is',
  s2: 'setting!',
  boss: 17,
});
const L16 = genLevel({
  seed: 616,
  diff: 5.2,
  pal: 'falls',
  name: 'The Waterfall Cliffs',
  s1: 'Mind the',
  s2: 'waterfall!',
  boss: 18,
});
const L17 = genLevel({
  seed: 717,
  diff: 5.4,
  pal: 'shroom',
  name: 'The Mushroom Forest',
  s1: 'Giant',
  s2: 'mushrooms!',
  boss: 19,
});
const L18 = genLevel({
  seed: 818,
  diff: 5.6,
  pal: 'night',
  name: 'The Midnight Jungle',
  s1: 'Stay',
  s2: 'sharp!',
  boss: 20,
});
const L19 = genLevel({
  seed: 919,
  diff: 5.8,
  pal: 'gold',
  name: 'The Golden Temple',
  s1: 'So much',
  s2: 'gold!',
  boss: 21,
});
const L20 = genLevel({ seed: 2020, diff: 6, pal: 'lavalake', name: 'The Lava Lake', s1: 'Hot', s2: 'lava!', boss: 22 });
const L21 = genLevel({
  seed: 2121,
  diff: 6,
  pal: 'cloud',
  name: 'The Cloud Temple',
  s1: 'Way up',
  s2: 'high!',
  boss: 23,
});
const L22 = genLevel({
  seed: 2222,
  diff: 6,
  pal: 'toxic',
  name: 'The Poison Swamp',
  s1: 'Poison',
  s2: 'water!',
  boss: 24,
});
const L23 = genLevel({
  seed: 2323,
  diff: 6.2,
  pal: 'throne',
  name: 'The Snake King’s Throne',
  s1: 'Beware the',
  s2: 'Spike King!',
  boss: 7,
});
/* The designer picked these worlds, and the Dragon Cobra as the new final boss (December 11, 2026). */
const L24 = genLevel({
  seed: 2424,
  diff: 6.3,
  pal: 'space',
  name: 'Outer Space',
  s1: 'Blast off',
  s2: 'to space!',
  boss: 25,
});
const L25 = genLevel({
  seed: 2525,
  diff: 6.4,
  pal: 'candy',
  name: 'Candy Land',
  s1: 'Don’t eat',
  s2: 'the ground!',
  boss: 26,
});
const L26 = genLevel({
  seed: 2626,
  diff: 6.5,
  pal: 'sea',
  name: 'Under the Sea',
  s1: 'Hold your',
  s2: 'breath!',
  boss: 27,
});
const L27 = genLevel({
  seed: 2727,
  diff: 6.6,
  pal: 'dino',
  name: 'Dinosaur Valley',
  s1: 'Watch out',
  s2: 'for dinos!',
  boss: 28,
});
const L28 = genLevel({
  seed: 2828,
  diff: 6.7,
  pal: 'pirate',
  name: 'Pirate Cove',
  s1: 'Ahoy,',
  s2: 'Red Eye!',
  boss: 29,
});
const L29 = genLevel({
  seed: 2929,
  diff: 6.8,
  pal: 'hive',
  name: 'The Honey Hive',
  s1: 'Sticky',
  s2: 'honey!',
  boss: 30,
});
const L30 = genLevel({
  seed: 3030,
  diff: 7,
  pal: 'dragon',
  name: 'The Dragon’s Lair',
  s1: 'The final',
  s2: 'battle!',
  boss: 31,
});
const L31 = genLevel({
  seed: 3131,
  diff: 7.2,
  pal: 'city',
  name: 'Ninja City',
  s1: 'Run the',
  s2: 'rooftops!',
  boss: 32,
});
const L40 = genLevel({
  seed: 3232,
  diff: 7.5,
  pal: 'city',
  name: 'The Neon Tower',
  s1: 'Big cobra',
  s2: 'ahead!',
  boss: 33,
});
const L32 = genLevel({
  seed: 3333,
  diff: 7.25,
  pal: 'lantern',
  name: 'Lantern Street',
  s1: 'Glowing',
  s2: 'lanterns!',
  boss: 34,
});
const L33 = genLevel({
  seed: 3434,
  diff: 7.3,
  pal: 'sewer',
  name: 'The Sewers',
  s1: 'Slimy',
  s2: 'tunnels!',
  boss: 35,
});
const L34 = genLevel({
  seed: 3535,
  diff: 7.38,
  pal: 'smoke',
  name: 'Smoky Rooftops',
  s1: 'Watch the',
  s2: 'smoke!',
  boss: 36,
});
const L35 = genLevel({
  seed: 3636,
  diff: 7.45,
  pal: 'moon',
  name: 'Moon Tower',
  s1: 'Climb the',
  s2: 'tower!',
  boss: 37,
});
const L36 = genLevel({
  seed: 3737,
  diff: 7.46,
  pal: 'robot',
  name: 'Robo Toy Factory',
  s1: 'Robots',
  s2: 'at work!',
  boss: 38,
});
const L37 = genLevel({
  seed: 3838,
  diff: 7.47,
  pal: 'gong',
  name: 'The Bell Temple',
  s1: 'Ring the',
  s2: 'big bell!',
  boss: 39,
});
const L38 = genLevel({
  seed: 3939,
  diff: 7.48,
  pal: 'clock',
  name: 'The Clock Tower',
  s1: 'Tick-tock,',
  s2: 'hurry up!',
  boss: 40,
});
const L39 = genLevel({
  seed: 4040,
  diff: 7.49,
  pal: 'haunt',
  name: 'The Haunted House',
  s1: 'Boo!',
  s2: 'Who’s there?',
  boss: 41,
});
L31.grass = []; // rooftops have no grass
L32.grass = [];
L33.grass = [];
L34.grass = [];
L35.grass = [];
L36.grass = [];
L37.grass = [];
L38.grass = [];
L39.grass = [];
L40.grass = [];
L40.mix = 0; // Shapeshifter's snakes stay as they were on Level 36 (remixSnakes() starts its kinds here)
L10.boss = 5;
/* World 2 = Levels 31-40, and it's complete. L40 is Shapeshifter's level and always stays LAST: its number follows
   from its place. */
const LEVELS = [
  L1,
  L2,
  L3,
  L4,
  L5,
  L6,
  L7,
  L8,
  L9,
  L10,
  L11,
  L12,
  L13,
  L14,
  L15,
  L16,
  L17,
  L18,
  L19,
  L20,
  L21,
  L22,
  L23,
  L24,
  L25,
  L26,
  L27,
  L28,
  L29,
  L30,
  L31,
  L32,
  L33,
  L34,
  L35,
  L36,
  L37,
  L38,
  L39,
  L40,
];
LEVELS.forEach((L, i) => {
  if (L.boss == null) L.boss = i;
});
/* The newer snakes (kinds 11-15, js/snake-kinds.js), added November 2026: the first ones placed by hand. All in one
   list so they're easy to move or take out: [level number, sn entry]. Each one patrols a single long piece of ground
   (the level model checks). remixSnakes() below then swaps more green and blue snakes for these kinds. */
const NEW_SNAKES = [
  [5, [4050, 3940, 4160, GY, 1.6, 11]], // Drop Snake: Snake Caves
  [11, [1741, 1741, 1851, GY, 1.6, 11]], // Drop Snake: Bamboo Forest
  [17, [4653, 4543, 4653, GY, 1.6, 11]], // Drop Snake: Mushroom Forest
  [4, [3760, 3760, 3870, GY, 1.6, 12]], // Spring Snake: Hidden Temple
  [12, [3372, 3372, 3482, GY, 1.6, 12]], // Spring Snake: Desert Ruins
  [14, [1637, 1637, 1747, GY, 1.6, 12]], // Spring Snake: Thunder Mountain
  [7, [3780, 3670, 3780, GY, 1.6, 13]], // Fire Snake: Volcano
  [20, [4715, 4605, 4715, GY, 1.6, 13]], // Fire Snake: Lava Lake
  [6, [3480, 3370, 3480, GY, 1.1, 14]], // Shield Snake: Dark Fortress
  [10, [1820, 1820, 1930, GY, 1.1, 14]], // Shield Snake: Snake King's Castle
  [19, [1402, 1292, 1402, GY, 1.1, 14]], // Shield Snake: Golden Temple
  [5, [1920, 1920, 2030, GY, 1.2, 15]], // Ghost Snake: Snake Caves
  [13, [1370, 1260, 1379, GY, 1.2, 15]], // Ghost Snake: Crystal Caves
  [18, [2287, 2177, 2287, GY, 1.2, 15]], // Ghost Snake: Midnight Jungle
  // the new worlds (December 2026)
  [24, [2891, 2781, 2891, GY, 1.2, 15]], // Ghost Snake: Outer Space
  [24, [4512, 4512, 4622, GY, 1.6, 12]], // Spring Snake: Outer Space
  [25, [1753, 1753, 1863, GY, 1.6, 12]], // Spring Snake: Candy Land
  [25, [5351, 5241, 5351, GY, 1.1, 14]], // Shield Snake: Candy Land
  [26, [2771, 2661, 2771, GY, 1.2, 15]], // Ghost Snake: Under the Sea
  [26, [5425, 5315, 5425, GY, 1.1, 14]], // Shield Snake: Under the Sea
  [27, [2892, 2782, 2892, GY, 1.6, 13]], // Fire Snake: Dinosaur Valley
  [27, [4488, 4488, 4598, GY, 1.6, 11]], // Drop Snake: Dinosaur Valley
  [28, [2977, 2867, 2977, GY, 1.1, 14]], // Shield Snake: Pirate Cove
  [28, [5443, 5443, 5553, GY, 1.6, 12]], // Spring Snake: Pirate Cove
  [29, [2950, 2840, 2950, GY, 1.6, 11]], // Drop Snake: Honey Hive
  [29, [4845, 4845, 4955, GY, 1.6, 12]], // Spring Snake: Honey Hive
  [30, [2043, 1933, 2043, GY, 1.6, 13]], // Fire Snake: Dragon's Lair
  [30, [4757, 4647, 4757, GY, 1.1, 14]], // Shield Snake: Dragon's Lair
  [30, [6405, 6295, 6405, GY, 1.2, 15]], // Ghost Snake: Dragon's Lair
  // World 2 part 2 (December 2026)
  [32, [4600, 4600, 4710, GY, 1.6, 12]], // Spring Snake: Lantern Street
  [32, [3750, 3750, 3860, GY, 1.6, 11]], // Drop Snake: Lantern Street
  [33, [2250, 2250, 2360, GY, 1.6, 13]], // Fire Snake: The Sewers
  [33, [5600, 5600, 5710, GY, 1.6, 11]], // Drop Snake: The Sewers
  [34, [4750, 4750, 4860, GY, 1.1, 14]], // Shield Snake: Smoky Rooftops
  [34, [2200, 2200, 2310, GY, 1.6, 12]], // Spring Snake: Smoky Rooftops
  [35, [5500, 5500, 5610, GY, 1.2, 15]], // Ghost Snake: Moon Tower
  [35, [3650, 3650, 3760, GY, 1.6, 13]], // Fire Snake: Moon Tower
  // World 2 part 3 (December 2026)
  [36, [4700, 4700, 4810, GY, 1.1, 14]], // Shield Snake: Robo Toy Factory
  [36, [2990, 2990, 3100, GY, 1.6, 12]], // Spring Snake: Robo Toy Factory
  [37, [5700, 5700, 5810, GY, 1.6, 11]], // Drop Snake: The Bell Temple
  [37, [1330, 1330, 1440, GY, 1.6, 13]], // Fire Snake: The Bell Temple
  [38, [3010, 3010, 3120, GY, 1.6, 12]], // Spring Snake: The Clock Tower
  [38, [6300, 6300, 6410, GY, 1.1, 14]], // Shield Snake: The Clock Tower
  [39, [3750, 3750, 3860, GY, 1.2, 15]], // Ghost Snake: The Haunted House
  [39, [5530, 5530, 5640, GY, 1.6, 11]], // Drop Snake: The Haunted House
];
for (const [n, sn] of NEW_SNAKES) LEVELS[n - 1].sn.push(sn);
/* The snake mix (December 24, 2026). A pass over the finished levels, so no layout and no random pick changes:
   - From Level 4, about a quarter (Levels 4-10), a third (11-30) or 40% (31-40) of each level's snakes are the newer
     kinds (11-15), and green + blue are at most half. Only green (0) and blue (3) snakes on the ground are swapped, so
     every level keeps its snake count. Levels 1-3 stay as they are.
   - Nothing is swapped within 300px of the gate (the breather) or 200px of a lantern.
   - Orange spitters (kind 2) get a patrol, since they walk now (never nearer the gate than they stood). */
const MIX_CYCLE = [12, 15, 14, 13, 11]; // spring, ghost, shield, fire, drop
const MIX_SPEED = { 11: 1.6, 12: 1.6, 13: 1.6, 14: 1.1, 15: 1.2 };
const MIX_OLD = { 4: 3, 5: 2, 6: 0, 7: 0 }; // kinds that mkSnake turns into others
function remixSnakes() {
  const kindOf = sn => MIX_OLD[sn[5]] ?? sn[5];
  LEVELS.forEach((L, li) => {
    const n = li + 1;
    // too close: the patrol reaches within 300px of the gate, or the snake stands (or its patrol reaches) near a lantern
    const near = (lo, hi, x) =>
      hi > L.gate - 300 ||
      L.lant.some(([lx]) => Math.abs(lx + 25 - x) < 200 || (lo - 100 < lx + 25 && lx + 25 < hi + 100));
    const segOf = x => L.segs.find(s => s[0] <= x && x <= s[1]);
    // spitters walk
    L.sn.forEach((sn, i) => {
      if (kindOf(sn) !== 2) return;
      const [x, , , y] = sn;
      let lo, hi, w;
      if (y === GY) {
        const sg = segOf(x);
        if (!sg) return;
        w = 200 + ((i * 29) % 81);
        [lo, hi] = [sg[0] + 10, sg[1] - 10];
      } else {
        const q = L.plats.find(q => q[1] === y && !q[3] && !q[4] && q[0] <= x && x <= q[0] + q[2]);
        if (!q) return;
        w = Math.max(60, q[2] - 40);
        [lo, hi] = [q[0], q[0] + q[2]];
      }
      w = Math.min(w, hi - lo);
      let a = Math.max(lo, Math.min(x - w / 2, hi - w)),
        b = a + w;
      if (Math.abs(L.gate - x) < 300) {
        // never nearer the gate than it stands today
        if (L.gate > x) [a, b] = [Math.max(lo, x - w), x];
        else [a, b] = [x, Math.min(hi, x + w)];
      }
      sn[1] = Math.round(a);
      sn[2] = Math.round(b);
      sn[4] = n <= 5 ? 0.5 : 0.5 + 0.1 * (i % 2);
    });
    if (n <= 3) return;
    const N = L.sn.length,
      share = n <= 10 ? 0.25 : n <= 30 ? 1 / 3 : 0.4,
      isNew = k => k >= 11 && k <= 15,
      have = L.sn.filter(sn => isNew(kindOf(sn))).length,
      gb = L.sn.filter(sn => kindOf(sn) === 0 || kindOf(sn) === 3).length,
      need = Math.max(Math.round(N * share) - have, gb - Math.floor(N / 2), 0);
    // the green and blue snakes that can be swapped
    // A long patrol that passes a lantern or the gate is shortened to 300px around the snake, if that clears them.
    const range = sn => {
      const x = sn[0],
        a = Math.min(sn[1], x),
        b = Math.max(sn[2], x);
      if (!near(a, b, x)) return [a, b];
      const a2 = Math.max(a, x - 150),
        b2 = Math.min(b, x + 150);
      return near(a2, b2, x) ? null : [a2, b2];
    };
    const cands = L.sn
      .filter(sn => (kindOf(sn) === 0 || kindOf(sn) === 3) && sn[3] === GY && segOf(sn[0]) && range(sn))
      .sort((p, q) => p[0] - q[0]);
    const pick = [];
    if (cands.length <= need) pick.push(...cands);
    else for (let k = 0; k < need; k++) pick.push(cands[Math.floor(((k + 0.5) * cands.length) / need)]);
    let c = L.mix ?? li % 5;
    for (const sn of pick) {
      const sg = segOf(sn[0]);
      for (let t = 0; t < 5; t++) {
        const kind = MIX_CYCLE[(c + t) % 5];
        let [x, [a, b]] = [sn[0], range(sn)];
        if (kind === 11) {
          x = Math.max(sg[0] + 100, Math.min(sg[1] - 100, x));
          if (sg[1] - sg[0] < 300) continue;
          a = Math.max(sg[0], x - 110);
          b = Math.min(sg[1], x + 110);
          if (L.plats.some(q => q[1] <= 330 && q[0] < x + 120 && q[0] + q[2] > x - 120)) continue;
          if (near(Math.min(a, x), Math.max(b, x), x)) continue;
        } else if (b - a < 100) {
          a = Math.max(sg[0], x - 55);
          b = Math.min(sg[1], x + 55);
        }
        sn[0] = x;
        sn[1] = a;
        sn[2] = b;
        sn[4] = MIX_SPEED[kind];
        sn[5] = kind;
        c = (c + t + 1) % 5;
        break;
      }
    }
  });
}
remixSnakes();
/* A few extra newer snakes for the levels that had too little room to swap the full share (December 24, 2026):
   [level number, sn entry]. They go on the END of each level's list and L.added counts them, so a saved game from
   before still lines its beaten snakes up (js/save.js). Level 9 has very little ground, so its two sit on still logs
   next to solid ground (only kinds that work up there: shield, ghost and spring). It had four at first; the designer
   picked two, so the ones in the middle of the jumps are switched off. */
const EXTRA_SNAKES = [
  [8, [4380, 4260, 4480, GY, 1.2, 15]],
  // [9, [790, 760, 820, 340, 1.2, 15]],
  [9, [1755, 1725, 1785, 360, 1.6, 12]],
  // [9, [3985, 3960, 4010, 420, 1.1, 14]],
  [9, [4615, 4590, 4640, 400, 1.2, 15]],
  [16, [4180, 4090, 4280, GY, 1.6, 12]],
  [31, [1380, 1300, 1470, GY, 1.6, 13]],
  [31, [2380, 2290, 2460, GY, 1.2, 15]],
  [31, [6000, 5900, 6080, GY, 1.1, 14]],
];
for (const [n, sn] of EXTRA_SNAKES) {
  const L = LEVELS[n - 1];
  L.sn.push(sn);
  L.added = (L.added || 0) + 1;
}
/* The Snake Nest, the secret level (December 24, 2026). NOT in LEVELS (see NEST_LI in js/state.js): a giant nest of
   eggs and tunnels under Ninja City with about 100 snakes of every kind and no boss, so the gate wins it.
   It's built from NEST_ROOMS, one row per room, so a snake is easy to change (buildNest makes the rooms, and the three
   logs over each are a high road past the snakes below).
   A row is [ground, ground, ground, low ledge, high ledge, air], each a snake kind (air is always a flyer):
   0 green, 1 sleeper (gets tall grass), 2 spitter, 3 blue cobra, 8 flyer, 9 two-headed, 10 rock, 11 drop,
   12 spring, 13 fire, 14 shield, 15 ghost. Drop snakes (11) only go third (no high ledge near the vine). */
const NEST_ROOMS = [
  [1, 0, 0, 0, 3, 8],
  [0, 3, 11, 2, 0, 8],
  [9, 1, 0, 3, 2, 8],
  [0, 12, 3, 2, 15, 8],
  [10, 13, 11, 0, 2, 8],
  [3, 14, 9, 12, 3, 8],
  [15, 1, 10, 2, 0, 8],
  [13, 9, 3, 3, 15, 8],
  [1, 14, 11, 2, 12, 8],
  [12, 10, 13, 15, 2, 8],
  [9, 15, 14, 3, 2, 8],
  [3, 13, 11, 12, 0, 8],
  [14, 1, 9, 2, 15, 8],
  [10, 12, 13, 2, 3, 8],
  [15, 9, 11, 3, 12, 8],
  [13, 14, 10, 2, 15, 8],
  [9, 13, 14, 12, 2, 8],
];
const NEST_SPEED = { 0: 2.1, 1: 1.8, 3: 2.1, 8: 1.6, 9: 1.5, 10: 1.3, 11: 1.6, 12: 1.6, 13: 1.6, 14: 1.1, 15: 1.2 };
/** The Snake Nest's ledges and pouch in every room: three logs, the high road. */
function nestLedges(room, g, r) {
  return {
    logs: [
      [g + 240, 370, 180],
      [g + 500, 290, 170],
      [g + 760, 370, 160],
    ],
    pouch: r % 2 ? [g + 585, 225] : [g + 840, 305],
  };
}
/* The two secret levels are built the same way: a room for each entry in `rooms` (1000px of ground, a 200px pit with a
   log in it, some logs as ledges and a star pouch), a lantern every other room, then a breather and the gate. `fill`
   puts the room's snakes in: fill(room, g, r, add, grass), with g the room's left edge and r its number. `ledges`
   gives the room's ledge logs and pouch: ledges(room, g, r) returns { logs, pouch }. */
function buildNest({ name, pal, rooms, fill, hints = [], ledges = nestLedges }) {
  const segs = [[-200, 500]],
    plats = [],
    grass = [],
    pouch = [],
    lant = [],
    sn = [];
  const gapLog = (from, i) => {
    // every gap is 200px with something to land on: a still log, or a moving one in every other gap
    plats.push(i % 2 ? [from + 60, 410, 80, 60, 0, 220, 0] : [from + 55, 420, 90]);
  };
  gapLog(500, 0);
  const add = (kind, x, lo, hi, y, sp) => sn.push([x, lo, hi, y, sp, kind]);
  let g = 700;
  rooms.forEach((room, r) => {
    segs.push([g, g + 1000]);
    // a checkpoint lantern (with its heart) every other room: every 2400px
    if (r % 2 === 0) lant.push([g + 40, GY]);
    const { logs, pouch: stars } = ledges(room, g, r);
    plats.push(...logs);
    pouch.push(stars);
    fill(room, g, r, add, grass);
    gapLog(g + 1000, r + 1);
    g += 1200;
  });
  // the way out: a lantern, a breather, and the gate
  segs.push([g, g + 1200]);
  lant.push([g + 40, GY]);
  const gate = g + 600;
  return {
    name,
    pal,
    segs,
    plats,
    grass,
    signs: [[260, name.replace(' Nest', ''), 'Nest!'], ...hints, [rooms.length * 600 + 780, 'Halfway!', 'Keep going!']],
    lant,
    pouch,
    sn,
    end: gate + 200,
    gate,
    spit: 85,
    boss: -1,
  };
}
/** A Snake Nest room's six snakes, from its row in NEST_ROOMS. */
function fillNest(room, g, r, add, grass) {
  const put = (kind, x, lo, hi, y, i) => add(kind, x, lo, hi, y, kind === 2 ? 0.5 + 0.1 * (i % 2) : NEST_SPEED[kind]);
  // the ground: nothing within 270px of the room's start, so there's always room to land and look
  room.slice(0, 3).forEach((k, j) => {
    const x = g + 370 + j * 250;
    put(k, x, x - 100, x + 100, GY, r);
    if (k === 1) grass.push([x - 110, x + 110]);
  });
  put(room[3], g + 330, g + 285, g + 375, 370, r);
  put(room[4], g + 585, g + 545, g + 625, 290, r + 1);
  put(room[5], g + 600, g + 370, g + 900, GY, r);
}
const NEST_LEVEL = buildNest({ name: 'The Snake Nest', pal: 'nest', rooms: NEST_ROOMS, fill: fillNest });
/* The Fire Nest, the second secret level (December 24, 2026; see FIRE_LI in js/state.js), opened by beating The Snake
   Nest. Built like it, but every snake is a Fire Snake (kind 13) and Red Eye gets the Fire Sword for free (`weapon`)
   and throwing stars that are on fire (`stars`, js/weapons.js).
   There's no high road here, on purpose: you can't get through without fighting. A room's one or two logs are too far
   apart to hop along, and most have a Fire Snake on them, whose flames burn on the log.
   FIRE_ROOMS has one row per room: [ground snakes, logs]. A ground snake is its x; a log is [x, y, width, snake], with
   snake 1 for a Fire Snake on it and 0 for none. Every x is from the room's left edge.
   To keep it fair and unbroken: ground snakes from 370 to 900 (room to land after the pit, and fitFire in
   js/snake-kinds.js never pushes a grown one far), logs from 280 to 990 and 200 to 220 wide (a size 4 Fire Snake needs
   186), at least 300 between two logs, y 345 to 370 (reached from the ground), and no more than 5 snakes in a room. */
const FIRE_ROOMS = [
  [[480, 760], [[620, 370, 200, 1]]],
  [[430, 750], [[330, 360, 210, 1]]],
  // prettier-ignore
  [[450, 720], [[280, 370, 200, 0], [780, 360, 200, 1]]],
  [[470, 780], [[560, 355, 220, 1]]],
  [[390, 630, 860], [[400, 360, 210, 1]]],
  // prettier-ignore
  [[500, 780], [[280, 355, 200, 1], [785, 370, 200, 0]]],
  [[380, 610, 870], [[640, 350, 220, 1]]],
  // prettier-ignore
  [[460, 740], [[280, 360, 200, 1], [780, 345, 200, 1]]],
  [[400, 640, 880], [[520, 370, 200, 0]]],
  [[370, 600, 850], [[300, 350, 210, 1]]],
  // prettier-ignore
  [[430, 690, 890], [[280, 370, 200, 0], [780, 355, 200, 1]]],
  [[390, 620, 860], [[700, 345, 220, 1]]],
  // prettier-ignore
  [[450, 650, 880], [[285, 355, 200, 1], [785, 365, 200, 1]]],
  [[380, 610, 850], [[420, 345, 220, 0]]],
  // prettier-ignore
  [[420, 640, 870], [[280, 345, 200, 1], [780, 360, 200, 1]]],
  // prettier-ignore
  [[390, 620, 880], [[280, 365, 200, 0], [780, 345, 210, 1]]],
  // prettier-ignore
  [[400, 630, 860], [[280, 350, 200, 1], [785, 345, 200, 1]]],
];
/** A Fire Nest room's logs, from its row, with the star pouch above one of them (the last, then the first, by turns). */
function fireLedges([, logs], g, r) {
  const [x, y, w] = logs[r % 2 ? 0 : logs.length - 1];
  return { logs: logs.map(([lx, ly, lw]) => [g + lx, ly, lw]), pouch: [g + x + w / 2, y - 65] };
}
/** A Fire Nest room's Fire Snakes, from its row: the ground ones a little faster further in, every other one a little
    quicker; the ones on logs take a short, slow walk in the middle. */
function fillFireNest([ground, logs], g, r, add) {
  const walk = ground.length > 2 ? 80 : 110,
    speed = r < 4 ? 1.4 : r < 12 ? 1.6 : 1.7;
  ground.forEach((d, j) => add(13, g + d, g + Math.max(280, d - walk), g + d + walk, GY, speed + (j % 2 ? 0.1 : -0.1)));
  for (const [x, y, w, snake] of logs) {
    const mid = g + x + w / 2;
    if (snake) add(13, mid, mid - 40, mid + 40, y, 1);
  }
}
const FIRE_NEST_LEVEL = Object.assign(
  buildNest({
    name: 'The Fire Nest',
    pal: 'firenest',
    rooms: FIRE_ROOMS,
    fill: fillFireNest,
    ledges: fireLedges,
    hints: [[430, 'Hit them:', 'they grow!']],
  }),
  { weapon: 'fire', stars: 'fire' },
);
/* The logs in a boss fight: off. The designer asked for the mini-bosses' to go (December 11, 2026), then for all of
   them (December 24, 2026). BOSS_LOGS = true brings back Master Fang's and the big bosses'. */
const BOSS_LOGS = false;
const ARENA_LOGS = [
  [80, 352, 130],
  [255, 292, 120],
];
const arena = k => ({
  name: '',
  pal: BOSSES[k].pal,
  segs: [[-700, 1700]],
  plats: BOSS_LOGS && (BOSSES[k].rider || BOSSES[k].final) ? ARENA_LOGS : [],
  grass: [],
  signs: [],
  lant: [],
  pouch: [],
  sn: [],
  end: ARENA,
  gate: 1e9,
  coins: [],
});
