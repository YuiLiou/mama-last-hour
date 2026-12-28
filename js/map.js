'use strict';
/* ───────── 地圖與家具 ───────── 和「一起改造民宿」同一間民宿，只留從屋裡看得到的範圍。座標跟原本一樣，線索和大家站的位置才對得起來 */
const HOUSE=42,YARD=29,MW=64,MH=46,floor=new Uint8Array(MW*MH),at=(x,y)=>y*MW+x;
/* 1 木地板 2 廚房磚 3 走廊地毯 4 房間地毯 5 露台木棧板 6 湖水 7 門口石板 8 草地 9 泥土路 10 碼頭 11 湖畔步道，0 是牆或樹叢。x 在 HOUSE 以東是湖，y 在 YARD 以下是院子 */
const ROOMS=[['廚房',2,3,12,11,2],['客廳',14,3,27,11,1],['器材室',29,3,39,11,1],['走廊',2,14,39,16,3],['客房',2,19,12,26,4],['玄關',14,19,27,26,1],['露台',29,19,39,22,5]];
const carve=(x0,y0,x1,y1,f)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)floor[at(x,y)]=f};
ROOMS.forEach(r=>carve(...r.slice(1)));
[[8,12,9,13,3],[20,12,21,13,3],[33,12,34,13,3],[6,17,7,18,3],[20,17,21,18,3],[33,17,34,18,3],[13,8,13,9,1],[28,8,28,9,1],[28,21,28,22,5]].forEach(d=>carve(...d));
carve(28,23,41,29,6);carve(35,23,36,25,10);carve(1,29,27,29,8);carve(1,30,40,44,8);carve(20,27,21,28,7);carve(20,29,21,36,9);carve(9,36,33,37,9);carve(30,38,31,45,9);carve(41,30,41,30,9);carve(42,30,43,45,11);
const TREES=[[3,36],[9,34],[16,33],[25,32],[23,39],[29,39],[30,36],[37,37],[9,42]],DOOR=[21,24]; /* DOOR：剛進來站的地方 */

/* 家具：[id,x,y,寬,深,立面高] */
const FURN=[
 ['fridge',2,3,2,1,20],['counter',4,3,3,1,10],['stove',7,3,2,1,10],['cupboard',10,3,2,1,20],['dining',4,8,3,2,6],
 ['books',14,3,2,1,20],['tv',19,3,3,1,12],['sofa',19,7,3,1,8],['buffet',25,7,2,2,6],['plant1',27,3,1,1,12],
 ['shelf',29,3,2,1,20],['drybox',33,3,2,1,16],['stand',38,3,1,1,18],['desk',37,8,2,1,10],['props',30,9,2,1,8],['plant2',2,14,1,1,12],
 ['vanity',2,19,2,1,16],['wardrobe',10,19,2,1,22],['bed1',2,22,2,3,4],['bed2',10,22,2,3,4],['luggage',8,25,1,1,8],
 ['shoes',14,19,3,1,12],['router',25,19,2,1,10],['reception',16,23,3,1,10],['gacha',18,19,1,1,16],['umb',23,19,1,1,6],['deck',30,20,1,1,6],['scope',39,20,1,1,12]
].map(([id,x,y,w,d,e])=>({id,x,y,w,d,e,h:d*T+e}));
const walk=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH&&floor[at(x,y)]>0&&floor[at(x,y)]!==6;
/* 每一格屬於哪個房間，-1 是門口、牆和外面 */
const look=new Int8Array(MW*MH).fill(-1);ROOMS.forEach(([,a,b,c,d],i)=>{for(let y=b;y<=d;y++)for(let x=a;x<=c;x++)look[at(x,y)]=i});
const indoors=(x,y)=>x<HOUSE&&y<YARD-2; /* 故事只在民宿裡進行，走不出大門 */
/* 1 是不能走的格子：牆、水、家具 */
const solid=new Uint8Array(MW*MH);for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)solid[at(x,y)]=walk(x,y)&&indoors(x,y)?0:1;
for(const f of FURN)for(let j=0;j<f.d;j++)for(let i=0;i<f.w;i++)solid[at(f.x+i,f.y+j)]=1;
/* 從門口走得到的格子 */
const reached=(()=>{const seen=new Uint8Array(MW*MH),q=[at(...DOOR)];seen[q[0]]=1;for(let n=0;n<q.length;n++)for(const d of[1,-1,MW,-MW]){const j=q[n]+d;if(!solid[j]&&!seen[j]){seen[j]=1;q.push(j)}}return seen})();
/* 替每個人（或東西）找最近、走得到、不會疊在一起的格子，盡量留在同一個房間。stand 是 {代號:[x,y]}，used 是已經有人的格子，gap 是最少隔幾格 */
function npcSpots(stand,used,gap=2){used=[...used];const out={},free=[];
 for(let y=0;y<YARD-2;y++)for(let x=0;x<HOUSE;x++)if(reached[at(x,y)]&&ROOMS[look[at(x,y)]])free.push([x,y]);
 for(const r in stand){const[X,Y]=stand[r],room=look[at(X,Y)],far=([x,y])=>Math.hypot(x-X,y-Y)+(look[at(x,y)]===room?0:99),ok=free.filter(([x,y])=>used.every(([a,b])=>Math.hypot(a-x,b-y)>=gap));
  const s=(ok.length?ok:free).reduce((a,b)=>far(b)<far(a)?b:a);used.push(s);out[r]=s}
 return out}
