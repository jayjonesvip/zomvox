const test = require('node:test');
const assert = require('node:assert/strict');
const { biomes } = require('../hunts.js');
const Landscape = require('../landscape.js');
const buildRemnant = require('../remnants.js');
const createWeather = require('../weather.js');

test('only the corners next to solid neighbours receive occlusion across chunk boundaries', () => {
  const face = {n:[0,1,0],v:[[0,1,1],[1,1,1],[1,1,0],[0,1,0]]};
  face.edges = Landscape.edges(face);
  const out = [];
  function shade(...blocks) {
    Landscape.occlusion(face,13,4,13,(x,y,z)=> y===5 && blocks.includes(x+','+z),out);
    return out.slice();
  }
  assert.deepEqual(shade(),[0,0,0,0]);
  assert.deepEqual(shade('14,14'),[0,.085,0,0]);
  assert.deepEqual(shade('14,13'),[0,.115,.115,0]);
  assert.deepEqual(shade('14,13','13,14'),[.115,.3,.115,0]);
  assert.deepEqual(shade('14,13','13,14','14,14'),[.115,.3,.115,0]);
  const wall = {n:[1,0,0],v:[[1,0,0],[1,1,0],[1,1,1],[1,0,1]]};
  wall.edges = Landscape.edges(wall);
  Landscape.occlusion(wall,-1,7,3,(x,y,z)=> x===0 && y===6 && z===3,out);
  assert.deepEqual(out,[.115,0,0,.115]);
});

test('contact shadows stop at a drop and stay on the supported tile', () => {
  const mesh=[];
  Landscape.contact(mesh,-.13,7.001,1.91,.8,.9,.51,(x,y,z)=>x===-1 && y===6 && z===1);
  assert.equal(mesh.length,36);
  for(let i=0;i<mesh.length;i+=6) {
    const [x,y,z,u,v,alpha] = mesh.slice(i,i+6);
    assert.ok(x>=-1 && x<=0 && z>=1 && z<=2);
    assert.equal(y,7.009);
    assert.ok(Math.abs(u)<=1.00001 && Math.abs(v)<=1.00001);
    assert.equal(alpha,.51);
  }
});

test('the shared terrain tile is repeatable and uses five broad tones', () => {
  const a = Landscape.surfacePixels();
  assert.deepEqual(a,Landscape.surfacePixels());
  assert.equal(a.length,128*128*4);
  assert.equal(new Set(a.filter((_,i)=>i%4===0)).size,5);
});

for (const biome of biomes) {
  test(biome+' scenery fits inside its tile at every orientation', () => {
    for (let turn=0;turn<4;turn++) {
      const boxes = [];
      buildRemnant(boxes,biome,-3,7,11,turn,.235,(arr,...args)=>arr.push(args));
      assert.ok(boxes.length>4 && boxes.length<24);
      for (const [x,y,z,w,h,d,type] of boxes) {
        assert.ok(x>=-3 && x+w<=-2 && z>=11 && z+d<=12);
        assert.ok(y>=7 && y+h<=7.5);
        assert.ok(w>0 && h>0 && d>0 && type>0 && type<110);
      }
    }
  });
}

test('breezes respect weather off, scale down on mobile and give way to storms', () => {
  const draws = [];
  const gl = new Proxy({
    LINES:1, POINTS:0, drawArrays:(mode,_,count)=>draws.push([mode,count])
  },{get:(t,k)=>t[k] ?? (()=>{})});
  const weather = createWeather(gl,()=>({}),()=>0);
  global.window = {devicePixelRatio:1};
  try {
    function draw(run,mobile=false) {
      draws.length=0;
      weather.update(run,42,1,[0,0,0],[0,0,0]);
      weather.draw([],[],mobile);
      return draws.slice();
    }
    for (const biome of biomes) {
      const calm = {biome,seconds:1};
      assert.deepEqual(draw(calm),[[gl.POINTS,145]]);
      assert.deepEqual(draw(calm,true),[[gl.POINTS,85]]);
      const storm = draw({biome,seconds:25});
      assert.equal(storm.length,1);
      assert.ok(storm[0][1]>=1700);
      assert.deepEqual(draw(null),[]);
    }
  } finally {
    delete global.window;
  }
});

test('frustum tests include crossing models, near planes and the camera interior', () => {
  const m = [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
  const vertex = (x,y,z) => [x,y,z,0,1,0,1,1,4];
  const outside = vertex(8,0,0);
  assert.equal(Landscape.visible(Landscape.bounds(outside),m),false);
  assert.equal(Landscape.visible(Landscape.bounds(outside,vertex(.8,.2,-1)),m),true);
  assert.equal(Landscape.visible([-3,-3,-3,3,3,3],m),true);
  for(let i=0;i<3;i++) for(const sign of [-1,1]) {
    const p=[0,0,0];
    p[i]=sign*5;
    assert.equal(Landscape.visible(Landscape.bounds(vertex(...p)),m),false);
    m[12+i]=-sign*5;
    assert.equal(Landscape.visible(Landscape.bounds(vertex(...p)),m),true);
    m[12+i]=0;
  }
});
