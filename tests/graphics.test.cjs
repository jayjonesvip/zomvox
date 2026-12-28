const test = require('node:test');
const assert = require('node:assert/strict');
const Graphics = require('../graphics.js');

test('automatic budgets respond to sustained load, recover slowly, and ignore isolated spikes', () => {
  const q = Graphics.controller(false,false,'invalid');
  const frames = (n,ms) => { while (n-->0) q.sample(ms); };
  assert.equal(q.mode,'auto');
  assert.equal(q.tier.name,'high');
  frames(165,16.7);
  q.sample(500);
  frames(75,16.7);
  assert.equal(q.level,2);
  frames(70,30);
  assert.equal(q.level,1);
  frames(50,30);
  assert.equal(q.level,1);
  frames(150,30);
  assert.equal(q.level,0);
  frames(420,16.67);
  assert.equal(q.level,0);
  frames(250,16.67);
  assert.equal(q.level,1);
  q.reset();
  frames(10,100);
  assert.equal(q.level,1);
});

test('manual overrides persist until changed, and resolution stays bounded', () => {
  const desktop=Graphics.controller(false,false,'ultra');
  const mobile=Graphics.controller(true,false,'auto');
  const modest=Graphics.controller(false,true,null);
  assert.equal(modest.level,0);
  assert.equal(mobile.density(3),1);
  assert.equal(desktop.density(3),1.5);
  for (const grade of ['low','medium','high','ultra']) {
    mobile.choose(grade);
    for(let i=0;i<2000;i++) mobile.sample(i<1000 ? 10 : 90);
    assert.equal(mobile.tier.name,grade);
    assert.ok(mobile.density(4)<=1.25);
    assert.ok(mobile.density(.75)<=.75);
  }
  mobile.choose('auto');
  assert.equal(mobile.level,1);
});

test('reusable dynamic vertices retain all components when capacity grows', () => {
  const stream=Graphics.stream();
  for(let i=0;i<10000;i++) stream.push(i,2,3,4,5,6,7,8,9);
  assert.equal(stream.length,90000);
  assert.equal(stream.data[89991],9999);
  assert.equal(stream.data[9],1);
  const data = stream.data;
  stream.length=0;
  stream.push(1,2,3,4,5,6,7,8,9);
  assert.equal(data,stream.data);
  assert.deepEqual([...data.subarray(0,9)],[1,2,3,4,5,6,7,8,9]);
});

test('missing instancing support skips the GPU instance buffer', () => {
  assert.equal(Graphics.instances({getExtension:()=>null},()=>assert.fail()),null);
});

test('an incomplete sun target releases attachments and keeps a complete fallback texture', () => {
  const sizes=[], deleted=[];
  const gl = {
    FRAMEBUFFER_COMPLETE:1, getParameter:()=>2048,
    getShaderPrecisionFormat:()=>({precision:23}),
    createTexture:()=>1, createFramebuffer:()=>2, createRenderbuffer:()=>3,
    deleteFramebuffer:id=>deleted.push(id), deleteRenderbuffer:id=>deleted.push(id),
    texImage2D(...args){ sizes.push(args[3]); },
    checkFramebufferStatus:()=>0,
    bindTexture(){}, texParameteri(){}, getAttribLocation(){}, getUniformLocation(){},
    bindFramebuffer(){}, framebufferTexture2D(){}, bindRenderbuffer(){},
    renderbufferStorage(){}, framebufferRenderbuffer(){}
  };
  const sun=Graphics.sunMap(gl,()=>4,()=>assert.fail());
  for(let i=0;i<2;i++) sun.update(1024,[0,0,0],[1,1,1],new Map());
  assert.deepEqual(sizes,[1,1024,1]);
  assert.deepEqual(deleted,[2,3]);
  assert.equal(sun.step,0);
  assert.equal(sun.texture,1);
  const unsupported=Graphics.sunMap(gl,()=>{ throw new Error('unsupported'); });
  assert.doesNotThrow(()=>unsupported.update(1024));
  assert.equal(unsupported.step,0);
});
