// Shambler model. Bind-space dimensions are in blocks. Each rigid
// group is attached to the same joints as the cheaper distant silhouettes.
const Shambler = (() => {
  const groups = {}, parts = [];
  let group;
  function joint(name,x,y,z) {
    group = groups[name] = {x,y,z,parts:[]};
  }
  function cube(name,x,y,z,w,h,d,mat) {
    const part = {name,mat,x:x-group.x,y:y-group.y,z:z-group.z,w,h,d,id:parts.length};
    group.parts.push(part);
    parts.push(part);
  }

  joint('body',0,.55,0);
  cube('Torn workshirt',0,.55,0,.67,.745,.46,'red');
  cube('Undershirt',0,1.004,-.23,.22,.288,.038,'black');
  cube('Collar opening',0,1.181,-.249,.195,.123,.034,'deep');
  cube('Throat',0,1.23,0,.405,.15,.39,'deep');
  for (const s of [-1,1]) {
    cube('Lapels',s*.145,1.113,-.247,.122,.163,.057,'verm');
    cube('Collar tips',s*.096,1.053,-.257,.082,.082,.048,'flare');
  }
  cube('Placket',.011,.576,-.234,.065,.449,.036,'wine');
  cube('Chest pocket',.203,.837,-.234,.18,.186,.039,'wine');
  cube('Pocket flap',.203,.959,-.264,.189,.066,.043,'verm');
  cube('Snap',.2,.958,-.289,.036,.032,.014,'gold');
  cube('Rip',-.202,.784,-.237,.13,.089,.022,'deep');
  cube('Rip',-.138,.862,-.238,.102,.071,.024,'skin');
  cube('Rip',-.262,.707,-.239,.056,.091,.027,'light');
  cube('Rear tear',.126,.677,.231,.116,.109,.022,'deep');
  cube('Rear tear',.22,.765,.231,.097,.091,.022,'skin');
  cube('Rear yoke',0,1.066,.23,.653,.115,.033,'verm');
  cube('Belt',0,.483,0,.692,.126,.492,'leather');
  cube('Buckle',0,.487,-.255,.16,.11,.056,'gold');
  cube('Buckle inset',0,.512,-.284,.105,.06,.011,'leather');
  cube('Surplus pouch',-.253,.533,-.272,.144,.161,.108,'brown');
  cube('Flap',-.253,.623,-.324,.156,.073,.048,'tan');
  cube('Torn hem',.264,.508,-.264,.114,.148,.041,'red');
  cube('Torn hem',.167,.529,-.261,.084,.134,.04,'wine');
  cube('Torn back',-.204,.433,.24,.203,.181,.045,'wine');
  for (const s of [-1,1]) {
    const side=s<0?'R':'L',x=.44*s;
    joint('arm'+side,x,1.18,-.02);
    cube('Upper arm',x,.693,-.02,.203,.497,.208,'skin');
    cube('Shoulder',x,.908,-.02,.244,.324,.27,'red');
    cube('Rolled sleeve',x,.883,-.02,.263,.107,.286,'wine');
    cube('Fray',x+s*.075,.807,-.065,.089,.1,.165,'verm');
    joint('forearm'+side,x,.71,-.02);
    cube('Forearm',x,.352,-.02,.19,.384,.198,'skin');
    if(s===-1) {
      cube('Gauze',x,.46,-.02,.215,.178,.219,'linen');
      cube('Bandage edge',x,.555,-.02,.228,.052,.227,'cream');
      cube('Loose end',x-.086,.415,-.092,.062,.122,.084,'linen');
    } else {
      cube('Bruise',x+.084,.516,-.063,.046,.091,.115,'deep');
      cube('Wristband',x,.404,-.02,.211,.079,.224,'leather');
      cube('Rivet',x+.108,.427,-.02,.016,.042,.064,'gold');
    }
    cube('Knuckles',x,.288,-.021,.219,.133,.241,'mid');
    cube('Thumb',x-s*.104,.242,-.041,.086,.143,.108,'skin');
    joint('digits'+side,x,.32,-.02);
    for (let i=-1;i<=1;i++) {
      const len=i===0?.147:(s===i?.104:.124);
      cube('Finger',x+i*.074,.32-len,-.004,.066,len,.146,i===s?'mid':'skin');
    }
    joint('thigh'+side,.15*s,.565,0);
    cube('Denim',.15*s,.265,0,.255,.325,.268,'pants');
    joint('shin'+side,.15*s,.295,0);
    cube('Denim cuff',.15*s,.035,0,.228,.288,.213,'jean');
    cube('Knee',.15*s,.185,-.105,.187,.134,.054,s>0?'mid':'slate');
    cube('Torn cuff',.15*s,.278,-.126,.203,.048,.038,'jean');
    joint('boot'+side,.15*s,.09,0);
    cube('Sole',.15*s,0,-.046,.27,.058,.39,'black');
    cube('Boot',.15*s,.054,.001,.257,.14,.287,'leather');
    cube('Steel toe',.15*s,.048,-.168,.266,.084,.137,'boot');
    cube('Strap',.15*s,.136,-.139,.208,.039,.04,'brown');
  }
  joint('head',0,1.31,0);
  cube('Cranium',0,1.307,.045,.804,.68,.58,'skin');
  cube('Forehead',0,1.739,-.293,.804,.249,.127,'skin');
  cube('Face',0,1.405,-.263,.79,.355,.085,'deep');
  cube('Bridge',0,1.521,-.336,.117,.266,.078,'mid');
  cube('Nose',0,1.482,-.399,.099,.134,.098,'skin');
  cube('Nose tip',0,1.479,-.403,.101,.058,.093,'mid');
  cube('Mouth',0,1.301,-.321,.487,.19,.096,'mouth');
  cube('Tongue',.039,1.309,-.368,.171,.052,.055,'tongue');
  for (let s of [-1,1]) {
    cube('Temple',s*.367,1.411,-.305,.077,.38,.123,'mid');
    cube('Hollow',s*.193,1.543,-.327,.272,.222,.056,'void');
    cube('Socket',s*.196,1.557,-.356,.224,.188,.024,'socket');
    cube('Eye',s*.196,1.587,-.374,.148,.127,.022,'eye');
    cube('Iris',s*.182,1.606,-.391,.075,.077,.02,'iris');
    cube('Brow',s*.235,1.735+(s>0?.021:0),-.371,.292,.09,.103,'skin');
    cube('Scowl',s*.106,1.696+(s>0?.018:0),-.396,.109,.092,.092,'light');
    cube('Cheek',s*.32,1.324,-.305,.16,.23,.134,'skin');
    cube('Cheekbone',s*.28,1.482,-.361,.227,.071,.069,'light');
    cube('Jowl',s*.286,1.332,-.368,.088,s<0?.083:.127,.041,'mid');
    cube('Ear',s*.413,1.466,.015,.087,s===1?.17:.124,.173,'mid');
    cube('Ear rim',s*.43,1.538,.015,.066,.092,.18,'skin');
  }
  cube('Brow nick',.283,1.775,-.423,.044,.073,.008,'deep');
  cube('Scar',.321,1.846,-.357,.04,.062,.011,'mid');
  for(const [x,h] of [[-.17,.082],[-.012,.067],[.081,.091],[.164,.057]])
    cube('Incisor',x,1.496-h,-.384,.074,h,.065,'bone');
  cube('Nape',.025,1.701,.282,.771,.296,.144,'hair');
  cube('Hair',-.087,1.927,0,.68,.121,.73,'hair');
  cube('Crest',-.061,2.028,.05,.42,.061,.552,'coal');
  cube('Part',-.301,1.878,.001,.258,.145,.754,'coal');
  cube('Locks',-.168,1.818,-.329,.151,.133,.108,'hair');
  cube('Fringe',.05,1.9,-.347,.164,.104,.071,'coal');
  cube('Sideburn',-.388,1.674,.062,.082,.249,.507,'hair');
  cube('Tuft',-.396,1.808,-.213,.087,.146,.191,'coal');
  cube('Temple tuft',.341,1.812,.168,.155,.199,.356,'hair');
  cube('Strand',.371,1.732,.22,.092,.116,.194,'coal');
  joint('jaw',0,1.415,-.115);
  cube('Jaw',0,1.219,-.127,.614,.099,.529,'mid');
  cube('Chin',-.027,1.23,-.358,.43,.083,.088,'skin');
  cube('Canine',-.178,1.299,-.386,.071,.079,.057,'bone');
  cube('Broken canine',.164,1.299,-.385,.063,.063,.064,'bone');

  // Keep the silhouette, face and major clothing colors when details get
  // smaller than a few pixels. Merge the tips into the mitt and the sole.
  const medium = new Set([
    'Torn workshirt','Undershirt','Belt','Buckle','Rip','Throat',
    'Upper arm','Shoulder','Forearm','Gauze','Knuckles','Wristband',
    'Denim','Denim cuff','Sole','Cranium','Forehead','Face','Mouth','Nose',
    'Temple','Hollow','Eye','Iris','Brow','Scowl','Cheek','Incisor',
    'Nape','Hair','Crest','Part','Locks','Sideburn','Jaw','Canine','Broken canine'
  ]);
  for (const bone of Object.values(groups)) {
    bone.medium = bone.parts.filter(p=>medium.has(p.name)).map(p=>{
      if (p.name==='Knuckles') return {...p,y:p.y-.094,h:p.h+.094};
      if (p.name==='Sole') return {...p,h:.16};
      return p;
    });
  }

  // Each shirt gets a 64-pixel band. The three bands share the same markings.
  // Generate once with an independent seed, never consuming gameplay randomness.
  const size=256, band=64, pixels=new Uint8Array(size*size*4);
  const uvSets=[];
  const teal={red:'277487',verm:'3696a3',flare:'5ca8b4',wine:'225563'};
  const field={red:'65783b',verm:'869848',flare:'94a865',wine:'49542a'};
  const palette={
    skin:'64b932',mid:'469128',deep:'295724',light:'81cb3a',hair:'161a24',coal:'242632',mouth:'1d0914',tongue:'cd293a',void:'100c19',socket:'530f19',eye:'ff1512',iris:'ffcb47',bone:'ffe9b8',
    red:'a1202b',verm:'c92e2f',flare:'db443a',wine:'781727',black:'141724',leather:'342432',gold:'e9ae58',brown:'76402a',tan:'a96335',cream:'f8d59e',linen:'deb47f',pants:'29344b',jean:'364257',slate:'4e616e',boot:'4a3740'
  };
  let seed=27;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}

  const tiles=[];
  for (const p of parts) {
    const {w,h,d}=p;
    // Match the game cube's east, west, top, bottom, south, north order.
    for(const [face,a,b] of [[5,w,h],[4,w,h],[1,d,h],[0,d,h],[2,w,d],[3,w,d]]) {
      tiles.push({p,face,w:Math.max(1,Math.round(a*22)),h:Math.max(1,Math.round(b*22))});
    }
  }
  function rgb(hex) {
    return hex.match(/../g).map(v=>parseInt(v,16));
  }
  function corners(face,x,y,w,h) {
    const l=(x+.08)/size,r=(x+w-.08)/size,t=(y+.08)/size,b=(y+h-.08)/size;
    if(face===2||face===3) return [[l,b],[r,b],[r,t],[l,t]];
    if(face===0||face===1) return [[r,b],[r,t],[l,t],[l,b]];
    return [[l,b],[l,t],[r,t],[r,b]];
  }
  let X=0,Y=0,row=0;
  for(const {p,face,w,h} of tiles.sort((a,b)=>b.h-a.h)) {
    const {name,mat}=p;
    if(X+w>size){X=0;Y+=row;row=0}
    row=Math.max(row,h);
    if(Y+row>band) throw new Error('Shambler atlas overflow');
    const colors=[palette[mat],teal[mat]||palette[mat],field[mat]||palette[mat]].map(rgb);
    for(let j=0;j<3;j++) {
      const id=p.id+j*parts.length;
      (uvSets[id] ||= [])[face]=corners(face,X,Y+j*band,w,h);
    }
    const flat=['eye','iris','void','socket','mouth'].includes(mat);
    const moss=['skin','mid','deep','light'].includes(mat);
    let shade=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>1+(.5-rand())*.064+.078*(.5-y/h)+(y===0?.052:0)-(y===h-1?.066:0)));
    for(let i=0;i<Math.floor(w*h*(moss?.072:.046));i++){
      let x=rand()*w|0,y=rand()*h|0,k=rand()<.55?.78:1.15;
      shade[y][x]=k;
      if(x+1<w&&rand()<.5) shade[y][x+1]=k;
      if(y+1<h&&rand()<.29) shade[y+1][x]=k;
    }
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      let k=flat?1:shade[y][x];
      if(name==='Torn workshirt' && y>=h-3)k*=.83;
      if(['Hair','Locks','Nape'].includes(name)&&x%4===1)k*=1.12;
      if(mat==='linen' && y%2)k*=.87;
      if(mat==='bone'&&y===0)k*=.87;
      if(name==='Placket'&&y%3===1)k*=1.44;

      for(let j=0;j<3;j++) {
        const offset=4*((Y+y+band*j)*size+X+x);
        for(let i=0;i<3;i++) pixels[offset+i]=Math.min(255,Math.round(colors[j][i]*k));
        pixels[offset+3]=255;
      }
    }
    X+=w;
  }
  function texture(gl) {
    const tile=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,tile);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    return tile;
  }

  // Material 140 samples the skin atlas. Keep the game's emissive eye and
  // warning materials, blink, and boot soles independent of that texture.
  function shirtOffset(cloth) {
    return (cloth===96?1:cloth===100?2:0)*parts.length;
  }
  function draw(part,pose,walk,cloth,leg,armPitch) {
    const offset=shirtOffset(cloth);
    // Keep the full model in melee range. Small details become subpixel
    // sooner on the phone's lower resolution render target.
    const near=pose.distance<(pose.mobile ? 5 : 9);
    function attach(name,x,y,z,pitch,stretch=1) {
      const bone=groups[name];
      for(const p of near ? bone.parts : bone.medium) {
        let material=140, h=p.h*stretch;
        if(p.mat==='eye') {
          material=pose.eye;
          if(pose.winding) h=.161;
        } else if(p.mat==='iris') {
          if(pose.eye===21) continue;
          material=pose.winding?16:104;
        } else if(p.name==='Sole') material=27;
        part(x+p.x,y+p.y*stretch,z+p.z,p.w,h,p.d,material,pitch,y,z,
          material===140 ? p.id+offset : -1);
      }
    }
    const c=Math.cos(walk.lean),s=Math.sin(walk.lean);
    function upper(name,x,y,z,pitch=0) {
      attach(name,x+walk.shift,.55+walk.rise+(y-.55)*c-z*s,(y-.55)*s+z*c,pitch+walk.lean);
    }
    for(const side of [-1,1]) {
      const suffix=side<0?'R':'L';
      leg(part,side,walk,cloth,true,true,attach);
      const pitch=armPitch(side), x=side*.44;
      upper('arm'+suffix,x,1.18,-.02,pitch);
      const y=1.18-.47*Math.cos(pitch),z=-.02-.47*Math.sin(pitch);
      const forearm=pitch+pose.bend;
      upper('forearm'+suffix,x,y,z,forearm);
      if (near) upper('digits'+suffix,x,y-.39*Math.cos(forearm),z-.39*Math.sin(forearm),forearm-.28);
    }
    upper('body',0,.55,0);
    const lean=.09*pose.warning-.18*pose.attack, headPitch=-walk.lean*.7;
    const x=-walk.shift*.42;
    upper('head',x,1.31,lean,headPitch);
    const drop=pose.mouthOpen ? -.012*Math.sin(pose.time*18) : .093;
    const dy=.105+drop, dz=-.115;
    upper('jaw',x,1.31+dy*Math.cos(headPitch)-dz*Math.sin(headPitch),
      lean+dy*Math.sin(headPitch)+dz*Math.cos(headPitch),headPitch);
  }
  // The distant boxes use the same atlas without adding geometry.
  const baseSkin=parts.find(p=>p.name==='Cranium').id;
  const baseShirt=parts.find(p=>p.name==='Torn workshirt').id;
  function distant(material,cloth) {
    if (Math.floor(material)===10) return baseSkin;
    if (Math.floor(material)===cloth) return baseShirt+shirtOffset(cloth);
    return -1;
  }
