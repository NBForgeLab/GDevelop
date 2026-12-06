(function (root, factory) {
  if (typeof exports === 'object' && typeof module === 'object') {
    module.exports = factory(require('pixi.js'));
  } else if (typeof define === 'function' && define.amd) {
    define(['pixi.js'], factory);
  } else {
    var g = typeof globalThis !== 'undefined' ? globalThis : root || self;
    g.PIXI = g.PIXI || {};
    g.PIXI.tilemap = factory(g.PIXI);
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof self !== 'undefined' ? self : this, function (__PIXI_UMD__) {
  var module = { exports: {} };
  var exports = module.exports;
  var Ae=Object.create;var ee=Object.defineProperty;var ye=Object.getOwnPropertyDescriptor;var Pe=Object.getOwnPropertyNames;var we=Object.getPrototypeOf,Ee=Object.prototype.hasOwnProperty;var Te=(i,e)=>()=>{try{return e||i((e={exports:{}}).exports,e),e.exports}catch(t){throw e=0,t}},Me=(i,e)=>{for(var t in e)ee(i,t,{get:e[t],enumerable:!0})},me=(i,e,t,r)=>{if(e&&typeof e=="object"||typeof e=="function")for(let s of Pe(e))!Ee.call(i,s)&&s!==t&&ee(i,s,{get:()=>e[s],enumerable:!(r=ye(e,s))||r.enumerable});return i};var F=(i,e,t)=>(t=i!=null?Ae(we(i)):{},me(e||!i||!i.__esModule?ee(t,"default",{value:i,enumerable:!0}):t,i)),Ie=i=>me(ee({},"__esModule",{value:!0}),i);var I=Te((qe,_e)=>{_e.exports=__PIXI_UMD__});var Ne={};Me(Ne,{CompositeTilemap:()=>ie,Constant:()=>ve,POINT_STRUCT_SIZE:()=>g,Tilemap:()=>D,TilemapAdaptor:()=>z,TilemapGeometry:()=>te,TilemapPipe:()=>U,settings:()=>v});module.exports=Ie(Ne);var ne=F(I(),1);var V=F(I(),1);var v={TEXTURES_PER_TILEMAP:16,TEXTILE_SCALE_MODE:"linear",use32bitIndex:!1},ve=v;var x=F(I(),1);var G=F(I(),1),Fe=Object.defineProperty,Be=(i,e,t)=>e in i?Fe(i,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):i[e]=t,B=(i,e,t)=>(Be(i,typeof e!="symbol"?e+"":e,t),t),R=class W extends G.Geometry{constructor(e){let t=new G.Buffer({data:new Float32Array(2),label:"tilemap-buffer",usage:G.BufferUsage.VERTEX|G.BufferUsage.COPY_DST,shrinkToFit:!1}),r=W.stride;super({indexBuffer:e,attributes:{aVertexPosition:{buffer:t,format:"float32x2",stride:r,offset:0},aTextureCoord:{buffer:t,format:"float32x2",stride:r,offset:8},aFrame:{buffer:t,format:"float32x4",stride:r,offset:16},aAnim:{buffer:t,format:"float32x2",stride:r,offset:32},aTextureId:{buffer:t,format:"sint32",stride:r,offset:40},aAnimDivisor:{buffer:t,format:"float32",stride:r,offset:44},aAlpha:{buffer:t,format:"float32",stride:r,offset:48}}}),B(this,"lastTimeAccess",0),B(this,"vertSize",W.vertSize),B(this,"vertPerQuad",W.vertPerQuad),B(this,"stride",W.stride),B(this,"buf"),this.buf=t}};B(R,"vertSize",13);B(R,"vertPerQuad",4);B(R,"stride",R.vertSize*4);var te=R;var Xe=Object.defineProperty,ze=(i,e,t)=>e in i?Xe(i,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):i[e]=t,X=(i,e,t)=>(ze(i,typeof e!="symbol"?e+"":e,t),t),z=class{constructor(){X(this,"pipe_uniforms",new x.UniformGroup({u_proj_trans:{value:new x.Matrix,type:"mat3x3<f32>"},u_anim_frame:{value:new Float32Array(2),type:"vec2<f32>"}}))}},U=class{constructor(e,t){X(this,"renderer"),X(this,"tileAnim",[0,0]),X(this,"ibLen",0),X(this,"indexBuffer",null),X(this,"shader"),X(this,"adaptor"),this.renderer=e,this.adaptor=t,this.adaptor.init(),this.indexBuffer=new x.Buffer({data:new Uint16Array([0,1,2,0,2,3]),label:"index-tilemap-buffer",usage:x.BufferUsage.INDEX|x.BufferUsage.COPY_DST}),this.indexBuffer.destroy=x.NOOP,this.checkIndexBuffer(2e3)}start(){}createVb(){let e=new te(this.indexBuffer);return e.lastTimeAccess=Date.now(),e}getShader(){return this.shader}destroy(){this.shader=null}checkIndexBuffer(e){let t=e*6;t<=this.ibLen||(this.ibLen=t,this.indexBuffer.data=Ve(e,v.use32bitIndex?new Uint32Array(t):new Uint16Array(t)))}destroyRenderable(e){e.vb.destroy(!0),e.vb=null}addRenderable(e,t){let r=this.renderer.renderPipes.batch;e.updateBuffer(this),e.checkValid(),e.getTileset().update(),e.is_valid&&(r.break(t),t.add(e._instruction))}updateRenderable(e,t){e.updateBuffer(this),e.getTileset().update()}validateRenderable(e){return e.checkValid()}execute({tilemap:e}){if(!e.isRenderable)return;e.state.blendMode=e.groupBlendMode;let{pipe_uniforms:t}=this.adaptor,r=t.uniforms.u_proj_trans,s=this.renderer.globalUniforms._activeUniforms.at(-1).uniforms,a=this.tileAnim,{u_anim_frame:u}=t.uniforms;s.uProjectionMatrix.copyTo(r).append(s.uWorldTransformMatrix).append(e.worldTransform),e.compositeParent&&(a=e.parent.tileAnim||a),u[0]=a[0],u[1]=a[1],t.update(),this.adaptor.execute(this,e)}};X(U,"extension",{type:[x.ExtensionType.WebGLPipes,x.ExtensionType.WebGPUPipes],name:"tilemap"});function Ve(i,e){let t=i*6;if(e.length!==t)throw new Error(`Out buffer length is incorrect, got ${e.length} and expected ${t}`);for(let r=0,s=0;r<t;r+=6,s+=4)e[r+0]=s+0,e[r+1]=s+1,e[r+2]=s+2,e[r+3]=s+0,e[r+4]=s+2,e[r+5]=s+3;return e}var w=F(I(),1),Ye=Object.defineProperty,Ge=(i,e,t)=>e in i?Ye(i,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):i[e]=t,T=(i,e,t)=>(Ge(i,typeof e!="symbol"?e+"":e,t),t),P=class{constructor(e){T(this,"max_textures"),T(this,"arr",[]),T(this,"count",0),T(this,"dirty",!1),T(this,"dirty_gpu",!1),T(this,"bind_group",null),T(this,"bind_group_resources",{}),T(this,"tex_sizes",null),T(this,"null_color",new Float32Array([0,0,0,.5])),T(this,"tex_buf",null),this.max_textures=e,this.tex_sizes=new Float32Array(this.max_textures*4+4),this.tex_buf=new w.Buffer({usage:w.BufferUsage.UNIFORM|w.BufferUsage.COPY_DST})}get length(){return this.count}push(e){this.arr[this.count++]=e,this.dirty=!0}at(e){return this.arr[e]}update(){if(!this.dirty)return;this.dirty=!1,this.dirty_gpu=!0;let{tex_sizes:e,arr:t,count:r,max_textures:s,null_color:a}=this;for(let u=0;u<r;u++){let l=t[u];l&&(e[u*4]=l.pixelWidth,e[u*4+1]=l.pixelHeight,e[u*4+2]=1/l.pixelWidth,e[u*4+3]=1/l.pixelHeight)}e[s*4]=a[0],e[s*4+1]=a[1],e[s*4+2]=a[2],e[s*4+3]=a[3]}markDirty(){this.dirty=!0}getBindGroup(){if(this.update(),!this.dirty_gpu)return this.bind_group;let{bind_group_resources:e,max_textures:t,arr:r,count:s}=this,a=0;e[a++]=new w.UniformGroup({u_texture_size:{value:this.tex_sizes,type:"vec4<f32>",size:t},u_null_color:{value:this.null_color,type:"vec4<f32>"}});for(let u=0;u<t;u++){let l=(u<s?r[u]:null)||w.Texture.EMPTY.source;e[a++]=l.source,e[a++]=l.style}return this.bind_group||(this.bind_group=new w.BindGroup(e)),this.bind_group}static generate_gpu_textures(e){let t=[];t.push("struct TextureArrayFields {"),t.push(`    u_texture_size: array<vec4f, ${e}>,`),t.push("    u_null_color: vec4f"),t.push("}"),t.push("@group(1) @binding(0) var<uniform> taf: TextureArrayFields;");for(let r=0;r<e;r++)t.push(`@group(1) @binding(${r*2+1}) var u_texture_${r}: texture_2d<f32>;`),t.push(`@group(1) @binding(${r*2+2}) var u_sampler_${r}: sampler;`);t.push("fn sampleMultiTexture(texture_id: i32, uv: vec2f, dx: vec2f, dy: vec2f) -> vec4f {"),t.push("switch texture_id {");for(let r=0;r<e;r++)t.push(`  case ${r}: { return textureSampleGrad(u_texture_${r}, u_sampler_${r}, uv, dx, dy); }`);return t.push("  default: { return taf.u_null_color; }"),t.push("} }"),t.join(`
`)}static generate_gl_textures(e){let t=[];t.push(`uniform vec4 u_texture_size[${e+1}];`),t.push(`uniform sampler2D u_textures[${e}];`),t.push("uniform vec4 u_null_color;"),t.push("vec4 sampleMultiTexture(float texture_id, vec2 uv) {"),t.push(`if(texture_id < -0.5) return u_texture_size[${e}];`);for(let r=0;r<e;r++)t.push(`if(texture_id < ${r}.5) return texture(u_textures[${r}], uv * u_texture_size[${r}].zw);`);return t.push(`return u_texture_size[${e}];`),t.push("}"),t.join(`
`)}static gl_gen_resources(e){let t=[];for(let s=0;s<e;s++)t[s]=s;let r=[];for(let s=0;s<e;s++)r.push(2048),r.push(2048),r.push(1/2048),r.push(1/2048);return{u_textures:{value:t,type:"i32",size:e},u_texture_size:{value:r,type:"vec4<f32>",size:e}}}};var De=Object.defineProperty,Ce=(i,e,t)=>e in i?De(i,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):i[e]=t,pe=(i,e,t)=>(Ce(i,typeof e!="symbol"?e+"":e,t),t),Le=`
in vec2 aVertexPosition;
in vec2 aTextureCoord;
in vec4 aFrame;
in vec2 aAnim;
in float aAnimDivisor;
in float aTextureId;
in float aAlpha;

uniform mat3 u_proj_trans;
uniform vec2 u_anim_frame;

out vec2 vTextureCoord;
out float vTextureId;
out vec4 vFrame;
out float vAlpha;

void main(void)
{
  gl_Position = vec4((u_proj_trans * vec3(aVertexPosition, 1.0)).xy, 0.0, 1.0);
  vec2 animCount = floor((aAnim + 0.5) / 2048.0);
  vec2 animFrameOffset = aAnim - animCount * 2048.0;
  vec2 currentFrame = floor(u_anim_frame / aAnimDivisor);
  vec2 loop_num = floor((currentFrame + 0.5) / animCount);
  vec2 animOffset = animFrameOffset * floor(currentFrame - loop_num * animCount);

  vTextureCoord = aTextureCoord + animOffset;
  vFrame = aFrame + vec4(animOffset, animOffset);
  vTextureId = aTextureId;
  vAlpha = aAlpha;
}
`,$e=`
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
in vec2 vTextureCoord;
in vec4 vFrame;
in float vTextureId;
in float vAlpha;

//include_textures

void main(void)
{
  float textureId = floor(vTextureId + 0.5);
  vec2 textureCoord = clamp(vTextureCoord, vFrame.xy, vFrame.zw);
  vec4 color = sampleMultiTexture(textureId, textureCoord);
  finalColor = color * vAlpha;
}
`,j=class extends z{constructor(){super(...arguments),pe(this,"_shader",null),pe(this,"max_textures",v.TEXTURES_PER_TILEMAP)}destroy(){this._shader.destroy(!0),this._shader=null}execute(e,t){let r=e.renderer,s=this._shader,a=t.getTileset(),u=s.resources.texture_uniforms;u.uniforms.u_texture_size!==a.tex_sizes&&(u.uniforms.u_texture_size=a.tex_sizes,u.update());for(let l=0;l<a.length;l++)r.texture.bind(a.arr[l],l);r.encoder.draw({geometry:t.vb,shader:s,state:t.state,size:t.rects_count*6})}init(){this._shader=new V.Shader({glProgram:V.GlProgram.from({vertex:Le,fragment:$e.replace("//include_textures",P.generate_gl_textures(this.max_textures))}),resources:{texture_uniforms:new V.UniformGroup(P.gl_gen_resources(this.max_textures),{isStatic:!0}),pipe_uniforms:this.pipe_uniforms.uniformStructures}})}};pe(j,"extension",{type:[V.ExtensionType.WebGLPipesAdaptor],name:"tilemap"});var Y=F(I(),1);var He=Object.defineProperty,Ue=(i,e,t)=>e in i?He(i,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):i[e]=t,re=(i,e,t)=>(Ue(i,typeof e!="symbol"?e+"":e,t),t),We=`
struct GlobalUniforms {
  uProjectionMatrix:mat3x3f,
  uWorldTransformMatrix:mat3x3f,
  uWorldColorAlpha: vec4f,
  uResolution: vec2f,
}

struct TilemapUniforms {
  u_proj_trans:mat3x3f,
  u_anim_frame:vec2f
}

@group(0) @binding(0) var<uniform> globalUniforms : GlobalUniforms;
@group(2) @binding(0) var<uniform> loc: TilemapUniforms;

struct VSOutput {
  @builtin(position) vPosition: vec4f,
  @location(0) @interpolate(flat) vTextureId : i32,
  @location(1) vTextureCoord : vec2f,
  @location(2) @interpolate(flat) vFrame : vec4f,
  @location(3) vAlpha : f32
};

@vertex
fn mainVert(
   @location(6) aVertexPosition: vec2f,
   @location(4) aTextureCoord: vec2f,
   @location(3) aFrame: vec4f,
   @location(1) aAnim: vec2f,
   @location(2) aAnimDivisor: f32,
   @location(5) aTextureId: i32,
   @location(0) aAlpha: f32,
 ) -> VSOutput {

  var vPosition = vec4((loc.u_proj_trans * vec3(aVertexPosition, 1.0)).xy, 0.0, 1.0);
  var animCount = floor((aAnim + 0.5) / 2048.0);
  var animFrameOffset = aAnim - animCount * 2048.0;
  var currentFrame = floor(loc.u_anim_frame / aAnimDivisor);
  var loop_num = floor((currentFrame + 0.5) / animCount);
  var animOffset = animFrameOffset * floor(currentFrame - loop_num * animCount);
  var vTextureCoord = aTextureCoord + animOffset;
  var vFrame = aFrame + vec4(animOffset, animOffset);

  return VSOutput(vPosition, aTextureId, vTextureCoord, vFrame, aAlpha);
};
`,Re=`
//include_textures

@fragment
fn mainFrag(
  @location(0) @interpolate(flat) vTextureId : i32,
  @location(1) vTextureCoord : vec2f,
  @location(2) @interpolate(flat) vFrame : vec4f,
  @location(3) vAlpha : f32,
  ) -> @location(0) vec4f {
  var textureCoord = clamp(vTextureCoord, vFrame.xy, vFrame.zw);
  var uv = textureCoord * taf.u_texture_size[vTextureId].zw;
  var dx = dpdx(uv);
  var dy = dpdy(uv);
  var color = sampleMultiTexture(vTextureId, uv, dx, dy);
  return color * vAlpha;
};
`,S=class extends z{constructor(){super(...arguments),re(this,"_shader",null),re(this,"max_textures",v.TEXTURES_PER_TILEMAP),re(this,"bind_group",null)}destroy(){this._shader.destroy(!0),this._shader=null}execute(e,t){let r=e.renderer,s=this._shader;s.groups[0]=r.globalUniforms.bindGroup,s.groups[1]=t.getTileset().getBindGroup(),s.groups[2]=this.bind_group,r.encoder.draw({geometry:t.vb,shader:s,state:t.state,size:t.rects_count*6})}init(){this._shader=new Y.Shader({gpuProgram:Y.GpuProgram.from({vertex:{source:We,entryPoint:"mainVert"},fragment:{source:Re.replace("//include_textures",P.generate_gpu_textures(this.max_textures))}})}),this.bind_group=new Y.BindGroup({ut:this.pipe_uniforms})}};re(S,"extension",{type:[Y.ExtensionType.WebGPUPipesAdaptor],name:"tilemap"});var se=F(I(),1);var c=F(I(),1);var je=Object.defineProperty,Se=(i,e,t)=>e in i?je(i,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):i[e]=t,p=(i,e,t)=>(Se(i,typeof e!="symbol"?e+"":e,t),t),xe=(i=>(i[i.U=0]="U",i[i.V=1]="V",i[i.X=2]="X",i[i.Y=3]="Y",i[i.TILE_WIDTH=4]="TILE_WIDTH",i[i.TILE_HEIGHT=5]="TILE_HEIGHT",i[i.ROTATE=6]="ROTATE",i[i.ANIM_X=7]="ANIM_X",i[i.ANIM_Y=8]="ANIM_Y",i[i.TEXTURE_INDEX=9]="TEXTURE_INDEX",i[i.ANIM_COUNT_X=10]="ANIM_COUNT_X",i[i.ANIM_COUNT_Y=11]="ANIM_COUNT_Y",i[i.ANIM_DIVISOR=12]="ANIM_DIVISOR",i[i.ALPHA=13]="ALPHA",i))(xe||{}),g=Object.keys(xe).length/2,D=class extends c.ViewContainer{constructor(e){super({}),p(this,"shadowColor",new Float32Array([0,0,0,.5])),p(this,"state",c.State.for2d()),p(this,"is_valid",!1),p(this,"renderPipeId","tilemap"),p(this,"canBundle",!0),p(this,"_instruction",{renderPipeId:"tilemap",tilemap:this}),p(this,"tileAnim",null),p(this,"rects_count",0),p(this,"compositeParent",!1),p(this,"tileset",new P(v.TEXTURES_PER_TILEMAP)),p(this,"tilemapBounds",new c.Bounds),p(this,"hasAnimatedTile",!1),p(this,"pointsBuf",[]),p(this,"batched"),p(this,"vbId",0),p(this,"vb",null),p(this,"vbBuffer",null),p(this,"vbArray",null),p(this,"vbInts",null),this.setTileset(e)}checkValid(){let e=this.tileset.count>0&&this.pointsBuf.length>0,t=this.is_valid!==e;return this.is_valid=e,t!==e}updateBounds(){let e=this.tilemapBounds;this._bounds.minX=e.minX,this._bounds.maxX=e.maxX,this._bounds.minY=e.minY,this._bounds.maxY=e.maxY}getTileset(){return this.tileset}setTileset(e=[]){let t=this.tileset;if(e instanceof P)this.tileset=e,this.didViewUpdate=!0;else if(e instanceof c.TextureSource){if(t.count===1&&t.arr[0]===e)return this;t=this.tileset=new P(v.TEXTURES_PER_TILEMAP),t.push(e),this.didViewUpdate=!0}else{if(e.length===t.count){let r=!0;for(let s=0;s<e.length;s++)if(e[s]?.source!==t.arr[s]){r=!1;break}if(r)return this}t=this.tileset=new P(v.TEXTURES_PER_TILEMAP);for(let r=0;r<e.length;r++)t.push(e[r]?.source);this.didViewUpdate=!0}return this}clear(){return this.pointsBuf.length=0,this.rects_count=0,this.tilemapBounds.clear(),this.hasAnimatedTile=!1,this}tile(e,t,r,s={}){this.didViewUpdate=!0;let a,u=-1,l=!1;if(typeof e=="number")u=e,l=!0,a=this.tileset.arr[u];else{let d;typeof e=="string"?d=c.Texture.from(e):d=e;let Q=this.tileset;for(let L=0;L<Q.count;L++)if(Q.arr[L]===d.source){u=L;break}"frame"in d&&(s.u=s.u??d.frame.x,s.v=s.v??d.frame.y,s.tileWidth=s.tileWidth??d.orig.width,s.tileHeight=s.tileHeight??d.orig.height),a=d.source}if(!l&&!a)return console.error("The tile texture was not found in the tilemap tileset."),this;let{u:n=0,v:m=0,tileWidth:o=a.width,tileHeight:b=a.height,animX:h=0,animY:M=0,rotate:E=0,animCountX:C=1024,animCountY:A=1024,animDivisor:y=1,alpha:_=1}=s,f=this.pointsBuf;return this.hasAnimatedTile=this.hasAnimatedTile||h>0||M>0,f.push(n),f.push(m),f.push(t),f.push(r),f.push(o),f.push(b),f.push(E),f.push(h|0),f.push(M|0),f.push(u),f.push(C),f.push(A),f.push(y),f.push(_),this.tilemapBounds.addFrame(t,r,t+o,r+b),this}tileRotate(e){let t=this.pointsBuf;t[t.length-(g-9)]=e}tileAnimX(e,t){let r=this.pointsBuf;r[r.length-(g-7)]=e,r[r.length-(g-10)]=t}tileAnimY(e,t){let r=this.pointsBuf;r[r.length-(g-8)]=e,r[r.length-(g-11)]=t}tileAnimDivisor(e){let t=this.pointsBuf;t[t.length-(g-12)]=e}tileAlpha(e){let t=this.pointsBuf;t[t.length-(g-13)]=e}destroyVb(){this.vb&&(this.vb.destroy(),this.vb=null)}updateBuffer(e){let t=this.pointsBuf,r=t.length/g,s=this.vb;if(this.tileset.count===0||r===0||this.rects_count===r&&s)return;this.rects_count=r,s||(s=e.createVb(),this.vb=s,this.vbId=s.id,this.vbBuffer=null);let a=r*s.vertPerQuad;e.checkIndexBuffer(r);let u=s.getBuffer("aVertexPosition"),l=s.stride*a;if(!this.vbBuffer||this.vbBuffer.byteLength<l){let h=s.stride;for(;h<l;)h*=2;this.vbBuffer=new ArrayBuffer(h),this.vbArray=new Float32Array(this.vbBuffer),this.vbInts=new Uint32Array(this.vbBuffer)}let n=this.vbArray,m=this.vbInts,o=0,b=0;for(let h=0;h<t.length;h+=g){this.compositeParent&&(b=t[h+9]);let E=t[h+2],C=t[h+3],A=t[h+4],y=t[h+5],_=t[h+0],f=t[h+1],d=t[h+6],Q=t[h+7],L=t[h+8],ge=t[h+10]||1024,be=t[h+11]||1024,N=Q+ge*2048,Z=L+be*2048,q=t[h+12],J=t[h+13],oe,ae,ue,le,fe,de,he,ce;if(d===0)oe=_,ae=f,ue=_+A,le=f,fe=_+A,de=f+y,he=_,ce=f+y;else{let $=A/2,H=y/2;d%4!==0&&($=y/2,H=A/2);let K=_+$,k=f+H;d=c.groupD8.add(d,c.groupD8.NW),oe=K+$*c.groupD8.uX(d),ae=k+H*c.groupD8.uY(d),d=c.groupD8.add(d,2),ue=K+$*c.groupD8.uX(d),le=k+H*c.groupD8.uY(d),d=c.groupD8.add(d,2),fe=K+$*c.groupD8.uX(d),de=k+H*c.groupD8.uY(d),d=c.groupD8.add(d,2),he=K+$*c.groupD8.uX(d),ce=k+H*c.groupD8.uY(d)}n[o++]=E,n[o++]=C,n[o++]=oe,n[o++]=ae,n[o++]=_+.5,n[o++]=f+.5,n[o++]=_+A-.5,n[o++]=f+y-.5,n[o++]=N,n[o++]=Z,m[o++]=b,n[o++]=q,n[o++]=J,n[o++]=E+A,n[o++]=C,n[o++]=ue,n[o++]=le,n[o++]=_+.5,n[o++]=f+.5,n[o++]=_+A-.5,n[o++]=f+y-.5,n[o++]=N,n[o++]=Z,m[o++]=b,n[o++]=q,n[o++]=J,n[o++]=E+A,n[o++]=C+y,n[o++]=fe,n[o++]=de,n[o++]=_+.5,n[o++]=f+.5,n[o++]=_+A-.5,n[o++]=f+y-.5,n[o++]=N,n[o++]=Z,m[o++]=b,n[o++]=q,n[o++]=J,n[o++]=E,n[o++]=C+y,n[o++]=he,n[o++]=ce,n[o++]=_+.5,n[o++]=f+.5,n[o++]=_+A-.5,n[o++]=f+y-.5,n[o++]=N,n[o++]=Z,m[o++]=b,n[o++]=q,n[o++]=J}u.data=n}isModified(e){return!!(this.rects_count*g!==this.pointsBuf.length||e&&this.hasAnimatedTile)}clearModify(){this.rects_count=this.pointsBuf.length/g}addBounds(e){let t=this.tilemapBounds;e.addFrame(t.minX,t.minY,t.maxX,t.maxY)}get bounds(){return this.tilemapBounds}destroy(e){super.destroy(e),this.destroyVb()}addFrame(e,t,r,s,a){return this.tile(e,t,r,{animX:s,animY:a}),!0}addRect(e,t,r,s,a,u,l,n=0,m=0,o=0,b=1024,h=1024,M=1,E=1){return this.tile(e,s,a,{u:t,v:r,tileWidth:u,tileHeight:l,animX:n,animY:m,rotate:o,animCountX:b,animCountY:h,animDivisor:M,alpha:E})}};var Oe=Object.defineProperty,Qe=(i,e,t)=>e in i?Oe(i,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):i[e]=t,O=(i,e,t)=>(Qe(i,typeof e!="symbol"?e+"":e,t),t),ie=class extends se.Container{constructor(e){super(),O(this,"texturesPerTilemap"),O(this,"tileAnim",null),O(this,"lastModifiedTilemap",null),O(this,"modificationMarker",0),O(this,"setBitmaps",this.tileset),this.texturesPerTilemap=v.TEXTURES_PER_TILEMAP,this.tileset(e)}tileset(e){e||(e=[]);let t=this.texturesPerTilemap,r=this.children.length,s=Math.ceil(e.length/t);for(let a=0;a<Math.min(r,s);a++)this.children[a].setTileset(e.slice(a*t,(a+1)*t));for(let a=r;a<s;a++){let u=new D(e.slice(a*t,(a+1)*t));u.compositeParent=!0,this.addChild(u)}return this}clear(){for(let e=0;e<this.children.length;e++)this.children[e].clear();return this.modificationMarker=0,this}tileRotate(e){return this.lastModifiedTilemap&&this.lastModifiedTilemap.tileRotate(e),this}tileAnimX(e,t){return this.lastModifiedTilemap&&this.lastModifiedTilemap.tileAnimX(e,t),this}tileAnimY(e,t){return this.lastModifiedTilemap&&this.lastModifiedTilemap.tileAnimY(e,t),this}tileAnimDivisor(e){return this.lastModifiedTilemap&&this.lastModifiedTilemap.tileAnimDivisor(e),this}tile(e,t,r,s={}){let a=null,u=this.children;if(this.lastModifiedTilemap=null,typeof e=="number"){let l=e/this.texturesPerTilemap>>0,n=0;if(a=u[l],a)n=e%this.texturesPerTilemap;else{if(a=u[0],!a)return this;n=0}a.tile(n,t,r,s)}else{typeof e=="string"&&(e=se.Texture.from(e));for(let l=0;l<u.length;l++){let n=u[l],m=n.getTileset().arr;for(let o=0;o<m.length;o++)if(m[o]===e.source){a=n;break}if(a)break}if(!a){for(let l=u.length-1;l>=0;l--){let n=u[l];if(n.getTileset().count<this.texturesPerTilemap){a=n,n.getTileset().push(e.source);break}}a||(a=new D(e.source),a.compositeParent=!0,this.addChild(a))}a.tile(e,t,r,s)}return this.lastModifiedTilemap=a,this}isModified(e){let t=this.children;if(this.modificationMarker!==t.length)return!0;for(let r=0;r<t.length;r++)if(t[r].isModified(e))return!0;return!1}clearModify(){let e=this.children;this.modificationMarker=e.length;for(let t=0;t<e.length;t++)e[t].clearModify()}addFrame(e,t,r,s,a,u,l,n,m){return this.tile(e,t,r,{animX:s,animY:a,animCountX:u,animCountY:l,animDivisor:n,alpha:m})}addRect(e,t,r,s,a,u,l,n,m,o,b,h){let M=e/this.texturesPerTilemap>>0,E=e%this.texturesPerTilemap;return this.children[M]&&this.children[M].getTileset().count>0?(this.lastModifiedTilemap=this.children[M],this.lastModifiedTilemap.addRect(E,t,r,s,a,u,l,n,m,o,b,h)):this.lastModifiedTilemap=null,this}get texPerChild(){return this.texturesPerTilemap}};ne.extensions.add(U);ne.extensions.add(j);ne.extensions.add(S);

  return module.exports;
});