// A visible, textured face needs only a corner, two edges and a UV rectangle.
  // One strip instance replaces six copies of the position, normal and UV.
  // Cues with emissive materials still use the game's regular voxel pass.
  function faceBatch(gl, createProgram) {
    const ext=gl.getExtension('ANGLE_instanced_arrays');
    if (!ext) return null;
    const program=createProgram(`
      attribute vec2 aCorner;
      attribute vec3 aBase, aFirst, aSecond;
      attribute vec4 aRect;
      uniform mat4 uMVP;
      uniform vec3 uLight, uEye;
      uniform vec4 uWeather;
      varying mediump vec2 uv;
      varying mediump vec3 light, offset;
      varying mediump float haze;
      void main() {
        vec3 pos=aBase+aFirst*aCorner.x+aSecond*aCorner.y;
        vec3 n=normalize(cross(aFirst,aSecond));
        // The cap faces have their texture axes transposed.
        uv=mix(abs(aRect.xy),aRect.zw,aRect.x<0. ? aCorner : aCorner.yx);
        float day=uWeather.x, dusk=uWeather.y, storm=uWeather.z;
        float direct=max(dot(n,normalize(uLight)),0.)*(1.-.46*storm);
        float brightness=mix(.19,.42,day)+direct*mix(.32,.68,day)
          +max(n.y,0.)*mix(.05,.18,day)+.055*storm+.22;
        vec3 shade=mix(vec3(.77,.88,1.16),vec3(.89,.96,1.07),day);
        vec3 key=mix(mix(vec3(.79,.91,1.15),vec3(1.08,1.01,.89),day),vec3(1.48,.90,.54),dusk);
        light=mix(shade,key,min(1.,direct*1.3))*brightness;
        offset=vec3(.082,.034,.011)*dusk*max(n.y,0.)+vec3(.03,.05,.10)*(1.-day);
        haze=uWeather.w>0. ? smoothstep(12.,uWeather.w,distance(uEye,pos)) : 0.;
        gl_Position=uMVP*vec4(pos,1.);
      }`,`
      precision mediump float;
      uniform sampler2D uSkin;
      uniform vec3 uSky;
      varying vec2 uv;
      varying vec3 light, offset;
      varying float haze;
      void main() {
        vec3 color=texture2D(uSkin,uv).rgb*light+offset;
        color=mix(color,vec3(dot(color,vec3(.22,.69,.09))),haze*.29);
        gl_FragColor=vec4(mix(color,uSky,haze),1.);
      }`);
    const corner=gl.getAttribLocation(program,'aCorner');
    const attrs=['aBase','aFirst','aSecond','aRect'].map(n=>gl.getAttribLocation(program,n));
    const [matrix,light,eye,sky,weather,skin]=['uMVP','uLight','uEye','uSky','uWeather','uSkin']
      .map(n=>gl.getUniformLocation(program,n));
    const quad=gl.createBuffer(), buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,quad);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);
    let data=new Float32Array(13*4096), used=0;
    function face(x,y,z,ux,uy,uz,vx,vy,vz,uv,cap=false) {
      if (used+13>data.length) {
        const bigger=new Float32Array(data.length*2);
        bigger.set(data);
        data=bigger;
      }
      data[used++]=x; data[used++]=y; data[used++]=z;
      data[used++]=ux; data[used++]=uy; data[used++]=uz;
      data[used++]=vx; data[used++]=vy; data[used++]=vz;
      data[used++]=cap ? -uv[0][0] : uv[0][0];
      data[used++]=uv[0][1]; data[used++]=uv[2][0]; data[used++]=uv[2][1];
    }
    function box(x,y,z,w,h,d,cy,sy,cp,sp,ex,ey,ez,uv) {
      // Project the three box axes once. The eye is relative to the low corner
      // before rotation, so each pair of opposite faces needs at most one strip.
      const xx=w*cy, xz=w*sy;
      const yx=-h*sp*sy, yy=h*cp, yz=h*sp*cy;
      const zx=-d*cp*sy, zy=-d*sp, zz=d*cp*cy;
      if (ex>=w) face(x+xx,y,z+xz,yx,yy,yz,zx,zy,zz,uv[0]);
      else if (ex<=0) face(x+zx,y+zy,z+zz,yx,yy,yz,-zx,-zy,-zz,uv[1]);
      if (ey>=h) face(x+yx+zx,y+yy+zy,z+yz+zz,xx,0,xz,-zx,-zy,-zz,uv[2],true);
      else if (ey<=0) face(x,y,z,xx,0,xz,zx,zy,zz,uv[3],true);
      if (ez>=d) face(x+xx+zx,y+zy,z+xz+zz,yx,yy,yz,-xx,0,-xz,uv[4]);
      else if (ez<=0) face(x,y,z,yx,yy,yz,xx,0,xz,uv[5]);
    }
    function draw(mvp,cam,sun,horizon,day,dusk,storm,range) {
      if (!used) return false;
      gl.useProgram(program);
      gl.uniformMatrix4fv(matrix,false,mvp);
      gl.uniform3fv(eye,cam);
      gl.uniform3fv(light,sun);
      gl.uniform3fv(sky,horizon);
      gl.uniform4f(weather,day,dusk,storm,range);
      gl.uniform1i(skin,3);
      gl.bindBuffer(gl.ARRAY_BUFFER,quad);
      gl.enableVertexAttribArray(corner);
      gl.vertexAttribPointer(corner,2,gl.FLOAT,false,0,0);
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,used),gl.DYNAMIC_DRAW);
      for (let i=0;i<attrs.length;i++) {
        const a=attrs[i];
        gl.enableVertexAttribArray(a);
        gl.vertexAttribPointer(a,i===3?4:3,gl.FLOAT,false,52,12*i);
        ext.vertexAttribDivisorANGLE(a,1);
      }
      ext.drawArraysInstancedANGLE(gl.TRIANGLE_STRIP,0,4,used/13);
      for (const a of attrs) {
        ext.vertexAttribDivisorANGLE(a,0);
        gl.disableVertexAttribArray(a);
      }
      gl.disableVertexAttribArray(corner);
      used=0;
      return true;
    }
    return {box,draw};
  }
  return {draw,uvSets,texture,distant,faceBatch};
})();
if (typeof module !== 'undefined') module.exports=Shambler;
