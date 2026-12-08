var PIXI3D=(()=>{var n3=Object.create;var nn=Object.defineProperty;var c3=Object.getOwnPropertyDescriptor;var l3=Object.getOwnPropertyNames;var u3=Object.getPrototypeOf,d3=Object.prototype.hasOwnProperty;var h3=(s,e,t)=>e in s?nn(s,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):s[e]=t;var M=(s,e,t)=>()=>{if(t)throw t[0];try{return s&&(e=s(s=0)),e}catch(r){throw t=[r],r}};var p3=(s,e)=>()=>{try{return e||s((e={exports:{}}).exports,e),e.exports}catch(t){throw e=0,t}},Rc=(s,e)=>{for(var t in e)nn(s,t,{get:e[t],enumerable:!0})},kb=(s,e,t,r)=>{if(e&&typeof e=="object"||typeof e=="function")for(let i of l3(e))!d3.call(s,i)&&i!==t&&nn(s,i,{get:()=>e[i],enumerable:!(r=c3(e,i))||r.enumerable});return s};var A=(s,e,t)=>(t=s!=null?n3(u3(s)):{},kb(e||!s||!s.__esModule?nn(t,"default",{value:s,enumerable:!0}):t,s)),f3=s=>kb(nn({},"__esModule",{value:!0}),s);var l=(s,e,t)=>h3(s,typeof e!="symbol"?e+"":e,t);function re(s,e,t){return Math.max(e,Math.min(t,s))}var It=M(()=>{});var z,Fc,fe=M(()=>{It();z=class Rb{constructor(e=0,t=0,r=0){l(this,"x",0);l(this,"y",0);l(this,"z",0);this.x=e,this.y=t,this.z=r}static get shared(){return Fc.x=0,Fc.y=0,Fc.z=0,Fc}set(e=0,t=e,r=e){return this.x=e,this.y=t,this.z=r,this}copyFrom(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}copyTo(e){return e.set(this.x,this.y,this.z),e}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}clone(){return new Rb(this.x,this.y,this.z)}toString(){return`[@pixi/3d/math:Vector3 x=${this.x} y=${this.y} z=${this.z}]`}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}add(e,t=this){return t.x=this.x+e.x,t.y=this.y+e.y,t.z=this.z+e.z,t}subtract(e,t=this){return t.x=this.x-e.x,t.y=this.y-e.y,t.z=this.z-e.z,t}multiply(e,t=this){return t.x=this.x*e.x,t.y=this.y*e.y,t.z=this.z*e.z,t}multiplyScalar(e,t=this){return t.x=this.x*e,t.y=this.y*e,t.z=this.z*e,t}divide(e,t=this){return t.x=this.x/e.x,t.y=this.y/e.y,t.z=this.z/e.z,t}divideScalar(e,t=this){return this.multiplyScalar(1/e,t)}addScaledVector(e,t,r=this){return r.x=this.x+e.x*t,r.y=this.y+e.y*t,r.z=this.z+e.z*t,r}negate(e=this){return e.x=-this.x,e.y=-this.y,e.z=-this.z,e}min(e,t=this){return t.x=Math.min(this.x,e.x),t.y=Math.min(this.y,e.y),t.z=Math.min(this.z,e.z),t}max(e,t=this){return t.x=Math.max(this.x,e.x),t.y=Math.max(this.y,e.y),t.z=Math.max(this.z,e.z),t}clamp(e,t,r=this){return r.x=re(this.x,e.x,t.x),r.y=re(this.y,e.y,t.y),r.z=re(this.z,e.z,t.z),r}normalize(e=this){let t=1/(Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)||1);return e.x=this.x*t,e.y=this.y*t,e.z=this.z*t,e}setLength(e,t=this){let r=e/(Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)||1);return t.x=this.x*r,t.y=this.y*r,t.z=this.z*r,t}magnitude(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}magnitudeSquared(){return this.x*this.x+this.y*this.y+this.z*this.z}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,r=this.y-e.y,i=this.z-e.z;return t*t+r*r+i*i}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}angleTo(e){let t=Math.sqrt(this.magnitudeSquared()*(e.x*e.x+e.y*e.y+e.z*e.z));if(t===0)return Math.PI/2;let r=this.dot(e)/t;return Math.acos(re(r,-1,1))}cross(e,t=this){let r=this.x,i=this.y,o=this.z,a=e.x,n=e.y,c=e.z;return t.x=i*c-o*n,t.y=o*a-r*c,t.z=r*n-i*a,t}applyMatrix3(e,t=this){let r=this.x,i=this.y,o=this.z,a=e.elements;return t.x=a[0]*r+a[3]*i+a[6]*o,t.y=a[1]*r+a[4]*i+a[7]*o,t.z=a[2]*r+a[5]*i+a[8]*o,t}applyMatrix4(e,t=this){let r=this.x,i=this.y,o=this.z,a=e.elements,n=1/(a[3]*r+a[7]*i+a[11]*o+a[15]);return t.x=(a[0]*r+a[4]*i+a[8]*o+a[12])*n,t.y=(a[1]*r+a[5]*i+a[9]*o+a[13])*n,t.z=(a[2]*r+a[6]*i+a[10]*o+a[14])*n,t}applyAffineMatrix4(e,t=this){let r=this.x,i=this.y,o=this.z,a=e.elements;return t.x=a[0]*r+a[4]*i+a[8]*o+a[12],t.y=a[1]*r+a[5]*i+a[9]*o+a[13],t.z=a[2]*r+a[6]*i+a[10]*o+a[14],t}applyQuaternion(e,t=this){let r=this.x,i=this.y,o=this.z,a=e.x,n=e.y,c=e.z,u=e.w,d=u*r+n*o-c*i,h=u*i+c*r-a*o,p=u*o+a*i-n*r,f=-a*r-n*i-c*o;return t.x=d*u-f*a-h*c+p*n,t.y=h*u-f*n-p*a+d*c,t.z=p*u-f*c-d*n+h*a,t}transformDirection(e,t=this){let r=this.x,i=this.y,o=this.z,a=e.elements,n=a[0]*r+a[4]*i+a[8]*o,c=a[1]*r+a[5]*i+a[9]*o,u=a[2]*r+a[6]*i+a[10]*o,d=1/(Math.sqrt(n*n+c*c+u*u)||1);return t.x=n*d,t.y=c*d,t.z=u*d,t}setFromSpherical(e){let t=Math.sin(e.phi)*e.radius;return this.x=t*Math.sin(e.theta),this.y=Math.cos(e.phi)*e.radius,this.z=t*Math.cos(e.theta),this}setFromCylindrical(e){return this.x=e.radius*Math.sin(e.theta),this.y=e.y,this.z=e.radius*Math.cos(e.theta),this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}},Fc=new z});var R=p3((OD,Ab)=>{Ab.exports=globalThis.PIXI});function jf(s,e,t){let r=s.elements,i=e.elements,o=t.elements,a=r[0],n=r[4],c=r[8],u=r[12],d=r[1],h=r[5],p=r[9],f=r[13],m=r[2],g=r[6],_=r[10],x=r[14],y=r[3],b=r[7],w=r[11],v=r[15],S=i[0],T=i[4],B=i[8],C=i[12],D=i[1],P=i[5],I=i[9],k=i[13],E=i[2],L=i[6],G=i[10],V=i[14],H=i[3],Z=i[7],Y=i[11],$=i[15];return o[0]=a*S+n*D+c*E+u*H,o[4]=a*T+n*P+c*L+u*Z,o[8]=a*B+n*I+c*G+u*Y,o[12]=a*C+n*k+c*V+u*$,o[1]=d*S+h*D+p*E+f*H,o[5]=d*T+h*P+p*L+f*Z,o[9]=d*B+h*I+p*G+f*Y,o[13]=d*C+h*k+p*V+f*$,o[2]=m*S+g*D+_*E+x*H,o[6]=m*T+g*P+_*L+x*Z,o[10]=m*B+g*I+_*G+x*Y,o[14]=m*C+g*k+_*V+x*$,o[3]=y*S+b*D+w*E+v*H,o[7]=y*T+b*P+w*L+v*Z,o[11]=y*B+b*I+w*G+v*Y,o[15]=y*C+b*k+w*V+v*$,t}var Eb,O,Ec,m3,g3,Fb,b3,_3,x3,y3,ye=M(()=>{fe();Eb=A(R(),1),O=class Lb{constructor(e){l(this,"elements");l(this,"elements64");l(this,"array",null);this.elements=e||new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);let t=this.elements;this.elements64=new Float64Array(t.buffer,t.byteOffset,8)}static multiplyAffineTo3x4(e,t,r,i,o,a){let n=r[i+0],c=r[i+1],u=r[i+2],d=r[i+4],h=r[i+5],p=r[i+6],f=r[i+8],m=r[i+9],g=r[i+10],_=r[i+12],x=r[i+13],y=r[i+14],b=o[a+0],w=o[a+1],v=o[a+2],S=o[a+4],T=o[a+5],B=o[a+6],C=o[a+8],D=o[a+9],P=o[a+10],I=o[a+12],k=o[a+13],E=o[a+14];e[t+0]=n*b+d*w+f*v,e[t+1]=n*S+d*T+f*B,e[t+2]=n*C+d*D+f*P,e[t+3]=n*I+d*k+f*E+_,e[t+4]=c*b+h*w+m*v,e[t+5]=c*S+h*T+m*B,e[t+6]=c*C+h*D+m*P,e[t+7]=c*I+h*k+m*E+x,e[t+8]=u*b+p*w+g*v,e[t+9]=u*S+p*T+g*B,e[t+10]=u*C+p*D+g*P,e[t+11]=u*I+p*k+g*E+y}static multiplyAffine(e,t,r,i,o,a){let n=r[i+0],c=r[i+1],u=r[i+2],d=r[i+4],h=r[i+5],p=r[i+6],f=r[i+8],m=r[i+9],g=r[i+10],_=r[i+12],x=r[i+13],y=r[i+14],b=o[a+0],w=o[a+1],v=o[a+2],S=o[a+4],T=o[a+5],B=o[a+6],C=o[a+8],D=o[a+9],P=o[a+10],I=o[a+12],k=o[a+13],E=o[a+14];e[t+0]=n*b+d*w+f*v,e[t+1]=c*b+h*w+m*v,e[t+2]=u*b+p*w+g*v,e[t+3]=0,e[t+4]=n*S+d*T+f*B,e[t+5]=c*S+h*T+m*B,e[t+6]=u*S+p*T+g*B,e[t+7]=0,e[t+8]=n*C+d*D+f*P,e[t+9]=c*C+h*D+m*P,e[t+10]=u*C+p*D+g*P,e[t+11]=0,e[t+12]=n*I+d*k+f*E+_,e[t+13]=c*I+h*k+m*E+x,e[t+14]=u*I+p*k+g*E+y,e[t+15]=1}static get shared(){return x3.identity()}static get IDENTITY(){return y3.identity()}set(e,t,r,i,o,a,n,c,u,d,h,p,f,m,g,_){let x=this.elements;return x[0]=e,x[1]=o,x[2]=u,x[3]=f,x[4]=t,x[5]=a,x[6]=d,x[7]=m,x[8]=r,x[9]=n,x[10]=h,x[11]=g,x[12]=i,x[13]=c,x[14]=p,x[15]=_,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1)}isIdentity(){let e=this.elements;return e[0]===1&&e[1]===0&&e[2]===0&&e[3]===0&&e[4]===0&&e[5]===1&&e[6]===0&&e[7]===0&&e[8]===0&&e[9]===0&&e[10]===1&&e[11]===0&&e[12]===0&&e[13]===0&&e[14]===0&&e[15]===1}copyFrom(e){let t=this.elements,r=e.elements;return t[0]=r[0],t[1]=r[1],t[2]=r[2],t[3]=r[3],t[4]=r[4],t[5]=r[5],t[6]=r[6],t[7]=r[7],t[8]=r[8],t[9]=r[9],t[10]=r[10],t[11]=r[11],t[12]=r[12],t[13]=r[13],t[14]=r[14],t[15]=r[15],this}copyTo(e){let t=e.elements,r=this.elements;return t[0]=r[0],t[1]=r[1],t[2]=r[2],t[3]=r[3],t[4]=r[4],t[5]=r[5],t[6]=r[6],t[7]=r[7],t[8]=r[8],t[9]=r[9],t[10]=r[10],t[11]=r[11],t[12]=r[12],t[13]=r[13],t[14]=r[14],t[15]=r[15],e}equals(e){let t=this.elements,r=e.elements;return t[0]===r[0]&&t[1]===r[1]&&t[2]===r[2]&&t[3]===r[3]&&t[4]===r[4]&&t[5]===r[5]&&t[6]===r[6]&&t[7]===r[7]&&t[8]===r[8]&&t[9]===r[9]&&t[10]===r[10]&&t[11]===r[11]&&t[12]===r[12]&&t[13]===r[13]&&t[14]===r[14]&&t[15]===r[15]}clone(){return new Lb().copyFrom(this)}toString(){let e=this.elements;return`[@pixi/3d/math:Matrix4 [${e[0]}, ${e[4]}, ${e[8]}, ${e[12]} | ${e[1]}, ${e[5]}, ${e[9]}, ${e[13]} | ${e[2]}, ${e[6]}, ${e[10]}, ${e[14]} | ${e[3]}, ${e[7]}, ${e[11]}, ${e[15]}]]`}fromArray(e,t=0){let r=this.elements;return r[0]=e[t],r[1]=e[t+1],r[2]=e[t+2],r[3]=e[t+3],r[4]=e[t+4],r[5]=e[t+5],r[6]=e[t+6],r[7]=e[t+7],r[8]=e[t+8],r[9]=e[t+9],r[10]=e[t+10],r[11]=e[t+11],r[12]=e[t+12],r[13]=e[t+13],r[14]=e[t+14],r[15]=e[t+15],this}toArray(e,t){this.array||(this.array=new Float32Array(16));let r=t||this.array,i=this.elements;return e?(r[0]=i[0],r[1]=i[4],r[2]=i[8],r[3]=i[12],r[4]=i[1],r[5]=i[5],r[6]=i[9],r[7]=i[13],r[8]=i[2],r[9]=i[6],r[10]=i[10],r[11]=i[14],r[12]=i[3],r[13]=i[7],r[14]=i[11],r[15]=i[15]):(r[0]=i[0],r[1]=i[1],r[2]=i[2],r[3]=i[3],r[4]=i[4],r[5]=i[5],r[6]=i[6],r[7]=i[7],r[8]=i[8],r[9]=i[9],r[10]=i[10],r[11]=i[11],r[12]=i[12],r[13]=i[13],r[14]=i[14],r[15]=i[15]),r}multiply(e,t=this){return jf(this,e,t),t}premultiply(e,t=this){return jf(e,this,t),t}multiplyMatrices(e,t,r=this){return jf(e,t,r),r}multiplyScalar(e,t=this){let r=t.elements,i=this.elements;return r[0]=i[0]*e,r[4]=i[4]*e,r[8]=i[8]*e,r[12]=i[12]*e,r[1]=i[1]*e,r[5]=i[5]*e,r[9]=i[9]*e,r[13]=i[13]*e,r[2]=i[2]*e,r[6]=i[6]*e,r[10]=i[10]*e,r[14]=i[14]*e,r[3]=i[3]*e,r[7]=i[7]*e,r[11]=i[11]*e,r[15]=i[15]*e,t}append(e,t=this){return this.multiply(e,t)}prepend(e,t=this){return this.premultiply(e,t)}appendFrom(e,t,r=this){return this.multiplyMatrices(e,t,r)}determinant(){let e=this.elements,t=e[0],r=e[4],i=e[8],o=e[12],a=e[1],n=e[5],c=e[9],u=e[13],d=e[2],h=e[6],p=e[10],f=e[14],m=e[3],g=e[7],_=e[11],x=e[15];return m*(o*c*h-i*u*h-o*n*p+r*u*p+i*n*f-r*c*f)+g*(t*c*f-t*u*p+o*a*p-i*a*f+i*u*d-o*c*d)+_*(t*u*h-t*n*f-o*a*h+r*a*f+o*n*d-r*u*d)+x*(-i*n*d-t*c*h+t*n*p+i*a*h-r*a*p+r*c*d)}transpose(e=this){let t=this.elements,r=e.elements,i=t[0],o=t[1],a=t[2],n=t[3],c=t[4],u=t[5],d=t[6],h=t[7],p=t[8],f=t[9],m=t[10],g=t[11],_=t[12],x=t[13],y=t[14],b=t[15];return r[0]=i,r[1]=c,r[4]=o,r[2]=p,r[8]=a,r[5]=u,r[6]=f,r[9]=d,r[10]=m,r[3]=_,r[12]=n,r[7]=x,r[13]=h,r[11]=y,r[14]=g,r[15]=b,e}getInverse(e,t,r=this){let i=r.elements,o=e.elements,a=o[0],n=o[1],c=o[2],u=o[3],d=o[4],h=o[5],p=o[6],f=o[7],m=o[8],g=o[9],_=o[10],x=o[11],y=o[12],b=o[13],w=o[14],v=o[15],S=g*w*f-b*_*f+b*p*x-h*w*x-g*p*v+h*_*v,T=y*_*f-m*w*f-y*p*x+d*w*x+m*p*v-d*_*v,B=m*b*f-y*g*f+y*h*x-d*b*x-m*h*v+d*g*v,C=y*g*p-m*b*p-y*h*_+d*b*_+m*h*w-d*g*w,D=a*S+n*T+c*B+u*C;if(D===0){let I="Matrix4: .getInverse() can't invert matrix, determinant is 0";if(t===!0)throw new Error(I);return(0,Eb.warn)(I),r.identity(),r}let P=1/D;return i[0]=S*P,i[1]=(b*_*u-g*w*u-b*c*x+n*w*x+g*c*v-n*_*v)*P,i[2]=(h*w*u-b*p*u+b*c*f-n*w*f-h*c*v+n*p*v)*P,i[3]=(g*p*u-h*_*u-g*c*f+n*_*f+h*c*x-n*p*x)*P,i[4]=T*P,i[5]=(m*w*u-y*_*u+y*c*x-a*w*x-m*c*v+a*_*v)*P,i[6]=(y*p*u-d*w*u-y*c*f+a*w*f+d*c*v-a*p*v)*P,i[7]=(d*_*u-m*p*u+m*c*f-a*_*f-d*c*x+a*p*x)*P,i[8]=B*P,i[9]=(y*g*u-m*b*u-y*n*x+a*b*x+m*n*v-a*g*v)*P,i[10]=(d*b*u-y*h*u+y*n*f-a*b*f-d*n*v+a*h*v)*P,i[11]=(m*h*u-d*g*u-m*n*f+a*g*f+d*n*x-a*h*x)*P,i[12]=C*P,i[13]=(m*b*c-y*g*c+y*n*_-a*b*_-m*n*w+a*g*w)*P,i[14]=(y*h*c-d*b*c-y*n*p+a*b*p+d*n*w-a*h*w)*P,i[15]=(d*g*c-m*h*c+m*n*p-a*g*p-d*n*_+a*h*_)*P,r}compose(e,t,r,i=this){let o=i.elements,a=t.x,n=t.y,c=t.z,u=t.w,d=a+a,h=n+n,p=c+c,f=a*d,m=a*h,g=a*p,_=n*h,x=n*p,y=c*p,b=u*d,w=u*h,v=u*p,S=r.x,T=r.y,B=r.z;return o[0]=(1-(_+y))*S,o[1]=(m+v)*S,o[2]=(g-w)*S,o[3]=0,o[4]=(m-v)*T,o[5]=(1-(f+y))*T,o[6]=(x+b)*T,o[7]=0,o[8]=(g+w)*B,o[9]=(x-b)*B,o[10]=(1-(f+_))*B,o[11]=0,o[12]=e.x,o[13]=e.y,o[14]=e.z,o[15]=1,i}decompose(e,t,r,i=this){i!==this&&i.copyFrom(this);let o=i.elements,a=o[0],n=o[1],c=o[2],u=o[4],d=o[5],h=o[6],p=o[8],f=o[9],m=o[10],g=Math.sqrt(a*a+n*n+c*c),_=Math.sqrt(u*u+d*d+h*h),x=Math.sqrt(p*p+f*f+m*m);a*(d*m-h*f)-u*(n*m-c*f)+p*(n*h-c*d)<0&&(g=-g),e.x=o[12],e.y=o[13],e.z=o[14];let y=1/g,b=1/_,w=1/x,v=Fb.elements;return v[0]=a*y,v[1]=n*y,v[2]=c*y,v[4]=u*b,v[5]=d*b,v[6]=h*b,v[8]=p*w,v[9]=f*w,v[10]=m*w,t.setFromRotationMatrix(Fb),r.x=g,r.y=_,r.z=x,i}makeTranslation(e,t,r){return this.set(1,0,0,e,0,1,0,t,0,0,1,r,0,0,0,1)}makeScale(e,t,r){return this.set(e,0,0,0,0,t,0,0,0,0,r,0,0,0,0,1)}makeShear(e,t,r){return this.set(1,t,r,0,e,1,r,0,e,t,1,0,0,0,0,1)}makeRotationX(e){let t=Math.cos(e),r=Math.sin(e);return this.set(1,0,0,0,0,t,-r,0,0,r,t,0,0,0,0,1)}makeRotationY(e){let t=Math.cos(e),r=Math.sin(e);return this.set(t,0,r,0,0,1,0,0,-r,0,t,0,0,0,0,1)}makeRotationZ(e){let t=Math.cos(e),r=Math.sin(e);return this.set(t,-r,0,0,r,t,0,0,0,0,1,0,0,0,0,1)}makeRotationAxis(e,t){let r=Math.cos(t),i=Math.sin(t),o=1-r,a=e.x,n=e.y,c=e.z,u=o*a,d=o*n;return this.set(u*a+r,u*n-i*c,u*c+i*n,0,u*n+i*c,d*n+r,d*c-i*a,0,u*c-i*n,d*c+i*a,o*c*c+r,0,0,0,0,1)}makeRotationFromEuler(e){let t=this.elements,r=Math.cos(e.x),i=Math.sin(e.x),o=Math.cos(e.y),a=Math.sin(e.y),n=Math.cos(e.z),c=Math.sin(e.z),u=r*n,d=r*c,h=i*n,p=i*c;return t[0]=o*n,t[4]=-o*c,t[8]=a,t[1]=d+h*a,t[5]=u-p*a,t[9]=-i*o,t[2]=p-u*a,t[6]=h+d*a,t[10]=r*o,t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(b3,e,_3)}makePerspective(e,t,r,i){let o=this.elements,a=1/Math.tan(e/2);if(o[0]=a/t,o[1]=0,o[2]=0,o[3]=0,o[4]=0,o[5]=a,o[6]=0,o[7]=0,o[8]=0,o[9]=0,o[11]=-1,o[12]=0,o[13]=0,o[15]=0,i!==void 0&&i!==1/0){let n=1/(r-i);o[10]=(i+r)*n,o[14]=2*i*r*n}else o[10]=-1,o[14]=-2*r;return this}makeOrthographic(e,t,r,i,o,a){let n=this.elements,c=1/(e-t),u=1/(i-r),d=1/(o-a);return n[0]=-2*c,n[1]=0,n[2]=0,n[3]=0,n[4]=0,n[5]=-2*u,n[6]=0,n[7]=0,n[8]=0,n[9]=0,n[10]=2*d,n[11]=0,n[12]=(e+t)*c,n[13]=(r+i)*u,n[14]=(a+o)*d,n[15]=1,this}lookAt(e,t,r,i=this){i!==this&&i.copyFrom(this);let o=Ec,a=m3,n=g3,c=i.elements;return n.x=e.x-t.x,n.y=e.y-t.y,n.z=e.z-t.z,n.magnitudeSquared()===0&&(n.z=1),n.normalize(),o.copyFrom(r).cross(n),o.magnitudeSquared()===0&&(Math.abs(r.z)===1?n.x+=1e-4:n.z+=1e-4,n.normalize(),o.copyFrom(r).cross(n)),o.normalize(),a.copyFrom(n).cross(o),c[0]=o.x,c[4]=a.x,c[8]=n.x,c[1]=o.y,c[5]=a.y,c[9]=n.y,c[2]=o.z,c[6]=a.z,c[10]=n.z,i}setPosition(e,t=this){t!==this&&t.copyFrom(this);let r=t.elements;return r[12]=e.x,r[13]=e.y,r[14]=e.z,t}scale(e,t=this){t!==this&&t.copyFrom(this);let r=t.elements,i=e.x,o=e.y,a=e.z;return r[0]*=i,r[4]*=o,r[8]*=a,r[1]*=i,r[5]*=o,r[9]*=a,r[2]*=i,r[6]*=o,r[10]*=a,r[3]*=i,r[7]*=o,r[11]*=a,t}extractPosition(e){let t=this.elements;return e.set(t[12],t[13],t[14]),e}extractScale(e){let t=this.elements;return e.set(Math.sqrt(t[0]*t[0]+t[1]*t[1]+t[2]*t[2]),Math.sqrt(t[4]*t[4]+t[5]*t[5]+t[6]*t[6]),Math.sqrt(t[8]*t[8]+t[9]*t[9]+t[10]*t[10])),e}extractBasis(e,t,r,i=this){return i!==this&&i.copyFrom(this),e.setFromMatrixColumn(i,0),t.setFromMatrixColumn(i,1),r.setFromMatrixColumn(i,2),i}makeBasis(e,t,r){return this.set(e.x,t.x,r.x,0,e.y,t.y,r.y,0,e.z,t.z,r.z,0,0,0,0,1)}extractRotation(e,t=this){let r=t.elements,i=e.elements,o=1/Ec.setFromMatrixColumn(e,0).magnitude(),a=1/Ec.setFromMatrixColumn(e,1).magnitude(),n=1/Ec.setFromMatrixColumn(e,2).magnitude();return r[0]=i[0]*o,r[1]=i[1]*o,r[2]=i[2]*o,r[3]=0,r[4]=i[4]*a,r[5]=i[5]*a,r[6]=i[6]*a,r[7]=0,r[8]=i[8]*n,r[9]=i[9]*n,r[10]=i[10]*n,r[11]=0,r[12]=0,r[13]=0,r[14]=0,r[15]=1,t}extractForward(e){let t=this.elements,r=-t[8],i=-t[9],o=-t[10],a=1/(Math.sqrt(r*r+i*i+o*o)||1);return r*=a,i*=a,o*=a,e.set(r,i,o),e}extractRight(e){let t=this.elements,r=t[0],i=t[1],o=t[2],a=1/(Math.sqrt(r*r+i*i+o*o)||1);return r*=a,i*=a,o*=a,e.set(r,i,o),e}extractUp(e){let t=this.elements,r=t[4],i=t[5],o=t[6],a=1/(Math.sqrt(r*r+i*i+o*o)||1);return r*=a,i*=a,o*=a,e.set(r,i,o),e}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],r=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,r,i))}getMaxSingularValueSq(){let e=this.elements,t=e[0],r=e[1],i=e[2],o=e[4],a=e[5],n=e[6],c=e[8],u=e[9],d=e[10],h=t*t+r*r+i*i,p=o*o+a*a+n*n,f=c*c+u*u+d*d,m=t*o+r*a+i*n,g=t*c+r*u+i*d,_=o*c+a*u+n*d,x=m*m+g*g+_*_;if(x===0)return Math.max(h,p,f);let y=(h+p+f)/3,b=h-y,w=p-y,v=f-y,S=Math.sqrt((b*b+w*w+v*v+2*x)/6),T=b/S,B=w/S,C=v/S,D=m/S,P=g/S,I=_/S,k=T*(B*C-I*I)-D*(D*C-I*P)+P*(D*I-B*P),E=Math.max(-1,Math.min(1,k/2)),L=y+2*S*Math.cos(Math.acos(E)/3);return Math.max(L,0)}};Ec=new z,m3=new z,g3=new z,Fb=new O,b3=new z(0,0,0),_3=new z(1,1,1),x3=new O,y3=new O});function zb(s,e,t,r,i,o,a,n,c,u){let d=e+o+u,h;d>0?(h=.5/Math.sqrt(d+1),s.w=.25/h,s.x=(c-a)*h,s.y=(r-n)*h,s.z=(i-t)*h):e>o&&e>u?(h=2*Math.sqrt(1+e-o-u),s.w=(c-a)/h,s.x=.25*h,s.y=(t+i)/h,s.z=(r+n)/h):o>u?(h=2*Math.sqrt(1+o-e-u),s.w=(r-n)/h,s.x=(t+i)/h,s.y=.25*h,s.z=(a+c)/h):(h=2*Math.sqrt(1+u-e-o),s.w=(i-t)/h,s.x=(r+n)/h,s.y=(a+c)/h,s.z=.25*h)}function Cr(s,e,t){let r=s.x,i=s.y,o=s.z,a=s.w,n=e.x,c=e.y,u=e.z,d=e.w;return t.x=r*d+a*n+i*u-o*c,t.y=i*d+a*c+o*n-r*u,t.z=o*d+a*u+r*c-i*n,t.w=a*d-r*n-i*c-o*u,t}function Gb(s){let e=Math.sqrt(s.x*s.x+s.y*s.y+s.z*s.z+s.w*s.w);if(e===0)s.x=0,s.y=0,s.z=0,s.w=1;else{let t=1/e;s.x*=t,s.y*=t,s.z*=t,s.w*=t}return s}var ne,cn,Kt=M(()=>{It();ne=class Ob{constructor(e=0,t=0,r=0,i=1){l(this,"x",0);l(this,"y",0);l(this,"z",0);l(this,"w",0);this.x=e,this.y=t,this.z=r,this.w=i}static get shared(){return cn.x=0,cn.y=0,cn.z=0,cn.w=1,cn}static slerpFlat(e,t,r,i,o,a,n){let c=r[i+0],u=r[i+1],d=r[i+2],h=r[i+3],p=o[a+0],f=o[a+1],m=o[a+2],g=o[a+3];if(h!==g||c!==p||u!==f||d!==m){let _=c*p+u*f+d*m+h*g;_<0&&(p=-p,f=-f,m=-m,g=-g,_=-_);let x=1-n,y=n;if(_<.9995){let b=Math.sin(n*Math.acos(_));y=b/Math.sqrt(1-_*_),x=Math.sqrt(1-b*b)-_*y,c=c*x+p*y,u=u*x+f*y,d=d*x+m*y,h=h*x+g*y}else{c=c*x+p*y,u=u*x+f*y,d=d*x+m*y,h=h*x+g*y;let b=1/Math.sqrt(c*c+u*u+d*d+h*h);c*=b,u*=b,d*=b,h*=b}}e[t]=c,e[t+1]=u,e[t+2]=d,e[t+3]=h}set(e,t,r,i){return this.x=e,this.y=t,this.z=r,this.w=i,this}copyFrom(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w,this}copyTo(e){return e.x=this.x,e.y=this.y,e.z=this.z,e.w=this.w,e}clone(){return new Ob(this.x,this.y,this.z,this.w)}identity(){return this.x=0,this.y=0,this.z=0,this.w=1,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}setFromEuler(e,t=this){let r=e.x*.5,i=e.y*.5,o=e.z*.5,a=Math.cos(r),n=Math.cos(i),c=Math.cos(o),u=Math.sin(r),d=Math.sin(i),h=Math.sin(o);return t.x=u*n*c+a*d*h,t.y=a*d*c-u*n*h,t.z=a*n*h+u*d*c,t.w=a*n*c-u*d*h,t}setFromAxisAngle(e,t,r=this){let i=t/2,o=Math.sin(i);return r.x=e.x*o,r.y=e.y*o,r.z=e.z*o,r.w=Math.cos(i),r}setFromRotationMatrix(e,t=this){let r=e.elements;return zb(t,r[0],r[4],r[8],r[1],r[5],r[9],r[2],r[6],r[10]),t}setFromScaledRotationMatrix(e,t=this){let r=e.elements,i=r[0],o=r[1],a=r[2],n=r[4],c=r[5],u=r[6],d=r[8],h=r[9],p=r[10],f=1/Math.sqrt(i*i+o*o+a*a),m=1/Math.sqrt(n*n+c*c+u*u),g=1/Math.sqrt(d*d+h*h+p*p);return i*=f,o*=f,a*=f,n*=m,c*=m,u*=m,d*=g,h*=g,p*=g,zb(t,i,n,d,o,c,h,a,u,p),t}setFromUnitVectors(e,t,r=this){let o=e.x*t.x+e.y*t.y+e.z*t.z+1;return o<1e-6?(o=0,Math.abs(e.x)>Math.abs(e.z)?(r.x=-e.y,r.y=e.x,r.z=0):(r.x=0,r.y=-e.z,r.z=e.y)):(r.x=e.y*t.z-e.z*t.y,r.y=e.z*t.x-e.x*t.z,r.z=e.x*t.y-e.y*t.x),r.w=o,Gb(r)}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}angleTo(e){return 2*Math.acos(Math.abs(re(this.dot(e),-1,1)))}magnitude(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}magnitudeSquared(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}normalize(e=this){let t=Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w);if(t===0)e.x=0,e.y=0,e.z=0,e.w=1;else{let r=1/t;e.x=this.x*r,e.y=this.y*r,e.z=this.z*r,e.w=this.w*r}return e}inverse(e=this){return this.conjugate(e)}conjugate(e=this){return e.x=-this.x,e.y=-this.y,e.z=-this.z,e.w=this.w,e}multiply(e,t=this){return Cr(this,e,t)}premultiply(e,t=this){return Cr(e,this,t)}slerp(e,t,r=this){if(t===0)return r!==this&&(r.x=this.x,r.y=this.y,r.z=this.z,r.w=this.w),r;if(t===1)return r.x=e.x,r.y=e.y,r.z=e.z,r.w=e.w,r;let i=this.x,o=this.y,a=this.z,n=this.w,c=e.x,u=e.y,d=e.z,h=e.w,p=i*c+o*u+a*d+n*h;p<0&&(c=-c,u=-u,d=-d,h=-h,p=-p);let f=1-t,m=t;if(p<.9995){let g=Math.acos(p),_=Math.sin(g);return f=Math.sin(f*g)/_,m=Math.sin(t*g)/_,r.x=i*f+c*m,r.y=o*f+u*m,r.z=a*f+d*m,r.w=n*f+h*m,r}return r.x=i*f+c*m,r.y=o*f+u*m,r.z=a*f+d*m,r.w=n*f+h*m,Gb(r)}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}toString(){return`[@pixi/3d/math:Quaternion x=${this.x} y=${this.y} z=${this.z} w=${this.w}]`}};cn=new ne});var ji,X,Lc=M(()=>{It();Kt();ji=class Vb{constructor(e,t=0,r=0,i=0,o=1){l(this,"_x",0);l(this,"_y",0);l(this,"_z",0);l(this,"_w",0);l(this,"_observer");this._x=t,this._y=r,this._z=i,this._w=o,this._observer=e}get x(){return this._x}set x(e){this._x!==e&&(this._x=e,this._observer._onUpdate(this))}get y(){return this._y}set y(e){this._y!==e&&(this._y=e,this._observer._onUpdate(this))}get z(){return this._z}set z(e){this._z!==e&&(this._z=e,this._observer._onUpdate(this))}get w(){return this._w}set w(e){this._w!==e&&(this._w=e,this._observer._onUpdate(this))}set(e,t,r,i){return(this._x!==e||this._y!==t||this._z!==r||this._w!==i)&&(this._x=e,this._y=t,this._z=r,this._w=i,this._observer._onUpdate(this)),this}copyFrom(e){return(this._x!==e.x||this._y!==e.y||this._z!==e.z||this._w!==e.w)&&(this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._observer._onUpdate(this)),this}copyTo(e){return e.x=this._x,e.y=this._y,e.z=this._z,e.w=this._w,e}clone(e){return new Vb(e??this._observer,this._x,this._y,this._z,this._w)}identity(){return this.set(0,0,0,1)}equals(e){return e.x===this._x&&e.y===this._y&&e.z===this._z&&e.w===this._w}setFromEuler(e,t=this){return t===this?(X.setFromEuler(e),this.set(X.x,X.y,X.z,X.w)):(X.setFromEuler(e,t),t)}setFromAxisAngle(e,t,r=this){return r===this?(X.setFromAxisAngle(e,t),this.set(X.x,X.y,X.z,X.w)):(X.setFromAxisAngle(e,t,r),r)}setFromRotationMatrix(e,t=this){return t===this?(X.setFromRotationMatrix(e),this.set(X.x,X.y,X.z,X.w)):(X.setFromRotationMatrix(e,t),t)}setFromScaledRotationMatrix(e,t=this){return t===this?(X.setFromScaledRotationMatrix(e),this.set(X.x,X.y,X.z,X.w)):(X.setFromScaledRotationMatrix(e,t),t)}setFromUnitVectors(e,t,r=this){return r===this?(X.setFromUnitVectors(e,t),this.set(X.x,X.y,X.z,X.w)):(X.setFromUnitVectors(e,t,r),r)}dot(e){return this._x*e.x+this._y*e.y+this._z*e.z+this._w*e.w}angleTo(e){return 2*Math.acos(Math.abs(re(this.dot(e),-1,1)))}magnitude(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}magnitudeSquared(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}normalize(e=this){let t=Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w),r,i,o,a;if(t===0)r=0,i=0,o=0,a=1;else{let n=1/t;r=this._x*n,i=this._y*n,o=this._z*n,a=this._w*n}return e===this?this.set(r,i,o,a):(e.x=r,e.y=i,e.z=o,e.w=a,e)}inverse(e=this){return this.conjugate(e)}conjugate(e=this){return e===this?this.set(-this._x,-this._y,-this._z,this._w):(e.x=-this._x,e.y=-this._y,e.z=-this._z,e.w=this._w,e)}multiply(e,t=this){return t===this?(Cr(this,e,X),this.set(X.x,X.y,X.z,X.w)):(Cr(this,e,t),t)}premultiply(e,t=this){return t===this?(Cr(e,this,X),this.set(X.x,X.y,X.z,X.w)):(Cr(e,this,t),t)}slerp(e,t,r=this){return X.set(this._x,this._y,this._z,this._w).slerp(e,t),r===this?this.set(X.x,X.y,X.z,X.w):(r.x=X.x,r.y=X.y,r.z=X.z,r.w=X.w,r)}fromArray(e,t=0){return this.set(e[t],e[t+1],e[t+2],e[t+3])}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}toString(){return`[@pixi/3d/math:ObservableQuaternion x=${this._x} y=${this._y} z=${this._z} w=${this._w}]`}},X=new ne});var oe,qf,Ne=M(()=>{fe();oe=class zc{constructor(e,t){l(this,"min");l(this,"max");l(this,"type","box");this.min=e!==void 0?e:new z(1/0,1/0,1/0),this.max=t!==void 0?t:new z(-1/0,-1/0,-1/0)}static fromCenterSize(e,t){let r=(typeof t=="number"?t:t.x)*.5,i=(typeof t=="number"?t:t.y)*.5,o=(typeof t=="number"?t:t.z)*.5;return new zc(new z(e.x-r,e.y-i,e.z-o),new z(e.x+r,e.y+i,e.z+o))}set(e,t){return this.min.copyFrom(e),this.max.copyFrom(t),this}copyFrom(e){return this.min.copyFrom(e.min),this.max.copyFrom(e.max),this}copyTo(e){return e.min.copyFrom(this.min),e.max.copyFrom(this.max),e}clone(){return new zc().copyFrom(this)}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}expandByPoint(e,t=this){return t!==this&&t.copyFrom(this),t.min.min(e),t.max.max(e),t}union(e,t=this){return t!==this&&t.copyFrom(this),t.min.min(e.min),t.max.max(e.max),t}getCenter(e){return e||(e=new z),this.isEmpty()?e.set(0,0,0):(e.x=(this.min.x+this.max.x)*.5,e.y=(this.min.y+this.max.y)*.5,e.z=(this.min.z+this.max.z)*.5,e)}getSize(e){return e||(e=new z),this.isEmpty()?e.set(0,0,0):(e.x=this.max.x-this.min.x,e.y=this.max.y-this.min.y,e.z=this.max.z-this.min.z,e)}distanceToPoint(e){return qf.copyFrom(e).clamp(this.min,this.max).distanceTo(e)}clampPoint(e,t){return t||(t=new z),t.copyFrom(e).clamp(this.min,this.max)}containsPoint(e){return!(e.x<this.min.x||e.x>this.max.x||e.y<this.min.y||e.y>this.max.y||e.z<this.min.z||e.z>this.max.z)}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}intersectsBox(e){return!(e.max.x<this.min.x||e.min.x>this.max.x||e.max.y<this.min.y||e.min.y>this.max.y||e.max.z<this.min.z||e.min.z>this.max.z)}intersectsSphere(e){return e.radius<0?!1:(this.clampPoint(e.center,qf),qf.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,r;return e.normal.x>0?(t=e.normal.x*this.min.x,r=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,r=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,r+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,r+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,r+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,r+=e.normal.z*this.min.z),t<=-e.constant&&r>=-e.constant}intersectsRay(e){return e.intersectsBox(this)}applyMatrix4(e,t=this){if(t!==this&&t.copyFrom(this),t.isEmpty())return t;let r=e.elements,i=(t.min.x+t.max.x)*.5,o=(t.min.y+t.max.y)*.5,a=(t.min.z+t.max.z)*.5,n=(t.max.x-t.min.x)*.5,c=(t.max.y-t.min.y)*.5,u=(t.max.z-t.min.z)*.5,d=r[0]*i+r[4]*o+r[8]*a+r[12],h=r[1]*i+r[5]*o+r[9]*a+r[13],p=r[2]*i+r[6]*o+r[10]*a+r[14],f=Math.abs(r[0])*n+Math.abs(r[4])*c+Math.abs(r[8])*u,m=Math.abs(r[1])*n+Math.abs(r[5])*c+Math.abs(r[9])*u,g=Math.abs(r[2])*n+Math.abs(r[6])*c+Math.abs(r[10])*u;return t.min.set(d-f,h-m,p-g),t.max.set(d+f,h+m,p+g),t}getBounds(e){return e||(e=new zc),e.copyFrom(this)}get width(){return this.max.x-this.min.x}get height(){return this.max.y-this.min.y}get depth(){return this.max.z-this.min.z}toString(){return`[@pixi/3d/math:Box min=(${this.min.x}, ${this.min.y}, ${this.min.z}) max=(${this.max.x}, ${this.max.y}, ${this.max.z})]`}},qf=new z});var kt,Gc,Hf=M(()=>{kt=A(R(),1),Gc=class{constructor(s){l(this,"_radians");this._radians=s}get x(){return this._radians._x*kt.RAD_TO_DEG}set x(s){this._radians.x=s*kt.DEG_TO_RAD}get y(){return this._radians._y*kt.RAD_TO_DEG}set y(s){this._radians.y=s*kt.DEG_TO_RAD}get z(){return this._radians._z*kt.RAD_TO_DEG}set z(s){this._radians.z=s*kt.DEG_TO_RAD}set(s=0,e=s,t=s){return this._radians.set(s*kt.DEG_TO_RAD,e*kt.DEG_TO_RAD,t*kt.DEG_TO_RAD),this}copyFrom(s){return this.set(s.x,s.y,s.z)}copyTo(s){return s.set(this.x,this.y,this.z)}equals(s){return s.x===this.x&&s.y===this.y&&s.z===this.z}}});var Tr,Oc=M(()=>{It();Tr=class Nb{constructor(e,t=0,r=0,i=0){l(this,"_x",0);l(this,"_y",0);l(this,"_z",0);l(this,"_observer");this._x=t,this._y=r,this._z=i,this._observer=e}get x(){return this._x}set x(e){this._x!==e&&(this._x=e,this._observer._onUpdate(this))}get y(){return this._y}set y(e){this._y!==e&&(this._y=e,this._observer._onUpdate(this))}get z(){return this._z}set z(e){this._z!==e&&(this._z=e,this._observer._onUpdate(this))}set(e=0,t=e,r=e){return(this._x!==e||this._y!==t||this._z!==r)&&(this._x=e,this._y=t,this._z=r,this._observer._onUpdate(this)),this}copyFrom(e){return(this._x!==e.x||this._y!==e.y||this._z!==e.z)&&(this._x=e.x,this._y=e.y,this._z=e.z,this._observer._onUpdate(this)),this}copyTo(e){return e.set(this._x,this._y,this._z),e}equals(e){return e.x===this._x&&e.y===this._y&&e.z===this._z}clone(e){return new Nb(e??this._observer,this._x,this._y,this._z)}toString(){return`[@pixi/3d/math:ObservableVector3 x=${this._x} y=${this._y} z=${this._z}]`}fromArray(e,t=0){return this.set(e[t],e[t+1],e[t+2])}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e}add(e,t=this){let r=this._x+e.x,i=this._y+e.y,o=this._z+e.z;return t===this?this.set(r,i,o):(t.x=r,t.y=i,t.z=o,t)}subtract(e,t=this){let r=this._x-e.x,i=this._y-e.y,o=this._z-e.z;return t===this?this.set(r,i,o):(t.x=r,t.y=i,t.z=o,t)}multiply(e,t=this){let r=this._x*e.x,i=this._y*e.y,o=this._z*e.z;return t===this?this.set(r,i,o):(t.x=r,t.y=i,t.z=o,t)}multiplyScalar(e,t=this){let r=this._x*e,i=this._y*e,o=this._z*e;return t===this?this.set(r,i,o):(t.x=r,t.y=i,t.z=o,t)}divide(e,t=this){let r=this._x/e.x,i=this._y/e.y,o=this._z/e.z;return t===this?this.set(r,i,o):(t.x=r,t.y=i,t.z=o,t)}divideScalar(e,t=this){return this.multiplyScalar(1/e,t)}addScaledVector(e,t,r=this){let i=this._x+e.x*t,o=this._y+e.y*t,a=this._z+e.z*t;return r===this?this.set(i,o,a):(r.x=i,r.y=o,r.z=a,r)}negate(e=this){let t=-this._x,r=-this._y,i=-this._z;return e===this?this.set(t,r,i):(e.x=t,e.y=r,e.z=i,e)}min(e,t=this){let r=Math.min(this._x,e.x),i=Math.min(this._y,e.y),o=Math.min(this._z,e.z);return t===this?this.set(r,i,o):(t.x=r,t.y=i,t.z=o,t)}max(e,t=this){let r=Math.max(this._x,e.x),i=Math.max(this._y,e.y),o=Math.max(this._z,e.z);return t===this?this.set(r,i,o):(t.x=r,t.y=i,t.z=o,t)}clamp(e,t,r=this){let i=re(this._x,e.x,t.x),o=re(this._y,e.y,t.y),a=re(this._z,e.z,t.z);return r===this?this.set(i,o,a):(r.x=i,r.y=o,r.z=a,r)}normalize(e=this){let t=1/(Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z)||1),r=this._x*t,i=this._y*t,o=this._z*t;return e===this?this.set(r,i,o):(e.x=r,e.y=i,e.z=o,e)}setLength(e,t=this){let r=e/(Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z)||1),i=this._x*r,o=this._y*r,a=this._z*r;return t===this?this.set(i,o,a):(t.x=i,t.y=o,t.z=a,t)}magnitude(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z)}magnitudeSquared(){return this._x*this._x+this._y*this._y+this._z*this._z}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this._x-e.x,r=this._y-e.y,i=this._z-e.z;return t*t+r*r+i*i}dot(e){return this._x*e.x+this._y*e.y+this._z*e.z}angleTo(e){let t=Math.sqrt(this.magnitudeSquared()*(e.x*e.x+e.y*e.y+e.z*e.z));if(t===0)return Math.PI/2;let r=this.dot(e)/t;return Math.acos(re(r,-1,1))}cross(e,t=this){let r=this._x,i=this._y,o=this._z,a=e.x,n=e.y,c=e.z,u=i*c-o*n,d=o*a-r*c,h=r*n-i*a;return t===this?this.set(u,d,h):(t.x=u,t.y=d,t.z=h,t)}applyMatrix3(e,t=this){let r=this._x,i=this._y,o=this._z,a=e.elements,n=a[0]*r+a[3]*i+a[6]*o,c=a[1]*r+a[4]*i+a[7]*o,u=a[2]*r+a[5]*i+a[8]*o;return t===this?this.set(n,c,u):(t.x=n,t.y=c,t.z=u,t)}applyMatrix4(e,t=this){let r=this._x,i=this._y,o=this._z,a=e.elements,n=1/(a[3]*r+a[7]*i+a[11]*o+a[15]),c=(a[0]*r+a[4]*i+a[8]*o+a[12])*n,u=(a[1]*r+a[5]*i+a[9]*o+a[13])*n,d=(a[2]*r+a[6]*i+a[10]*o+a[14])*n;return t===this?this.set(c,u,d):(t.x=c,t.y=u,t.z=d,t)}applyAffineMatrix4(e,t=this){let r=this._x,i=this._y,o=this._z,a=e.elements,n=a[0]*r+a[4]*i+a[8]*o+a[12],c=a[1]*r+a[5]*i+a[9]*o+a[13],u=a[2]*r+a[6]*i+a[10]*o+a[14];return t===this?this.set(n,c,u):(t.x=n,t.y=c,t.z=u,t)}applyQuaternion(e,t=this){let r=this._x,i=this._y,o=this._z,a=e.x,n=e.y,c=e.z,u=e.w,d=u*r+n*o-c*i,h=u*i+c*r-a*o,p=u*o+a*i-n*r,f=-a*r-n*i-c*o,m=d*u-f*a-h*c+p*n,g=h*u-f*n-p*a+d*c,_=p*u-f*c-d*n+h*a;return t===this?this.set(m,g,_):(t.x=m,t.y=g,t.z=_,t)}transformDirection(e,t=this){let r=this._x,i=this._y,o=this._z,a=e.elements,n=a[0]*r+a[4]*i+a[8]*o,c=a[1]*r+a[5]*i+a[9]*o,u=a[2]*r+a[6]*i+a[10]*o,d=1/(Math.sqrt(n*n+c*c+u*u)||1),h=n*d,p=c*d,f=u*d;return t===this?this.set(h,p,f):(t.x=h,t.y=p,t.z=f,t)}setFromSpherical(e){let t=Math.sin(e.phi)*e.radius;return this.set(t*Math.sin(e.theta),Math.cos(e.phi)*e.radius,t*Math.cos(e.theta))}setFromCylindrical(e){return this.set(e.radius*Math.sin(e.theta),e.y,e.radius*Math.cos(e.theta))}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}}});function Ie(s,e){return typeof s=="boolean"?s:s?.[e]??!1}var Wr=M(()=>{});function qi(s,e,t=!0){return e.makeEmpty(),$b(s,e,null,0,t),e.isEmpty()&&(e.min.set(0,0,0),e.max.set(0,0,0)),e}function $b(s,e,t,r,i){let o=s.boundsVolume;if(o){Ub(o,e,t);return}let a=s.geometry;a&&Ub(a.bounds3D,e,t);let n=s.children;if(n.length===0)return;let c=Wf[r]??(Wf[r]=new O);for(let u=0;u<n.length;u++){let d=n[u];i&&!d.visible||(d.updateLocalTransform(),t?c.copyFrom(t).multiply(d.localTransform):c.copyFrom(d.localTransform),$b(d,e,c,r+1,i))}}function Ub(s,e,t){e.union(t?s.applyMatrix4(t,v3):s)}var v3,Wf,Vc=M(()=>{ye();Ne();v3=new oe,Wf=[]});function Dr(s,e){let t=0,r=s.parent;for(;r;)ln[t++]=r,r=r.parent;for(let n=t;ln[n];n++)ln[n]=null;if(t===0)return e.identity();let i=ln[t-1];i._localTransformDirty&&(i.updateLocalTransform(),i._localTransformDirty=!1),e.copyFrom(i.localTransform);let o=e,a=w3;for(let n=t-2;n>=0;n--){let c=ln[n];c._localTransformDirty&&(c.updateLocalTransform(),c._localTransformDirty=!1),O.multiplyAffine(a.elements,0,o.elements,0,c.localTransform.elements,0);let u=o;o=a,a=u}return o!==e&&e.copyFrom(o),e}var w3,ln,Nc=M(()=>{ye();w3=new O,ln=[]});function Wi(s,e,t){let r=Math.sign(t)||1;return e!==0?s/e*r:r}function Wb(s,e){return s===null?!1:s===e||e instanceof RegExp&&e.test(s)}var Yr,S3,Kf,un,Yf,Xf,Jf,C3,Uc,Hi,jb,T3,$c,dn,Qf,qb,Hb,Kr,D3,ae,Rt=M(()=>{fe();ye();Kt();Lc();Ne();Hf();Oc();Wr();Vc();Nc();Yr=A(R(),1),S3=0,Kf=new O,un=new z,Yf=new O,Xf=new ne,Jf=new ne,C3={x:0,y:1,z:0},Uc=new z,Hi=new O,jb=new z,T3=new z,$c=new O,dn=new O,Qf=new z,qb=new z,Hb=new ne,Kr=new oe;D3={children:!0,hitVolume:!0,parent:!0,width:!0,height:!0,depth:!0},ae=class extends Yr.EventEmitter{constructor(e={}){super();l(this,"uid",S3++);l(this,"label",null);l(this,"rotationDirty",!1);l(this,"localTransform",new O);l(this,"worldTransform",new O);l(this,"_position",new Tr(this,0,0,0));l(this,"_scale",new Tr(this,1,1,1));l(this,"_rotation",new Tr(this,0,0,0));l(this,"_quaternion",new ji(this,0,0,0,1));l(this,"_angle",null);l(this,"_origin",null);l(this,"children",[]);l(this,"parent",null);l(this,"_view3d",null);l(this,"boundsVolume",null);l(this,"destroyed",!1);l(this,"didChange",!1);l(this,"_worldTransformDirty",!0);l(this,"_worldVisibleDirty",!0);l(this,"_localTransformDirty",!1);l(this,"_visible",1);l(this,"_worldVisible",1);l(this,"_updateTick",-1);l(this,"_relativeSceneDepth",0);l(this,"_storeDirty",!1);l(this,"_worldTransformId",0);l(this,"_lookAtForwardIsPositiveZ",!0);(0,Yr.assignWithIgnore)(this,e,D3);let{children:t,hitVolume:r,width:i,height:o,depth:a,parent:n}=e;if(t)for(let c=0;c<t.length;c++)this.addChild(t[c]);r!==void 0&&(this.hitVolume=r),i!==void 0&&(this.width=i),o!==void 0&&(this.height=o),a!==void 0&&(this.depth=a),n?.addChild(this)}get position(){return this._position}set position(e){this._position.copyFrom(e)}get scale(){return this._scale}set scale(e){typeof e=="number"?this._scale.set(e):this._scale.copyFrom(e)}get rotation(){return this._rotation}set rotation(e){this._rotation.copyFrom(e),this.rotationDirty||this._onUpdate(this._rotation)}get angle(){return this._angle??(this._angle=new Gc(this._rotation))}set angle(e){this._rotation.set(e.x*Yr.DEG_TO_RAD,e.y*Yr.DEG_TO_RAD,e.z*Yr.DEG_TO_RAD),this.rotationDirty||this._onUpdate(this._rotation)}get quaternion(){return this._quaternion}set quaternion(e){this._quaternion.copyFrom(e),this.rotationDirty&&this._onUpdate(this._quaternion)}get origin(){return this._origin??(this._origin=new Tr(this,0,0,0))}set origin(e){let t=this.origin;typeof e=="number"?t.set(e):t.copyFrom(e)}get x(){return this._position._x}set x(e){this._position.x=e}get y(){return this._position._y}set y(e){this._position.y=e}get z(){return this._position._z}set z(e){this._position.z=e}addChild(...e){if(e.length>1){for(let r=0;r<e.length;r++)this.addChild(e[r]);return e[0]}let t=e[0];return t.parent===this?(this.children.splice(this.children.indexOf(t),1),this.children.push(t),t):(t.parent&&t.parent.removeChild(t),this.children.push(t),t._worldTransformDirty=!0,t._worldVisibleDirty=!0,t.didChange=!0,t.parent=this,this._view3d&&this._view3d._attach(t),this.emit("childAdded",t,this,this.children.length-1),t.emit("added",this),t)}removeChild(...e){if(e.length>1){for(let i=0;i<e.length;i++)this.removeChild(e[i]);return e[0]}let t=e[0],r=this.children.indexOf(t);return r>-1&&(this.children.splice(r,1),t._view3d&&t._view3d._detach(t),t.parent=null,this.emit("childRemoved",t,this,r),t.emit("removed",this)),t}removeChildren(e=0,t){let r=t??this.children.length,i=r-e,o=[];if(i>0&&i<=r){for(let a=r-1;a>=e;a--){let n=this.children[a];n&&(o.push(n),n._view3d&&n._view3d._detach(n),n.parent=null)}this.children.splice(e,i);for(let a=0;a<o.length;a++){let n=o[a];this.emit("childRemoved",n,this,a),n.emit("removed",this)}return o}else if(i===0&&this.children.length===0)return o;throw new RangeError("removeChildren: numeric values are outside the acceptable range.")}removeChildAt(e){let t=this.getChildAt(e);return this.removeChild(t)}getChildAt(e){if(e<0||e>=this.children.length)throw new Error(`getChildAt: Index (${e}) does not exist.`);return this.children[e]}getChildIndex(e){let t=this.children.indexOf(e);if(t===-1)throw new Error("getChildIndex: The supplied Container3D must be a child of the caller.");return t}setChildIndex(e,t){if(t<0||t>=this.children.length)throw new Error(`setChildIndex: The index ${t} supplied is out of bounds ${this.children.length}.`);this.getChildIndex(e),this.addChildAt(e,t)}addChildAt(e,t){let{children:r}=this;if(t<0||t>r.length)throw new Error(`addChildAt: The index ${t} supplied is out of bounds ${r.length}.`);let i=e.parent===this;if(e.parent)if(i){let o=r.indexOf(e);if(o===t)return e;r.splice(o,1)}else e.parent.removeChild(e);return t===r.length?r.push(e):r.splice(t,0,e),i||(e._worldTransformDirty=!0,e._worldVisibleDirty=!0,e.didChange=!0,e.parent=this,this._view3d&&this._view3d._attach(e),this.emit("childAdded",e,this,t),e.emit("added",this)),e}swapChildren(e,t){if(e===t)return;let r=this.getChildIndex(e),i=this.getChildIndex(t);this.children[r]=t,this.children[i]=e}getChildByLabel(e,t=!1){let r=this.children;for(let i=0;i<r.length;i++)if(Wb(r[i].label,e))return r[i];if(t)for(let i=0;i<r.length;i++){let o=r[i].getChildByLabel(e,!0);if(o)return o}return null}getChildrenByLabel(e,t=!1,r=[]){let i=this.children;for(let o=0;o<i.length;o++)Wb(i[o].label,e)&&r.push(i[o]);if(t)for(let o=0;o<i.length;o++)i[o].getChildrenByLabel(e,!0,r);return r}traverse(e){let t=this.children,r=t.length;e(this);for(let i=0;i<r&&i<t.length;){let o=t[i],a=t[i+1];o.traverse(e),t[i]===a?r--:i++}}removeFromParent(){this.parent?.removeChild(this)}reparentChild(...e){if(e.length===1)return this.reparentChildAt(e[0],this.children.length);for(let t=0;t<e.length;t++)this.reparentChildAt(e[t],this.children.length);return e[0]}reparentChildAt(e,t){return e.parent===this?(this.setChildIndex(e,t),e):(Dr(e,$c),e._localTransformDirty&&(e.updateLocalTransform(),e._localTransformDirty=!1),$c.multiply(e.localTransform),e.removeFromParent(),this.addChildAt(e,t),Dr(this,dn),this._localTransformDirty&&(this.updateLocalTransform(),this._localTransformDirty=!1),dn.multiply(this.localTransform),dn.getInverse(dn),$c.premultiply(dn),$c.decompose(Qf,Hb,qb),e.scale.copyFrom(qb),e.quaternion.copyFrom(Hb),e._origin!==null&&(e.updateLocalTransform(),Qf.subtract(e._getOriginOffset(Uc))),e.position.copyFrom(Qf),e)}replaceChild(e,t){let r=this.getChildIndex(e);this.addChildAt(t,r),t.scale.copyFrom(e.scale),t.rotation.copyFrom(e.rotation),t.quaternion.copyFrom(e.quaternion),t.rotationDirty=e.rotationDirty;let i=t.position.copyFrom(e.position);e._origin!==null&&(e.updateLocalTransform(),i.add(e._getOriginOffset(Uc))),t._origin!==null&&(t.updateLocalTransform(),i.subtract(t._getOriginOffset(Uc))),this.removeChild(e)}updateLocalTransform(){let e=this._quaternion;if(this.rotationDirty){this.rotationDirty=!1;let S=this._rotation._x,T=this._rotation._y,B=this._rotation._z,C=Math.cos(S/2),D=Math.cos(T/2),P=Math.cos(B/2),I=Math.sin(S/2),k=Math.sin(T/2),E=Math.sin(B/2);e._x=I*D*P+C*k*E,e._y=C*k*P-I*D*E,e._z=C*D*E+I*k*P,e._w=C*D*P-I*k*E}let t=e._x,r=e._y,i=e._z,o=e._w,a=t+t,n=r+r,c=i+i,u=t*a,d=t*n,h=t*c,p=r*n,f=r*c,m=i*c,g=o*a,_=o*n,x=o*c,y=this.localTransform.elements,b=this._scale._x,w=this._scale._y,v=this._scale._z;y[0]=(1-(p+m))*b,y[1]=(d+x)*b,y[2]=(h-_)*b,y[4]=(d-x)*w,y[5]=(1-(u+m))*w,y[6]=(f+g)*w,y[8]=(h+_)*v,y[9]=(f-g)*v,y[10]=(1-(u+p))*v,y[12]=this._position._x,y[13]=this._position._y,y[14]=this._position._z,this._origin!==null&&this._addOriginOffset()}_addOriginOffset(){let e=this._getOriginOffset(Uc),t=this.localTransform.elements;t[12]+=e.x,t[13]+=e.y,t[14]+=e.z}_getOriginOffset(e){let t=this.localTransform.elements,r=this._origin,i=r._x,o=r._y,a=r._z;return e.x=i-(t[0]*i+t[4]*o+t[8]*a),e.y=o-(t[1]*i+t[5]*o+t[9]*a),e.z=a-(t[2]*i+t[6]*o+t[10]*a),e}getLocalBounds(e=new oe){return qi(this,e)}get width(){return Math.abs(this._scale._x*this.getLocalBounds(Kr).width)}set width(e){this._scale.x=Wi(e,this.getLocalBounds(Kr).width,this._scale._x)}get height(){return Math.abs(this._scale._y*this.getLocalBounds(Kr).height)}set height(e){this._scale.y=Wi(e,this.getLocalBounds(Kr).height,this._scale._y)}get depth(){return Math.abs(this._scale._z*this.getLocalBounds(Kr).depth)}set depth(e){this._scale.z=Wi(e,this.getLocalBounds(Kr).depth,this._scale._z)}getSize(e={width:0,height:0,depth:0}){let t=this.getLocalBounds(Kr);return e.width=Math.abs(this._scale._x*t.width),e.height=Math.abs(this._scale._y*t.height),e.depth=Math.abs(this._scale._z*t.depth),e}setSize(e,t,r){let i;typeof e=="object"?(i=e.width,t=e.height??i,r=e.depth??i):(i=e,t??(t=i),r??(r=i));let o=this.getLocalBounds(Kr),a=this._scale;a.set(Wi(i,o.width,a._x),Wi(t,o.height,a._y),Wi(r,o.depth,a._z))}lookAt(e,t=C3){Dr(this,Kf.identity()),un.copyFrom(this.position),this._origin!==null&&un.add(this._origin),un.applyAffineMatrix4(Kf),this._lookAtForwardIsPositiveZ?Yf.lookAt(e,un,t):Yf.lookAt(un,e,t),Xf.setFromRotationMatrix(Yf),this.parent&&(Jf.setFromScaledRotationMatrix(Kf),Jf.inverse(),Xf.premultiply(Jf)),this.quaternion.copyFrom(Xf)}getGlobalTransform(e=new O,t=!1){return t?e.copyFrom(this.worldTransform):(Dr(this,e),this._localTransformDirty&&(this.updateLocalTransform(),this._localTransformDirty=!1),e.multiply(this.localTransform))}toGlobal(e,t,r=!1){return t??(t=new z),this.getGlobalTransform(Hi,r),jb.copyFrom(e).applyAffineMatrix4(Hi,t),t}toLocal(e,t,r,i=!1){return r??(r=new z),t&&(e=t.toGlobal(e,T3,i)),this.getGlobalTransform(Hi,i),Hi.getInverse(Hi),jb.copyFrom(e).applyAffineMatrix4(Hi,r),r}getGlobalPosition(e=new z,t=!1){return this.parent?this.parent.toGlobal(this.position,e,t):e.copyFrom(this.position)}logHierarchy(e=0){let t="  ".repeat(e),r=this.constructor.name,i=this.label?` "${this.label}"`:"";console.log(`${t}${r}${i}`);for(let o of this.children)o.logHierarchy(e+1)}get visible(){return!!this._visible}set visible(e){let t=e?1:0;this._visible!==t&&(this._visible=t,this._worldVisibleDirty=!0,this.didChange||(this.didChange=!0,this._view3d?._onChildUpdate(this)),this.emit("visibleChanged",e))}get worldVisible(){return this._worldVisible}get view3d(){return this._view3d}_onUpdate(e){e&&(e===this._rotation?this.rotationDirty=!0:e===this._quaternion&&(this.rotationDirty=!1)),this._localTransformDirty=!0,this._worldTransformDirty=!0,!this.didChange&&(this.didChange=!0,this._view3d&&this._view3d._onChildUpdate(this))}unload(){let e=this.children;for(let t=0;t<e.length;t++)e[t].unload()}_storeWorldTransform(){}_storeWorldVisible(){}destroy(e){if(this.destroyed)return;this.destroyed=!0;let t=Ie(e,"children"),r=t?this.children.slice():null;if(this.removeChildren(0,this.children.length),this.removeFromParent(),this.emit("destroyed",this),this.removeAllListeners(),t&&r)for(let i=0;i<r.length;i++)r[i].destroy(e);this.parent=null,this._view3d=null}}});var Kb,B3,pt,hn=M(()=>{Kb=A(R(),1),B3=class{constructor(){l(this,"_bitsByName",Object.assign(Object.create(null),{shadow:1,opaque:2,transparent:4,background:8,transmission:16}));l(this,"_nextBit",256)}getOrAllocate(s,e){let t=this._bitsByName[s];if(t!==void 0)return e!==void 0&&e!==t&&(0,Kb.warn)(`[@pixi/3d] pass "${s}" already registered with bit ${t}; ignoring explicit bit ${e}.`),t;let r=e??this._nextBit;return e===void 0&&(this._nextBit<<=1),this._bitsByName[s]=r,r}get(s){return this._bitsByName[s]}nameOf(s){return Object.keys(this._bitsByName).find(e=>this._bitsByName[e]===s)}},pt=new B3});function ft(s){return s.bindGroups.map(e=>typeof e=="string"?{name:e,ubo:!1}:{name:e.name,ubo:e.ubo??!1})}var Os=M(()=>{});function Yb(s){return s._contentSnapshot??(s._contentSnapshot=JSON.stringify(s,(e,t)=>e.startsWith("_")?void 0:t))}function At(s){if(s._identityChecked)return;let e=Zf.get(s.name);if(e===void 0||e===s){Zf.set(s.name,s),s._identityChecked=!0;return}if(Yb(e)===Yb(s)){Zf.set(s.name,s),s._identityChecked=!0;return}throw new Error(`[bitRegistry] Two different shader bits share the name '${s.name}'. Bit names are shader-cache identities, so this would silently serve one bit's compiled shader for the other. Rename one of them \u2014 or, if you didn't define a second '${s.name}', two copies of a module/library are loaded.`)}function Xb(s){return s.ubo?`\`{ name: '${s.name}', ubo: true }\``:`\`'${s.name}'\``}function Xr(s,e){let t=ft(e);for(let r of P3){let{name:i,ubo:o}=r,a=t.find(c=>c.name===i),n=s.find(c=>c.bindings?.[i]);if(n&&!a)throw new Error(`The shader bit '${n.name}' declares the '${i}' bind group, but the shader template doesn't list it. Add ${Xb(r)} to the template's \`bindGroups\`.`);if(i==="camera"&&a&&!n)throw new Error("The shader template lists a 'camera' bind group but no bit declares it. Leave `includeCamera` on (the default), or list `cameraBit` in the descriptor.");if(a&&a.ubo!==o)throw new Error(`The shader template lists the '${i}' bind group ${o?"without":"with"} \`ubo: true\`. List it as ${Xb(r)} in \`bindGroups\`, because the engine binds '${i}' as ${o?"one uniform block":"plain uniforms"} on WebGL.`)}}var Zf,P3,pn=M(()=>{Os();Zf=new Map;P3=[{name:"global",ubo:!0},{name:"camera",ubo:!1},{name:"batch",ubo:!1}]});function Ki(s,e){if(!M3.test(s))throw new Error(`${e}: '${s}' can't name a fragment output. Start it with a lowercase letter and use only letters and digits, such as "velocity" or "objectId".`);if(I3.has(s))throw new Error(`${e}: '${s}' can't name a fragment output, because WGSL or GLSL reserves the word. Pick another name, such as one with a prefix.`)}var M3,I3,jc=M(()=>{M3=/^[a-z][A-Za-z0-9]*$/,I3=new Set(["const uniform buffer shared coherent volatile restrict readonly writeonly layout centroid flat smooth patch sample invariant precise break continue do for while switch case default if else in out inout int void bool true false float discard return vec2 vec3 vec4 ivec2 ivec3 ivec4 bvec2 bvec3 bvec4 uint uvec2 uvec3 uvec4 mat2 mat3 mat4 mat2x2 mat2x3 mat2x4 mat3x2 mat3x3 mat3x4 mat4x2 mat4x3 mat4x4 lowp mediump highp precision sampler2D sampler2DShadow sampler2DArray sampler2DArrayShadow isampler2D isampler2DArray usampler2D usampler2DArray sampler2DMS isampler2DMS usampler2DMS sampler2DMSArray isampler2DMSArray usampler2DMSArray sampler3D isampler3D usampler3D samplerCube samplerCubeShadow isamplerCube usamplerCube samplerCubeArray samplerCubeArrayShadow isamplerCubeArray usamplerCubeArray samplerBuffer isamplerBuffer usamplerBuffer image2D iimage2D uimage2D image2DArray iimage2DArray uimage2DArray image3D iimage3D uimage3D imageCube iimageCube uimageCube imageCubeArray iimageCubeArray uimageCubeArray imageBuffer iimageBuffer uimageBuffer struct","attribute varying noperspective subroutine common partition active asm class union enum typedef template this resource goto inline noinline public static extern external interface long short half fixed unsigned superp double input output hvec2 hvec3 hvec4 fvec2 fvec3 fvec4 dvec2 dvec3 dvec4 dmat2 dmat3 dmat4 dmat2x2 dmat2x3 dmat2x4 dmat3x2 dmat3x3 dmat3x4 dmat4x2 dmat4x3 dmat4x4 filter sizeof cast namespace using sampler1D sampler1DShadow sampler1DArray sampler1DArrayShadow isampler1D isampler1DArray usampler1D usampler1DArray sampler2DRect sampler2DRectShadow isampler2DRect usampler2DRect sampler3DRect image1D iimage1D uimage1D image1DArray iimage1DArray uimage1DArray image2DRect iimage2DRect uimage2DRect image2DMS iimage2DMS uimage2DMS image2DMSArray iimage2DMSArray uimage2DMSArray","alias break case const continue continuing default diagnostic discard else enable false fn for if let loop override requires return struct switch true var while","abstract active alignas alignof as asm async attribute auto await become cast catch class coherent common compile concept consteval constexpr constinit crate debugger decltype delete demote do enum explicit export extends extern external fallthrough filter final finally friend from fxgroup get goto groupshared highp impl implements import inline instanceof interface layout lowp macro match mediump meta mod module move mut mutable namespace new nil noexcept noinline nointerpolation noncoherent noperspective null nullptr of operator package packoffset partition pass patch pixelfragment precise precision premerge priv protected pub public readonly ref regardless register require resource restrict self set shared sizeof smooth snorm static std subroutine super target template this throw trait try type typedef typeid typename typeof union unless unorm unsafe unsized use using varying virtual volatile wgsl where with writeonly yield"].join(" ").split(" "))});function Yi(s){let e=Object.create(null),t=Object.create(null);for(let r of s)if(r.outputs)for(let[i,o]of Object.entries(r.outputs)){let a=e[i];if(a===void 0)Ki(i,`Bit '${r.name}'`),e[i]=o,t[i]=r.name;else if(a!==o)throw new Error(`[collectFragmentOutputs] Output "${i}" is "${a}" in bit "${t[i]}" and "${o}" in bit "${r.name}". Bits that share an output must agree on its type.`)}return e}var mt,Jr=M(()=>{jc();mt=Object.freeze(["color"])});var k3,Jb,De,Yt=M(()=>{pn();Jr();k3=0,Jb=new WeakMap,De=class{constructor(s){l(this,"bitsGpu");l(this,"bitsGl");l(this,"template");l(this,"overrides");l(this,"outputLocations");l(this,"includeGlobal");l(this,"includeCamera");l(this,"keyGpu");l(this,"keyGl");this.bitsGpu=s.bitsGpu??[],this.bitsGl=s.bitsGl??[],this.template=s.template,this.overrides=s.overrides,this.outputLocations=s.outputLocations??mt,this.includeGlobal=s.includeGlobal,this.includeCamera=s.includeCamera,this._updateKeys()}update(s){return this.bitsGpu=s.bitsGpu??[],this.bitsGl=s.bitsGl??[],this.template=s.template,this.overrides=s.overrides,this.outputLocations=s.outputLocations??mt,this.includeGlobal=s.includeGlobal,this.includeCamera=s.includeCamera,this._updateKeys(),this}_updateKeys(){var t;for(let r=0;r<this.bitsGpu.length;r++)At(this.bitsGpu[r]);for(let r=0;r<this.bitsGl.length;r++)At(this.bitsGl[r]);let s=this.bitsGpu.map(r=>r.name).join("|"),e=this.bitsGl.map(r=>r.name).join("|");if(this.overrides){let r=Object.entries(this.overrides).map(([i,o])=>`${i}=${o}`).join(",");s+=`[${r}]`,e+=`[${r}]`}if(this.outputLocations!==mt){let r=Jb.get(this.outputLocations);r===void 0&&(r=`|out:${this.outputLocations.join(",")}`,Jb.set(this.outputLocations,r)),s+=r,e+=r}if(this.template){let r=(t=this.template)._uid??(t._uid=k3++);s+=`|tpl:${r}`,e+=`|tpl:${r}`}this.keyGpu=s,this.keyGl=e}}});function Xi(s){return{shaderDescriptor:s.shaderDescriptor===void 0?void 0:s.shaderDescriptor instanceof De?s.shaderDescriptor:new De(s.shaderDescriptor),state:s.state,topology:s.topology}}var qc=M(()=>{Yt()});var Qr,fn=M(()=>{Qr=class{constructor(s,e,t){l(this,"shader");l(this,"mergedShader",null);l(this,"state");l(this,"topology");l(this,"batchKey",0);l(this,"lastGeometryUid",-1);l(this,"lastMaterialUid",-1);this.shader=s,this.state=e,this.topology=t}isStaleFor(s){return this.shader._destroyed||this.lastGeometryUid!==s.geometry.uid||this.lastMaterialUid!==s.material.uid}claimBuiltFrom(s){this.lastGeometryUid=s.geometry.uid,this.lastMaterialUid=s.material.uid}}});function Ji(s,e){s.blendMode=e.blendMode,s.polygonOffset=e.polygonOffset,s.data=e.data}var Hc=M(()=>{});function N3(s){let e=Zb.get(s);return e===void 0&&(e=V3++,Zb.set(s,e)),e}function Xt(s,e){let t=Math.floor(s/r_),r=e_[t];return r||(r=e_[t]=new t_.State,Ji(r,e)),r}function Wc(s,e,t){let r=N3(t),i=s.geometry,o=i._geometryAtlasAllocation;e.batchKey=r*r_+i.uid;let a=o?o.atlas.uid<<O3|i.uid&255:i.uid,n=s.material;s._sortKey=(n.alphaMode==="mask"?G3:0)+Math.min(n._textures.length,z3)*s_+(r&L3)*E3+(n._textureSetId&F3)*A3+(a&Qb)*R3+(n.uid&Qb)}var t_,r_,Qb,R3,A3,F3,E3,L3,s_,z3,G3,O3,Zb,V3,e_,Qi=M(()=>{Hc();t_=A(R(),1),r_=4294967296,Qb=4095,R3=4096,A3=1<<24,F3=65535,E3=2**40,L3=255,s_=2**48,z3=15,G3=s_*16,O3=8,Zb=new Map,V3=0;e_=[]});function Zi(s){if(o_.has(s))return;let{name:e,bits:t}=s;if(Ki(e,"SceneOutput"),e==="color")throw new Error("SceneOutput: 'color' is the scene colour's own output. Give the output another name.");for(let r in t){let i=t[r],o=i.outputs?.[e];if(!o)throw new Error(`SceneOutput '${e}': bit '${i.name}' for the ${r} pass doesn't declare it. Add \`${e}\` to the bit's \`outputs\`.`);if(r==="transparent"&&o!=="vec4<f32>"&&!s.format.includes("int"))throw new Error(`SceneOutput '${e}': bit '${i.name}' for the transparent pass writes it as ${o}. A blended surface blends what it writes, and WebGPU's blend reads the alpha, so write a float output as vec4<f32>, or give the output an integer format, which never blends.`)}o_.add(s)}function eo(s,e){if(s===e)return!0;if(s.name!==e.name||s.format!==e.format)return!1;let t=s.clearValue,r=e.clearValue;if(t!==r&&(!t||!r||t[0]!==r[0]||t[1]!==r[1]||t[2]!==r[2]||t[3]!==r[3]))return!1;for(let i=0;i<i_.length;i++){let o=i_[i];if(s.bits?.[o]?.name!==e.bits?.[o]?.name)return!1}return!0}var i_,o_,Kc=M(()=>{jc();i_=Object.keys({opaque:!0,transmission:!0,transparent:!0}),o_=new WeakSet});function Yc(s,e=[]){let t=[],r=(i,o)=>{Zi(i);let a=t.find(n=>n.name===i.name);if(!(a&&eo(a,i))){if(a)throw new Error(`${o} uses a scene output named '${i.name}', and another pass uses a different one with that name. Share one definition between them, or rename one.`);t.push(i)}};for(let i=0;i<s.length;i++){let o=s[i],a=o.enabled?o.requiredOutputs:void 0;if(a)for(let n=0;n<a.length;n++)r(a[n],o.constructor.name)}for(let i=0;i<e.length;i++)r(e[i],"createDefaultGraph3D's `sceneOutputs`");return t.sort((i,o)=>i.name<o.name?-1:i.name>o.name?1:0)}function Xc(s,e){let t=[];for(let r=0;r<s.length;r++){let i=s[r].bits?.[e];i&&t.push(i)}return t}function to(s,e,t){if(!e||t)return;let r=e.materialBits;for(let i=0;i<r.length;i++)s.push(r[i]);return e.outputLocations}var ro=M(()=>{Kc()});var q,Ge,le=M(()=>{hn();Jr();qc();fn();Qi();ro();q={NONE:0,SHADOW:1,OPAQUE:2,TRANSPARENT:4,BACKGROUND:8,TRANSMISSION:16,BLENDED_REFRACTION:32,MATERIAL_PASS_MASK:54},Ge=class{constructor(s){l(this,"name");l(this,"description");l(this,"bit",0);l(this,"pipe");l(this,"descriptor");l(this,"camera");l(this,"_updatesViewKey",!0);l(this,"attachedOutputs");l(this,"materialBits");l(this,"outputLocations");this.name=s.name,this.description=s.description,this.bit=pt.getOrAllocate(s.name,s.bit),this.descriptor=s.descriptor?Xi(s.descriptor):void 0,this.camera=s.camera??null,this.attachedOutputs=s.attachedOutputs??[],this.materialBits=Xc(this.attachedOutputs,this.name),this.outputLocations=this.attachedOutputs.length>0?["color",...this.attachedOutputs.map(e=>e.name)]:mt,this.pipe=s.renderer.renderPipes.view3d}_writeTarget(s){s.writeColor(s.targetColor);for(let e=0;e<this.attachedOutputs.length;e++)s.writeColor(s.getSceneOutput(this.attachedOutputs[e]));s.writeDepth(s.targetDepth)}setup(s){}prepare(s){}render(s){}onRenderableDirty(s,e,t){let r=this.bit,i=e.drawLists[r],o=s.material;t||!this._updatesViewKey?i.drawDirtyId++:(i.move(s),e._editsPending=!0);let a=o._passes[r],n=this.descriptor,c=a&&a.shaderDescriptor||n&&n.shaderDescriptor;if(c){let d=s._passCache[r];if(!d||d.isStaleFor(s)){let h=this.pipe.renderer.material3d.compileShader(c,s,e),p=a&&a.state||n&&n.state||o.state,f=a&&a.topology||n&&n.topology||o.topology||s.geometry.topology;d?(d.shader=h,d.mergedShader=null,d.state=p,d.topology=f,d.claimBuiltFrom(s)):(s._passCache[r]=new Qr(h,p,f)).claimBuiltFrom(s)}}let u=s._passCache[r];u&&(Wc(s,u,this.pipe.renderer.material3d.computeBatchKey(s,r)),this._updatesViewKey&&i.view.updateKey(s.uid,s._sortKey))}destroy(){}}});var ve,Jt=M(()=>{fe();Ne();ve=class a_{constructor(e,t=-1){l(this,"center");l(this,"radius",0);l(this,"type","sphere");this.center=e!==void 0?e:new z,this.radius=t}set(e,t){return this.center.copyFrom(e),this.radius=t,this}setFromBox(e){if(e.isEmpty())return this.makeEmpty();let{min:t,max:r}=e;this.center.set((t.x+r.x)*.5,(t.y+r.y)*.5,(t.z+r.z)*.5);let i=r.x-t.x,o=r.y-t.y,a=r.z-t.z;return this.radius=.5*Math.sqrt(i*i+o*o+a*a),this}copyFrom(e){return this.center.copyFrom(e.center),this.radius=e.radius,this}copyTo(e){return e.center.copyFrom(this.center),e.radius=this.radius,e}clone(){return new a_().copyFrom(this)}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}isEmpty(){return this.radius<0}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}distanceToPoint(e){return this.center.distanceTo(e)-this.radius}containsPoint(e){return this.center.distanceToSquared(e)<=this.radius*this.radius}intersectsBox(e){return e.intersectsSphere(this)}intersectsSphere(e){if(this.radius<0||e.radius<0)return!1;let t=this.radius+e.radius;return this.center.distanceToSquared(e.center)<=t*t}intersectsPlane(e){return this.radius<0?!1:Math.abs(e.distanceToPoint(this.center))<=this.radius}intersectsRay(e){return e.intersectsSphere(this)}applyMatrix4(e,t=this){return t!==this&&t.copyFrom(this),t.isEmpty()||(t.center.applyAffineMatrix4(e),t.radius=t.radius*e.getMaxScaleOnAxis()),t}getBounds(e){return e||(e=new oe),this.isEmpty()?e.makeEmpty():(e.min.set(this.center.x-this.radius,this.center.y-this.radius,this.center.z-this.radius),e.max.set(this.center.x+this.radius,this.center.y+this.radius,this.center.z+this.radius),e)}toString(){return`[@pixi/3d/math:Sphere center=(${this.center.x}, ${this.center.y}, ${this.center.z}) radius=${this.radius}]`}}});var Qt,mn=M(()=>{Qt=class{constructor(s){l(this,"items",[]);l(this,"_indexKey");this._indexKey=s}add(s){s[this._indexKey]=this.items.length,this.items.push(s)}remove(s){let e=s[this._indexKey];if(e>-1){let t=this.items.length-1,r=this.items[t];this.items[e]=r,r[this._indexKey]=e,this.items.length=t,s[this._indexKey]=-1}}clear(){for(let s=0;s<this.items.length;s++)this.items[s][this._indexKey]=-1;this.items.length=0}}});function gn(s){if(s)return ArrayBuffer.isView(s)?{data:s}:{data:s.buffer.data,format:s.format}}function bn(s,e,t,r,i=!1){let o=gn(s);if(!o)return;if(o.format)return{data:o.data,size:(0,Zt.getAttributeInfoFromFormat)(o.format).size,format:o.format};if(!r&&!(o.data instanceof Float32Array))throw new Error(`[Geometry3D] ${e} got ${o.data.constructor.name} data, which could be normalized or raw integers. Pass a Float32Array, or an Attribute whose format says which.`);let a=U3(o.data,t,r!=="int",i);return{data:a.data,size:a.size,format:$3(a.data,a.size,a.normalized)}}function _n(s){let e=s.constructor,t=s.length/3,r=new e(t*4);for(let i=0;i<t;i++){let o=i*3,a=i*4;r[a]=s[o],r[a+1]=s[o+1],r[a+2]=s[o+2]}return r}function U3(s,e,t,r){if(r&&s instanceof Float32Array){let i=s.length/e,o=e===3?4:e,a=new Int16Array(i*o);for(let n=0;n<i;n++){let c=n*e,u=n*o;for(let d=0;d<e;d++){let h=s[c+d];a[u+d]=(h<-1?-1:h>1?1:h)*32767}}return{data:a,size:o,normalized:!0}}return e===3&&!(s instanceof Float32Array)?{data:_n(s),size:4,normalized:t}:{data:s,size:e,normalized:t}}function Jc(s){let e=1/0,t=1/0,r=1/0,i=-1/0,o=-1/0,a=-1/0;for(let n=0;n<s.length;n+=3){let c=s[n],u=s[n+1],d=s[n+2];c<e&&(e=c),u<t&&(t=u),d<r&&(r=d),c>i&&(i=c),u>o&&(o=u),d>a&&(a=d)}return new oe(new z(e,t,r),new z(i,o,a))}function $3(s,e,t){if(s instanceof Float32Array)return e===1?"float32":e===2?"float32x2":e===3?"float32x3":"float32x4";let r=e===3?"x4":`x${e}`;if(t){if(s instanceof Int8Array)return`snorm8${r}`;if(s instanceof Uint8Array)return`unorm8${r}`;if(s instanceof Int16Array)return`snorm16${r}`;if(s instanceof Uint16Array)return`unorm16${r}`}else{if(s instanceof Int8Array)return`sint8${r}`;if(s instanceof Uint8Array)return`uint8${r}`;if(s instanceof Int16Array)return`sint16${r}`;if(s instanceof Uint16Array)return`uint16${r}`;if(s instanceof Int32Array)return`sint32${r}`;if(s instanceof Uint32Array)return`uint32${r}`}return"float32x4"}function Qc(s,e){let t=[],r=(p,f,m,g,_)=>{let x=bn(p,f,m,g,_);x&&t.push({data:x.data,attribute:f,size:x.size,bytesPerElement:x.data.BYTES_PER_ELEMENT,format:x.format})};r(s.positions,"aPosition",3),r(s.uvs,"aUV",2),r(s.normals,"aNormal",3,"norm",s.quantizeNormals??!0),r(s.tangents,"aTangent",4,"norm",s.quantizeTangents??!0),r(s.joints,"aJoints",4,"int"),r(s.weights,"aWeights",4,"norm"),r(s.colors,"aColor",4,"norm"),r(s.colors1,"aColor1",4,"norm");let i=0,o=[];for(let p=0;p<t.length;p++){let f=t[p];i=Vs(i),o.push(i),i+=f.size*f.bytesPerElement}i=Vs(i);let a;for(let p=0;p<t.length;p++)if(t[p].attribute==="aPosition"){a=t[p];break}let n=a.data.length/a.size,c=i*n,u=new ArrayBuffer(c),d={},h=new Zt.Buffer({data:new Uint8Array(u),label:"interleaved-mesh-buffer",shrinkToFit:e,usage:Zt.BufferUsage.VERTEX|Zt.BufferUsage.COPY_DST});for(let p=0;p<t.length;p++){let f=t[p],{data:m,attribute:g,size:_,bytesPerElement:x}=f,y=o[p],b=m.constructor,w=new b(u),v=i/x,S=y/x;if(_===2)for(let T=0;T<n;T++){let B=T*v+S,C=T*2;w[B]=m[C],w[B+1]=m[C+1]}else if(_===3)for(let T=0;T<n;T++){let B=T*v+S,C=T*3;w[B]=m[C],w[B+1]=m[C+1],w[B+2]=m[C+2]}else if(_===4)for(let T=0;T<n;T++){let B=T*v+S,C=T*4;w[B]=m[C],w[B+1]=m[C+1],w[B+2]=m[C+2],w[B+3]=m[C+3]}else for(let T=0;T<n;T++){let B=T*v+S,C=T*_;for(let D=0;D<_;D++)w[B+D]=m[C+D]}d[g]={buffer:h,format:f.format,stride:i,offset:y}}return d}function xn(s){for(let e in s){let t=s[e];if(t.instance)continue;let r=t.stride;if(r)return t.buffer.data.byteLength/r}return 0}function Zc(s,e,t){if(!s){let r=xn(e);if(r===0)return;s=r>65536?new Uint32Array(r):new Uint16Array(r);for(let i=0;i<r;i++)s[i]=i}return s instanceof Uint16Array&&s.byteLength%4!==0&&(s=new Uint32Array(s)),new Zt.Buffer({data:s,label:"index-mesh-buffer",shrinkToFit:t,usage:Zt.BufferUsage.INDEX|Zt.BufferUsage.COPY_DST})}function Vs(s){return s+3&-4}var Zt,yn=M(()=>{fe();Ne();Zt=A(R(),1)});function wn(s){let e=2166136261,t=2654435769;for(let o=0;o<s.length;o++){let a=s[o].source.uid;e=Math.imul(e^a,16777619),t=Math.imul(t+a,2246822507),t^=t>>>13}let r=(t>>>11)*4294967296+(e>>>0),i=c_.get(r);return i===void 0&&(i=j3++,c_.set(r,i)),i}var c_,j3,em=M(()=>{c_=new Map,j3=0});function el(s){let e=Object.keys(s).map((n,c)=>{let u=l_.WGSL_ALIGN_SIZE_DATA[s[n]];return{name:n,align:u?.align??0,size:u?.size??0,index:c}});e.sort((n,c)=>c.align-n.align||c.size-n.size||n.index-c.index);let t=e.filter(n=>n.align>=8),r=e.filter(n=>n.align>0&&n.align<8),i=e.filter(n=>n.align===0),o={},a=0;for(let n of t)if(o[n.name]=s[n.name],n.align===16&&n.size===12&&a<r.length){let c=r[a++];o[c.name]=s[c.name]}for(let n=a;n<r.length;n++)o[r[n].name]=s[r[n].name];for(let n of i)o[n.name]=s[n.name];return o}var l_,tm=M(()=>{l_=A(R(),1)});function bt(s){return typeof s=="string"?s:s.type}function tl(s){return typeof s=="string"?"both":s.visibility??"both"}function q3(s){return typeof s=="object"&&typeof s.type!="string"}function*Ye(s,e){for(let[t,r]of Object.entries(s))if(q3(r))for(let[i,o]of Object.entries(r))yield{name:i,spec:o,uniformGroup:t};else yield{name:t,spec:r,uniformGroup:e}}function Br(s){return s.charAt(0).toUpperCase()+s.slice(1)}function tr(s){return/^storage<.*>$/.test(s)}function rl(s){let e=s.match(/^storage<(\w+(?:<\w+>)?)>$/);return e?e[1]:null}function rr(s){return/^uniform<.*>$/.test(s)}function io(s){let e=s.match(/^uniform<(\w+)>$/);return e?e[1]:null}var Zr,es=M(()=>{Zr=new Set(Object.keys({"texture_2d<f32>":!0,"texture_2d<u32>":!0,"texture_2d<i32>":!0,"texture_2d_array<f32>":!0,"texture_3d<f32>":!0,"texture_cube<f32>":!0,"texture_cube_array<f32>":!0,texture_depth_2d:!0,texture_depth_2d_array:!0,texture_depth_cube:!0,texture_depth_cube_array:!0,sampler:!0,sampler_comparison:!0}))});function sr(s){let e={};for(let t of s){let r=t.bindings?.material;if(r)for(let{name:i,spec:o}of Ye(r,"material")){let a=bt(o);if(Zr.has(a)||tr(a)||rr(a))continue;if(!H3.has(a))throw new Error(`[mergeMaterialStruct] Material field "${i}" in bit "${t.name}" is "${a}". Material fields must be f32, u32, i32, a vec2, vec3 or vec4 of f32, or mat2x2<f32>.`);let n=e[i];n===void 0?e[i]=a:n!==a&&(0,u_.warn)(`[mergeMaterialStruct] Material field "${i}" redefined by bit "${t.name}" with a different type: "${n}" \u2192 "${a}". Keeping original.`)}}return el(e)}function oo(s){return JSON.stringify(s)}var u_,H3,ao=M(()=>{tm();es();u_=A(R(),1),H3=new Set(["f32","vec2<f32>","vec3<f32>","vec4<f32>","mat2x2<f32>","u32","i32"])});var me,Ft,ir,Ue,_t,ts,W3,rs,ke=M(()=>{me=A(R(),1),Ft=new me.Texture({source:new me.BufferImageSource({resource:new Uint8Array([128,128,255,255]),width:1,height:1,alphaMode:"premultiply-alpha-on-upload",label:"NORMAL"}),label:"NORMAL"}),ir=new Set([me.Texture.WHITE,me.Texture.EMPTY,Ft]),Ue=me.CubeTexture.from({faces:{left:me.Texture.EMPTY,right:me.Texture.EMPTY,top:me.Texture.EMPTY,bottom:me.Texture.EMPTY,front:me.Texture.EMPTY,back:me.Texture.EMPTY},label:"pixijs-3d-empty-skybox"}),_t=new me.Texture({source:new me.BufferImageSource({resource:new Uint32Array(4),width:1,height:1,format:"rgba32uint",scaleMode:"nearest",alphaMode:"no-premultiply-alpha",label:"UINT_EMPTY"}),label:"UINT_EMPTY"}),ts=new me.Texture({source:new me.TextureSource({width:1,height:1,format:"depth32float",scaleMode:"nearest",viewDimension:"2d-array",autoGenerateMipmaps:!1,arrayLayerCount:4,compare:"less",label:"DEPTH_EMPTY"}),label:"DEPTH_EMPTY"}),W3=new me.Texture({source:new me.TextureSource({width:1,height:1,format:"depth24plus-stencil8",scaleMode:"nearest",viewDimension:"2d",autoGenerateMipmaps:!1,label:"DEPTH_2D_EMPTY"}),label:"DEPTH_2D_EMPTY"}),rs=new me.TextureView(W3.source,{aspect:"depth-only"})});function ue(s,...e){rm.has(s)||(rm.add(s),(0,sl.warn)(...e))}var sl,rm,or=M(()=>{sl=A(R(),1),rm=new Set;sl.GlobalResourceRegistry.register({clear:()=>rm.clear()})});function et(s){return s<=il||s%il===0?s:s+il-s%il}function Pr(s){let e=s/4,t=Math.min(e,Ns);return{width:t,height:Math.ceil(e/t)}}function Us(s){let{width:e,height:t}=Pr(s.length);return new d_.BufferImageSource({resource:new Uint32Array(s.buffer),width:e,height:t,format:"rgba32uint",scaleMode:"nearest",alphaMode:"no-premultiply-alpha"})}function Sn(s,e,t){t-e>=4096&&(e&=-4096,t=t+sm&-4096),s.update(e,t)}function xt(s,e,t){Sn(s,Math.floor(e/4),Math.ceil(t/4))}function Oe(s){return`ivec2((${s}) & ${sm}, (${s}) >> ${p_})`}function ol(s){return`vec2<i32>((${s}) & ${sm}, (${s}) >> ${p_})`}var d_,Ns,h_,il,sm,p_,tt=M(()=>{d_=A(R(),1),Ns=4096,h_=4,il=Ns*4,sm=4095,p_=Math.log2(Ns)});function ss(s){let e=[],t=0;for(var r in s){let i=s[r],o=f_.WGSL_ALIGN_SIZE_DATA[i];o&&(t=Math.ceil(t/o.align)*o.align,e.push({name:r,type:i,offset:t,size:o.size,components:o.size/4}),t+=o.size)}return{elements:e,size:t}}var f_,Cn=M(()=>{f_=A(R(),1)});function Tn(s,e){let t=m_.get(e);if(t)return t;let r=ss(s),i=Math.max(1,Math.ceil(r.size/g_))*g_;class o{constructor(u){l(this,"_f32");l(this,"_u32");l(this,"_material");l(this,"_views",Object.create(null));this._material=u;let d=new ArrayBuffer(i);this._f32=new Float32Array(d),this._u32=new Uint32Array(d)}}let a=o.prototype;for(let c of r.elements){let u=c.offset/4,{components:d}=c;if(d===1){let h=c.type==="u32"||c.type==="i32";Object.defineProperty(a,c.name,{enumerable:!0,get(){return(h?this._u32:this._f32)[u]},set(p){let f=h?this._u32:this._f32;f[u]!==(h?p:Math.fround(p))&&(f[u]=p,this._material.update())}})}else{let h=u+d,p=c.name;Object.defineProperty(a,p,{enumerable:!0,get(){var f;return(f=this._views)[p]??(f[p]=this._f32.subarray(u,h))},set(f){var m;((m=this._views)[p]??(m[p]=this._f32.subarray(u,h))).set(f),this._material.update()}})}}let n=o;return m_.set(e,n),n}var m_,g_,im=M(()=>{Cn();m_=new Map,g_=16});function al(s){let e=s.join(`
`),t=b_.get(e);if(t)return t;class r{constructor(o){l(this,"_material");this._material=o,Object.seal(this)}}return s.forEach((i,o)=>{Object.defineProperty(r.prototype,i,{get(){return this._material._textures[o]},set(a){this._material._setTextureSlot(o,a)},enumerable:!0,configurable:!1})}),t=r,b_.set(e,t),t}var b_,om=M(()=>{b_=new Map});function nl(s){let e=s,t=e.resources,r=s._resourceKeys;for(let i=0;i<r.length;i++){let o=r[i],a=t[o];if(!a)continue;if(a.destroyed){t[o]=null,e._rekey(o,-1);continue}let n=a._resourceId;e._keyedIds[o]!==n&&e._rekey(o,n)}}var am=M(()=>{});function no(s){return{structSnapshot:oo(sr(s)),textureNames:Et(s)}}function co(s,e){let t=s.structSnapshot;if(t!==e._materialStructSnapshot)throw new Error(`[validateMaterialStruct] Compiled Material struct does not match the material's construction-time layout.
  compiled:     ${t}
  construction: ${e._materialStructSnapshot}
Material-group struct fields may only come from construction-pinned bits \u2014 a per-mesh/per-view bit is declaring \`bindings.material\` fields, or a custom getPrimaryDescriptor diverges from its constructor.`)}function Et(s){let e=[];for(let t of s)if(t.textures)for(let r of t.textures)e.push(r);return e}function lo(s,e){let t=s.textureNames;for(let r=0;r<t.length;r++)if(e._slotByName[t[r]]!==r)throw new Error(`[validateMaterialTextureSlots] Shader texture slots do not match the material's derived layout. Shader order: [${t.join(", ")}]; material slots: ${JSON.stringify(e._slotByName)}. Every texture-bearing bit must be part of the material's texture derivation.`);if(t.length!==e._textures.length)throw new Error(`[validateMaterialTextureSlots] Material allocates ${e._textures.length} texture slot(s) but the shader declares ${t.length} ([${t.join(", ")}]). Slots and bit declarations must derive together.`)}var uo=M(()=>{ao()});function $s(){let s=new Re.State;return s.depthTest=!0,s.blend=!1,s.culling=!0,s}function x_(s){if(s.rotate!==0)return!1;if(s.noFrame)return!0;let e=s.frame;return e.x===0&&e.y===0&&e.width===s.source.width&&e.height===s.source.height}function is(s){return Math.pow(s,2.2)}function zt(s){return Math.pow(s,1/2.2)}function Se(s,e,t,r=1){s[e]=is(t.red)*r,s[e+1]=is(t.green)*r,s[e+2]=is(t.blue)*r}function ho(s,e,t,r){s[e]+=is(t.red)*r,s[e+1]+=is(t.green)*r,s[e+2]+=is(t.blue)*r}function y_(s){return typeof s=="object"&&s!==null&&Object.getPrototypeOf(s)===Object.prototype}var Re,K3,__,Y3,X3,Lt,Le,Ce=M(()=>{Wr();hn();Yt();qc();Hc();le();mn();em();ao();ke();or();im();om();am();uo();Re=A(R(),1);K3=0,__=new Float32Array([1,0,0,1]),Y3="unknown";X3=new Set(["baseColor","displayBaseColor","alphaCutoff","uvTransformRow0","uvOffset"]),Le=(Lt=class{constructor(e={}){l(this,"uid",K3++);l(this,"state");l(this,"destroyed",!1);l(this,"topology");l(this,"_textures",[]);l(this,"_captureTick",-1);l(this,"_slotByName",Object.create(null));l(this,"_bindGroup",null);l(this,"_mergedBindGroup",null);l(this,"_textureSetId",0);l(this,"_baseColorLinear",new Float32Array([1,1,1]));l(this,"_baseColorTint",16777215);l(this,"_alpha",1);l(this,"_alphaCutoff",.5);l(this,"_alphaMode","opaque");l(this,"_passBit",q.OPAQUE);l(this,"_meshes",new Qt("_materialMeshIndex"));l(this,"_materialIndex",-1);l(this,"_lastTextureDirtyId",-1);l(this,"_uniformResource",null);l(this,"_descriptorDirtyId",0);l(this,"doubleSided");l(this,"_skipsToneCurve",!1);l(this,"colorSpace","linear");l(this,"fog");l(this,"flatShading");l(this,"vertexColors",!1);l(this,"lit",!0);l(this,"label");l(this,"_uvTransformRow0");l(this,"_uvOffset");l(this,"_uvTransformExplicit");l(this,"_uvTransform");l(this,"_initialUvTransform");l(this,"_materialStructSnapshot","{}");l(this,"data");l(this,"textures");l(this,"_uploadQueue",null);l(this,"_storeQueued",!1);l(this,"_variantDirty",!0);l(this,"_passes",{});l(this,"extraBits");l(this,"_descriptorOptions");l(this,"_descriptor");if(e.baseColor!==void 0&&(this.baseColor=e.baseColor),this._alpha=e.alpha??1,this._alphaCutoff=e.alphaCutoff??.5,this.state=$s(),this.alphaMode=e.alphaMode??"opaque",this.doubleSided=e.doubleSided??!1,this.state.culling=!this.doubleSided,this.flatShading=e.flatShading??!1,this.fog=e.fog??!0,this.label=e.label,this.vertexColors=e.vertexColors??!1,this.extraBits=e.extraBits??[],this._uvTransformExplicit=!!e.uvTransform,this._initialUvTransform=e.uvTransform,e.descriptor){let t=this._descriptorOptions=e.descriptor,r=this.extraBits;this._descriptor=new De(r.length===0?t:{...t,bitsGpu:[...t.bitsGpu??[],...r],bitsGl:[...t.bitsGl??[],...r]}),this._deriveLayoutFromBits(this._descriptor.bitsGpu,{baseColor:e.baseColorTexture,...e.textures});let i=Et(this._descriptor.bitsGl).join("|"),o=Et(this._descriptor.bitsGpu).join("|");if(i!==o)throw new Error(`[BaseMaterial3D] descriptor.bitsGl declares textures [${i}] but bitsGpu declares [${o}]. Both backends bind from the same derived slots, so the sequences must match.`)}if(e.passes)for(let t in e.passes){let r=e.passes[t];if(!r)continue;let i=pt.getOrAllocate(t);r!==!0&&(this._passes[i]=Xi(r)),this._passBit|=i}this.topology=e.topology,this.data??(this.data=new(Tn({},"{}"))(this))}static get EMPTY(){return Lt._empty??(Lt._empty=(()=>{let e=new Lt;return e.destroy=Re.NOOP,e})())}update(){this._uploadQueue?.enqueueDirty(this)}_getBindGroup(){let e=this._bindGroup,t=this._textures;if(e||(e=this._bindGroup=new Re.BindGroup,this._refreshTextureBindingsOf(e)),this._materialStructSnapshot!=="{}"){let r=this._uploadQueue;if(!r)throw new Error("[BaseMaterial3D] _getBindGroup on a material no store has registered; a mesh drawing it registers it first");let i=t.length*2,o=r.uniformResource(this);e.getResource(i)!==o&&e.setResourceUnwatched(o,i)}return e}_getMergedBindGroup(){let e=this._mergedBindGroup;return e||(e=this._mergedBindGroup=new Re.BindGroup,this._refreshTextureBindingsOf(e)),e}_deriveLayoutFromBits(e,t={}){let r=this._textures;r.length=0,this._slotByName=Object.create(null);let i=sr(e);this._materialStructSnapshot=oo(i),this.data=new(Tn(i,this._materialStructSnapshot))(this);let o=this.data.baseColor;o&&(o.set(this._baseColorLinear),o[3]=this._alpha);let a=this.data.displayBaseColor;if(a){for(let c=0;c<3;c++)a[c]=zt(this._baseColorLinear[c]);a[3]=this._alpha}typeof this.data.alphaCutoff=="number"&&(this.data.alphaCutoff=this._alphaCutoff),this.data.uvTransformRow0!==void 0&&(this._uvTransformRow0=this.data.uvTransformRow0,this._uvOffset=this.data.uvOffset,this._uvTransformRow0.set(__),this._initialUvTransform&&(this.uvTransform=this._initialUvTransform,this._initialUvTransform=void 0));let n=[];for(let c of e)if(c.textures)for(let u of c.textures){if(this._slotByName[u]!==void 0)throw new Error(`[BaseMaterial3D] Duplicate texture '${u}' \u2014 bit "${c.name}" redeclares a name another bit in this material already claimed.`);this._slotByName[u]=r.length,r.push(t[u]??Re.Texture.WHITE),n.push(u)}this.textures=new(al(n))(this),this._textureSetId=wn(r),this._deriveUvFrame()}_setTextureSlot(e,t){let r=this._textures[e];r!==t&&(this._textures[e]=t,r?.source!==t.source&&(this._textureSetId=wn(this._textures),this._releaseBindGroup(),this._markDescriptorDirty()),e===this._slotByName.baseColor?this._deriveUvFrame():this._uvTransformRow0&&!x_(t)&&!this._frameMatchesTransform(t)&&ue("pixijs-3d-uv-frame-secondary","[@pixi/3d] A framed texture landed in a non-baseColor slot but the material UV transform (derived from the baseColor slot, or set explicitly) doesn't match its frame. The shared transform cannot serve per-slot frames \u2014 pack secondary maps to match the baseColor frame."))}getPrimaryDescriptor(e){return this._descriptor}enablePass(e){let t=this._passBit;this._passBit|=pt.getOrAllocate(e),this._passBit!==t&&this._markDescriptorDirty()}disablePass(e){let t=pt.get(e);if(t===void 0||(this._passBit&t)===0)return;this._passBit&=~t;let r=this._meshes.items;for(let i=0;i<r.length;i++)r[i]._queueMeshUpdate()}_markDescriptorDirty(){this._descriptorDirtyId++;let e=this._meshes.items;for(let t=0;t<e.length;t++)e[t]._markBatchDirty()}_invalidateDescriptor(){this._variantDirty=!0,this._markDescriptorDirty()}get alphaMode(){return this._alphaMode}set alphaMode(e){if(this._alphaMode===e)return;this._alphaMode=e;let t=e==="blend";this.state.blend=t,this.state.depthMask=!t;let r=q.OPAQUE|q.TRANSPARENT;this._passBit=this._passBit&~r|(t?q.TRANSPARENT:q.OPAQUE),this.update(),this._invalidateDescriptor()}get baseColor(){return this._baseColorTint}set baseColor(e){let t=Re.Color.shared.setValue(e);this._baseColorTint=t.toNumber(),Se(this._baseColorLinear,0,t);let r=this.data?.baseColor;if(r){r.set(this._baseColorLinear);let i=this.data.displayBaseColor;i&&t.toRgbArray(i),this.update()}}get alpha(){return this._alpha}set alpha(e){if(this._alpha===e)return;this._alpha=e;let t=this.data?.baseColor;if(t){t[3]=e;let r=this.data.displayBaseColor;r&&(r[3]=e),this.update()}}get alphaCutoff(){return this._alphaCutoff}set alphaCutoff(e){this._alphaCutoff!==e&&(this._alphaCutoff=e,typeof this.data?.alphaCutoff=="number"&&(this.data.alphaCutoff=e))}get uvTransform(){return this._uvTransform}set uvTransform(e){if(!this._uvTransformRow0){e&&(0,Re.warn)("BaseMaterial3D: uvTransform is inert \u2014 this material's descriptor bits declare no uvTransform fields (include uvTransformBit to enable it).");return}if(!e){this._uvTransformExplicit=!1,this._uvTransform=void 0,this._uvTransformRow0.set(__),this._uvOffset.fill(0),this.update(),this._deriveUvFrame();return}this._uvTransformExplicit=!0,this._uvTransform??(this._uvTransform=new Re.Matrix),this._uvTransform.copyFrom(e),this._uvTransformRow0[0]=e.a,this._uvTransformRow0[1]=e.b,this._uvTransformRow0[2]=e.c,this._uvTransformRow0[3]=e.d,this._uvOffset[0]=e.tx,this._uvOffset[1]=e.ty,this.update()}_deriveUvFrame(){let e=this._uvTransformRow0,t=this._uvOffset;if(!e||!t)return;let r=this._slotByName.baseColor,i=r===void 0?void 0:this._textures[r],o=i!==void 0&&!x_(i);if(this._uvTransformExplicit){o&&ue("pixijs-3d-uv-frame-explicit","[@pixi/3d] A framed baseColor texture was assigned but the material has an explicit uvTransform, which wins \u2014 the frame is not applied. Clear material.uvTransform to derive from the texture frame.");return}let a=1,n=0,c=0,u=1,d=0,h=0;if(o){i.trim&&ue("pixijs-3d-uv-frame-trimmed","[@pixi/3d] The baseColor texture is trimmed. Trims describe where a sprite quad shrank and cannot map onto arbitrary mesh UVs \u2014 the trim is ignored; only the frame applies. Pack 3D textures without trimming.");let p=i.uvs;a=Math.fround(p.x1-p.x0),n=Math.fround(p.x3-p.x0),c=Math.fround(p.y1-p.y0),u=Math.fround(p.y3-p.y0),d=Math.fround(p.x0),h=Math.fround(p.y0)}e[0]===a&&e[1]===n&&e[2]===c&&e[3]===u&&t[0]===d&&t[1]===h||(e[0]=a,e[1]=n,e[2]=c,e[3]=u,t[0]=d,t[1]=h,this.update())}_frameMatchesTransform(e){let t=this._uvTransformRow0,r=this._uvOffset,i=e.uvs;return t[0]===Math.fround(i.x1-i.x0)&&t[1]===Math.fround(i.x3-i.x0)&&t[2]===Math.fround(i.y1-i.y0)&&t[3]===Math.fround(i.y3-i.y0)&&r[0]===Math.fround(i.x0)&&r[1]===Math.fround(i.y0)}clone(e){let t=this._toOptions(),r=(0,Re.definedProps)(e??{});for(let[f,m]of Object.entries(r)){let g=t[f];t[f]=f!=="descriptor"&&y_(m)&&y_(g)?{...g,...(0,Re.definedProps)(m)}:m}let i=this.extraBits,o=r.extraBits?.filter(f=>!i.some(m=>m.name===f.name))??[];t.extraBits=[...i,...o];let a=new this.constructor(t),n=a.data;if(this._toOptions===Lt.prototype._toOptions){for(let m of Object.keys(Object.getPrototypeOf(this.data)))!X3.has(m)&&m in n&&(n[m]=this.data[m]);let f=r.textures??{};for(let m in this._slotByName){let g=a._slotByName[m],_=m==="baseColor"?r.baseColorTexture??f.baseColor:f[m];g!==void 0&&_===void 0&&a._setTextureSlot(g,this._textures[this._slotByName[m]])}}else for(let f of i)for(let m in f.bindings?.material)n[m]=this.data[m];let c=a.state,{blend:u,depthMask:d,culling:h,blendMode:p}=c;return Ji(c,this.state),"alphaMode"in r&&(c.blend=u,c.depthMask=d),"doubleSided"in r&&(c.culling=h),"blendMode"in r&&(c.blendMode=p),a.colorSpace=this.colorSpace,a.lit=this.lit,a}_toOptions(){let e={};for(let r=this._passBit&~q.MATERIAL_PASS_MASK;r;r&=r-1){let i=r&-r,o=pt.nameOf(i);o&&(e[o]=this._passes[i]??!0)}let t={};for(let r of Et(this.extraBits))t[r]=this._textures[this._slotByName[r]];return{label:this.label,descriptor:this._descriptorOptions,baseColor:this.baseColor,alpha:this.alpha,baseColorTexture:this._textures[this._slotByName.baseColor],textures:t,alphaMode:this.alphaMode,alphaCutoff:this.alphaCutoff,doubleSided:this.doubleSided,flatShading:this.flatShading,fog:this.fog,vertexColors:this.vertexColors,topology:this.topology,passes:e,uvTransform:this._uvTransformExplicit?this.uvTransform:void 0}}unload(){if(this.destroyed)return;this._releaseBindGroup(),this._markDescriptorDirty();let e=new Set;for(let t of this._textures){if(!t||ir.has(t))continue;let r=t.source;!r||e.has(r)||(e.add(r),r.uploadMethodId!==Y3&&r.unload())}}destroy(e){if(!this.destroyed){if(this.destroyed=!0,this._releaseBindGroup(),Ie(e,"texture")){let t=Ie(e,"textureSource")?new Set:void 0;for(let r of this._textures)if(!(!r||ir.has(r)))if(t){let i=r.source;r.destroy(!1),i&&!t.has(i)&&(t.add(i),i.destroy())}else r.destroy(!1)}this._uploadQueue?.remove(this),this._uploadQueue=null,this._storeQueued=!1,this._meshes.clear(),this._uniformResource?.destroy(!1),this._uniformResource=null,this.data=null,this.textures=null,this._textures=null,this._slotByName=null,this._descriptor=void 0,this._passes=null,this._uvTransformRow0=void 0,this._uvOffset=void 0,this._descriptorOptions=null}}_refreshTextureBindings(){this._bindGroup&&this._refreshTextureBindingsOf(this._bindGroup),this._mergedBindGroup&&this._refreshTextureBindingsOf(this._mergedBindGroup)}_refreshTextureBindingsOf(e){let t=this._textures;for(let r=0;r<t.length;r++){let i=t[r].source;e.setResourceUnwatched(i,r*2),i.style&&e.setResourceUnwatched(i.style,r*2+1)}nl(e)}_releaseBindGroup(){this._bindGroup=null,this._mergedBindGroup=null}},l(Lt,"_empty",null),Lt)});var I_={};Rc(I_,{MeshoptDecoder:()=>r2});var r2,k_=M(()=>{r2=(function(){var s="b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuixkbeeeddddillviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WboY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbrl79IV9Rbwq;X8:kdbk:kYi5ud9:du8Jjjjjbcjq9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaicefhxcj;abad9Uc;WFbGcjdadca0EhmaialfgPar9Rgoadfhsavaoadz:jjjjbgzceVhHcbhOdndninaeaO9nmeaPax9RaD6mdamaeaO9RaOamfgoae6EgAcsfglc9WGhCaAcethXaxaDfhiaOaeaoaeao6E9RhQalcl4cifcd4hLazcjdfaAfhKcbhYabaOad2fg8AhEaHh3incbh5dnawTmbaxaYcd4fRbbh5kcbh8Eazcjdfhqinaih8Fdndndndna5a8Ecet4ciGgoc9:fPdebdkaPa8F9RaA6mrazcjdfa8EaA2fa8FaAz:jjjjb8Aa8FaAfhixdkazcjdfa8EaA2fcbaAz:kjjjb8Aa8FhixekaPa8F9RaL6mva8FaLfhidnaCTmbaPai9RcK6mbaocdtc:q:G:cjbfcj:G:cjbawEhaczhrcbhlinargoc9Wfghaqfhrdndndndndndnaaa8Fahco4fRbbalcoG4ciGcdtfydbPDbedvivvvlvkar9cb83bwar9cb83bbxlkarcbaiRbdai8Xbb9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbaqaofgrcGfcbaicdfa8J9c8N1:NfghRbbag9cjjjjjw:dg8J9qE86bbarcVfcbaha8J9c8M1:NfghRbbag9cjjjjjl:dg8J9qE86bbarc7fcbaha8J9c8L1:NfghRbbag9cjjjjjd:dg8J9qE86bbarctfcbaha8J9c8K1:NfghRbbag9cjjjjje:dg8J9qE86bbarc91fcbaha8J9c8J1:NfghRbbag9cjjjj;ab:dg8J9qE86bbarc4fcbaha8J9cg1:NfghRbbag9cjjjja:dg8J9qE86bbarc93fcbaha8J9ch1:NfghRbbag9cjjjjz:dgg9qE86bbarc94fcbahag9ca1:NfghRbbai8Xbe9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbarc95fcbaha8J9c8N1:NfgiRbbag9cjjjjjw:dg8J9qE86bbarc96fcbaia8J9c8M1:NfgiRbbag9cjjjjjl:dg8J9qE86bbarc97fcbaia8J9c8L1:NfgiRbbag9cjjjjjd:dg8J9qE86bbarc98fcbaia8J9c8K1:NfgiRbbag9cjjjjje:dg8J9qE86bbarc99fcbaia8J9c8J1:NfgiRbbag9cjjjj;ab:dg8J9qE86bbarc9:fcbaia8J9cg1:NfgiRbbag9cjjjja:dg8J9qE86bbarcufcbaia8J9ch1:NfgiRbbag9cjjjjz:dgg9qE86bbaiag9ca1:NfhixikaraiRblaiRbbghco4g8Ka8KciSg8KE86bbaqaofgrcGfaiclfa8Kfg8KRbbahcl4ciGg8La8LciSg8LE86bbarcVfa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc7fa8Ka8Lfg8KRbbahciGghahciSghE86bbarctfa8Kahfg8KRbbaiRbeghco4g8La8LciSg8LE86bbarc91fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc4fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc93fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc94fa8Kahfg8KRbbaiRbdghco4g8La8LciSg8LE86bbarc95fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc96fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc97fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc98fa8KahfghRbbaiRbigico4g8Ka8KciSg8KE86bbarc99faha8KfghRbbaicl4ciGg8Ka8KciSg8KE86bbarc9:faha8KfghRbbaicd4ciGg8Ka8KciSg8KE86bbarcufaha8KfgrRbbaiciGgiaiciSgiE86bbaraifhixdkaraiRbwaiRbbghcl4g8Ka8KcsSg8KE86bbaqaofgrcGfaicwfa8Kfg8KRbbahcsGghahcsSghE86bbarcVfa8KahfghRbbaiRbeg8Kcl4g8La8LcsSg8LE86bbarc7faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarctfaha8KfghRbbaiRbdg8Kcl4g8La8LcsSg8LE86bbarc91faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc4faha8KfghRbbaiRbig8Kcl4g8La8LcsSg8LE86bbarc93faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc94faha8KfghRbbaiRblg8Kcl4g8La8LcsSg8LE86bbarc95faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc96faha8KfghRbbaiRbvg8Kcl4g8La8LcsSg8LE86bbarc97faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc98faha8KfghRbbaiRbog8Kcl4g8La8LcsSg8LE86bbarc99faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc9:faha8KfghRbbaiRbrgicl4g8Ka8KcsSg8KE86bbarcufaha8KfgrRbbaicsGgiaicsSgiE86bbaraifhixekarai8Pbw83bwarai8Pbb83bbaiczfhikdnaoaC9pmbalcdfhlaoczfhraPai9RcL0mekkaoaC6moaimexokaCmva8FTmvkaqaAfhqa8Ecefg8Ecl9hmbkdndndndnawTmbasaYcd4fRbbgociGPlbedrbkaATmdazaYfh8Fazcjdfhhcbh8EaEhaina8FRbbhraahocbhlinaoahalfRbbgqce4cbaqceG9R7arfgr86bbaoadfhoaAalcefgl9hmbkaacefhaa8Fcefh8FahaAfhha8Ecefg8Ecl9hmbxikkaATmeazaYfhaazcjdfhhcbhoceh8EaKh8FinaEaofhlaa8Vbbhrcbhoinala8FaofRbbcwtahaofRbbgqVc;:FiGce4cbaqceG9R7arfgr87bbaladfhlaQaocefgofmbka8FaXfh8FcdhoaacdfhaahaXfhha8EceGhlcbh8EalmbxdkkaATmbaocl4h8EazaYfRbbhqcwhoa3hlinalRbbaotaqVhqalcefhlaocwfgoca9hmbkcbhhaEh8FaKhainazcjdfahfRbbhrcwhoaahlinalRbbaotarVhralaAfhlaocwfgoca9hmbkara8E94aq7hqcbhoa8Fhlinalaqao486bbalcefhlaocwfgoca9hmbka8Fadfh8FaacefhaahcefghaA9hmbkkaEclfhEa3clfh3aYclfgYad6mbkaza8AaAcufad2fadz:jjjjb8AaAaOfhOaihxaimbkc9:hoxdkcbc99aPax9RakSEhoxekc9:hokavcjqf8Kjjjjbaok:bsesu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecjez:kjjjb8Aav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhDaicefgiarfhqdndnaeci9pmbaqhexekcmcsawceSEhkcbhxcbhmaqhecbhlcbhoindndnaiRbbgrc;Ve0mbavc;abfaoarcu7gPcl4fcsGcitfgwydlhsawydbhzdndnarcsGgwak9pmbavalaPfcsGcdtfydbaxawEhraxawTgHfhxxekdnaeaD9nmbc9:hoxokdndnawcsSmbcehHamawcetfcWfhrxekaecefhrae8SbbgwcFeGhPdndnawcu9mmbarhexekaecvfheaPcFbGhPcrhwdninar8SbbgHcFbGawtaPVhPaHcu9kmearcefhrawcrfgwc8J9hmbxdkkarcefhekcehHaPce4cbaPceG9R7amfhrkarhmkavc;abfaocitfgwarBdbawasBdlavalcdtfarBdbavc;abfaocefcsGcitfgwazBdbawarBdlaocdfhoaHalfhldnadcd9hmbabar87elabas87edabaz87ebabcofhbxdkabarBdwabasBdlabazBdbabcxfhbxekdnarcpe0mbavalaDarcsGfRbbgwcl4gP9RcsGcdtfydbaxcefgsaPEhravalaw9RcsGcdtfydbasaPTgzfgsawcsGgPEhwaPThPdndnadcd9hmbabaw87elabar87edabax87ebcohHxekabawBdwabarBdlabaxBdbcxhHkavalcdtfaxBdbavc;abfaocitfgOarBdbaOaxBdlavalcefglcsGcdtfarBdbavc;abfaocefcsGcitfgOawBdbaOarBdlavalazfglcsGcdtfawBdbavc;abfaocdfcsGcitfgraxBdbarawBdlaocifhoabaHfhbalaPfhlasaPfhxxekdnaeaD9nmbc9:hoxlkaxcbaeRbbgwEgHarc;:eSgrfhsawcsGhOdndnawcl4gAmbascefhzxekashzavalaA9RcsGcdtfydbhskdndnaOmbazcefhxxekazhxavalaw9RcsGcdtfydbhzkdndnarTmbaecefhrxekaecdfhrae8SbegPcFeGhwdnaPcu9kmbaecofhHawcFbGhwcrhedninar8SbbgPcFbGaetawVhwaPcu9kmearcefhraecrfgec8J9hmbkaHhrxekarcefhrkawce4cbawceG9R7amfgmhHkdndnaAcsSmbarhwxekarcefhwar8SbbgecFeGhPdnaecu9kmbarcvfhsaPcFbGhPcrhedninaw8SbbgrcFbGaetaPVhParcu9kmeawcefhwaecrfgec8J9hmbkashwxekawcefhwkaPce4cbaPceG9R7amfgmhskdndnaOcsSmbawhexekawcefheaw8SbbgrcFeGhPdnarcu9kmbawcvfhzaPcFbGhPcrhrdninae8SbbgwcFbGartaPVhPawcu9kmeaecefhearcrfgrc8J9hmbkazhexekaecefhekaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabaz87elabas87edabaH87ebcohrxekabazBdwabasBdlabaHBdbcxhrkavc;abfaocitfgwasBdbawaHBdlavalcdtfaHBdbavc;abfaocefcsGcitfgwazBdbawasBdlavalcefglcsGcdtfasBdbavc;abfaocdfcsGcitfgwaHBdbawazBdlavalaATaAcsSVfglcsGcdtfazBdbalaOTaOcsSVfhlaocifhoabarfhbkaocsGhoalcsGhlaicefgiaq6mbkkcbc99aeaDSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk:4ioiue99dud99dud99dnaeTmbcbhiabhlindndnal8Uebgv:YgoJ:ji:1Salcof8UebgrciVgw:Y:vgDNJbbbZJbbb:;avcu9kEMgq:lJbbb9p9DTmbaq:Ohkxekcjjjj94hkkalclf8Uebhvalcdf8UebhxalarcefciGcetfak87ebdndnax:YgqaDNJbbbZJbbb:;axcu9kEMgm:lJbbb9p9DTmbam:Ohxxekcjjjj94hxkabaiarciGgkfcd7cetfax87ebdndnav:YgmaDNJbbbZJbbb:;avcu9kEMgP:lJbbb9p9DTmbaP:Ohvxekcjjjj94hvkalarcufciGcetfav87ebdndnawaw2:ZgPaPMaoaoN:taqaqN:tamamN:tgoJbbbbaoJbbbb9GE:raDNJbbbZMgD:lJbbb9p9DTmbaD:Ohrxekcjjjj94hrkalakcetfar87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2gdTmbinababydbgecwtcw91:Yaece91cjjj98Gcjjj;8if::NUdbabclfhbadcufgdmbkkk:Tvirud99eudndnadcl9hmbaeTmeindndnabRbbgiabcefgl8Sbbgvabcdfgo8Sbbgrf9R:YJbbuJabcifgwRbbgdce4adVgDcd4aDVgDcl4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax86bbdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao86bbdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai86bbdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad86bbabclfhbaecufgembxdkkaeTmbindndnab8Vebgiabcdfgl8Uebgvabclfgo8Uebgrf9R:YJbFu9habcofgw8Vebgdce4adVgDcd4aDVgDcl4aDVgDcw4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax87ebdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao87ebdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai87ebdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad87ebabcwfhbaecufgembkkk9teiucbcbyd:K:G:cjbgeabcifc98GfgbBd:K:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkk83dbcj:Gdk8Kbbbbdbbblbbbwbbbbbbbebbbdbbblbbbwbbbbc:K:Gdkl8W:qbb",e="b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuixkbbebeeddddilve9Weeeviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WbwY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbDl79IV9Rbqq:I9Dklbzik94evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaeai86b:q:W:cjbaecitab8Piw83i:q:G:cjbaecefgecjd9hmbkk:SBlEud97dur978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaialfgxar9RhodnadTgmmbavaoad;8qbbkaicefhPcj;abad9Uc;WFbGcjdadca0EhsdndndnadTmbaoadfhzcbhHinaeaH9nmdaxaP9RaD6miabaHad2fgOavcjdfasaeaH9RaHasfae6EgAaAcsfgoc9WGgCSEhXaPaDfhQaocl4cifcd4hLavcj;cbfaCcetfhKavcj;cbfaCci2fhYavcj;cbfaCfh8AcbhEaoc;ab6h3incbh5dnawTmbaPaEcd4fRbbh5kcbh8Eavcj;cbfh8Findndndndna5a8Ecet4ciGgoc9:fPdebdkaxaQ9RaC6mwdnaCTmbavcj;cbfa8EaC2faQaC;8qbbkaQaAfhQxdkaCTmeavcj;cbfa8EaC2fcbaC;8kbxekaxaQ9RaL6moaoclVcbawEhraQaLfhocbhidna3mbaxao9Rc;Gb6mbcbhlina8FalfhidndndndndndnaQalco4fRbbgqciGarfPDbedibledibkaipxbbbbbbbbbbbbbbbbpklbxlkaiaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaiaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaiaopbbbpklbaoczfhoxekaiaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqcd4ciGarfPDbedibledibkaiczfpxbbbbbbbbbbbbbbbbpklbxlkaiczfaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaiczfaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaiczfaopbbbpklbaoczfhoxekaiczfaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqcl4ciGarfPDbedibledibkaicafpxbbbbbbbbbbbbbbbbpklbxlkaicafaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaicafaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaicafaopbbbpklbaoczfhoxekaicafaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqco4arfPDbedibledibkaic8Wfpxbbbbbbbbbbbbbbbbpklbxlkaic8Wfaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsaap5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbaiaoclffaqRb:q:W:cjbfhoxikaic8Wfaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsaap5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbaiaocwffaqRb:q:W:cjbfhoxdkaic8Wfaopbbbpklbaoczfhoxekaic8WfaopbbdaoRbbgicitpbi:q:G:cjbaiRb:q:W:cjbgipsaoRbegqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbaiaocdffaqRb:q:W:cjbfhokalc;abfhialcjefaC0meaihlaxao9Rc;Fb0mbkkdnaiaC9pmbaici4hlinaxao9RcK6mwa8FaifhqdndndndndndnaQaico4fRbbalcoG4ciGarfPDbedibledibkaqpxbbbbbbbbbbbbbbbbpkbbxlkaqaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spkbbagaoclffa8JRb:q:W:cjbfhoxikaqaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spkbbagaocwffa8JRb:q:W:cjbfhoxdkaqaopbbbpkbbaoczfhoxekaqaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpkbbagaocdffa8JRb:q:W:cjbfhokalcdfhlaiczfgiaC6mbkkaohQaoTmoka8FaCfh8Fa8Ecefg8Ecl9hmbkdndndndnawTmbazaEcd4fRbbglciGPlbedwbkaCTmdaXaEfhlavaEfpbdbh8Kcbhoinalavcj;cbfaofpblbg8La8Aaofpblbg8MpmbzeHdOiAlCvXoQrLg8NaKaofpblbgyaYaofpblbg8PpmbzeHdOiAlCvXoQrLgIpmbezHdiOAlvCXorQLgacep9Taapxeeeeeeeeeeeeeeeeghp9op9Hp9rgaa8Kp9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8NaIpmwDKYqk8AExm35Ps8E8Fgacep9Taaahp9op9Hp9rgap9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8La8MpmwKDYq8AkEx3m5P8Es8Fg8Laya8PpmwKDYq8AkEx3m5P8Es8Fg8MpmbezHdiOAlvCXorQLgacep9Taaahp9op9Hp9rgap9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8La8MpmwDKYqk8AExm35Ps8E8Fgacep9Taaahp9op9Hp9rgap9Ughp9Abbbaladfglahaaaapmlvorlvorlvorlvorp9Ughp9AbbbaladfglahaaaapmwDqkwDqkwDqkwDqkp9Ughp9AbbbaladfglahaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9AbbbaladfhlaoczfgoaC6mbxikkaCTmeaXaEfhlavaEfpbdbh8Kcbhoinalavcj;cbfaofpblbg8La8Aaofpblbg8MpmbzeHdOiAlCvXoQrLg8NaKaofpblbgyaYaofpblbg8PpmbzeHdOiAlCvXoQrLgIpmbezHdiOAlvCXorQLgacep:neaapxebebebebebebebebghp9op:bep9rgaa8Kp:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8NaIpmwDKYqk8AExm35Ps8E8Fgacep:neaaahp9op:bep9rgap:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8La8MpmwKDYq8AkEx3m5P8Es8Fg8Laya8PpmwKDYq8AkEx3m5P8Es8Fg8MpmbezHdiOAlvCXorQLgacep:neaaahp9op:bep9rgap:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8La8MpmwDKYqk8AExm35Ps8E8Fgacep:neaaahp9op:bep9rgap:oeghp9Abbbaladfglahaaaapmlvorlvorlvorlvorp:oeghp9AbbbaladfglahaaaapmwDqkwDqkwDqkwDqkp:oeghp9AbbbaladfglahaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9AbbbaladfhlaoczfgoaC6mbxdkkaCTmbaXaEfhrcbhocbalcl4gl9Rc8FGhiavaEfpbdbhhinaravcj;cbfaofpblbg8Ka8Aaofpblbg8LpmbzeHdOiAlCvXoQrLg8MaKaofpblbg8NaYaofpblbgypmbzeHdOiAlCvXoQrLg8PpmbezHdiOAlvCXorQLgaaip:Reaaalp:Tep9qgaahp9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ma8PpmwDKYqk8AExm35Ps8E8Fgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ka8LpmwKDYq8AkEx3m5P8Es8Fg8Ka8NaypmwKDYq8AkEx3m5P8Es8Fg8LpmbezHdiOAlvCXorQLgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ka8LpmwDKYqk8AExm35Ps8E8Fgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9AbbbaradfhraoczfgoaC6mbkkaEclfgEad6mbkdnaXavcjdf9hmbaAad2goTmbaOavcjdfao;8qbbkdnammbavaXaAcufad2fad;8qbbkaAaHfhHc9:hoaQhPaQmbxlkkaeTmbaDalfhrcbhocuhlinaralaD9RglfaD6mdasaeao9Raoasfae6Eaofgoae6mbkaial9RhPkcbc99axaP9RakSEhoxekc9:hokavcj;kbf8Kjjjjbaokwbz:bjjjbkpPesu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecje;8kbav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhDaicefgiarfhqdndnaeci9pmbaqhexekcmcsawceSEhkcbhxcbhmaqhecbhlcbhoindndnaiRbbgrc;Ve0mbavc;abfaoarcu7gPcl4fcsGcitfgwydlhsawydbhzdndnarcsGgwak9pmbavalaPfcsGcdtfydbaxawEhraxawTgHfhxxekdnaeaD9nmbc9:hoxokdndnawcsSmbcehHamawcetfcWfhrxekaecefhrae8SbbgwcFeGhPdndnawcu9mmbarhexekaecvfheaPcFbGhPcrhwdninar8SbbgHcFbGawtaPVhPaHcu9kmearcefhrawcrfgwc8J9hmbxdkkarcefhekcehHaPce4cbaPceG9R7amfhrkarhmkavc;abfaocitfgwarBdbawasBdlavalcdtfarBdbavc;abfaocefcsGcitfgwazBdbawarBdlaocdfhoaHalfhldnadcd9hmbabar87elabas87edabaz87ebabcofhbxdkabarBdwabasBdlabazBdbabcxfhbxekdnarcpe0mbavalaDarcsGfRbbgwcl4gP9RcsGcdtfydbaxcefgsaPEhravalaw9RcsGcdtfydbasaPTgzfgsawcsGgPEhwaPThPdndnadcd9hmbabaw87elabar87edabax87ebcohHxekabawBdwabarBdlabaxBdbcxhHkavalcdtfaxBdbavc;abfaocitfgOarBdbaOaxBdlavalcefglcsGcdtfarBdbavc;abfaocefcsGcitfgOawBdbaOarBdlavalazfglcsGcdtfawBdbavc;abfaocdfcsGcitfgraxBdbarawBdlaocifhoabaHfhbalaPfhlasaPfhxxekdnaeaD9nmbc9:hoxlkaxcbaeRbbgwEgHarc;:eSgrfhsawcsGhOdndnawcl4gAmbascefhzxekashzavalaA9RcsGcdtfydbhskdndnaOmbazcefhxxekazhxavalaw9RcsGcdtfydbhzkdndnarTmbaecefhrxekaecdfhrae8SbegPcFeGhwdnaPcu9kmbaecofhHawcFbGhwcrhedninar8SbbgPcFbGaetawVhwaPcu9kmearcefhraecrfgec8J9hmbkaHhrxekarcefhrkawce4cbawceG9R7amfgmhHkdndnaAcsSmbarhwxekarcefhwar8SbbgecFeGhPdnaecu9kmbarcvfhsaPcFbGhPcrhedninaw8SbbgrcFbGaetaPVhParcu9kmeawcefhwaecrfgec8J9hmbkashwxekawcefhwkaPce4cbaPceG9R7amfgmhskdndnaOcsSmbawhexekawcefheaw8SbbgrcFeGhPdnarcu9kmbawcvfhzaPcFbGhPcrhrdninae8SbbgwcFbGartaPVhPawcu9kmeaecefhearcrfgrc8J9hmbkazhexekaecefhekaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabaz87elabas87edabaH87ebcohrxekabazBdwabasBdlabaHBdbcxhrkavc;abfaocitfgwasBdbawaHBdlavalcdtfaHBdbavc;abfaocefcsGcitfgwazBdbawasBdlavalcefglcsGcdtfasBdbavc;abfaocdfcsGcitfgwaHBdbawazBdlavalaATaAcsSVfglcsGcdtfazBdbalaOTaOcsSVfhlaocifhoabarfhbkaocsGhoalcsGhlaicefgiaq6mbkkcbc99aeaDSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk;Toio97eue97aec98Ghedndnadcl9hmbaeTmecbhdinababpbbbgicKp:RecKp:Sep;6eglaicwp:RecKp:Sep;6ealp;Geaiczp:RecKp:Sep;6egvp;Gep;Kep;Legopxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgwp9op9rp;Keglpxbb;:9cbb;:9cbb;:9cbb;:9calalp;Meaoaop;Meavaravawp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFbbbFbbbFbbbFbbbp9oaipxbbbFbbbFbbbFbbbFp9op9qalavp;Mearp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaoavp;Mearp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgDaDpbbbgipxbbbbbbFFbbbbbbFFgwp9oabpbbbgoaipmbediwDqkzHOAKY8AEgvczp:Reczp:Sep;6eglaoaipmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eavczp:Sep;6egvp;Gealp;Gep;Kep;Legipxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgqp9op9rp;Keglpxb;:FSb;:FSb;:FSb;:FSalalp;Meaiaip;Meavaravaqp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbp9oaiavp;Mearp;Keczp:Rep9qgialavp;Mearp;KepxFFbbFFbbFFbbFFbbp9oglpmwDKYqk8AExm35Ps8E8Fp9qpkbbabaoawp9oaialpmbezHdiOAlvCXorQLp9qpkbbabcafhbadclfgdae6mbkkk;2ileue97euo97dnaec98GgiTmbcbheinabcKfpx:ji:1S:ji:1S:ji:1S:ji:1SabpbbbglabczfgvpbbbgopmlvorxmPsCXQL358E8Fgrczp:Segwpxibbbibbbibbbibbbp9qp;6egDp;NegqaDaDp;MegDaDp;KealaopmbediwDqkzHOAKY8AEgDczp:Reczp:Sep;6eglalp;MeaDczp:Sep;6egoaop;Mearczp:Reczp:Sep;6egrarp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jep;Mepxbbn0bbn0bbn0bbn0gDp;KepxFFbbFFbbFFbbFFbbgkp9oaqaop;MeaDp;Keczp:Rep9qgoaqalp;MeaDp;Keakp9oaqarp;MeaDp;Keczp:Rep9qgDpmwDKYqk8AExm35Ps8E8Fglp5eawclp:RegqpEi:T:j83ibavalp5baqpEd:T:j83ibabcwfaoaDpmbezHdiOAlvCXorQLgDp5eaqpEe:T:j83ibabaDp5baqpEb:T:j83ibabcafhbaeclfgeai6mbkkkuee97dnadcd4ae2c98GgeTmbcbhdinababpbbbgicwp:Recwp:Sep;6eaicep:SepxbbjFbbjFbbjFbbjFp9opxbbjZbbjZbbjZbbjZp:Uep;Mepkbbabczfhbadclfgdae6mbkkk:Sodw97euaec98Ghedndnadcl9hmbaeTmecbhdinabpxbbuJbbuJbbuJbbuJabpbbbgicKp:TeglaicYp:Tep9qgvcdp:Teavp9qgvclp:Teavp9qgop;6ep;Negvaicwp:RecKp:SegraipxFbbbFbbbFbbbFbbbgwp9ogDp:Uep;6ep;Mepxbbn0bbn0bbn0bbn0gqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9oavaDarp:Xeaiczp:RecKp:Segip:Uep;6ep;Meaqp;Keawp9op9qavaDaraip:Uep:Xep;6ep;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qavaoalcep:Rep9oalpxebbbebbbebbbebbbp9op9qp;6ep;Meaqp;KecKp:Rep9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgkpxbFu9hbFu9hbFu9hbFu9habpbbbglakpbbbgrpmlvorxmPsCXQL358E8Fgvczp:TegqavcHp:Tep9qgicdp:Teaip9qgiclp:Teaip9qgicwp:Teaip9qgop;6ep;NegialarpmbediwDqkzHOAKY8AEgDpxFFbbFFbbFFbbFFbbglp9ograDczp:Segwp:Ueavczp:Reczp:SegDp:Xep;6ep;Mepxbbn0bbn0bbn0bbn0gvp;Kealp9oaiarawaDp:Uep:Xep;6ep;Meavp;Keczp:Rep9qgwaiaoaqcep:Rep9oaqpxebbbebbbebbbebbbp9op9qp;6ep;Meavp;Keczp:ReaiaDarp:Uep;6ep;Meavp;Kealp9op9qgipmwDKYqk8AExm35Ps8E8FpkbbabawaipmbezHdiOAlvCXorQLpkbbabcafhbadclfgdae6mbkkk9teiucbcbydj:G:cjbgeabcifc98GfgbBdj:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkxebcj:Gdklz:zbb",t=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,3,2,0,0,5,3,1,0,1,12,1,0,10,22,2,12,0,65,0,65,0,65,0,252,10,0,0,11,7,0,65,0,253,15,26,11]),r=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var i=WebAssembly.validate(t)?n(e):n(s),o,a=WebAssembly.instantiate(i,{}).then(function(x){o=x.instance,o.exports.__wasm_call_ctors()});function n(x){for(var y=new Uint8Array(x.length),b=0;b<x.length;++b){var w=x.charCodeAt(b);y[b]=w>96?w-97:w>64?w-39:w+4}for(var v=0,b=0;b<x.length;++b)y[v++]=y[b]<60?r[y[b]]:(y[b]-60)*64+y[++b];return y.buffer.slice(0,v)}function c(x,y,b,w,v,S,T){var B=x.exports.sbrk,C=w+3&-4,D=B(C*v),P=B(S.length),I=new Uint8Array(x.exports.memory.buffer);I.set(S,P);var k=y(D,w,v,P,S.length);if(k==0&&T&&T(D,C,v),b.set(I.subarray(D,D+w*v)),B(D-B(0)),k!=0)throw new Error("Malformed buffer data: "+k)}var u={NONE:"",OCTAHEDRAL:"meshopt_decodeFilterOct",QUATERNION:"meshopt_decodeFilterQuat",EXPONENTIAL:"meshopt_decodeFilterExp",COLOR:"meshopt_decodeFilterColor"},d={ATTRIBUTES:"meshopt_decodeVertexBuffer",TRIANGLES:"meshopt_decodeIndexBuffer",INDICES:"meshopt_decodeIndexSequence"},h=[],p=0;function f(x){var y={object:new Worker(x),pending:0,requests:{}};return y.object.onmessage=function(b){var w=b.data;y.pending-=w.count,y.requests[w.id][w.action](w.value),delete y.requests[w.id]},y}function m(x){for(var y="self.ready = WebAssembly.instantiate(new Uint8Array(["+new Uint8Array(i)+"]), {}).then(function(result) { result.instance.exports.__wasm_call_ctors(); return result.instance; });self.onmessage = "+_.name+";"+c.toString()+_.toString(),b=new Blob([y],{type:"text/javascript"}),w=URL.createObjectURL(b),v=h.length;v<x;++v)h[v]=f(w);for(var v=x;v<h.length;++v)h[v].object.postMessage({});h.length=x,URL.revokeObjectURL(w)}function g(x,y,b,w,v){for(var S=h[0],T=1;T<h.length;++T)h[T].pending<S.pending&&(S=h[T]);return new Promise(function(B,C){var D=new Uint8Array(b),P=++p;S.pending+=x,S.requests[P]={resolve:B,reject:C},S.object.postMessage({id:P,count:x,size:y,source:D,mode:w,filter:v},[D.buffer])})}function _(x){var y=x.data;self.ready.then(function(b){if(!y.id)return self.close();try{var w=new Uint8Array(y.count*y.size);c(b,b.exports[y.mode],w,y.count,y.size,y.source,b.exports[y.filter]),self.postMessage({id:y.id,count:y.count,action:"resolve",value:w},[w.buffer])}catch(v){self.postMessage({id:y.id,count:y.count,action:"reject",value:v})}})}return{ready:a,supported:!0,useWorkers:function(x){m(x)},decodeVertexBuffer:function(x,y,b,w,v){c(o,o.exports.meshopt_decodeVertexBuffer,x,y,b,w,o.exports[u[v]])},decodeIndexBuffer:function(x,y,b,w){c(o,o.exports.meshopt_decodeIndexBuffer,x,y,b,w)},decodeIndexSequence:function(x,y,b,w){c(o,o.exports.meshopt_decodeIndexSequence,x,y,b,w)},decodeGltfBuffer:function(x,y,b,w,v,S){c(o,o.exports[d[v]],x,y,b,w,o.exports[u[S]])},decodeGltfBufferAsync:function(x,y,b,w,v){return h.length>0?g(x,y,b,d[w],u[v]):a.then(function(){var S=new Uint8Array(x*y);return c(o,o.exports[d[w]],S,x,y,b,o.exports[u[v]]),S})}}})()});var as,Bn=M(()=>{as={name:"derivativeTangentFrame",gpu:{header:`
fn calculateTBN(surfaceNormal: vec3<f32>, position: vec3<f32>, texCoord: vec2<f32>) -> mat3x3<f32> {
  let dp1 = dpdx(position);
  let dp2 = dpdy(position);
  let duv1 = dpdx(texCoord);
  let duv2 = dpdy(texCoord);

  let dp2perp = cross(dp2, surfaceNormal);
  let dp1perp = cross(surfaceNormal, dp1);
  let tangent = dp2perp * duv1.x + dp1perp * duv2.x;
  let bitangent = -(dp2perp * duv1.y + dp1perp * duv2.y);

  let invmax = inverseSqrt(max(dot(tangent, tangent), dot(bitangent, bitangent)));
  let scale = select(invmax, -invmax, dot(dp1, dp2perp) < 0.0);
  return mat3x3<f32>(tangent * scale, bitangent * scale, surfaceNormal);
}
`},gl:{fragment:{header:`
mat3 calculateTBN(highp vec3 surfaceNormal, highp vec3 position, highp vec2 texCoord) {
  highp vec3 dp1 = dFdx(position);
  highp vec3 dp2 = dFdy(position);
  highp vec2 duv1 = dFdx(texCoord);
  highp vec2 duv2 = dFdy(texCoord);

  highp vec3 dp2perp = cross(dp2, surfaceNormal);
  highp vec3 dp1perp = cross(surfaceNormal, dp1);
  highp vec3 tangent = dp2perp * duv1.x + dp1perp * duv2.x;
  highp vec3 bitangent = -(dp2perp * duv1.y + dp1perp * duv2.y);

  highp float invmax = inversesqrt(max(dot(tangent, tangent), dot(bitangent, bitangent)));
  highp float scale = dot(dp1, dp2perp) < 0.0 ? -invmax : invmax;
  return mat3(tangent * scale, bitangent * scale, surfaceNormal);
}
`}}}});var Fe,kr=M(()=>{Fe={name:"mathConstants",gpu:{header:`
const PI: f32 = 3.14159265359;
const INV_PI: f32 = 0.31830988618;
`},gl:{header:`
const float PI = 3.14159265359;
const float INV_PI = 0.31830988618;
`}}});function Pl(s,e){let t=`anisotropy${s?":texture":""}${e?":tangent":""}`,r=s?`
  let anisoSample = sampleAnisotropy(input.vUV);
  let anisoDirRaw = anisoSample.rg * 2.0 - 1.0;
  let anisoTexStrength = anisoSample.b;
`:`
  let anisoDirRaw = vec2<f32>(1.0, 0.0);
  let anisoTexStrength = 1.0;
`,i=s?`
  vec4 anisoSample = sampleAnisotropy(vUV);
  vec2 anisoDirRaw = anisoSample.rg * 2.0 - 1.0;
  float anisoTexStrength = anisoSample.b;
`:`
  vec2 anisoDirRaw = vec2(1.0, 0.0);
  float anisoTexStrength = 1.0;
`,o=e?`
  let anisoTw = normalize(input.vAnisoTangent);
  let anisoBw = normalize(input.vAnisoBitangent);
  let anisoT = normalize(anisoDir.x * anisoTw + anisoDir.y * anisoBw);
`:`
  let anisoTBN = calculateTBN(anisoGeoN, input.vPosition, input.vUV);
  let anisoT = normalize(anisoTBN * vec3<f32>(anisoDir, 0.0));
`,a=e?`
  vec3 anisoTw = normalize(vAnisoTangent);
  vec3 anisoBw = normalize(vAnisoBitangent);
  vec3 anisoT = normalize(anisoDir.x * anisoTw + anisoDir.y * anisoBw);
`:`
  mat3 anisoTBN = calculateTBN(anisoGeoN, vPosition, vUV);
  vec3 anisoT = normalize(anisoTBN * vec3(anisoDir, 0.0));
`,n={name:t,requires:e?[Fe]:[Fe,as],textures:s?["anisotropy"]:[],bindings:{material:{anisotropyParams:"vec4<f32>"}},gpu:{fragment:{material:`
${r}
  let anisoRot = material.anisotropyParams.y;
  let anisoC = cos(anisoRot);
  let anisoS = sin(anisoRot);
  let anisoDir = vec2<f32>(
    anisoDirRaw.x * anisoC - anisoDirRaw.y * anisoS,
    anisoDirRaw.x * anisoS + anisoDirRaw.y * anisoC,
  );
  let anisoStrength = clamp(material.anisotropyParams.x * anisoTexStrength, 0.0, 1.0);

  let anisoGeoN = normalize(select(-input.vNormal, input.vNormal, input.frontFacing));
${o}
  let anisoB = normalize(cross(anisoGeoN, anisoT));

  let anisoBentCross = cross(cross(anisoB, viewDir), anisoB);
  let anisoBentLenSq = dot(anisoBentCross, anisoBentCross);
  var anisoBentN = normal;
  if (anisoBentLenSq > 1e-8) {
    anisoBentN = anisoBentCross * inverseSqrt(anisoBentLenSq);
  }
  let anisoBend = 1.0 - anisoStrength * (1.0 - roughness);
  let anisoBend4 = anisoBend * anisoBend * anisoBend * anisoBend;
  specularNormal = normalize(mix(anisoBentN, normal, anisoBend4));
`,lobePreLighting:`
  let anisoAlphaB = a;
  let anisoAlphaT = mix(a, 1.0, anisoStrength * anisoStrength);
  let anisoTdotV = dot(anisoT, viewDir);
  let anisoBdotV = dot(anisoB, viewDir);
`,lobePerLight:`
    {
      let anisoTdotL = dot(anisoT, lightDir);
      let anisoBdotL = dot(anisoB, lightDir);
      let anisoTdotH = dot(anisoT, halfVector);
      let anisoBdotH = dot(anisoB, halfVector);

      let anisoA2 = anisoAlphaT * anisoAlphaB;
      let anisoFv = vec3<f32>(anisoAlphaB * anisoTdotH, anisoAlphaT * anisoBdotH, anisoA2 * nDotH);
      let anisoW2 = anisoA2 / dot(anisoFv, anisoFv);
      let anisoD = anisoA2 * anisoW2 * anisoW2 * INV_PI;

      let anisoGGXV = nDotL * length(vec3<f32>(anisoAlphaT * anisoTdotV, anisoAlphaB * anisoBdotV, nDotV));
      let anisoGGXL = nDotV * length(vec3<f32>(anisoAlphaT * anisoTdotL, anisoAlphaB * anisoBdotL, nDotL));
      let anisoVis = 0.5 / max(anisoGGXV + anisoGGXL, 1e-5);

      let anisoSpec = anisoD * fresnel * anisoVis;
      directLight += (anisoSpec - specular) * radiance * nDotL * shadow;
    }
`}},gl:{fragment:{material:`
${i}
  float anisoRot = material.anisotropyParams.y;
  float anisoC = cos(anisoRot);
  float anisoS = sin(anisoRot);
  vec2 anisoDir = vec2(
    anisoDirRaw.x * anisoC - anisoDirRaw.y * anisoS,
    anisoDirRaw.x * anisoS + anisoDirRaw.y * anisoC
  );
  float anisoStrength = clamp(material.anisotropyParams.x * anisoTexStrength, 0.0, 1.0);

  vec3 anisoGeoN = normalize(gl_FrontFacing ? vNormal : -vNormal);
${a}
  vec3 anisoB = normalize(cross(anisoGeoN, anisoT));

  vec3 anisoBentCross = cross(cross(anisoB, viewDir), anisoB);
  float anisoBentLenSq = dot(anisoBentCross, anisoBentCross);
  vec3 anisoBentN = anisoBentLenSq > 1e-8 ? anisoBentCross * inversesqrt(anisoBentLenSq) : normal;
  float anisoBend = 1.0 - anisoStrength * (1.0 - roughness);
  float anisoBend4 = anisoBend * anisoBend * anisoBend * anisoBend;
  specularNormal = normalize(mix(anisoBentN, normal, anisoBend4));
`,lobePreLighting:`
  float anisoAlphaB = a;
  float anisoAlphaT = mix(a, 1.0, anisoStrength * anisoStrength);
  float anisoTdotV = dot(anisoT, viewDir);
  float anisoBdotV = dot(anisoB, viewDir);
`,lobePerLight:`
    {
      float anisoTdotL = dot(anisoT, lightDir);
      float anisoBdotL = dot(anisoB, lightDir);
      float anisoTdotH = dot(anisoT, halfVector);
      float anisoBdotH = dot(anisoB, halfVector);

      float anisoA2 = anisoAlphaT * anisoAlphaB;
      vec3 anisoFv = vec3(anisoAlphaB * anisoTdotH, anisoAlphaT * anisoBdotH, anisoA2 * nDotH);
      float anisoW2 = anisoA2 / dot(anisoFv, anisoFv);
      float anisoD = anisoA2 * anisoW2 * anisoW2 * INV_PI;

      float anisoGGXV = nDotL * length(vec3(anisoAlphaT * anisoTdotV, anisoAlphaB * anisoBdotV, nDotV));
      float anisoGGXL = nDotV * length(vec3(anisoAlphaT * anisoTdotL, anisoAlphaB * anisoBdotL, nDotL));
      float anisoVis = 0.5 / max(anisoGGXV + anisoGGXL, 1e-5);

      vec3 anisoSpec = anisoD * fresnel * anisoVis;
      directLight += (anisoSpec - specular) * radiance * nDotL * shadow;
    }
`}}};return e&&(n.attributes={aTangent:"float32x4"},n.interStage={vAnisoTangent:"vec3<f32>",vAnisoBitangent:"vec3<f32>"},n.gpu.vertex={input:"  tangent = input.aTangent.xyz;",end:`
  let anisoWorldT = normalize(modelMatrix3 * tangent);
  output.vAnisoTangent = anisoWorldT;
  output.vAnisoBitangent = cross(worldNormal, anisoWorldT) * input.aTangent.w;
`},n.gl.vertex={input:"  tangent = aTangent.xyz;",end:`
  vec3 anisoWorldT = normalize(modelMatrix3 * tangent);
  vAnisoTangent = anisoWorldT;
  vAnisoBitangent = cross(worldNormal, anisoWorldT) * aTangent.w;
`}),n}function wo(s){return s===Pn?um:s===Mn?dm:s}var Pn,Mn,um,dm,In=M(()=>{Bn();kr();Pn=Pl(!1,!1),Mn=Pl(!0,!1),um=Pl(!1,!0),dm=Pl(!0,!0)});var G_,O_,V_=M(()=>{G_=32,O_=16});function N_(s,e,t,r){for(let i=0;i<t;i++){let o=2*i/(t-1)-1,a=s[e]-o*s[3],n=s[e+4]-o*s[7],c=s[e+8]-o*s[11],u=1/Math.sqrt(a*a+n*n+c*c),d=r+i*4;vt[d]=a*u,vt[d+1]=n*u,vt[d+2]=c*u,vt[d+3]=(s[e+12]-o*s[15])*u}}function pm(s,e,t,r,i,o,a){let n=r.elements,c=68,u=i.elements,d=Math.hypot(u[2],u[6],u[10]),h=0,p=0,f=1/0,m=-1/0;s.fill(0),N_(n,0,17,0),N_(n,1,10,c);let g=Math.sqrt(n[3]*n[3]+n[7]*n[7]+n[11]*n[11]);for(let y=0;y<t;y++){let b=y*16,w=1<<y,v=Math.sqrt(e[b+7]);if(e[b+3]===0||v<=0||!Number.isFinite(v)){h|=w;continue}let S=e[b],T=e[b+1],B=e[b+2];if(n[3]*S+n[7]*T+n[11]*B+n[15]<=-v*g)continue;let C=0,D=15;for(let L=0;L<=16;L++){let G=L*4,V=vt[G]*S+vt[G+1]*T+vt[G+2]*B+vt[G+3];V>=v?C=Math.max(C,L):V<=-v&&(D=Math.min(D,L-1))}if(C>D)continue;let P=0,I=8;for(let L=0;L<=9;L++){let G=c+L*4,V=vt[G]*S+vt[G+1]*T+vt[G+2]*B+vt[G+3];V>=v?P=Math.max(P,L):V<=-v&&(I=Math.min(I,L-1))}if(P>I)continue;p|=w;let k=-(u[2]*S+u[6]*T+u[10]*B+u[14]),E=v*d;f=Math.min(f,k-E),m=Math.max(m,k+E);for(let L=P;L<=I;L++){let G=L*16;for(let V=C;V<=D;V++)s[G+V]|=w}}if(h!==0)for(let b=0;b<144;b++)s[b]|=h;if(o.fill(h),a.fill(0),p===0)return;g>0&&(f=Math.max(f,0));let _=32/Math.max(m-f,1e-6);a[0]=-u[2]*_,a[1]=-u[6]*_,a[2]=-u[10]*_,a[3]=(-u[14]-f)*_;let x=Math.hypot(a[0],a[1],a[2]);for(let y=0;y<t;y++){let b=1<<y;if((p&b)===0)continue;let w=y*16,v=e[w]*a[0],S=e[w+1]*a[1],T=e[w+2]*a[2],B=v+S+T+a[3],C=Math.sqrt(e[w+7])*x,D=(Math.abs(v)+Math.abs(S)+Math.abs(T)+Math.abs(a[3])+C)*1e-6+1e-5,P=Math.max(0,Math.min(31,Math.floor(B-C-D))),I=Math.max(0,Math.min(31,Math.floor(B+C+D)));for(let k=P;k<=I;k++)o[k]|=b}}var U_,$_,To,j_,Do,vt,Rl,Al=M(()=>{U_=16,$_=9,To=Math.ceil(36),j_=32,Do=Math.ceil(8),vt=new Float32Array(108);Rl=class{constructor(){l(this,"masks",new Int32Array(144).fill(-1));l(this,"depthMasks",new Int32Array(32).fill(-1));l(this,"depthPlane",new Float32Array(4));l(this,"tileTransform",new Float32Array(4));l(this,"_session",null)}prepare(s,e,t){if(this._session===s)return!1;this._session=s;let r=s.view3d._lightDataList;return pm(this.masks,r.data,r.count,e,t,this.depthMasks,this.depthPlane),!0}setViewport(s,e){let t=this.tileTransform,r=Math.fround(16/s.width),i=Math.fround((e?-9:9)/s.height),o=Math.fround(-s.x*r),a=Math.fround((e?9:0)-s.y*i);return t[0]===r&&t[1]===i&&t[2]===o&&t[3]===a?!1:(t[0]=r,t[1]=i,t[2]=o,t[3]=a,!0)}invalidate(){this._session=null}destroy(){this.invalidate()}}});function wt(){return Ln??(Ln=new Jl.Geometry({attributes:{aPosition:new Float32Array([-1,-1,3,-1,-1,3])}})),Ln}var Jl,Ln,Ks=M(()=>{Jl=A(R(),1);Jl.GlobalResourceRegistry.register({clear:()=>{Ln?.destroy(!0),Ln=void 0}})});function cr(s){return s?q2:H2}function Ar(s){return s.includes("float")||s.endsWith("-srgb")}var q2,H2,Ys=M(()=>{q2={name:"decodeToLinearSrgb",gpu:{header:"fn decodeToLinear(c: vec3<f32>) -> vec3<f32> { return pow(c, vec3<f32>(2.2)); }"},gl:{header:"vec3 decodeToLinear(vec3 c) { return pow(c, vec3(2.2)); }"}},H2={name:"decodeToLinearNone",gpu:{header:"fn decodeToLinear(c: vec3<f32>) -> vec3<f32> { return c; }"},gl:{header:"vec3 decodeToLinear(vec3 c) { return c; }"}}});var ko,Ql=M(()=>{kr();ko={name:"iblSamplingFuncs",requires:[Fe],gpu:{header:`
fn radicalInverseVdC(bits_in: u32) -> f32 {
  var bits = bits_in;
  bits = (bits << 16u) | (bits >> 16u);
  bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
  bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
  bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
  bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
  return f32(bits) * 2.3283064365386963e-10;
}

fn hammersley(i: u32, N: u32) -> vec2<f32> {
  return vec2<f32>(f32(i) / f32(N), radicalInverseVdC(i));
}

fn importanceSampleGGX(Xi: vec2<f32>, N: vec3<f32>, roughness: f32) -> vec3<f32> {
  let a = roughness * roughness;

  let phi = 2.0 * PI * Xi.x;
  let cosTheta = sqrt((1.0 - Xi.y) / (1.0 + (a * a - 1.0) * Xi.y));
  let sinTheta = sqrt(1.0 - cosTheta * cosTheta);

  let H = vec3<f32>(
    cos(phi) * sinTheta,
    sin(phi) * sinTheta,
    cosTheta
  );

  var up: vec3<f32>;
  if abs(N.z) < 0.999 {
    up = vec3<f32>(0.0, 0.0, 1.0);
  } else {
    up = vec3<f32>(1.0, 0.0, 0.0);
  }

  let tangent = normalize(cross(up, N));
  let bitangent = cross(N, tangent);

  let sampleVec = tangent * H.x + bitangent * H.y + N * H.z;
  return normalize(sampleVec);
}
`},gl:{header:`
float radicalInverseVdC(uint bits) {
    bits = (bits << 16u) | (bits >> 16u);
    bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
    bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
    bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
    bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
    return float(bits) * 2.3283064365386963e-10;
}

vec2 hammersley(uint i, uint N) {
    return vec2(float(i) / float(N), radicalInverseVdC(i));
}

vec3 importanceSampleGGX(vec2 Xi, vec3 N, float roughness) {
    float a = roughness * roughness;

    float phi = 2.0 * PI * Xi.x;
    float cosTheta = sqrt((1.0 - Xi.y) / (1.0 + (a * a - 1.0) * Xi.y));
    float sinTheta = sqrt(1.0 - cosTheta * cosTheta);

    vec3 H = vec3(
        cos(phi) * sinTheta,
        sin(phi) * sinTheta,
        cosTheta
    );

    vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
    vec3 tangent = normalize(cross(up, N));
    vec3 bitangent = cross(N, tangent);

    vec3 sampleVec = tangent * H.x + bitangent * H.y + N * H.z;
    return normalize(sampleVec);
}
`}}});function Ro(s,e){if(!(s.type!==bm.RendererType.WEBGL||s.context.extensions.colorBufferFloat))throw new Error(`${e}: this WebGL 2 device has no EXT_color_buffer_float, so it cannot draw into a float texture.`)}function Ao(s){return s.type!==bm.RendererType.WEBGPU||s.gpu.device.features.has("rg11b10ufloat-renderable")?"rg11b10ufloat":"rgba16float"}var bm,zn=M(()=>{bm=A(R(),1)});function W2(s){return s.autoGenerateMipmaps?Math.floor(Math.log2(Math.max(s.pixelWidth,s.pixelHeight)))+1:s.mipLevelCount}function Fo(s){let{renderer:e,sourceTexture:t}=s,r=s.size??Math.min(256,Math.max(128,t.source.pixelWidth)),i=s.sampleCount??1024,o=s.label??"ibl-specular";Ro(e,"View3D environment, for the cube a cubemap environment is prefiltered into");let a=Ao(e),n=s.mipLevelCount??5,c={bindGroups:["local"],gpu:`
     {{header}}

     fn getDirection(face: i32, pos: vec2<f32>) -> vec3<f32> {
        let u = pos.x;
        let v = -pos.y;
        
        var dir = vec3<f32>(0.0);
        
        switch face {
            case 0: { dir = vec3<f32>(1.0, -v, -u); }
            case 1: { dir = vec3<f32>(-1.0, -v, u); }
            case 2: { dir = vec3<f32>(u, 1.0, v); }
            case 3: { dir = vec3<f32>(u, -1.0, -v); }
            case 4: { dir = vec3<f32>(u, -v, 1.0); }
            default: { dir = vec3<f32>(-u, -v, -1.0); }
        }

        return dir;
     }

     fn sourceLod(NdotH: f32, roughness: f32, solidAnglePerTexel: f32) -> f32 {
        let a2 = roughness * roughness * roughness * roughness;
        let d = NdotH * NdotH * (a2 - 1.0) + 1.0;
        let pdf = a2 / (PI * d * d) * 0.25;
        let solidAnglePerSample = 1.0 / (local.sampleCount * pdf + 1e-4);
        return clamp(0.5 * log2(solidAnglePerSample / solidAnglePerTexel) + 1.0, 0.0, local.sourceMaxMip);
     }

     @vertex
     fn mainVertex(input: VertexInput) -> VertexOutput {
       var output: VertexOutput;
       output.position = vec4<f32>(input.aPosition, 0.0, 1.0);
       output.vDir = getDirection(i32(local.layer + 0.5), input.aPosition);
       return output;
     }

     @fragment
     fn mainFragment(input: FragmentInput) -> @location(0) vec4<f32> {
        let N = normalize(input.vDir);
        let R = N;
        let V = R;
        
        let maxMipLevel = f32(local.mipLevelCount) - 1.0;
        let roughness = local.mipLevel / maxMipLevel;
        
        if roughness < 0.01 {
            let s = textureSampleLevel(uSourceTexture, uSampler, N, 0.0).rgb;
            return vec4<f32>(min(decodeToLinear(s), vec3<f32>(${us}.0)), 1.0);
        }
        
        var prefilteredColor = vec3<f32>(0.0);
        var totalWeight = 0.0;
        
        let sampleCount = u32(local.sampleCount);
        let solidAnglePerTexel = 4.0 * PI / (6.0 * local.sourceSize * local.sourceSize);
        
        for (var i = 0u; i < sampleCount; i++) {
            let Xi = hammersley(i, sampleCount);
            let H = importanceSampleGGX(Xi, N, roughness);
            let L = normalize(2.0 * dot(V, H) * H - V);
            
            let NdotL = max(dot(N, L), 0.0);
            let lod = sourceLod(dot(N, H), roughness, solidAnglePerTexel);
            let sampleColor = decodeToLinear(textureSampleLevel(uSourceTexture, uSampler, L, lod).rgb);
            
            let weight = NdotL * step(0.0001, NdotL);
            prefilteredColor += sampleColor * weight;
            totalWeight += weight;
        }
        
        prefilteredColor = prefilteredColor / max(totalWeight, 1e-4);
        
        return vec4<f32>(min(prefilteredColor, vec3<f32>(${us}.0)), 1.0);
     }
  `,gl:{vertex:`#version 300 es
        {{header}}

        vec3 getDirection(int face, vec2 pos) {
            float u = pos.x;
            float v = pos.y;
            
            vec3 dir = vec3(0.0);
            
            switch(face) {
                case 0: dir = vec3(1.0, -v, -u); break;
                case 1: dir = vec3(-1.0, -v, u); break;
                case 2: dir = vec3(u, 1.0, v); break;
                case 3: dir = vec3(u, -1.0, -v); break;
                case 4: dir = vec3(u, -v, 1.0); break;
                default: dir = vec3(-u, -v, -1.0); break;
            }

            return dir;
        }

        void main() {
            gl_Position = vec4(aPosition, 0.0, 1.0);
            vDir = getDirection(int(layer + 0.5), aPosition);
        }
      `,fragment:`#version 300 es
        {{header}}

        out vec4 fragColor;

        float sourceLod(float NdotH, float roughness, float solidAnglePerTexel) {
            float a2 = roughness * roughness * roughness * roughness;
            float d = NdotH * NdotH * (a2 - 1.0) + 1.0;
            float pdf = a2 / (PI * d * d) * 0.25;
            float solidAnglePerSample = 1.0 / (sampleCount * pdf + 1e-4);
            return clamp(0.5 * log2(solidAnglePerSample / solidAnglePerTexel) + 1.0, 0.0, sourceMaxMip);
        }

        void main() {
            vec3 N = normalize(vDir);
            vec3 R = N;
            vec3 V = R;
            
            float maxMipLevel = mipLevelCount - 1.0;
            float roughness = mipLevel / maxMipLevel;
            
            if (roughness < 0.01) {
                vec3 s = textureLod(uSourceTexture, N, 0.0).rgb;
                fragColor = vec4(min(decodeToLinear(s), vec3(${us}.0)), 1.0);
                return;
            }
            
            vec3 prefilteredColor = vec3(0.0);
            float totalWeight = 0.0;
            
            uint sampleCountUint = uint(sampleCount);
            float solidAnglePerTexel = 4.0 * PI / (6.0 * sourceSize * sourceSize);
            
            for (uint i = 0u; i < sampleCountUint; i++) {
                vec2 Xi = hammersley(i, sampleCountUint);
                vec3 H = importanceSampleGGX(Xi, N, roughness);
                vec3 L = normalize(2.0 * dot(V, H) * H - V);
                
                float NdotL = max(dot(N, L), 0.0);
                float lod = sourceLod(dot(N, H), roughness, solidAnglePerTexel);
                vec3 sampleColor = decodeToLinear(textureLod(uSourceTexture, L, lod).rgb);
                
                float weight = NdotL * step(0.0001, NdotL);
                prefilteredColor += sampleColor * weight;
                totalWeight += weight;
            }
            
            prefilteredColor = prefilteredColor / max(totalWeight, 1e-4);
            fragColor = vec4(min(prefilteredColor, vec3(${us}.0)), 1.0);
        }
      `}},u={name:"iblPrefilter",requires:[ko,cr(!Ar(t.source.format))],attributes:{aPosition:"float32x2"},interStage:{vDir:"vec3<f32>"},bindings:{local:{uSourceTexture:"texture_cube<f32>",uSampler:"sampler",layer:"f32",mipLevel:"f32",mipLevelCount:"f32",sampleCount:"f32",sourceSize:"f32",sourceMaxMip:"f32"}}},d=new St.TextureSource({label:o,width:r,height:r,viewDimension:"cube",arrayLayerCount:6,mipLevelCount:n,format:a}),h=new St.UniformGroup({layer:{value:0,type:"f32"},mipLevel:{value:0,type:"f32"},mipLevelCount:{value:n,type:"f32"},sampleCount:{value:i,type:"f32"},sourceSize:{value:t.source.pixelWidth,type:"f32"},sourceMaxMip:{value:W2(t.source)-1,type:"f32"}}),p=new St.BindGroup({local:h,uSourceTexture:t.source,uSampler:t.source.style}),f=e.material3d.compileIsolatedShader([u],c,{0:p}),m=wt(),g=new St.RenderTarget({colorTextures:[d]}),_=f.resources.local,x=e.renderTarget.renderTarget?e.renderTarget.getBindState():null;for(let y=0;y<6;y++)for(let b=0;b<n;b++){_.uniforms.layer=y,_.uniforms.mipLevel=b;let w="uniformBatch"in e.renderPipes?e.renderPipes.uniformBatch.getUboResource(_):_;p.setResource(w,"local"),e.renderTarget.bind({target:g,clear:!0,mipLevel:b,layer:y}),e.encoder.draw({geometry:m,shader:f,state:St.State.default2d})}return x&&e.renderTarget.bind(x),p.destroy(),f.destroy(),g.destroy(),new St.CubeTexture({source:d})}var St,us,Gn=M(()=>{Ks();Ys();Ql();zn();St=A(R(),1),us=64512});var rx,sx=M(()=>{rx=16});var ix,ce,Ct=M(()=>{ix=A(R(),1),ce=class extends ix.Buffer{constructor(s){super(s),this.autoGarbageCollect=!1}}});var ox,iu,ax,Lo,Z2,e1,ou,au=M(()=>{ox=A(R(),1),iu=8192,ax=16384,Lo=ox.isMobile.android.device?4194304:0,Z2=768,e1=4294967295,ou=class{constructor(s,e){l(this,"min",1/0);l(this,"max",-1/0);l(this,"spanOnly",!1);l(this,"runs",new Int32Array(64));l(this,"runCount",0);l(this,"runSlots",0);l(this,"_bits");l(this,"_slotBytes",0);l(this,"_hasBits",!1);l(this,"_collected",!1);this._bits=new Uint32Array(s+31>>>5),this._slotBytes=e}get isEmpty(){return this.min>this.max}mark(s){if(s<this.min&&(this.min=s),s>this.max&&(this.max=s),this.spanOnly)return;let e=s>>>5,t=1<<(s&31),r=this._bits[e];(r&t)===0&&(this._bits[e]=r|t,this._hasBits=!0)}markRange(s,e){s<this.min&&(this.min=s),e>this.max&&(this.max=e),this.spanOnly=!0}planRuns(){if(this.spanOnly||this.isEmpty)return;let s=this._bits,e=Math.floor(Z2/this._slotBytes),t=this.max>>>5,r=0,i=0,o=-1,a=-1;for(let n=this.min>>>5;n<=t;n++){let c=s[n];if(c!==0){if(s[n]=0,c===e1){let u=n<<5;a>=0&&u-a<=e||(a>=0&&(i+=a-o,r=this._pushRun(r,o,a)),o=u),a=u+32;continue}for(;c!==0;){let u=n<<5|31-Math.clz32(c&-c);c&=c-1,a>=0&&u-a<=e||(a>=0&&(i+=a-o,r=this._pushRun(r,o,a)),o=u),a=u+1}}}a>=0&&(i+=a-o,r=this._pushRun(r,o,a)),this.runCount=r,this.runSlots=i,this._collected=!0}runsBeatSpan(s,e=0){if(this.spanOnly||!this._collected)return!1;let t=this._slotBytes,r=(this.max-this.min+1)*t;return r>=e&&this.runCount*s+this.runSlots*t<r}clear(){!this._collected&&this._hasBits&&this._bits.fill(0,this.min>>>5,(this.max>>>5)+1),this.min=1/0,this.max=-1/0,this.spanOnly=!1,this.runCount=0,this.runSlots=0,this._hasBits=!1,this._collected=!1}grow(s){let e=s+31>>>5;if(e<=this._bits.length)return;let t=new Uint32Array(e);t.set(this._bits),this._bits=t}_pushRun(s,e,t){if(s*2+2>this.runs.length){let r=new Int32Array(this.runs.length*2);r.set(this.runs),this.runs=r}return this.runs[s*2]=e,this.runs[s*2+1]=t,s+1}}});var lr,ds,On=M(()=>{tt();Ct();au();lr=A(R(),1),ds=class{constructor(s){l(this,"data");l(this,"u32Data");l(this,"fl64Data");l(this,"_buffer",null);l(this,"_bufferResource",null);l(this,"_retiredBuffers",[]);l(this,"_retiredTextures",[]);l(this,"_texture",null);l(this,"_textureSource",null);l(this,"_indexKey");l(this,"_freeList");l(this,"_freeCount",0);l(this,"_stride",0);l(this,"_count",0);l(this,"_copier");l(this,"_dirty");l(this,"bufferVersion",0);this._stride=s.stride,this._indexKey=s.indexKey;let e=s.initialSize||100,t=e*this._stride;t%4!==0&&(t+=4-t%4),t=et(t),this.data=new Float32Array(t),this.u32Data=new Uint32Array(this.data.buffer),this.fl64Data=new Float64Array(this.data.buffer),this._freeList=new Uint32Array(e),this._dirty=new ou(Math.floor(t/this._stride),this._stride*4),this._copier=s.copier}get buffer(){return this._buffer??(this._buffer=new ce({data:this.data,usage:lr.BufferUsage.STORAGE|lr.BufferUsage.COPY_DST|lr.BufferUsage.COPY_SRC,label:"RenderDataBuffer"}))}get bufferResource(){return this._bufferResource??(this._bufferResource=new lr.BufferResource({buffer:this.buffer}))}get texture(){return this._texture||this._initTexture()}_initTexture(){return this._stride%4!==0&&(0,lr.warn)(`DataStoreBuffer: Stride (${this._stride}) is not a multiple of 4. This will cause issues when sampling from a texture.`),this._textureSource=Us(this.data),this._texture=new lr.Texture({source:this._textureSource}),this._texture}update(){let s=this._dirty;if(s.isEmpty)return;let e=this._buffer,t=this._textureSource;if(e||t){s.planRuns();let r=this._stride,i=s.runs;if(e)if(s.runsBeatSpan(8192,Lo))for(let o=0;o<s.runCount;o++){let a=i[o*2]*r;e.update((i[o*2+1]*r-a)*4,a*4)}else{let o=s.min*r;e.update(((s.max+1)*r-o)*4,o*4)}if(t)if(s.runsBeatSpan(16384))for(let o=0;o<s.runCount;o++)xt(t,i[o*2]*r,i[o*2+1]*r);else xt(t,s.min*r,(s.max+1)*r)}s.clear()}allocate(s){let e=s,t=e[this._indexKey];return t<0&&(this._freeCount>0?t=this._freeList[--this._freeCount]:((this._count+1)*this._stride>this.data.length&&this._expand(),t=this._count++),e[this._indexKey]=t),t}set(s){if(!this.data)return-1;let e=this.allocate(s),t=this._stride;return this._copier(s,this.data,this.u32Data,this.fl64Data,e*t,t),this._dirty.mark(e),e}remove(s){let e=s,t=e[this._indexKey];if(!(t<0)&&(e[this._indexKey]=-1,!!this.data)){if(this._freeCount>=this._freeList.length){let r=new Uint32Array(this._freeList.length*2);r.set(this._freeList),this._freeList=r}this._freeList[this._freeCount++]=t}}get stride(){return this._stride}allocateBlock(s,e){let t=s[this._indexKey];if(t>=0)return t;let r=(this._count+e)*this._stride;r>this.data.length&&this._expand(r);let i=this._count;return s[this._indexKey]=i,this._count+=e,this._dirty.markRange(i,i+e-1),i}markDirty(s){this._dirty.mark(s)}markDirtyRange(s,e){this._dirty.markRange(s,e)}_freeRetired(){for(let s=0;s<this._retiredBuffers.length;s++)this._retiredBuffers[s].destroy();this._retiredBuffers.length=0;for(let s=0;s<this._retiredTextures.length;s++)this._retiredTextures[s].destroy(!0);this._retiredTextures.length=0}unload(){this.data&&(this._buffer?.unload(),this._textureSource?.unload(),this._freeRetired())}destroy(){this.data&&(this._bufferResource?.destroy(!1),this._buffer?.destroy(),this._freeRetired(),this._texture?.destroy(!0),this.data=null,this.u32Data=null,this.fl64Data=null,this._buffer=null,this._bufferResource=null,this._freeList=null,this._texture=null,this._textureSource=null)}_expand(s){let e=this.data.length*2;s!==void 0&&e<s&&(e=s),e=et(e);let t=new Float32Array(e);t.set(this.data),this.data=t,this.u32Data=new Uint32Array(this.data.buffer),this.fl64Data=new Float64Array(this.data.buffer);let r=e/this._stride;if(this._dirty.grow(Math.floor(r)),r>this._freeList.length){let i=new Uint32Array(r);i.set(this._freeList),this._freeList=i}this._buffer&&(this._retiredBuffers.push(this._buffer),this._buffer=null,this._bufferResource=null),this._texture&&(this._retiredTextures.push(this._texture),this._texture=null,this._textureSource=null),this.bufferVersion++}}});function Vn(s,e,t,r,i,o){let a=i.boundsSphere,n=a.radius;if(i.dynamic||n<0){s[e]=0,s[e+1]=0,s[e+2]=0,s[e+3]=-1;return}let c=a.center,u=c.x,d=c.y,h=c.z,p=t[r],f=t[r+1],m=t[r+2],g=t[r+4],_=t[r+5],x=t[r+6],y=t[r+8],b=t[r+9],w=t[r+10];s[e]=p*u+g*d+y*h+t[r+12],s[e+1]=f*u+_*d+b*h+t[r+13],s[e+2]=m*u+x*d+w*h+t[r+14];let v=p*p+f*f+m*m,S=g*g+_*_+x*x,T=y*y+b*b+w*w;s[e+3]=(n+o)*Math.sqrt(Math.max(v,S,T))}var nx,cx,lx,ux,dx,hx,px,fx,t1,nu,cu=M(()=>{On();nx=24,cx=16,lx=17,ux=18,dx=19,hx=20,px=4,fx=(s,e,t)=>{s[e]=t[0],s[e+1]=t[1],s[e+2]=t[2],s[e+3]=t[3],s[e+4]=t[4],s[e+5]=t[5],s[e+6]=t[6],s[e+7]=t[7]},t1=(s,e,t,r,i)=>{fx(r,i/2,s.worldTransform.elements64),s.skeleton&&(t[i+16]=s.skeleton._bonePitIndex),t[i+17]=s.material._materialIndex,t[i+18]=s.geometry._geometryDataIndex,t[i+20]=s._morph?s._morph._weightIndex:0};nu=class extends ds{constructor(e=100){super({stride:24,initialSize:e,indexKey:"_storeIndex",copier:t1});l(this,"boundingSpheres",null);l(this,"writesSpheres",!1);l(this,"visible");this.visible=new Uint8Array(Math.floor(this.data.length/24))}enableSphereWrites(e){this.writesSpheres=e,e&&this.boundingSpheres===null&&this.data&&(this.boundingSpheres=new Float32Array(Math.floor(this.data.length/24)*4))}set(e){let t=super.set(e);if(t>=0){this._storeVisibility(t,e._worldVisible);let r=e.geometry;this.writeBoundingSphere(t,this.data,t*24,r,e._morph?r._morphBoundsExpansion:0)}return t}writeBoundingSphere(e,t,r,i,o){this.writesSpheres&&Vn(this.boundingSpheres,e*4,t,r,i,o)}writeWorldTransform(e,t){fx(this.fl64Data,e*12,t),this.markDirty(e)}writeVisibility(e,t){this._storeVisibility(e,t),this.markDirty(e)}writeVisibilityRange(e,t,r){for(let i=e,o=e+t;i<o;i++)this._storeVisibility(i,r)}_storeVisibility(e,t){this.u32Data[e*24+19]=t,this.visible[e]=t}destroy(){super.destroy(),this.visible=null,this.boundingSpheres=null}_expand(e){super._expand(e);let t=new Uint8Array(Math.floor(this.data.length/24));if(t.set(this.visible),this.visible=t,this.boundingSpheres===null)return;let r=new Float32Array(Math.floor(this.data.length/24)*4);r.set(this.boundingSpheres),this.boundingSpheres=r}}});var xx,zo,bu=M(()=>{xx=5,zo=class{constructor(s=128){l(this,"drawCalls");this.drawCalls=new Uint32Array(s*5)}ensureCapacity(s){let e=s*5;if(this.drawCalls.length<e){let t=new Uint32Array(Math.ceil(s*1.5)*5);t.set(this.drawCalls),this.drawCalls=t}return this.drawCalls}destroy(){this.drawCalls=null}}});var Go,Oo,_u=M(()=>{Ct();Go=A(R(),1),Oo=class{constructor(s,e=128){l(this,"bufferResource");l(this,"_buffer");l(this,"data");this.data=new Uint32Array(e),this._buffer=new ce({data:this.data,usage:Go.BufferUsage.STORAGE|Go.BufferUsage.COPY_DST|Go.BufferUsage.COPY_SRC,label:s,shrinkToFit:!1}),this.bufferResource=new Go.BufferResource({buffer:this._buffer})}get buffer(){return this._buffer}ensureSize(s){return this.data.length<s&&(this.data=new Uint32Array(Math.ceil(s*1.5)),this._buffer.data=this.data),this.data}populateIds(s){let e=s.count,t=this.ensureSize(e),r=s.indices,i=s.items;for(let o=0;o<e;o++)t[o]=i[r[o]]._storeIndex}upload(s,e=0){this._buffer.update((s-e)*4,e*4)}unload(){this._buffer?.unload()}destroy(){this._buffer&&(this.bufferResource.destroy(!1),this._buffer.destroy(),this._buffer=null,this.bufferResource=null,this.data=null)}}});var Sx,wu,wm=M(()=>{Qi();Sx={atlas:null,indexCount:void 0,firstIndex:void 0,baseVertex:void 0},wu=class{constructor(s){l(this,"_materialSystem");this._materialSystem=s}render(s){let{renderables:e,globalBindGroup:t,commandList:r,drawData:i,passBit:o,bindsMaterial:a,batch:n,view3d:c}=s,u=e.count;if(u===0)return;r.clear();let d=e.indices,h=e.items,p=this._materialSystem,f=h[d[0]],m=f._passCache[o],g=f.geometry._geometryAtlasAllocation||Sx,_=m.batchKey,x=g.atlas?g.atlas.geometry:f.geometry,y=m.shader,b=Xt(_,m.state),w=m.topology,v=f.material,S=0,T=0,B=0,C=v,D=!1;a&&r.captureMaterialTextures(v);for(let P=1;P<u;P++){f=h[d[P]],m=f._passCache[o];let I=m.batchKey,k=f.material,E=I!==_;if(!E&&(!a||k===v))continue;let L=!E&&v._textureSetId===k._textureSetId;if(L){if(D){v=k;continue}if(r.count-B+2>16){r.count=B,S=T,D=!0,y=p.ensureMergedShader(h[d[T]],n,c),v=k;continue}}let G=r.next();G.geometry=x,G.shader=y,G.globalBindGroup=t,G.batchBindGroup=a?D?C._getMergedBindGroup():v._getBindGroup():void 0,G.state=b,G.topology=w,G.batchKey=_,G.textureSetId=a?C._textureSetId:0,G.merged=a&&D,r.captureGeometry(x);let V=(r.count-1)*5,H=i.ensureCapacity(r.count);H[V]=g.indexCount??(x.indexCount||x.indexBuffer.data.length),H[V+1]=P-S,H[V+2]=g.firstIndex||0,H[V+3]=g.baseVertex||0,H[V+4]=S,S=P;let Z=k!==v;v=k,L||(E&&(g=f.geometry._geometryAtlasAllocation||Sx,_=I,x=g.atlas?g.atlas.geometry:f.geometry,b=Xt(I,m.state),w=m.topology),y=m.shader,T=P,B=r.count,C=k,D=!1),a&&Z&&(L?r.refreshMaterialBindings(k):r.captureMaterialTextures(k))}{let P=r.next();P.geometry=x,P.shader=y,P.globalBindGroup=t,P.batchBindGroup=a?D?C._getMergedBindGroup():v._getBindGroup():void 0,P.state=b,P.topology=w,P.batchKey=_,P.textureSetId=a?C._textureSetId:0,P.merged=a&&D,r.captureGeometry(x);let I=(r.count-1)*5,k=i.ensureCapacity(r.count);k[I]=g.indexCount??(x.indexCount||x.indexBuffer.data.length),k[I+1]=u-S,k[I+2]=g.firstIndex||0,k[I+3]=g.baseVertex||0,k[I+4]=S}r.endBuild()}}});var No,dr,Cu=M(()=>{Ct();No=A(R(),1),dr=new No.BufferResource({buffer:new ce({data:new Int32Array(1),usage:No.BufferUsage.STORAGE|No.BufferUsage.COPY_DST|No.BufferUsage.COPY_SRC,label:"EmptyBufferResource",shrinkToFit:!1})})});var Tx,l1,Uo,Tu=M(()=>{On();Tx=8,l1=(s,e,t,r,i)=>{let{center:o,radius:a}=s.boundsSphere;if(e[i]=o.x,e[i+1]=o.y,e[i+2]=o.z,e[i+3]=s.dynamic?-1:a+s._morphBoundsExpansion,s.morphTargetCount>0){let n=s._morphDeltaBase>=0;t[i+4]=n?s._morphDeltaBase:0,t[i+5]=n?s.morphTargetCount:0,t[i+6]=n&&s._geometryAtlasAllocation?.baseVertex||0}},Uo=class extends ds{constructor(s=100){super({stride:8,indexKey:"_geometryDataIndex",copier:l1,initialSize:s})}set(s){let e=s._geometryDataStore;return e!==this&&(e?.remove(s),s._geometryDataStore=this),super.set(s)}}});var Nn,Du,Sm=M(()=>{Ct();bu();Nn=A(R(),1),Du=class extends zo{constructor(e="DrawCalls",t=128){super(t);l(this,"drawCallsBuffer");this.drawCallsBuffer=new ce({data:this.drawCalls,usage:Nn.BufferUsage.INDIRECT|Nn.BufferUsage.STORAGE|Nn.BufferUsage.COPY_DST|Nn.BufferUsage.COPY_SRC,label:e,shrinkToFit:!1})}ensureCapacity(e){let t=this.drawCalls,r=super.ensureCapacity(e);return r!==t&&(this.drawCallsBuffer.data=r),r}upload(e){this.drawCallsBuffer.update(e*5*4)}copyCommandsFrom(e,t){this.ensureCapacity(t).set(e.drawCalls.subarray(0,t*5)),this.upload(t)}unload(){this.drawCallsBuffer?.unload()}destroy(){this.drawCallsBuffer&&(this.drawCallsBuffer.destroy(),this.drawCallsBuffer=null,super.destroy())}}});var Dx,Bu,Cm=M(()=>{Dx=A(R(),1),Bu=class extends Dx.BufferResource{constructor(s){super(s),this.buffer.off("change",this.onBufferChange,this)}}});function d1(s,e){let t=s,r=e;for(;r;)[t,r]=[r,t%r];return s/t*e}var hs,u1,Tm,$o,Pu=M(()=>{tt();Ct();au();Cm();hs=A(R(),1),u1=1024,Tm=16;$o=class{constructor(s){l(this,"data");l(this,"_retiredTextures",[]);l(this,"texture");l(this,"_buffer",null);l(this,"_retiredBuffers",[]);l(this,"_alignment",0);l(this,"_texelsPerUnit",0);l(this,"_end",0);l(this,"_freePlaces",new Map);l(this,"_dirtyQueue",[]);l(this,"_dirtyCount",0);l(this,"_ranges",new Uint32Array(64));l(this,"bufferVersion",0);l(this,"_bufferCallBytes",0);let{alignment:e,rendererType:t}=s;if(!(e>0))throw new Error(`MaterialDataStoreBuffer: renderer.limits.minUniformBufferOffsetAlignment is ${e}; the limits system fills it in after the renderer has a context`);this._alignment=d1(e,Tm),this._texelsPerUnit=this._alignment/Tm,this._bufferCallBytes=t===hs.RendererType.WEBGPU?iu:1/0,this.data=new Float32Array(et(u1*4)),this.texture=new hs.Texture({source:Us(this.data)})}enqueueDirty(s){!this.data||s._storeQueued||(s._storeQueued=!0,this._dirtyQueue[this._dirtyCount++]=s)}register(s){let e=s._uploadQueue;e===this&&s._materialIndex!==-1||(e&&e!==this&&e.remove(s),s._uploadQueue=this,s._storeQueued=!1,this._allocate(s),this.enqueueDirty(s))}remove(s){let e=s._materialIndex;if(e<0||(s._materialIndex=-1,!this.data))return;let t=this._units(s),r=this._freePlaces.get(t);r||this._freePlaces.set(t,r=[]),r.push(e)}uniformResource(s){let e=this._buffer??(this._buffer=new ce({data:this.data,usage:hs.BufferUsage.UNIFORM|hs.BufferUsage.COPY_DST,label:"MaterialStore"})),t=s._materialIndex*Tm,r=s._uniformResource;return r&&r.buffer===e&&r.offset===t||(r?.destroy(!1),r=s._uniformResource=new Bu({buffer:e,offset:t,size:this._units(s)*this._alignment})),r}update(){let s=this._dirtyQueue,e=this._dirtyCount;if(e===0)return;this._dirtyCount=0;let t=this.data,r=0,i=0,o=1/0,a=-1/0;for(let p=0;p<e;p++){let f=s[p];if(s[p]=null,f._uploadQueue!==this)continue;f._storeQueued=!1;let m=f.data._f32,g=f._materialIndex*4,_=g+m.length;if(t.set(m,g),r*2+2>this._ranges.length){let x=new Uint32Array(this._ranges.length*2);x.set(this._ranges),this._ranges=x}this._ranges[r*2]=g,this._ranges[r*2+1]=_,r++,i+=_-g,g<o&&(o=g),_>a&&(a=_)}if(r===0)return;let n=this._ranges,c=(a-o)*4,u=i*4,d=this.texture.source;if(r*16384+u<c)for(let p=0;p<r;p++)xt(d,n[p*2],n[p*2+1]);else xt(d,o,a);let h=this._buffer;if(h)if(c>=Lo&&r*this._bufferCallBytes+u<c)for(let p=0;p<r;p++){let f=n[p*2];h.update((n[p*2+1]-f)*4,f*4)}else h.update(c,o*4)}destroy(){if(this.data){this._buffer?.destroy();for(let s=0;s<this._retiredBuffers.length;s++)this._retiredBuffers[s].destroy();for(let s=0;s<this._retiredTextures.length;s++)this._retiredTextures[s].destroy(!0);this.texture.destroy(!0),this.data=null,this._buffer=null,this._retiredBuffers=null,this._retiredTextures=null,this.texture=null,this._freePlaces=null,this._dirtyQueue=null,this._dirtyCount=0,this._ranges=null}}_units(s){return Math.ceil(s.data._f32.byteLength/this._alignment)}_allocate(s){if(s._materialIndex>=0)return;let e=this._units(s),t=this._freePlaces.get(e)?.pop();if(t===void 0){let r=(this._end+e)*this._alignment;r>this.data.byteLength&&this._expand(r/4),t=this._end*this._texelsPerUnit,this._end+=e}s._materialIndex=t}_expand(s){let e=this.data.length*2;e<s&&(e=s),e=et(e);let t=new Float32Array(e);t.set(this.data),this.data=t,this._retiredTextures.push(this.texture),this.texture=new hs.Texture({source:Us(this.data)}),this._buffer&&(this._retiredBuffers.push(this._buffer),this._buffer=null),this.bufferVersion++}}});function Bx(s,e,t){let r=s.get(e);r||(r=[],s.set(e,r)),r.push(t)}function Px(s,e){let t=s+e;return e+(et(t)-t)}var Tt,h1,jo,Mu=M(()=>{tt();Ct();Tt=A(R(),1),h1=4,jo=class{constructor(s={}){l(this,"data");l(this,"_buffer",null);l(this,"_bufferResource",null);l(this,"bufferVersion",0);l(this,"_deltaCursor",0);l(this,"_deltaCapacity",0);l(this,"_weightCursor",0);l(this,"_freeSlots",new Map);l(this,"_freeDeltaBlocks",new Map);l(this,"_minDirty",1/0);l(this,"_maxDirty",-1/0);l(this,"_retiredBuffers",[]);l(this,"_texture",null);l(this,"_textureSource",null);this._deltaCapacity=s.deltaCapacity??4096;let e=Px(this._deltaCapacity,s.weightCapacity??1024);this.data=new Float32Array(this._deltaCapacity+e)}get buffer(){return this._buffer??(this._buffer=new ce({data:this.data,usage:Tt.BufferUsage.STORAGE|Tt.BufferUsage.COPY_DST|Tt.BufferUsage.COPY_SRC,label:"MorphStoreBuffer",shrinkToFit:!1}))}get bufferResource(){return this._bufferResource??(this._bufferResource=new Tt.BufferResource({buffer:this.buffer}))}get texture(){return this._texture||this._initTexture()}uploadDeltas(s){let e=s._morphStore;if(e===this)return;if(e){e.freeDeltas(s),(0,Tt.warn)(`MorphStoreBuffer: geometry #${s.uid} was packed by another renderer and draws unmorphed here`);return}let t=s._morphTargets;if(!t||t.length===0)return;let r=s.hasMorphNormals,i=r?8:h1,o=t.length,a=t[0].positions.length/3,n=a*o*i,c=this._freeDeltaBlocks.get(n),u;c&&c.length>0?u=c.pop():(u=this._deltaCursor,u+n>this._deltaCapacity&&this._growArena(u+n),this._deltaCursor+=n);let d=new Float64Array(o),h=this.data;for(let f=0;f<a;f++){let m=f*3;for(let g=0;g<o;g++){let _=u+(f*o+g)*i,x=t[g].positions,y=x[m],b=x[m+1],w=x[m+2];h[_]=y,h[_+1]=b,h[_+2]=w,h[_+3]=0;let v=y*y+b*b+w*w;if(v>d[g]&&(d[g]=v),r){let S=t[g].normals;h[_+4]=S[m],h[_+5]=S[m+1],h[_+6]=S[m+2],h[_+7]=0}}}let p=0;for(let f=0;f<o;f++)p+=Math.sqrt(d[f]);s._morphBoundsExpansion=p,s._morphDeltaBase=u,s._morphDeltaFloats=n,s._morphStore=this,s._morphTargets=null,this._markDirty(u,u+n-1)}freeDeltas(s){let e=s._morphDeltaBase;if(e<0)return;let t=s._morphDeltaFloats;s._morphDeltaBase=-1,s._morphDeltaFloats=0,s._morphStore=null,this.data&&Bx(this._freeDeltaBlocks,t,e)}sync(s){for(let t=0;t<s.length;t++)this.uploadDeltas(s[t].geometry);let e=this._deltaCapacity;for(let t=0;t<s.length;t++){let r=s[t],i=r._morph;i._store!==this&&(i._store?.freeSlot(i),this.allocSlot(i));let o=e+i._slot;i._weightIndex!==o&&(i._weightIndex=o,r._markStoreDirty()),this.writeWeights(i)}this.update()}allocSlot(s){let e=1;for(;e<s.weights.length;)e<<=1;let t=this._freeSlots.get(e),r;t&&t.length>0?r=t.pop():(r=this._weightCursor,this._deltaCapacity+r+e>this.data.length&&this._growWeights(r+e),this._weightCursor+=e),s._slot=r,s._slotSize=e,s._store=this}freeSlot(s){let e=s._slot;if(e<0)return;let t=s._slotSize;s._slot=-1,s._slotSize=0,s._store=null,this.data&&Bx(this._freeSlots,t,e)}writeWeights(s){let e=s.weights,t=this.data,r=this._deltaCapacity+s._slot,i=Math.min(e.length,s._slotSize),o=!1;for(let a=0;a<i;a++){let n=e[a];t[r+a]!==n&&(t[r+a]=n,o=!0)}o&&this._markDirty(r,r+i-1)}update(){this._minDirty>this._maxDirty||(this._buffer?.update((this._maxDirty-this._minDirty+1)*4,this._minDirty*4),this._textureSource&&xt(this._textureSource,this._minDirty,this._maxDirty+1),this._minDirty=1/0,this._maxDirty=-1/0)}_freeRetired(){for(let s=0;s<this._retiredBuffers.length;s++)this._retiredBuffers[s].destroy();this._retiredBuffers.length=0}destroy(){this.data&&(this._bufferResource?.destroy(!1),this._buffer?.destroy(),this._freeRetired(),this._texture?.destroy(!0),this._texture=null,this._textureSource=null,this.data=null,this._buffer=null,this._bufferResource=null)}_markDirty(s,e){s<this._minDirty&&(this._minDirty=s),e>this._maxDirty&&(this._maxDirty=e)}_growArena(s){let e=this._deltaCapacity;for(;e<s;)e*=2;this._reallocate(e,this.data.length-this._deltaCapacity)}_growWeights(s){let e=this.data.length-this._deltaCapacity;for(;e<s;)e*=2;this._reallocate(this._deltaCapacity,e)}_reallocate(s,e){e=Px(s,e);let t=new Float32Array(s+e);if(t.set(this.data.subarray(0,this._deltaCursor),0),t.set(this.data.subarray(this._deltaCapacity,this._deltaCapacity+this._weightCursor),s),this.data=t,this._deltaCapacity=s,this._buffer&&(this._retiredBuffers.push(this._buffer),this._buffer=null,this._bufferResource=null),this.bufferVersion++,this._textureSource){let{width:r,height:i}=Pr(this.data.length);this._textureSource.resource=this.data,(this._textureSource.width!==r||this._textureSource.height!==i)&&this._textureSource.resize(r,i),this._textureSource.update()}}_initTexture(){let{width:s,height:e}=Pr(this.data.length);return this._textureSource=new Tt.BufferImageSource({resource:this.data,width:s,height:e,format:"rgba32float",scaleMode:"nearest",alphaMode:"no-premultiply-alpha"}),this._texture=new Tt.Texture({source:this._textureSource}),this._texture}}});var Iu,p1,f1,ku,Dm=M(()=>{tt();Iu=A(R(),1),p1=1,f1=4294967295,ku=class{constructor(s=256){l(this,"data");l(this,"_source");l(this,"_texture");l(this,"_capacity",0);this.ensureCapacity(s)}get texture(){return this._texture}get capacity(){return this._capacity}ensureCapacity(s){if(s<=this._capacity)return;let e=Math.max(256,this._capacity);for(;e<s;)e*=2;this._capacity=e;let t=Math.min(e,Ns),r=Math.ceil(e/t);if(this.data=new Uint32Array(t*r*p1).fill(f1),!this._source){this._source=new Iu.BufferImageSource({resource:this.data,width:t,height:r,format:"r32uint",scaleMode:"nearest",alphaMode:"no-premultiply-alpha",label:"InstanceIndex"}),this._texture=new Iu.Texture({source:this._source});return}this._source.resource=this.data,(this._source.width!==t||this._source.height!==r)&&this._source.resize(t,r)}upload(s,e){s<e&&Sn(this._source,s,e)}unload(){this._source?.unload()}destroy(){this._texture&&(this._texture.destroy(!0),this._texture=null,this._source=null,this.data=null)}}});var hr,qo=M(()=>{fe();hr=class Mx{constructor(e,t=0){l(this,"normal");l(this,"constant",0);l(this,"type","plane");this.normal=e!==void 0?e:new z(1,0,0),this.constant=t}set(e,t){return this.normal.copyFrom(e),this.constant=t,this}setComponents(e,t,r,i){return this.normal.set(e,t,r),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copyFrom(e),this.constant=-(t.x*this.normal.x+t.y*this.normal.y+t.z*this.normal.z),this}copyFrom(e){return this.normal.copyFrom(e.normal),this.constant=e.constant,this}copyTo(e){return e.normal.copyFrom(this.normal),e.constant=this.constant,e}clone(){return new Mx().copyFrom(this)}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}normalize(e=this){e!==this&&e.copyFrom(this);let t=1/e.normal.magnitude();return e.normal.multiplyScalar(t),e.constant*=t,e}distanceToPoint(e){return this.normal.x*e.x+this.normal.y*e.y+this.normal.z*e.z+this.constant}projectPoint(e,t){return t||(t=new z),t.copyFrom(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}intersectsRay(e){return e.intersectsPlane(this)}applyMatrix4(e,t=this){t!==this&&t.copyFrom(this);let r=e.elements,i=r[0],o=r[1],a=r[2],n=r[4],c=r[5],u=r[6],d=r[8],h=r[9],p=r[10],f=t.normal.x,m=t.normal.y,g=t.normal.z,_=(c*p-u*h)*f+(a*h-o*p)*m+(o*u-a*c)*g,x=(u*d-n*p)*f+(i*p-a*d)*m+(a*n-i*u)*g,y=(n*h-c*d)*f+(o*d-i*h)*m+(i*c-o*n)*g,b=1/(Math.sqrt(_*_+x*x+y*y)||1),w=_*b,v=x*b,S=y*b,T=-t.constant*f,B=-t.constant*m,C=-t.constant*g,D=i*T+n*B+d*C+r[12],P=o*T+c*B+h*C+r[13],I=a*T+u*B+p*C+r[14];return t.normal.set(w,v,S),t.constant=-(D*w+P*v+I*S),t}toString(){return`[@pixi/3d/math:Plane normal=(${this.normal.x}, ${this.normal.y}, ${this.normal.z}) constant=${this.constant}]`}}});function Ho(s,e,t,r,i,o){let a=1/Math.sqrt(t*t+r*r+i*i);s[e]=t*a,s[e+1]=r*a,s[e+2]=i*a,s[e+3]=o*a}var Wo,Ru=M(()=>{qo();Wo=class Ix{constructor(e,t,r,i,o,a){l(this,"_planes");this._planes=new Float32Array(24);for(let n=0;n<24;n+=4)this._planes[n]=1;e!==void 0&&this._writePlane(0,e),t!==void 0&&this._writePlane(1,t),r!==void 0&&this._writePlane(2,r),i!==void 0&&this._writePlane(3,i),o!==void 0&&this._writePlane(4,o),a!==void 0&&this._writePlane(5,a)}get planesData(){return this._planes}set(e,t,r,i,o,a){return this._writePlane(0,e),this._writePlane(1,t),this._writePlane(2,r),this._writePlane(3,i),this._writePlane(4,o),this._writePlane(5,a),this}setFromProjectionMatrix(e){let t=e.elements,r=t[0],i=t[1],o=t[2],a=t[3],n=t[4],c=t[5],u=t[6],d=t[7],h=t[8],p=t[9],f=t[10],m=t[11],g=t[12],_=t[13],x=t[14],y=t[15],b=this._planes;return Ho(b,0,a-r,d-n,m-h,y-g),Ho(b,4,a+r,d+n,m+h,y+g),Ho(b,8,a+i,d+c,m+p,y+_),Ho(b,12,a-i,d-c,m-p,y-_),Ho(b,16,a-o,d-u,m-f,y-x),Ho(b,20,a+o,d+u,m+f,y+x),this}copyFrom(e){return this._planes.set(e._planes),this}copyTo(e){return e._planes.set(this._planes),e}clone(){return new Ix().copyFrom(this)}equals(e){let t=this._planes,r=e._planes;for(let i=0;i<24;i++)if(t[i]!==r[i])return!1;return!0}getPlane(e,t){t||(t=new hr);let r=e*4;return t.normal.set(this._planes[r],this._planes[r+1],this._planes[r+2]),t.constant=this._planes[r+3],t}containsPoint(e){let t=this._planes,r=e.x,i=e.y,o=e.z;for(let a=0;a<24;a+=4)if(t[a]*r+t[a+1]*i+t[a+2]*o+t[a+3]<0)return!1;return!0}intersectsBox(e){let t=this._planes,r=e.min.x,i=e.min.y,o=e.min.z,a=e.max.x,n=e.max.y,c=e.max.z;for(let u=0;u<24;u+=4){let d=t[u],h=t[u+1],p=t[u+2],f=d>0?a:r,m=h>0?n:i,g=p>0?c:o;if(d*f+h*m+p*g+t[u+3]<0)return!1}return!0}intersectsSphere(e){if(e.radius<0)return!1;let t=this._planes,r=e.center.x,i=e.center.y,o=e.center.z,a=-e.radius;for(let n=0;n<24;n+=4)if(t[n]*r+t[n+1]*i+t[n+2]*o+t[n+3]<a)return!1;return!0}toString(){return"[@pixi/3d/math:Frustum]"}_writePlane(e,t){let r=e*4;this._planes[r]=t.normal.x,this._planes[r+1]=t.normal.y,this._planes[r+2]=t.normal.z,this._planes[r+3]=t.constant}}});function g1(s){let e=s.elements;e[1]=-e[1],e[5]=-e[5],e[9]=-e[9],e[13]=-e[13]}function b1(s,e,t){let r=s.elements;r[0]+=e*r[3],r[4]+=e*r[7],r[8]+=e*r[11],r[12]+=e*r[15],r[1]+=t*r[3],r[5]+=t*r[7],r[9]+=t*r[11],r[13]+=t*r[15]}function _1(s){let e=s.elements;e[2]=.5*(e[2]+e[3]),e[6]=.5*(e[6]+e[7]),e[10]=.5*(e[10]+e[11]),e[14]=.5*(e[14]+e[15])}function Rx(s,e,t,r){b1(s,e.x,e.y),t&&g1(s),r&&_1(s)}function de(s){return s._cameraData??(s._cameraData=new Un(s.frustum))}var Fr,kx,Bm,m1,Un,Nt=M(()=>{fe();ye();Al();Ru();Fr=A(R(),1),kx=new z,Bm=new Fr.Point,m1={x:0,y:0};Un=class{constructor(s=new Wo){l(this,"uniformGroup");l(this,"bindGroup");l(this,"position",new z);l(this,"view",new O);l(this,"projection",new O);l(this,"viewProjection",new O);l(this,"previousViewProjection",new O);l(this,"viewportUvScale",new Fr.Point(1,1));l(this,"lightTiles",new Rl);l(this,"frustum");l(this,"frame",new Fr.Rectangle);l(this,"_currentSession",null);l(this,"_lastViewProjection",new O);l(this,"_hasHistory",!1);this.frustum=s,this.uniformGroup=new Fr.UniformGroup({uCameraPosition:{value:this.position,type:"vec3<f32>"},uViewMatrix:{value:this.view,type:"mat4x4<f32>"},uProjectionMatrix:{value:this.projection,type:"mat4x4<f32>"},uViewProjectionMatrix:{value:this.viewProjection,type:"mat4x4<f32>"},uPreviousViewProjectionMatrix:{value:this.previousViewProjection,type:"mat4x4<f32>"},uViewportUVScale:{value:this.viewportUvScale,type:"vec2<f32>"},uLightTileTransform:{value:this.lightTiles.tileTransform,type:"vec4<f32>"},uLightTiles:{value:this.lightTiles.masks,type:"vec4<i32>",size:To},uLightDepthMasks:{value:this.lightTiles.depthMasks,type:"vec4<i32>",size:Do},uLightDepthPlane:{value:this.lightTiles.depthPlane,type:"vec4<f32>"}}),this.uniformGroup.isStatic=!0,this.uniformGroup.ubo=!1,this.bindGroup=new Fr.BindGroup({camera:this.uniformGroup})}set(s,e,t,r=!1,i=!1,o=m1){return this.position.copyFrom(s),this.view.copyFrom(e),this.projection.copyFrom(t),Rx(this.projection,o,r,i),this.viewProjection.multiplyMatrices(this.projection,e),this.lightTiles.invalidate(),this.uniformGroup.update(),this}setViewportUvScale(s,e){return this.viewportUvScale.set(s,e),this.uniformGroup.update(),this}setViewport(s,e=!1){return this.lightTiles.setViewport(s,e)&&this.uniformGroup.update(),this}prepareLightTiles(s){this.lightTiles.prepare(s,this.viewProjection,this.view)&&this.uniformGroup.update()}syncFromCamera(s,e=!1,t=!1,r){s.worldTransform.extractPosition(kx);let{x:i,y:o}=s.jitter,a=r&&r.width>0&&r.height>0;Bm.set(a?2*i/r.width:0,a?-2*o/r.height:0),this.set(kx,s.view,s.projection,e,t,Bm);let n=this.previousViewProjection;return n.copyFrom(this._hasHistory?this._lastViewProjection:s.viewProjection),Rx(n,Bm,e,t),this._lastViewProjection.copyFrom(s.viewProjection),this._hasHistory=!0,this}destroy(){this.lightTiles.destroy(),this._currentSession=null,this.bindGroup.destroy(),this.uniformGroup.buffer?.destroy()}}});function Er(s,e){return s==="gpu"&&!e?"cpu":s}function Xs(s){let e=Mm[s];return e!==void 0?e:(Pm??(Pm=Au.isMobile.apple.device||(0,Au.isSafari)()),Pm?x1[s]:0)}function rt(s,e){let t=e[0],r=e[1],i=e[2],o=e[4],a=e[5],n=e[6],c=e[8],u=e[9],d=e[10],h=e[12],p=e[13],f=e[14];if(t===1&&a===1&&d===1&&r===0&&i===0&&o===0&&n===0&&c===0&&u===0&&h===0&&p===0&&f===0)return s;for(let m=0;m<6;m++){let g=m*4,_=s[g],x=s[g+1],y=s[g+2],b=t*_+r*x+i*y,w=o*_+a*x+n*y,v=c*_+u*x+d*y,S=1/Math.sqrt(b*b+w*w+v*v);$n[g]=b*S,$n[g+1]=w*S,$n[g+2]=v*S,$n[g+3]=(h*_+p*x+f*y+s[g+3])*S}return $n}var Au,Mm,x1,Pm,$n,Js=M(()=>{Au=A(R(),1);Mm={},x1={forward:5e4,shadow:2e4};$n=new Float32Array(24)});function Ko(s,e,t,r,i){let o=!1;return t.lastAtlasBufferVersion!==s.bufferVersion&&(t.lastAtlasBufferVersion=s.bufferVersion,o=!0),t.lastMaterialStoreBufferVersion!==e.bufferVersion&&(t.lastMaterialStoreBufferVersion=e.bufferVersion,o=!0),t.lastMorphStoreBufferVersion!==r.bufferVersion&&(t.lastMorphStoreBufferVersion=r.bufferVersion,o=!0),i&&t.lastGeometryStoreBufferVersion!==i.bufferVersion&&(t.lastGeometryStoreBufferVersion=i.bufferVersion,o=!0),o}var Fu=M(()=>{});function Lu(s,e,t,r,i){i.length=t;for(let o=1;o<=t;o++){let a=o/t,n=s*Math.pow(e/s,a),c=s+(e-s)*a;i[o-1]=r*n+(1-r)*c}return i}function zu(s,e){Ax.getInverse(s.viewProjection),zx.multiplyMatrices(e,Ax)}function y1(s,e){let t=zx.elements,r=1/0,i=-1/0,o=0,a=0;for(let n=0;n<2;n++){let c=n===0?s:e;for(let u=-1;u<=1;u+=2)for(let d=-1;d<=1;d+=2){let h=t[0]*d+t[4]*u+t[8]*c+t[12],p=t[1]*d+t[5]*u+t[9]*c+t[13],f=t[2]*d+t[6]*u+t[10]*c+t[14],m=t[3]*d+t[7]*u+t[11]*c+t[15],g=f/m;o+=h/m,a+=p/m,g<r&&(r=g),g>i&&(i=g)}}ps[0]=r,ps[1]=i,ps[2]=o*.125,ps[3]=a*.125}function Fx(s,e){let t=s.projection.elements;return(t[10]*-e+t[14])/(t[11]*-e+t[15])}function Gx(s,e,t){let r=s.elements,i=1/(e-t);r[10]=i,r[14]=e*i}function Eu(s,e,t){let r=2*e/t;return Math.floor(s/r)*r}function Gu(s,e,t,r,i,o=!0){y1(Fx(s,e),Fx(s,t));let a=s.projection.elements,n=s.mode==="orthographic"?1:t,c=n/a[5],u=n/a[0],d=(t-e)*.5,h=Math.sqrt(u*u+c*c+d*d),p=-ps[1]-h*Ox,f=-ps[0],m=Eu(ps[2],h,i),g=Eu(ps[3],h,i);r.makeOrthographic(m-h,m+h,g+h,g-h,p,f),o&&Gx(r,p,f)}function Ou(s,e,t,r,i=!0){s.applyMatrix4(e,Ex);let{min:o,max:a}=Ex,n=(a.x-o.x)*.5*1.1,c=(a.y-o.y)*.5*1.1,u=Eu((o.x+a.x)*.5,n,r),d=Eu((o.y+a.y)*.5,c,r),h=-a.z-Math.max(n,c)*Ox,p=-o.z;t.makeOrthographic(u-n,u+n,d+c,d-c,h,p),i&&Gx(t,h,p)}var Lx,Yo,Ax,zx,ps,Ex,Ox,jn=M(()=>{ye();Ne();Lx=4,Yo=.1,Ax=new O,zx=new O,ps=new Float64Array(4);Ex=new oe,Ox=4});function Lr(s){return!!(s.castShadow&&s._gpuShadowData&&s._worldVisible&&s._shadowDataIndex>=0)}function Vu(s){let e=s.cascades;if(e)for(let t=0;t<e.length;t++)e[t]?.cameraData.destroy();s.cullResults?.release()}function Hn(s,e,t){return!t&&(s===0||s>1&&e%s!==0)}function Qs(s,e){return s==="manual"?0:typeof s=="number"?s:s[e]??1}function je(s){return s.type!=="directional"||s.shadow.cascades===void 0?1:Math.min(Math.max(s.shadow.cascades,1),4)}function Nu(s,e){let t=qn[s],r=new Xo.TextureSource({width:t,height:t,format:"depth32float",scaleMode:"linear",viewDimension:"2d-array",autoGenerateMipmaps:!1,arrayLayerCount:e,compare:"less"});return new Xo.RenderTarget({colorTextures:0,depthStencilTexture:r})}function Uu(s,e,t,r){e.getInverse(s.worldTransform);let i=s.range||1e3,o=1,a=i;if(t.makePerspective(s.coneAngle*2*Xo.DEG_TO_RAD,1,o,a),r){let n=t.elements;n[10]=a/(o-a),n[14]=a*o/(o-a)}}var Xo,qn,Ee,Qe=M(()=>{Xo=A(R(),1),qn={low:512,medium:1024,high:2048,ultra:4096};Ee=16});function Jo(s,e,t){return new Vx.UniformGroup({uGlobalLightParams:{value:new Float32Array([0,0,0,0]),type:"vec4<f32>"},uTime:{value:0,type:"f32"},uFogColor:{value:new Float32Array([0,0,0]),type:"vec3<f32>"},uDisplayExposure:{value:1,type:"f32"},uFogParams:{value:new Float32Array([0,0,0]),type:"vec3<f32>"},uExposure:{value:1,type:"f32"},uHemisphereSky:{value:new Float32Array([0,0,0]),type:"vec3<f32>"},uHemisphereGround:{value:new Float32Array([0,0,0]),type:"vec3<f32>"},uHemisphereUp:{value:new Float32Array([0,1,0]),type:"vec3<f32>"},...t,uLightData:{value:s,type:"vec4<f32>",size:128},uShadowData:{value:e,type:"vec4<f32>",size:Ee*6}},{isStatic:!0,ubo:!0})}var Vx,$u=M(()=>{Qe();Vx=A(R(),1)});var ju,Im=M(()=>{ju={bindGroups:["local"],gl:{vertex:`#version 300 es
      {{header}}
      void main() {
          gl_Position = vec4(aPosition, 0.0, 1.0);
          vUv = aPosition * 0.5 + 0.5;
      }
    `,fragment:`#version 300 es
      {{header}}

      float geometrySchlickGGX(float NdotV, float roughness) {
          float a = roughness;
          float k = (a * a) / 2.0;
          return NdotV / (NdotV * (1.0 - k) + k);
      }

      float geometrySmith(vec3 N, vec3 V, vec3 L, float roughness) {
          float NdotV = max(dot(N, V), 0.0);
          float NdotL = max(dot(N, L), 0.0);
          float ggx1 = geometrySchlickGGX(NdotV, roughness);
          float ggx2 = geometrySchlickGGX(NdotL, roughness);
          return ggx1 * ggx2;
      }

      vec2 integrateBRDF(float NdotV, float roughness, uint sampleCount) {
          vec3 V = vec3(sqrt(1.0 - NdotV * NdotV), 0.0, NdotV);
          vec3 N = vec3(0.0, 0.0, 1.0);

          float A = 0.0;
          float B = 0.0;

          for(uint i = 0u; i < sampleCount; i++) {
              vec2 Xi = hammersley(i, sampleCount);
              vec3 H = importanceSampleGGX(Xi, N, roughness);
              vec3 L = normalize(2.0 * dot(V, H) * H - V);

              float NdotL = max(L.z, 0.0);
              float NdotH = max(H.z, 0.0);
              float VdotH = max(dot(V, H), 0.0);

              if(NdotL > 0.0) {
                  float G = geometrySmith(N, V, L, roughness);
                  float G_Vis = (G * VdotH) / (NdotH * NdotV);
                  float Fc = pow(1.0 - VdotH, 5.0);

                  A += (1.0 - Fc) * G_Vis;
                  B += Fc * G_Vis;
              }
          }

          return vec2(A / float(sampleCount), B / float(sampleCount));
      }

      out vec4 fragColor;

      void main() {
          float NdotV = vUv.x;
          float roughness = vUv.y;
          float clampedNdotV = max(NdotV, 0.001);
          float clampedRoughness = max(roughness, 0.01);
          
          vec2 result = integrateBRDF(clampedNdotV, clampedRoughness, uint(sampleCount));
          fragColor = vec4(result.x, result.y, 0.0, 1.0);
      }
    `}}});var qu,km=M(()=>{qu={bindGroups:["local"],gpu:`
{{header}}

fn geometrySchlickGGX(NdotV: f32, roughness: f32) -> f32 {
   let a = roughness;
   let k = (a * a) / 2.0;
   
   return NdotV / (NdotV * (1.0 - k) + k);
}

fn geometrySmith(N: vec3<f32>, V: vec3<f32>, L: vec3<f32>, roughness: f32) -> f32 {
   let NdotV = max(dot(N, V), 0.0);
   let NdotL = max(dot(N, L), 0.0);
   let ggx1 = geometrySchlickGGX(NdotV, roughness);
   let ggx2 = geometrySchlickGGX(NdotL, roughness);
   
   return ggx1 * ggx2;
}

fn integrateBRDF(NdotV: f32, roughness: f32, sampleCount: u32) -> vec2<f32> {
   let V = vec3<f32>(sqrt(1.0 - NdotV * NdotV), 0.0, NdotV);
   let N = vec3<f32>(0.0, 0.0, 1.0);
   
   var A = 0.0;
   var B = 0.0;
   
   for (var i = 0u; i < sampleCount; i++) {
       let Xi = hammersley(i, sampleCount);
       let H = importanceSampleGGX(Xi, N, roughness);
       let L = normalize(2.0 * dot(V, H) * H - V);
       
       let NdotL = max(L.z, 0.0);
       let NdotH = max(H.z, 0.0);
       let VdotH = max(dot(V, H), 0.0);
       
       if NdotL > 0.0 {
           let G = geometrySmith(N, V, L, roughness);
           let G_Vis = (G * VdotH) / (NdotH * NdotV);
           let Fc = pow(1.0 - VdotH, 5.0);
           
           A += (1.0 - Fc) * G_Vis;
           B += Fc * G_Vis;
       }
   }
   
   A = A / f32(sampleCount);
   B = B / f32(sampleCount);
   
   return vec2<f32>(A, B);
}

@vertex
fn mainVertex(input: VertexInput) -> VertexOutput {
  var output: VertexOutput;
  output.position = vec4<f32>(input.aPosition, 0.0, 1.0);
  output.vUv = vec2<f32>(input.aPosition.x * 0.5 + 0.5, -input.aPosition.y * 0.5 + 0.5);
  return output;
}

@fragment
fn mainFragment(input: FragmentInput) -> @location(0) vec4<f32> {
   let NdotV = input.vUv.x;
   let roughness = input.vUv.y;
   
   let clampedNdotV = max(NdotV, 0.001);
   
   let clampedRoughness = max(roughness, 0.01);
   
   let result = integrateBRDF(clampedNdotV, clampedRoughness, u32(local.sampleCount));
   
   return vec4<f32>(result.x, result.y, 0.0, 1.0);
}
`}});function Qo(s){let{renderer:e}=s,t=s.size??256,r=s.sampleCount??1024,i={name:"brdfLut",requires:[ko],attributes:{aPosition:"float32x2"},interStage:{vUv:"vec2<f32>"},bindings:{local:{sampleCount:"f32"}}},o=new pr.BindGroup({local:new pr.UniformGroup({sampleCount:{value:r,type:"f32"}})}),a=e.material3d.compileIsolatedShader([i],v1,{0:o}),n=pr.RenderTexture.create({width:t,height:t,format:"rg16float"}).source,c=new pr.Texture({source:n}),u=wt(),d=e.renderTarget.renderTarget?e.renderTarget.getBindState():null;return e.renderTarget.bind({target:n,clear:!0}),e.encoder.draw({geometry:u,shader:a,state:pr.State.default2d}),d&&e.renderTarget.bind(d),o.destroy(),a.destroy(),c}var pr,v1,Hu=M(()=>{Ks();Ql();Im();km();pr=A(R(),1),v1={bindGroups:["local"],gpu:qu.gpu,gl:ju.gl}});function Ku(s){return s+.5|0}function Hx(s,e,t,r,i,o,a){let n=Ku((s.x-t)*e),c=Ku((s.y-r)*e),u=Ku(s.width*e),d=Ku(s.height*e);return n<0&&(u+=n,n=0),c<0&&(d+=c,c=0),n>i.width-1&&(n=i.width-1),c>i.height-1&&(c=i.height-1),u>i.width-n&&(u=i.width-n),d>i.height-c&&(d=i.height-c),u<1&&(u=1),d<1&&(d=1),o&&(c=i.height-d-c),a.x=i.x+n,a.y=i.y+c,a.width=u,a.height=d,a}function Yu(s,e,t,r){let i=e.colorTexture.source;Am.width=i.pixelWidth,Am.height=i.pixelHeight;let o=t.type===Wn.RendererType.WEBGL&&e.isRoot;return Hx(s,i.resolution,0,0,Am,o,r)}function Zo(s,e,t,r){let i=de(s).frame;if(i.width<=0||i.height<=0)return null;let o=s.renderTexture!==null,a=o?1:r,n=de(e.view3d.camera).frame;return Hx(i,a,o?0:n.x,o?0:n.y,t,!o&&e.renderer.type===Wn.RendererType.WEBGL&&e.defaultTarget.isRoot,w1)}var Wn,w1,Am,Xu=M(()=>{Nt();Wn=A(R(),1),w1=new Wn.Rectangle,Am={x:0,y:0,width:0,height:0}});function S1(s,e,t){let{width:r,height:i}=s,{x:o,y:a}=s.anchor,{x:n,y:c,width:u,height:d}=e.viewport;ea.set((n-o)*r,(c-a)*i,u*r,d*i),gs.copyFrom(s.worldTransform),gs.tx-=t.x,gs.ty-=t.y}function Xx(s,e,t,r){return fs.clear(),fs.addFrame(s.x,s.y,s.x+s.width,s.y+s.height,e),r.x=fs.minX,r.y=fs.minY,r.width=fs.maxX-fs.minX,r.height=fs.maxY-fs.minY,r.fit(t)}function C1(s){let e=s.clippingPlane;if(!e)return;let t=s.projection.elements,{x:r,y:i,z:o}=e.normal,a=e.constant,n=(Math.sign(r)+t[8])/t[0],c=(Math.sign(i)+t[9])/t[5],u=-1,d=(1+t[10])/t[14],h=2/(r*n+i*c+o*u+a*d);t[2]=r*h,t[6]=i*h,t[10]=o*h+1,t[14]=a*h}function Jx(s,e,t,r){s.view.getInverse(s.worldTransform),s.computeProjection(e.width/e.height,s.projection);let{x:i,y:o,width:a,height:n}=e,{a:c,b:u,c:d,d:h,tx:p,ty:f}=t,{x:m,y:g,width:_,height:x}=r;Wx.set(a/2,0,0,i+a/2,0,-n/2,0,o+n/2,0,0,1,0,0,0,0,1),Kx.set(c,d,0,p,u,h,0,f,0,0,1,0,0,0,0,1),Yx.set(2/_,0,0,-(2*m)/_-1,0,-2/x,0,2*g/x+1,0,0,1,0,0,0,0,1),s.projection.premultiply(Yx.multiply(Kx).multiply(Wx)),C1(s),s.viewProjection.multiplyMatrices(s.projection,s.view),s.frustum.setFromProjectionMatrix(s.viewProjection)}function Em(s,e,t,r){S1(s,e,r);let i=Xx(ea,gs,t,de(e).frame);if(!(i.width<=0||i.height<=0))return Jx(e,ea,gs,i),i}function Lm(s,e,t){let{x:r,y:i,width:o,height:a}=s.viewport;ea.set(r*e,i*t,o*e,a*t),gs.identity(),ms.set(0,0,e,t);let n=Xx(ea,gs,ms,de(s).frame);if(!(n.width<=0||n.height<=0))return Jx(s,ea,gs,n),n}function ta(s,e){let t=de(s);if(t._currentSession===e)return;t._currentSession=e;let{view3d:r,renderer:i}=e;if(s.view3d!==r)throw new Error("A render pass camera must live in the View3D it draws from. Add it to the view first, e.g. `view.root.addChild(camera)`.");let o=i.type===st.RendererType.WEBGPU,a=s.renderTexture;if(a){let{frame:d,source:h}=a,p=Math.round(d.width*h.resolution),f=Math.round(d.height*h.resolution);Lm(s,p,f),t.setViewportUvScale(1,1),ms.set(0,0,p,f)}else Kn.x=0,Kn.y=0,Kn.width=e.defaultTarget.width,Kn.height=e.defaultTarget.height,Em(r,s,Kn,i.globalUniforms.globalUniformData.offset),s===r.camera&&Yu(t.frame,e.defaultTarget,i,e.viewport),r._graph.sceneViewport(e,ms),r._graph.setViewportUvScale(ms.width,ms.height,Fm),t.setViewportUvScale(Fm.x,Fm.y);let n=s===r.camera?ms:Zo(s,e,ms,r._graph.resolution);o&&n&&t.setViewport(n,!0);let c=a?i.renderTarget.getRenderTarget(a):e.defaultTarget,u=i.renderTarget.isFrontFaceInverted(c,e.defaultTarget.flipY);t.syncFromCamera(s,u,o,n)}function Yn(s,e){let t=de(s);t.prepareLightTiles(e);let{renderer:r}=e;r.type===st.RendererType.WEBGPU&&r.ubo.updateUniformGroup(t.uniformGroup)}var st,Wx,Kx,Yx,Kn,ms,Fm,ea,gs,fs,Ju=M(()=>{ye();Nt();Xu();st=A(R(),1),Wx=new O,Kx=new O,Yx=new O,Kn=new st.Rectangle,ms=new st.Rectangle,Fm=new st.Point,ea=new st.Rectangle,gs=new st.Matrix,fs=new st.Bounds});var id,Nm=M(()=>{id={x:0,y:1,z:0}});function bs(s,e,t,r){let i=s.intensity??1;Se(e,0,B1.setValue(s.skyColor),i),Se(t,0,P1.setValue(s.groundColor),i);let o=s.up??id,a=o.x*o.x+o.y*o.y+o.z*o.z,n=a>0?1/Math.sqrt(a):0;r[0]=o.x*n,r[1]=o.y*n,r[2]=o.z*n}var Um,B1,P1,Xn=M(()=>{Ce();Nm();Um=A(R(),1),B1=new Um.Color,P1=new Um.Color});var hd,$m=M(()=>{_u();Sm();hd=class{constructor(){l(this,"survivors",new Oo("survivors"));l(this,"indirectDrawData",new Du("survivorDrawCalls"));l(this,"bundle",null);l(this,"direct",!1);l(this,"countsDirtyId",0);l(this,"lastBundleCountsDirtyId",-1);l(this,"lastCommandListDirtyId",-1);l(this,"lastRangesDirtyId",-1);l(this,"lastBundleDirtyId",-1);l(this,"lastCameraBindGroup",null);l(this,"lastVisibilityDirtyId",-1)}sync(s,e){this.direct!==e&&(this.direct=e,this.bundle=null,this.lastVisibilityDirtyId=-1);let t=s.commandList.dirtyId,r=s.rangesDirtyId;if(this.lastCommandListDirtyId===t&&this.lastRangesDirtyId===r)return!1;let i=this.lastCommandListDirtyId===t,o=this.indirectDrawData.drawCalls,a=this.survivors.data;return this.indirectDrawData.copyCommandsFrom(s.drawData,s.commandList.count),this.survivors.ensureSize(s.view.count),(!i||this.direct||o!==this.indirectDrawData.drawCalls||a!==this.survivors.data)&&(this.bundle=null),this.lastCommandListDirtyId=t,this.lastRangesDirtyId=r,this.lastVisibilityDirtyId=-1,!0}isBundleStale(s,e){return this.lastBundleDirtyId!==s.gpuData.bundleDirtyId||this.lastCameraBindGroup!==e||this.direct&&this.lastBundleCountsDirtyId!==this.countsDirtyId}claimBundleRecorded(s,e){this.lastBundleDirtyId=s.gpuData.bundleDirtyId,this.lastCameraBindGroup=e,this.lastBundleCountsDirtyId=this.countsDirtyId}unload(){this.bundle=null,this.lastCommandListDirtyId=-1,this.lastRangesDirtyId=-1,this.lastBundleDirtyId=-1,this.lastCameraBindGroup=null,this.lastBundleCountsDirtyId=-1,this.lastVisibilityDirtyId=-1,this.survivors.unload(),this.indirectDrawData.unload()}reset(){this.unload()}destroy(){this.bundle=null,this.survivors.destroy(),this.indirectDrawData.destroy()}}});var Qn,ra,pd=M(()=>{$m();Qn=A(R(),1),ra=class{constructor(){l(this,"_byBatch",Object.create(null));l(this,"_lastMeshBatchesDirtyId",-1)}ensure(s,e=0){var r,i;let t=(r=this._byBatch)[i=s.uid]??(r[i]=[]);return t[e]??(t[e]=Qn.BigPool.get(hd))}get(s,e=0){return this._byBatch[s.uid]?.[e]}remove(s,e){let t=this._byBatch[s.uid],r=t?.[e];if(!(!t||!r))for(Qn.BigPool.return(r),t[e]=void 0;t.length>0&&!t[t.length-1];)t.pop()}removeDetached(s){let e=s._meshBatchesDirtyId;if(this._lastMeshBatchesDirtyId===e)return;this._lastMeshBatchesDirtyId=e;let t=s._meshBatches;for(let r in this._byBatch){let i=+r,o=!1;for(let a=0;a<t.length;a++)if(t[a].uid===i){o=!0;break}if(!o){for(let a of this._byBatch[i])a&&Qn.BigPool.return(a);delete this._byBatch[i]}}}unload(){for(let s in this._byBatch)for(let e of this._byBatch[s])e?.unload()}release(){for(let s in this._byBatch){for(let e of this._byBatch[s])e&&Qn.BigPool.return(e);delete this._byBatch[s]}this._lastMeshBatchesDirtyId=-1}}});var xd,jm=M(()=>{xd={name:"acesToneMapping",gpu:{header:`
fn acesTonemap(linearColor: vec3<f32>) -> vec3<f32> {
  let inMat = mat3x3<f32>(
    vec3<f32>(0.59719, 0.07600, 0.02840),
    vec3<f32>(0.35458, 0.90834, 0.13383),
    vec3<f32>(0.04823, 0.01566, 0.83777),
  );
  let outMat = mat3x3<f32>(
    vec3<f32>(1.60475, -0.10208, -0.00327),
    vec3<f32>(-0.53108, 1.10813, -0.07276),
    vec3<f32>(-0.07367, -0.00605, 1.07602),
  );

  var color = inMat * (linearColor * (1.0 / 0.6));

  let a = color * (color + vec3<f32>(0.0245786)) - vec3<f32>(0.000090537);
  let b = color * (0.983729 * color + vec3<f32>(0.4329510)) + vec3<f32>(0.238081);
  color = a / b;

  return clamp(outMat * color, vec3<f32>(0.0), vec3<f32>(1.0));
}
`,fragment:{end:`
  finalColor = acesTonemap(finalColor);
  finalColor = pow(finalColor, vec3<f32>(1.0 / 2.2));
`}},gl:{header:`
vec3 acesTonemap(vec3 linearColor) {
  const mat3 inMat = mat3(
    vec3(0.59719, 0.07600, 0.02840),
    vec3(0.35458, 0.90834, 0.13383),
    vec3(0.04823, 0.01566, 0.83777)
  );
  const mat3 outMat = mat3(
    vec3(1.60475, -0.10208, -0.00327),
    vec3(-0.53108, 1.10813, -0.07276),
    vec3(-0.07367, -0.00605, 1.07602)
  );

  vec3 color = inMat * (linearColor * (1.0 / 0.6));

  vec3 a = color * (color + 0.0245786) - 0.000090537;
  vec3 b = color * (0.983729 * color + 0.4329510) + 0.238081;
  color = a / b;

  return clamp(outMat * color, 0.0, 1.0);
}
`,fragment:{end:`
  finalColor = acesTonemap(finalColor);
  finalColor = pow(finalColor, vec3(1.0 / 2.2));
`}}}});var yd,qm=M(()=>{yd={name:"reinhardToneMapping",gpu:{fragment:{end:`
  finalColor = finalColor / (finalColor + vec3<f32>(1.0));

  finalColor = pow(finalColor, vec3<f32>(1.0 / 2.2));
`}},gl:{fragment:{end:`
  finalColor = finalColor / (finalColor + vec3(1.0));

  finalColor = pow(finalColor, vec3(1.0 / 2.2));
`}}}});var fr,sa=M(()=>{fr={name:"srgbEncode",gpu:{fragment:{end:`
  finalColor = pow(finalColor, vec3<f32>(1.0 / 2.2));
`}},gl:{fragment:{end:`
  finalColor = pow(finalColor, vec3(1.0 / 2.2));
`}}}});var vd,Hm=M(()=>{vd={name:"uncharted2ToneMapping",gpu:{header:`
fn uncharted2Curve(x: vec3<f32>) -> vec3<f32> {
  let A = 0.15;
  let B = 0.50;
  let C = 0.10;
  let D = 0.20;
  let E = 0.02;
  let F = 0.30;
  return ((x * (A * x + C * B) + D * E) / (x * (A * x + B) + D * F)) - E / F;
}

fn uncharted2Tonemap(color: vec3<f32>) -> vec3<f32> {
  let exposureBias = 2.0;
  let W = vec3<f32>(11.2);
  let curr = uncharted2Curve(color * exposureBias);
  let whiteScale = vec3<f32>(1.0) / uncharted2Curve(W);
  return curr * whiteScale;
}
`,fragment:{end:`
  finalColor = uncharted2Tonemap(finalColor);

  finalColor = pow(finalColor, vec3<f32>(1.0 / 2.2));
`}},gl:{header:`
vec3 uncharted2Curve(vec3 x) {
  float A = 0.15;
  float B = 0.50;
  float C = 0.10;
  float D = 0.20;
  float E = 0.02;
  float F = 0.30;
  return ((x * (A * x + C * B) + D * E) / (x * (A * x + B) + D * F)) - E / F;
}

vec3 uncharted2Tonemap(vec3 color) {
  float exposureBias = 2.0;
  vec3 W = vec3(11.2);
  vec3 curr = uncharted2Curve(color * exposureBias);
  vec3 whiteScale = vec3(1.0) / uncharted2Curve(W);
  return curr * whiteScale;
}
`,fragment:{end:`
  finalColor = uncharted2Tonemap(finalColor);

  finalColor = pow(finalColor, vec3(1.0 / 2.2));
`}}}});function ia(s){let e=s?Zs[s]:null;return e?[k1,e,R1,A1]:[]}var Zs,k1,R1,A1,Zn=M(()=>{jm();qm();sa();Hm();Zs={aces:xd,reinhard:yd,uncharted2:vd,none:fr,custom:null},k1={name:"outputStraightColor",gpu:{fragment:{end:"finalColor = select(finalColor, finalColor / fxColor.a, fxColor.a > 0.0001);"}},gl:{fragment:{end:"finalColor = fxColor.a > 0.0001 ? finalColor / fxColor.a : finalColor;"}}},R1={name:"outputPremultiplyColor",gpu:{fragment:{end:"finalColor = select(finalColor, finalColor * fxColor.a, fxColor.a > 0.0001);"}},gl:{fragment:{end:"finalColor = fxColor.a > 0.0001 ? finalColor * fxColor.a : finalColor;"}}},A1={name:"outputDither",gpu:{fragment:{end:"finalColor += (fract(52.9829189 * fract(dot(input.position.xy, vec2<f32>(0.06711056, 0.00583715)))) - 0.5) / 255.0 * fxColor.a;"}},gl:{fragment:{end:"finalColor += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0 * fxColor.a;"}}}});var qe,wd,F1,E1,L1,oa,Sd=M(()=>{Ks();Zn();qe=A(R(),1),wd={target:null,clear:qe.CLEAR.NONE},F1=new qe.Rectangle,E1={name:"colorOutputDraw",attributes:{aPosition:"float32x2"},bindings:{local:{uSource:"texture_2d<f32>",uOffset:"vec2<f32>"}}},L1={bindGroups:["local"],gpu:`
{{header}}

@vertex
fn mainVertex(input: VertexInput) -> VertexOutput {
  var output: VertexOutput;
  output.position = vec4<f32>(input.aPosition, 0.0, 1.0);
  return output;
}

@fragment
fn mainFragment(input: FragmentInput) -> @location(0) vec4<f32> {
  let fxColor = textureLoad(uSource, vec2<i32>(input.position.xy + local.uOffset), 0);
  var finalColor = fxColor.rgb;
  {{fragmentEnd}}
  return vec4<f32>(finalColor, fxColor.a);
}
`,gl:{vertex:`#version 300 es

{{header}}

void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`,fragment:`#version 300 es

{{header}}

out vec4 fragColor;

void main() {
  vec4 fxColor = texelFetch(uSource, ivec2(gl_FragCoord.xy + uOffset), 0);
  vec3 finalColor = fxColor.rgb;
  {{end}}
  fragColor = vec4(finalColor, fxColor.a);
}
`}},oa=class{constructor(s){l(this,"_renderer");l(this,"_uniforms",new qe.UniformGroup({uOffset:{value:new Float32Array(2),type:"vec2<f32>"}}));l(this,"_bindGroup");l(this,"_shaders",new Map);l(this,"_state");this._renderer=s,this._bindGroup=new qe.BindGroup({local:this._uniforms,uSource:qe.Texture.WHITE.source});let e=new qe.State;e.blend=!1,e.depthTest=!1,e.depthMask=!1,e.culling=!1,this._state=e}draw(s,e,t,r){let i=this._renderer,{viewport:o}=e,a=t.frame,n=t.source.resolution,c=Math.round(a.x*n),u=Math.round(a.y*n),d=this._uniforms.uniforms.uOffset;d[0]=o.x-c,d[1]=o.y-u,this._uniforms.update();let h="uniformBatch"in i.renderPipes?i.renderPipes.uniformBatch.getUboResource(this._uniforms):this._uniforms;this._bindGroup.setResource(h,"local"),this._bindGroup.setResource(e.target.colorTexture,"uSource");let p=this._shaders.get(r);p||(p=i.material3d.compileIsolatedShader([E1,...ia(r)],L1,{0:this._bindGroup}),this._shaders.set(r,p)),wd.target=t,wd.clear=t.noFrame?qe.CLEAR.COLOR:qe.CLEAR.NONE,i.renderTarget.bind(wd),wd.target=null,s.setViewport(F1.set(c,u,o.width,o.height)),s.renderGeometry(wt(),p,this._state),this._bindGroup.setResource(qe.Texture.WHITE.source,"uSource")}destroy(){for(let s of this._shaders.values())s.destroy();this._shaders=null,this._bindGroup.destroy()}}});function mr(s){return(s.cache??(s.sort==="key"?"auto":"never"))==="auto"}var ec=M(()=>{});var iy,oy,z1,G1,O1,V1,N1,U1,$1,j1,Wm,q1,H1,W1,aa,Cd=M(()=>{fe();ye();Ne();le();Jt();ke();or();Nt();jn();Qe();iy=new O,oy=new z,z1=new ve,G1=new oe,O1=new z,V1=.001,N1=.15,U1=3,$1=50,j1=.15,Wm=256,q1="Shadow: shadow.bounds and shadow.cascades are both set \u2014 cascades take precedence and the bounds box is ignored. Use bounds for a fixed region or cascades for a camera-following shadow, not both.",H1="Shadow auto-fit box spans a large scene, so shadows may look soft. Raise view3d.shadowQuality, set light.shadow.bounds to the area that needs shadows, or, for a scene the camera roams across, enable cascades: light.shadow.cascades = 3.",W1=`Too many shadow maps for the shadow budget of ${Ee}: each shadow-casting light takes one, or one per cascade. Lights past the budget render without shadows.`,aa=class extends Ge{constructor(e){super(e);l(this,"_renderTarget",null);l(this,"_layerCount",0);l(this,"_quality","medium");l(this,"_frameCount",0);l(this,"_hasCastersValue",!1);l(this,"_hasCastersFrame",-1);l(this,"_sceneCasterBounds",new oe);l(this,"_sceneBoundsFrame",-1);l(this,"_destroyed",!1);l(this,"targetVersion",0);l(this,"_view3d",null);l(this,"shadowMapHandle");this.shadowMapHandle=e.shadowMapHandle}get renderTarget(){return this._renderTarget===null&&(this._renderTarget=Nu(this._quality,Math.max(this._layerCount,1))),this._renderTarget}_growAtlas(e){e<=this._layerCount||(this._layerCount=Math.min(e,Ee),this._releaseTarget())}set quality(e){e!==this._quality&&(this._quality=e,this._releaseTarget())}get quality(){return this._quality}beginFrame(e){this._view3d=e,this.quality=e.shadowQuality,this._frameCount++,e._shadowDataList.reset()}unload(){this._releaseTarget()}_releaseTarget(){let e=this._renderTarget;if(!e)return;this._renderTarget=null,this.targetVersion++,this._view3d&&this._bindShadowSource(this._view3d,ts.source);let t=e.depthStencilTexture;e.destroy(),t.destroy()}_bindShadowSource(e,t){let{group:r,slot:i}=e._graph.globalTextureBindings.shadowMap;r.getResource(i)!==t&&(r.setResource(t,i),e._invalidateBundleCaches())}setup(e){e.produce(this.shadowMapHandle)}condition(e){let t=e.lights;for(let r=0;r<t.length;r++)if(t[r].canCastShadow)return this._hasCasters(e.view3d);return!1}_hasCasters(e){if(this._hasCastersFrame===this._frameCount)return this._hasCastersValue;this._hasCastersFrame=this._frameCount;let t=e._meshBatches,r=!1;for(let i=0;i<t.length&&!r;i++)r=(t[i].drawLists[this.bit]?.view.count??0)>0;return this._hasCastersValue=r,r}getShadowGPUData(e){return e._gpuShadowData??(e._gpuShadowData={inverseLightMatrix:new O,lightProjectionMatrix:new O,targetVersion:this.targetVersion})}_cascadeSlot(e,t){var i;let r=(i=this.getShadowGPUData(e)).cascades??(i.cascades=[]);return r[t]??(r[t]={cameraData:new Un,bias:0,normalBias:0,mapSize:0,cascadeCount:0,splits:null,needsRender:!0})}_commitCascadeCamera(e,t,r){iy.getInverse(t),iy.extractPosition(oy);let i=e.cameraData;i.set(oy,t,r),i.frustum.setFromProjectionMatrix(i.viewProjection)}updateLightShadowData(e,t){if(!e.canCastShadow)return;let r=t.camera,i=this.getShadowGPUData(e),{inverseLightMatrix:o,lightProjectionMatrix:a}=i,n=i.targetVersion!==this.targetVersion,c=qn[this._quality],u=e._shadowRefreshRequested,d=e.shadow.update,h=e.shadow.bias??V1;if(e.type==="spot"||e.shadow.cascades===void 0){let x=this._cascadeSlot(e,0),y=Hn(Qs(d,0),this._frameCount,u);if(!y)if(e.type==="spot")Uu(e,o,a,this._applyZRangeFix),this._commitCascadeCamera(x,o,a),x.normalBias=e.shadow.normalBias??N1;else{let b=e.shadow.bounds??this._resolveAutoShadowBounds(e,t,c);b!==void 0&&!b.isEmpty()&&(o.getInverse(e.worldTransform),Ou(b,o,a,c,this._applyZRangeFix),this._commitCascadeCamera(x,o,a),x.normalBias=this._resolveNormalBias(e,a,c))}x.bias=h,x.mapSize=c,x.cascadeCount=0,x.splits=null,x.needsRender=n||!y;return}e.shadow.bounds!==void 0&&ue("pixijs-3d-shadow-bounds-cascades",q1),o.getInverse(e.worldTransform);let p=je(e),f=e.shadow.lambda,m=Math.min(e.shadow.maxDistance??$1,r.far),g=this._cascadeSlot(e,0),_=g.splits??(g.splits=[]);Lu(r.near,m,p,f,_),zu(r,o);for(let x=0;x<p;x++){let y=x===0?g:this._cascadeSlot(e,x),b=Hn(Qs(d,x),this._frameCount,u);if(!b){let w=x===0?r.near:_[x-1];Gu(r,w,_[x],a,c,this._applyZRangeFix),this._commitCascadeCamera(y,o,a),y.normalBias=this._resolveNormalBias(e,a,c)}y.bias=h,y.mapSize=c,y.cascadeCount=x===0&&p>1?p:0,x>0&&(y.splits=null),y.needsRender=n||!b}}_completeShadowUpdate(e){e._gpuShadowData&&(e._gpuShadowData.targetVersion=this.targetVersion),e._shadowRefreshRequested=!1}_resolveAutoShadowBounds(e,t,r){let i=this._countSceneCasters(t),o=e._autoShadowBounds;if(i>Wm&&e._autoShadowBoundsFrozen)return o??void 0;let a=this._ensureSceneCasterBounds(t);if(a.isEmpty())return o??void 0;let n=o??(e._autoShadowBounds=new oe);return n.copyFrom(a),i<=Wm?e._autoShadowBoundsFrozen=!1:(e._autoShadowBoundsFrozen=!0,ue("pixijs-3d-shadow-autofit-cap",`Shadow auto-fit: ${i} shadow casters is over the auto-measure cap (${Wm}), so the shadow box was fitted once and frozen. If casters move or spawn outside it, set shadow.bounds, enable shadow.cascades, or call light.fitShadowBounds() after changes.`)),this._warnIfShadowBoxLarge(n,r),n}_countSceneCasters(e){let t=0,r=e._meshBatches;for(let i=0;i<r.length;i++){let o=r[i];if(!o.renderData._worldVisible)continue;let a=o.drawLists[this.bit];a&&(t+=a.view.count)}return t}_ensureSceneCasterBounds(e){if(this._sceneBoundsFrame===this._frameCount)return this._sceneCasterBounds;this._sceneBoundsFrame=this._frameCount;let t=this._sceneCasterBounds.makeEmpty(),r=e._meshBatches;for(let i=0;i<r.length;i++){let o=r[i];if(!o.renderData._worldVisible)continue;let a=o.drawLists[this.bit];if(!a||a.view.count===0)continue;let n=i===0?null:o.renderData.worldTransform,c=a.view.items,u=a.view.renderableIndices;for(let d=0;d<a.view.count;d++){let h=c[u[d]];if(h._worldVisible===0)continue;let p=h.boundingSphere;if(p.radius<0)continue;let f=n?p.applyMatrix4(n,z1):p;t.union(f.getBounds(G1))}}return t}_warnIfShadowBoxLarge(e,t){if(e.isEmpty())return;let r=e.getSize(O1);Math.max(r.x,r.y,r.z)/t>j1&&ue("pixijs-3d-shadow-autofit-large",H1)}_resolveNormalBias(e,t,r){if(e.shadow.normalBias!==void 0)return e.shadow.normalBias;let i=2/(t.elements[0]*r);return U1*i}prepareShadow(e,t){let r=t._shadowDataList,i=this._claimShadowSlots(e,t,r.count);if(i===0)return;this._growAtlas(r.count+i),this.updateLightShadowData(e,t);let o=this.getShadowGPUData(e).cascades;for(let a=0;a<i;a++)r.add(o[a])}_claimShadowSlots(e,t,r){let i=e.canCastShadow&&this._hasCasters(t),o=je(e);return i&&r+o<=Ee?(e._shadowDataIndex=r,o):(i&&ue("pixijs-3d-shadow-budget",W1),e._shadowDataIndex=-1,0)}destroy(){this._destroyed||(this._destroyed=!0,this._view3d=null,this._releaseTarget(),super.destroy())}}});function Bd(s,e,t){let r=t.x,i=t.y,o=t.z,a=s.items,n=s.renderableIndices,c=s.count;for(let u=0;u<c;u++){let d=a[n[u]],h=d._storeIndex*24,p=e[h+12]-r,f=e[h+13]-i,m=e[h+14]-o;d._sortKey=-(p*p+f*f+m*m)}s.sortForced(u=>u._sortKey)}function Pd(s,e){let t=e.x,r=e.y,i=e.z,o=s.items,a=s.renderableIndices,n=s.count;for(let c=0;c<n;c++){let u=o[a[c]],d=u.worldTransform.elements,h=d[12]-t,p=d[13]-r,f=d[14]-i;u._sortKey=-(h*h+p*p+f*f)}s.sortForced(c=>c._sortKey)}function Md(s,e,t,r){let i=e.x,o=e.y,a=e.z,n=r.elements,c=s.items,u=s.renderableIndices,d=s.count;for(let h=0;h<d;h++){let p=c[u[h]],f=p._storeIndex*24,m=t[f+12],g=t[f+13],_=t[f+14],x=n[0]*m+n[4]*g+n[8]*_+n[12],y=n[1]*m+n[5]*g+n[9]*_+n[13],b=n[2]*m+n[6]*g+n[10]*_+n[14],w=x-i,v=y-o,S=b-a;p._sortKey=-(w*w+v*v+S*S)}s.sortForced(h=>h._sortKey)}var Id=M(()=>{});var na,kd=M(()=>{na={name:"alphaOpaque",gpu:{fragment:{end:`
  alpha = 1.0;
`}},gl:{fragment:{end:`
  alpha = 1.0;
`}}}});var gr,Rd=M(()=>{Al();gr={name:"camera",bindings:{camera:{uCameraPosition:"vec3<f32>",uViewMatrix:"mat4x4<f32>",uProjectionMatrix:"mat4x4<f32>",uViewProjectionMatrix:"mat4x4<f32>",uPreviousViewProjectionMatrix:"mat4x4<f32>",uViewportUVScale:"vec2<f32>",uLightTileTransform:"vec4<f32>",uLightTiles:`array<vec4<i32>, ${To}>`,uLightDepthMasks:`array<vec4<i32>, ${Do}>`,uLightDepthPlane:"vec4<f32>"}}}});function Km(s,e,t,r){let i=`
fn decodeColor(c: vec3<f32>) -> vec3<f32> { return ${e.replace("VEC3","vec3<f32>")}; }
fn inputTint(linearTint: vec4<f32>, displayTint: vec4<f32>) -> vec4<f32> { return ${t}Tint; }
fn inputExposure(linearExposure: f32, displayExposure: f32) -> f32 { return ${t}Exposure; }
fn decodeFrame(c: vec3<f32>) -> vec3<f32> { return ${r.replace("VEC3","vec3<f32>")}; }
`,o=`
vec3 decodeColor(vec3 c) { return ${e.replace("VEC3","vec3")}; }
vec4 inputTint(vec4 linearTint, vec4 displayTint) { return ${t}Tint; }
float inputExposure(float linearExposure, float displayExposure) { return ${t}Exposure; }
vec3 decodeFrame(vec3 c) { return ${r.replace("VEC3","vec3")}; }
`;return{name:s,gpu:{header:i},gl:{header:o}}}function ca(s,e,t){if(!e)return Y1;let r=s._skipsToneCurve||e===fr;return s.colorSpace==="display"&&!s.lit&&r&&!t?ei:K1}var K1,Y1,ei,Ad=M(()=>{sa();K1=Km("colorSpaceLinear","pow(c, VEC3(2.2))","linear","pow(c, VEC3(2.2))"),Y1=Km("colorSpaceLinearFrames","pow(c, VEC3(2.2))","linear","c"),ei=Km("colorSpaceDisplay","c","display","c")});var la,Fd=M(()=>{la={name:"doubleSidedNormal",gpu:{fragment:{material:`
  normal = select(-normal, normal, input.frontFacing);
`}},gl:{fragment:{material:`
  if (!gl_FrontFacing) {
    normal = -normal;
  }
`}}}});var ua,zd=M(()=>{ua={name:"flatShading",gpu:{fragment:{material:`
  let flatNormal = normalize(cross(dpdx(input.vPosition), dpdy(input.vPosition)));
  normal = select(-flatNormal, flatNormal, dot(flatNormal, normal) >= 0.0);
`}},gl:{fragment:{material:`
  vec3 flatNormal = normalize(cross(dFdx(vPosition), dFdy(vPosition)));
  normal = dot(flatNormal, normal) >= 0.0 ? flatNormal : -flatNormal;
`}}}});function cy(s){return{name:s?"instanceFetchMaterial":"instanceFetch",bindings:{global:{uMeshStoreTexture:"texture_2d<u32>",uRenderInstanceTexture:"texture_2d<u32>",batchTransform:{uBatchWorldMatrix:"mat4x4<f32>"}}},gl:{vertex:{header:`
      uniform int uInstanceBase;

      uvec4 fetchStoreTexel(int texel) {
        return texelFetch(uMeshStoreTexture, ${Oe("texel")}, 0);
      }
      `,input:`
      int instanceSlot = uInstanceBase + gl_InstanceID;
      uvec4 renderInstance = texelFetch(uRenderInstanceTexture, ${Oe("instanceSlot")}, 0);

      int storeTexel = int(renderInstance.x) * ${X1};

      modelMatrix = uBatchWorldMatrix * mat4(
        uintBitsToFloat(fetchStoreTexel(storeTexel)),
        uintBitsToFloat(fetchStoreTexel(storeTexel + 1)),
        uintBitsToFloat(fetchStoreTexel(storeTexel + 2)),
        uintBitsToFloat(fetchStoreTexel(storeTexel + 3)));

      uvec4 indexLanes = fetchStoreTexel(storeTexel + ${ay.texel});
      float bonePitIndex = float(indexLanes.${ay.component});
      vec2 morphData = vec2(
        float(fetchStoreTexel(storeTexel + ${ny.texel}).${ny.component}),
        float(int(indexLanes.${Q1.component})));
      ${s?`vMaterialIndex = indexLanes.${Z1.component};`:""}
      `}}}}var X1,J1,Nd,ay,Q1,ny,Z1,da,Ud,rc=M(()=>{tt();X1=6,J1=["x","y","z","w"],Nd=s=>({texel:s>>2,component:J1[s&3]}),ay=Nd(16),Q1=Nd(18),ny=Nd(20),Z1=Nd(17);da=cy(!1),Ud=cy(!0)});function ha(s,e){let t=Et(s).length,r=e==="direct"&&Object.keys(sr(s)).length>0,i=`${t}|${e}|${r}`,o=ly.get(i);if(o)return o;let a=Object.fromEntries(Array.from({length:t},(n,c)=>c).flatMap(n=>[[`uMaterialTexture${n}`,"texture_2d<f32>"],[`uMaterialSampler${n}`,"sampler"]]));return r&&(a.material="uniform<Material>"),o={name:`materialBindings:${t}:${e}${r?":material":""}`,bindings:{batch:a}},ly.set(i,o),o}var ly,$d=M(()=>{ao();uo();ly=new Map});function eS(s){return`
  let bbRight = vec3<f32>(camera.uViewMatrix[0][0], camera.uViewMatrix[1][0], camera.uViewMatrix[2][0]);
  let bbUp    = vec3<f32>(camera.uViewMatrix[0][1], camera.uViewMatrix[1][1], camera.uViewMatrix[2][1]);
  let bbNormal = cross(bbRight, bbUp);

  let bbScaleX = length(modelMatrix[0].xyz);
  let bbScaleY = length(modelMatrix[1].xyz);
  let bbScaleZ = length(modelMatrix[2].xyz);

  worldPosition = vec4<f32>(
    modelMatrix[3].xyz
      + bbRight * (position.x * bbScaleX)
      + bbUp * (position.y * bbScaleY)
      + bbNormal * (position.z * bbScaleZ),
    1.0
  );
  clipPosition = camera.uViewProjectionMatrix * worldPosition;
${s?dy:""}`}function tS(s){return`
  vec3 bbRight = vec3(uViewMatrix[0][0], uViewMatrix[1][0], uViewMatrix[2][0]);
  vec3 bbUp    = vec3(uViewMatrix[0][1], uViewMatrix[1][1], uViewMatrix[2][1]);
  vec3 bbNormal = cross(bbRight, bbUp);

  float bbScaleX = length(modelMatrix[0].xyz);
  float bbScaleY = length(modelMatrix[1].xyz);
  float bbScaleZ = length(modelMatrix[2].xyz);

  worldPosition = vec4(
    modelMatrix[3].xyz
      + bbRight * (position.x * bbScaleX)
      + bbUp * (position.y * bbScaleY)
      + bbNormal * (position.z * bbScaleZ),
    1.0
  );
  gl_Position = uViewProjectionMatrix * worldPosition;
${s?hy:""}`}function rS(s){return`
  let bbColX = modelMatrix[0].xyz;
  let bbColY = modelMatrix[1].xyz;
  let bbScaleX = length(bbColX);
  let bbScaleY = length(bbColY);
  let bbScaleZ = length(modelMatrix[2].xyz);
  let bbCentre = modelMatrix[3].xyz;

  var bbUp = vec3<f32>(0.0, 1.0, 0.0);
  if (bbScaleY > 1e-8) { bbUp = bbColY / bbScaleY; }

  let bbToCam = camera.uCameraPosition - bbCentre;
  let bbFlat = bbToCam - bbUp * dot(bbToCam, bbUp);
  let bbFlatLenSq = dot(bbFlat, bbFlat);

  var bbRight = vec3<f32>(1.0, 0.0, 0.0);
  if (bbFlatLenSq > 1e-8) {
    bbRight = cross(bbUp, bbFlat) * inverseSqrt(bbFlatLenSq);
  } else if (bbScaleX > 1e-8) {
    bbRight = bbColX / bbScaleX;
  }

  let bbNormal = cross(bbRight, bbUp);

  worldPosition = vec4<f32>(
    bbCentre
      + bbRight * (position.x * bbScaleX)
      + bbUp * (position.y * bbScaleY)
      + bbNormal * (position.z * bbScaleZ),
    1.0
  );
  clipPosition = camera.uViewProjectionMatrix * worldPosition;
${s?dy:""}`}function sS(s){return`
  vec3 bbColX = modelMatrix[0].xyz;
  vec3 bbColY = modelMatrix[1].xyz;
  float bbScaleX = length(bbColX);
  float bbScaleY = length(bbColY);
  float bbScaleZ = length(modelMatrix[2].xyz);
  vec3 bbCentre = modelMatrix[3].xyz;

  vec3 bbUp = vec3(0.0, 1.0, 0.0);
  if (bbScaleY > 1e-8) { bbUp = bbColY / bbScaleY; }

  vec3 bbToCam = uCameraPosition - bbCentre;
  vec3 bbFlat = bbToCam - bbUp * dot(bbToCam, bbUp);
  float bbFlatLenSq = dot(bbFlat, bbFlat);

  vec3 bbRight = vec3(1.0, 0.0, 0.0);
  if (bbFlatLenSq > 1e-8) {
    bbRight = cross(bbUp, bbFlat) * inversesqrt(bbFlatLenSq);
  } else if (bbScaleX > 1e-8) {
    bbRight = bbColX / bbScaleX;
  }

  vec3 bbNormal = cross(bbRight, bbUp);

  worldPosition = vec4(
    bbCentre
      + bbRight * (position.x * bbScaleX)
      + bbUp * (position.y * bbScaleY)
      + bbNormal * (position.z * bbScaleZ),
    1.0
  );
  gl_Position = uViewProjectionMatrix * worldPosition;
${s?hy:""}`}function pa(s,e){let t=`${s}:${e}`,r=uy[t];if(r)return r;if(s==="none")throw new Error("[meshBillboardBits] billboardMode 'none' has no bit \u2014 the caller must skip injection.");let i=s==="spherical",o={name:`meshBillboard${i?"Spherical":"Cylindrical"}${e?"Lit":""}`,gpu:{vertex:{afterTransform:i?eS(e):rS(e)}},gl:{vertex:{afterTransform:i?tS(e):sS(e)}}};return uy[t]=o,o}var dy,hy,uy,jd=M(()=>{dy=`
  worldNormal = bbRight * normal.x + bbUp * normal.y + bbNormal * normal.z;
`,hy=`
  worldNormal = bbRight * normal.x + bbUp * normal.y + bbNormal * normal.z;
`;uy=Object.create(null)});var fa,qd=M(()=>{fa={name:"normal",attributes:{aNormal:"float32x3"},gpu:{vertex:{input:"normal = input.aNormal;"}},gl:{vertex:{input:"normal = aNormal;"}}}});var ma,Hd=M(()=>{Bn();ma={name:"normalMapping",requires:[as],gpu:{fragment:{material:`
  let normalMapSample = sampleNormal(input.vUV).rgb;
  var tangentNormal = normalMapSample * 2.0 - 1.0;
  tangentNormal = vec3<f32>(tangentNormal.xy * material.normalScale, tangentNormal.z);
  let tbnMatrix = calculateTBN(normal, input.vPosition, input.vUV);
  normal = normalize(tbnMatrix * tangentNormal);
`}},gl:{fragment:{material:`
  {
  vec3 normalMapSample = sampleNormal(vUV).rgb;
  vec3 tangentNormal = normalMapSample * 2.0 - 1.0;
  tangentNormal.xy *= material.normalScale;
  mat3 tbnMatrix = calculateTBN(normal, vPosition, vUV);
  normal = normalize(tbnMatrix * tangentNormal);
  }
`}}}});var ga,Wd=M(()=>{ga={name:"no-shadow",gpu:{header:`
    fn calculateShadow(
      shadowDataIndex: f32,
      cascadeCount: f32,
      worldPos: vec3<f32>,
      normal: vec3<f32>,
      NdotL: f32
    ) -> f32 {
      return 1.0;
    }
    `},gl:{header:`
    float calculateShadow(
      Light light,
      vec3 worldPos,
      vec3 normal,
      float NdotL
    ) {
      return 1.0;
    }
    `}}});function ba(s){let e=py[s];if(e)return e;if((0,fy.getAttributeInfoFromFormat)(s).size<3)throw new Error(`[positionBit] aPosition needs three components, got ${s}`);let t=s==="float32x3"?"aPosition":"aPosition.xyz",r={name:`position:${s}`,attributes:{aPosition:s},gpu:{vertex:{input:`position = vec4<f32>(vec3<f32>(input.${t}), 1.0);`}},gl:{vertex:{input:`position = vec4(vec3(${t}), 1.0);`}}};return py[s]=r,r}var fy,py,Kd=M(()=>{fy=A(R(),1),py=Object.create(null)});var _a,_s,xa,xs,Yd,Xd,ya,ys=M(()=>{_a={transform:"mat4x4<f32>",bonePitIndex:"u32",materialIndex:"u32",geometryDataIndex:"u32",visibility:"u32",morphWeightIndex:"u32"},_s={boundsCenter:"vec3<f32>",boundsRadius:"f32",morphDeltaBase:"u32",morphTargetCount:"u32",baseVertex:"u32",_pad:"u32"},xa={id:"u32"},xs={rows:"mat3x4<f32>"},Yd={position:"vec3<f32>",kind:"f32",color:"vec3<f32>",rangeSq:"f32",direction:"vec3<f32>",coneCos:"f32",innerConeCos:"f32",shadowDataIndex:"f32",cascadeCount:"f32",radiusPow4:"f32"},Xd={position:"vec3<f32>",type:"f32",color:"vec3<f32>",rangeSq:"f32",direction:"vec3<f32>",coneCos:"f32",innerConeCos:"f32",shadowDataIndex:"f32",radiusPow4:"f32"},ya={lightSpaceMatrix:"mat4x4<f32>",shadowParams:"vec4<f32>",cascadeSplits:"vec4<f32>"}});var va,Jd=M(()=>{va={hard:[[0,0]],pcf:[[-1,-1],[1,-1],[-1,1],[1,1]],"pcf-high":[[-2,-2],[0,-2],[2,-2],[-2,0],[0,0],[2,0],[-2,2],[0,2],[2,2]]}});var wa,Qd=M(()=>{wa={name:"tangentNormalMapping",attributes:{aTangent:"float32x4"},interStage:{vTangent:"vec3<f32>",vBitangent:"vec3<f32>"},gpu:{vertex:{input:`
    tangent = input.aTangent.xyz;
  `,end:`
  let worldTangent = normalize(modelMatrix3 * tangent);
  let worldBitangent = cross(worldNormal, worldTangent) * input.aTangent.w;
  output.vTangent = worldTangent;
  output.vBitangent = worldBitangent;
`},fragment:{material:`
  let normalMapSample = sampleNormal(input.vUV).rgb;
  var tangentNormal = normalMapSample * 2.0 - 1.0;
  tangentNormal = vec3<f32>(tangentNormal.xy * material.normalScale, tangentNormal.z);
  let tbnMatrix = mat3x3<f32>(
    normalize(input.vTangent),
    normalize(input.vBitangent),
    normal
  );
  normal = normalize(tbnMatrix * tangentNormal);
`}},gl:{vertex:{input:`
    tangent = aTangent.xyz;
  `,end:`
  vec3 worldTangent = normalize(modelMatrix3 * tangent);
  vec3 worldBitangent = cross(worldNormal, worldTangent) * aTangent.w;
  vTangent = worldTangent;
  vBitangent = worldBitangent;
`},fragment:{material:`
  vec3 normalMapSample = sampleNormal(vUV).rgb;
  vec3 tangentNormal = normalMapSample * 2.0 - 1.0;
  tangentNormal.xy *= material.normalScale;
  mat3 tbnMatrix = mat3(
    normalize(vTangent),
    normalize(vBitangent),
    normal
  );
  normal = normalize(tbnMatrix * tangentNormal);
`}}}});function Sa(s){let e=my[s];if(e)return e;let t={name:`uvs:${s}`,overrideDefs:{HAS_UVS:{type:"u32",required:!0}},attributes:{aUV:s},gpu:{vertex:{input:"uv = vec2<f32>(input.aUV);"}},gl:{vertex:{input:"uv = vec2(aUV);"}}};return my[s]=t,t}var my,Zd=M(()=>{my=Object.create(null)});var Ca,eh=M(()=>{Ca={name:"vertexColor",attributes:{aColor:"float32x4"},interStage:{vColor:"vec4<f32>"},gpu:{vertex:{end:"output.vColor = input.aColor;"},fragment:{material:`albedo *= input.vColor.rgb;
  alpha *= input.vColor.a;`}},gl:{vertex:{end:"vColor = aColor;"},fragment:{material:`albedo *= vColor.rgb;
  alpha *= vColor.a;`}}}});function iS(s,e,t){(0,gy.warn)(`[collectAttributes] Attribute "${s}" redefined with different format: "${t}" \u2192 "${e}". Keeping original.`)}function vs(s){let e=Object.create(null);for(let t of s)if(t.attributes)for(let[r,i]of Object.entries(t.attributes))r in e?e[r]!==i&&iS(r,i,e[r]):e[r]=i;return e}var gy,sc=M(()=>{gy=A(R(),1)});function ti(s,e,t){let r={};for(let i of s){let o=i[e]?.[t];if(o)for(let[a,n]of Object.entries(o))n&&(r[a]??(r[a]=[]),r[a].push(n))}return r}var th=M(()=>{});function rh(s,e){let t=s;for(let i=0;i<8;i++){let o=t.replace(by,(a,n)=>{let c=e[n];return c?c.join(`
`):""});if(o===t)break;t=o}let r=t.match(by);if(r){let i=[...new Set(r)].join(", ");throw new Error(`[fillTemplateSlots] Slot markers still present after 8 substitution passes: ${i}. A slot's code reintroduces its own marker (directly or via another slot) \u2014 break the cycle.`)}return t}var by,Ym=M(()=>{by=/\{\{(.*?)\}\}/g});function sh(s,e){let t=Object.create(null),r=ft(e);for(let{name:o}of r)t[o]={resources:Object.create(null),storages:Object.create(null),uniformBuffers:Object.create(null),uniformGroups:Object.create(null)};for(let o of s)if(o.bindings)for(let[a,n]of Object.entries(o.bindings)){let c=t[a];if(c)for(let{name:u,spec:d,uniformGroup:h}of Ye(n,a)){let p=bt(d);Zr.has(p)?c.resources[u]=!0:tr(p)?c.storages[u]=!0:rr(p)?c.uniformBuffers[u]=!0:c.uniformGroups[h]=!0}}let i={};return r.forEach(({name:o},a)=>{let n=t[o],c={},u=0;n.uniformGroups[o]&&(c[u++]=o);for(let d in n.resources)c[u++]=d;for(let d in n.storages)c[u++]=d;for(let d in n.uniformBuffers)c[u++]=d;for(let d in n.uniformGroups)d!==o&&(c[u++]=d);i[a]=c}),i}var Xm=M(()=>{Os();es()});function aS(s){let e={};return(s.match(oS)?.map(t=>t.replace(/[{()}]/g,""))??[]).forEach(t=>{e[t]=[]}),e}function ws(s){let e=_y.get(s);return e||(e=new Set(Object.keys(aS(s))),_y.set(s,e)),e}var oS,_y,ic=M(()=>{oS=/\{\{(.*?)\}\}/g;_y=new Map});function br(s){for(let e=0;e<s.length;e++)if(s[e].bindings?.instance)return!0;return!1}function Ta(s){return`vInstance_${s}`}function xy(s,e,t,r,i){for(let o of s){let a=o[e]?.[t];if(a)for(let n in a){let c=a[n];if(c)for(let u of c.replace(cS,"").matchAll(nS))if(u[1]===void 0)for(let d in r)i.add(d);else u[1]in r&&i.add(u[1])}}}function Da(s,e,t,r){if(!t){let c=s.find(u=>u.bindings?.instance);throw new Error(`[instanceData] Bit "${c?.name}" reads instance data, but the mesh it draws has none. Draw it as a BatchedMesh3D slot and declare the fields in the batch's instanceData option.`)}let i={};for(let c of s){let u=c.bindings?.instance;if(u)for(let{name:d,spec:h}of Ye(u,"instance")){let p=bt(h),f=t.struct[d];if(f!==p)throw new Error(`[instanceData] Bit "${c.name}" reads instance.${d} as ${p}, but the batch `+(f?`declares it as ${f}.`:`has no such field. Its instanceData is: ${t.key}.`));i[d]=f}}let o=new Set;xy(s,e,"fragment",i,o);let a=new Set(o);xy(s,e,"vertex",i,a);let n={layout:t,loaded:a,varyings:[...o]};return lS(r,e,n),n}function lS(s,e,t){let r=t.varyings.length>0,i=null;if(e==="gpu"){let o=s.gpu??"";o.includes("{{vertexStoreAccess}}")?r&&!o.includes("{{fragmentStoreAccess}}")&&(i="{{fragmentStoreAccess}}"):i="{{vertexStoreAccess}}"}else s.gl?.vertex.includes("{{storeAccess}}")?r&&!s.gl.fragment.includes("{{storeAccess}}")&&(i="{{storeAccess}} in its fragment source"):i="{{storeAccess}} in its vertex source";if(i)throw new Error(`[instanceData] A bit reads instance data, but the shader template has no ${i}. Add the slot where the draw's store row is in scope, or use the material's own template.`)}var nS,cS,Ba=M(()=>{es();nS=/\binstance\b(?:\s*\.\s*([A-Za-z]\w*))?/g,cS=/\/\/[^\n]*|\/\*[\s\S]*?\*\//g});var Ss,ih=M(()=>{ao();Ss={preCompile(s){let e=s.data.structs;e?.Material&&(e.Material=sr(s.bits))}}});function uS(s){return s.includes("u32")?"u32":s.includes("i32")?"i32":"f32"}function Pa(s,e){let t=ss(s),r=new Map;for(let i of t.elements){if(e&&!e.has(i.name))continue;let o=i.offset/4,a=Math.floor(o/4),n=o%4,c=i.components===4?"":`.${"xyzw".slice(n,n+i.components)}`,u=r.get(a);u||r.set(a,u=[]),u.push({name:i.name,type:i.type,scalar:uS(i.type),swizzle:c})}return r}var oh=M(()=>{Cn()});function dS(s,e,t){let r=t;if(!r?.type)throw new Error(`[ShaderBit:${s}] overrideDefs.${e} missing 'type'.`);let i=Object.prototype.hasOwnProperty.call(r,"default"),o=r.required===!0;if(i&&o)throw new Error(`[ShaderBit:${s}] overrideDefs.${e} cannot specify both 'default' and 'required: true'.`);if(!i&&!o)throw new Error(`[ShaderBit:${s}] overrideDefs.${e} must specify either 'default' or 'required: true'.`);if(o)return{type:r.type,required:!0};if(typeof r.default!="number"||!Number.isFinite(r.default))throw new Error(`[ShaderBit:${s}] overrideDefs.${e}.default must be a finite number.`);return{type:r.type,default:r.default,required:!1}}function Ma(s){let e=Object.create(null);for(let t of s)if(t.overrideDefs)for(let[r,i]of Object.entries(t.overrideDefs)){let o=dS(t.name,r,i),a=e[r];if(a&&(a.type!==o.type||a.required!==o.required||!a.required&&a.default!==o.default))throw new Error(`[ShaderBit overrides] Duplicate override '${r}' has conflicting definitions.
Existing: ${JSON.stringify(a)}
New (from '${t.name}'): ${JSON.stringify(o)}`);e[r]=a??o}return e}function hS(s,e){return s==="u32"?`${Math.trunc(e)}u`:s==="i32"?`${Math.trunc(e)}`:Number.isInteger(e)?`${e}.0`:`${e}`}function ah(s){let e=[];for(let t of Object.keys(s).sort()){let r=s[t];if(r.required)e.push(`override ${t}: ${r.type};`);else{let i=hS(r.type,r.default);e.push(`override ${t}: ${r.type} = ${i};`)}}return e.length?e.join(`
`):""}function pS(s,e){return s==="u32"?`${Math.trunc(e)}`:s==="i32"?`${Math.trunc(e)}`:Number.isInteger(e)?`${e}.0`:`${e}`}function nh(s,e){let t=[];for(let r of Object.keys(s).sort()){let i=s[r],o=e[r],a=o!==void 0;if(i.required&&!a)throw new Error(`[glslOverrides] required override '${r}' has no value supplied via descriptor.overrides.`);let n=a?o:i.default;t.push(`#define ${r} ${pS(i.type,n)}`)}return t.length?t.join(`
`):""}var ch=M(()=>{});function ri(s,e){for(let r of e)r.collectData?.(s);for(let r of e)r.preCompile?.(s);let t={};for(let r of e){let i=r.injectCode?.(s);if(i)for(let[o,a]of Object.entries(i))!a||!/\S/.test(a)||(t[o]??(t[o]=[]),t[o].push(a))}return rh(s.templateString,t)}var lh=M(()=>{Ym()});function yy(s,e,t){if(t.has(s))return;t.add(s);let r=s.requires;if(r)for(let i=0;i<r.length;i++)yy(r[i],e,t);e.push(s)}function Ia(s){let e=[],t=new Set;for(let r=0;r<s.length;r++)yy(s[r],e,t);return e}var uh=M(()=>{});function fh(s){let{camera:e}=s;if(e._view3d!==s)throw new Error("Camera3D is no longer in the View3D scene graph. Don't remove an assigned camera from its parent without reassigning view3d.camera.");if(e.renderTexture)throw new Error("The View3D's own camera draws the view, not a texture. Put the render texture on a second camera and draw from it with a pass that names that camera.");if(!e.visible||e._worldVisible===0)throw new Error("Camera3D is hidden (visible=false or an ancestor is hidden). Cannot render with a hidden camera.")}var Jm=M(()=>{});var oc,Ra,mh=M(()=>{oc=A(R(),1),Ra=class{constructor(s){l(this,"_managedViews");l(this,"_releasePooledTextures",()=>{let s=this._managedViews.items;for(let e in s){let t=s[e];t&&t._releasePooledTextures()}});this._managedViews=new oc.GCManagedHash({renderer:s,type:"renderable",name:"view3d"}),oc.TexturePool.on("evict",this._releasePooledTextures)}track(s){this._managedViews.add(s)}destroy(){oc.TexturePool.off("evict",this._releasePooledTextures);let s=Object.values(this._managedViews.items);for(let e=0;e<s.length;e++)s[e]?.unload();this._managedViews.destroy()}}});var He,xS,yS,Ch,ig=M(()=>{yn();Ct();He=A(R(),1),xS=1024,yS=2048,Ch=class{constructor(s){l(this,"uid",(0,He.uid)("geometryAtlas"));l(this,"attributeKey");l(this,"vertexStride",0);l(this,"_vertexBuffer");l(this,"_indexBuffer");l(this,"_retiredBuffers",[]);l(this,"_retiredGeometries",[]);l(this,"_vertexCount",0);l(this,"_indexCount",0);l(this,"_deadVertexCount",0);l(this,"_deadIndexCount",0);l(this,"_liveAllocations",[]);l(this,"_vertexDirtyMin",1/0);l(this,"_vertexDirtyMax",-1/0);l(this,"_indexDirtyMin",1/0);l(this,"_indexDirtyMax",-1/0);l(this,"_bufferVersion",0);l(this,"geometry");l(this,"_attributeInfo");l(this,"rebaseIndices");let{referenceGeometry:e,initialVertexCapacity:t=xS,initialIndexCapacity:r=yS,rebaseIndices:i=!1}=s;this.rebaseIndices=i,this.attributeKey=e.attributeKey;let o=e.attributes,a=Object.keys(o).sort();if(!a.some(c=>!o[c].instance))throw new Error("GeometryAtlas: reference geometry has no vertex attributes");let n=0;this._attributeInfo=[];for(let c of a){let u=o[c];if(u.instance)continue;let d=u.format,h=(0,He.getAttributeInfoFromFormat)(d).stride;n=Vs(n);let p=n;n+=h,this._attributeInfo.push({name:c,format:d,offset:p,byteSize:h})}this.vertexStride=Vs(n),this._vertexBuffer=new ce({data:new Uint8Array(t*this.vertexStride),usage:He.BufferUsage.VERTEX|He.BufferUsage.COPY_DST,label:"GeometryAtlas-vertex",shrinkToFit:!1}),this._indexBuffer=new ce({data:new Uint32Array(r),usage:He.BufferUsage.INDEX|He.BufferUsage.COPY_DST,label:"GeometryAtlas-index",shrinkToFit:!1}),this.geometry=this._buildMergedGeometry()}add(s){let e=s._geometryAtlasAllocation;if(e&&e.atlas===this)return e;for(let x in s.attributes)if(s.attributes[x].instance)throw new Error(`GeometryAtlas: Cannot add geometry with instance attribute "${x}". The Atlas is for merging vertex data only; instance data would be lost.`);if(s.attributeKey!==this.attributeKey)throw new Error(`GeometryAtlas: attribute structure mismatch. Expected "${this.attributeKey}", got "${s.attributeKey}"`);let t=s.vertexCount,r=s.indexBuffer.data,i=r.length,o=this._vertexBuffer.data.byteLength/this.vertexStride,a=this._indexBuffer.data.length,n=this._vertexCount+t>o,c=this._indexCount+i>a;if(n||c){let x=this._vertexCount-this._deadVertexCount,y=this._indexCount-this._deadIndexCount,b=x+t<=o,w=y+i<=a;b&&w?this.defragment():((this._deadVertexCount>0||this._deadIndexCount>0)&&this.defragment(),this._ensureVertexCapacity(this._vertexCount+t),this._ensureIndexCapacity(this._indexCount+i))}let u=this._vertexCount,d=this._indexCount;this._vertexCount+=t,this._indexCount+=i;let h=this._vertexBuffer.data,p=this._indexBuffer.data,f=this.vertexStride,m=u*f,g=t*f;if(this._matchesAtlasLayout(s)){let x=s.attributes[this._attributeInfo[0].name].buffer.data;h.set(new Uint8Array(x.buffer,x.byteOffset,g),m)}else{let x=new Uint32Array(h.buffer);for(let{name:y,offset:b,byteSize:w}of this._attributeInfo){let v=s.attributes[y],S=v.buffer.data,T=v.stride??w,B=v.offset??0;if(((S.byteOffset|B|T|w)&3)===0){let C=new Uint32Array(S.buffer,S.byteOffset,S.byteLength>>2),D=T>>2,P=f>>2,I=B>>2,k=m+b>>2;for(let E=0;E<t;E++)x[k]=C[I],w>4&&(x[k+1]=C[I+1]),w>8&&(x[k+2]=C[I+2]),w>12&&(x[k+3]=C[I+3]),I+=D,k+=P}else{let C=new Uint8Array(S.buffer,S.byteOffset,S.byteLength),D=B,P=m+b;for(let I=0;I<t;I++){for(let k=0;k<w;k++)h[P+k]=C[D+k];D+=T,P+=f}}}}if(this._markVertexDirty(m,m+g),this.rebaseIndices)for(let x=0;x<i;x++)p[d+x]=r[x]+u;else p.set(r,d);this._markIndexDirty(d,d+i);let _={atlas:this,baseVertex:u,firstIndex:d,indexCount:i,vertexCount:t};return s._geometryAtlasAllocation=_,s._atlasVacated=!1,this._liveAllocations.push(_),_}remove(s){let e=s._geometryAtlasAllocation;if(!e||(s._geometryAtlasAllocation=null,s._atlasVacated=!0,this._vertexBuffer===null))return;this._deadVertexCount+=e.vertexCount,this._deadIndexCount+=e.indexCount;let t=this._liveAllocations.indexOf(e);t!==-1&&this._liveAllocations.splice(t,1)}update(){if(this._vertexDirtyMin<this._vertexDirtyMax){let s=this._vertexDirtyMax-this._vertexDirtyMin;this._vertexBuffer.update(s,this._vertexDirtyMin),this._vertexDirtyMin=1/0,this._vertexDirtyMax=-1/0}if(this._indexDirtyMin<this._indexDirtyMax){let s=this._indexDirtyMin*4,e=(this._indexDirtyMax-this._indexDirtyMin)*4;this._indexBuffer.update(e,s),this._indexDirtyMin=1/0,this._indexDirtyMax=-1/0}}_matchesAtlasLayout(s){let e=s.attributes,t=e[this._attributeInfo[0].name].buffer;for(let r of this._attributeInfo){let i=e[r.name];if(i.buffer!==t||i.stride!==this.vertexStride||(i.offset??0)!==r.offset)return!1}return!0}_buildMergedGeometry(){let s=new He.Geometry;for(let{name:e,format:t,offset:r}of this._attributeInfo)s.addAttribute(e,{buffer:this._vertexBuffer,format:t,stride:this.vertexStride,offset:r});return s.addIndex(this._indexBuffer),s}_markVertexDirty(s,e){s<this._vertexDirtyMin&&(this._vertexDirtyMin=s),e>this._vertexDirtyMax&&(this._vertexDirtyMax=e)}_markIndexDirty(s,e){s<this._indexDirtyMin&&(this._indexDirtyMin=s),e>this._indexDirtyMax&&(this._indexDirtyMax=e)}_retireCurrentGeometry(){this.geometry&&(this.geometry.indexBuffer=null,this._retiredGeometries.push(this.geometry))}_ensureVertexCapacity(s){let e=this._vertexBuffer.data,t=e.byteLength/this.vertexStride;if(s<=t)return;for(;t<s;)t*=2;let r=new Uint8Array(t*this.vertexStride);r.set(e),this._retiredBuffers.push(this._vertexBuffer),this._vertexBuffer=new ce({data:r,usage:He.BufferUsage.VERTEX|He.BufferUsage.COPY_DST,label:"GeometryAtlas-vertex",shrinkToFit:!1}),this._markVertexDirty(0,this._vertexCount*this.vertexStride),this._retireCurrentGeometry(),this.geometry=this._buildMergedGeometry(),this._bufferVersion++}_ensureIndexCapacity(s){let e=this._indexBuffer.data,t=e.length;if(s<=t)return;for(;t<s;)t*=2;let r=new Uint32Array(t);r.set(e),this._retiredBuffers.push(this._indexBuffer),this._indexBuffer=new ce({data:r,usage:He.BufferUsage.INDEX|He.BufferUsage.COPY_DST,label:"GeometryAtlas-index",shrinkToFit:!1}),this._markIndexDirty(0,this._indexCount),this._retireCurrentGeometry(),this.geometry=this._buildMergedGeometry(),this._bufferVersion++}destroy(){if(this._vertexBuffer!==null){this.geometry&&(this.geometry.indexBuffer=null),this.geometry?.destroy(!1),this.geometry=null,this._vertexBuffer.destroy(),this._indexBuffer.destroy();for(let s=0;s<this._retiredGeometries.length;s++)this._retiredGeometries[s].destroy(!1);this._retiredGeometries=null;for(let s=0;s<this._retiredBuffers.length;s++)this._retiredBuffers[s].destroy();this._retiredBuffers=null,this._vertexBuffer=null,this._indexBuffer=null,this._liveAllocations=null}}defragment(){if(this._deadVertexCount===0&&this._deadIndexCount===0)return;let s=this.vertexStride,e=this._vertexBuffer.data,t=this._indexBuffer.data,r=0,i=0,o=this.rebaseIndices;for(let a of this._liveAllocations){let n=a.baseVertex;if(n!==r){let c=n*s,u=r*s,d=a.vertexCount*s;e.copyWithin(u,c,c+d),a.baseVertex=r}if(r+=a.vertexCount,a.firstIndex!==i&&(t.copyWithin(i,a.firstIndex,a.firstIndex+a.indexCount),a.firstIndex=i),o&&n!==a.baseVertex){let c=a.baseVertex-n;for(let u=0;u<a.indexCount;u++)t[a.firstIndex+u]+=c}i+=a.indexCount}this._markVertexDirty(0,r*s),this._markIndexDirty(0,i),this._vertexCount=r,this._indexCount=i,this._deadVertexCount=0,this._deadIndexCount=0,this._bufferVersion++}}});var jy,$y,Fa,Th=M(()=>{ig();jy=A(R(),1),$y=Object.create(null),Fa=class qy{constructor(e){l(this,"_atlases",Object.create(null));l(this,"_rebaseIndices");l(this,"_bufferVersion",0);this._rebaseIndices=e.rebaseIndices}static from(e){let t=e.rebaseIndices?"rebased":"geometryLocal",r=$y[t];return r||(r=new qy(e),$y[t]=r,jy.GlobalResourceRegistry.register(r)),r}get bufferVersion(){return this._bufferVersion}allocate(e){let t=e.attributeKey,r=this._atlases[t],i=e._geometryAtlasAllocation;if(i&&i.atlas===r)return i;r||(r=new Ch({referenceGeometry:e,rebaseIndices:this._rebaseIndices}),this._atlases[t]=r);let o=r._bufferVersion,a=r.add(e);return r._bufferVersion!==o&&this._bufferVersion++,a}update(){for(let e in this._atlases)this._atlases[e].update()}clear(){for(let e in this._atlases)this._atlases[e].destroy();this._atlases=Object.create(null)}}});function op(s){let e=s._childrenToUpdate,t=s._updateTick++;for(let r in e){let i=Number(r),o=e[r],a=o.list,n=o.index;for(let c=0;c<n;c++){let u=a[c];u._view3d===s&&u._relativeSceneDepth===i&&ap(u,u.parent??NS,t,!1,!1)}(0,V0.clearList)(a,n),o.index=0}}function ap(s,e,t,r,i){if(t===s._updateTick)return;s._updateTick=t,s.didChange=!1,r||(r=s._worldTransformDirty),i||(i=s._worldVisibleDirty),i&&(s._worldVisible=e._worldVisible*s._visible,s._storeWorldVisible()),s._worldVisible&&r&&(s._localTransformDirty&&(s.updateLocalTransform(),s._localTransformDirty=!1),O.multiplyAffine(s.worldTransform.elements,0,e.worldTransform.elements,0,s.localTransform.elements,0),s._worldTransformId++,s._storeWorldTransform()),s._worldVisibleDirty=!1,s._worldTransformDirty=s._worldVisible?!1:r;let o=s.children,a=o.length;for(let n=0;n<a;n++)ap(o[n],s,t,r,i)}var V0,NS,lg=M(()=>{ye();Rt();V0=A(R(),1),NS=(()=>{let s=new ae;return s._worldVisible=1,s})()});function Oa(s,e,t){op(s),fh(s),ta(s.camera,t);let r=de(s.camera).frame;if(r.width<=0||r.height<=0)return!1;s._syncShadowSampling(),US(s),e._morphStoreBuffer.sync(s._morphedMeshes.items),$S(s,e),jS(s,e),qS(s,e),HS(s);let i=s._meshBatches;for(let o=0;o<i.length;o++)i[o].applyEdits();return!0}function US(s){s._bonePit.clear();let e=s._skinnedMeshes.items;for(let t=0;t<s._skinnedMeshes.items.length;t++){let r=e[t],i=r.skeleton;i.updateWorld();let o=s._bonePit.add(i);r._lastBonePitIndex!==o&&(r._lastBonePitIndex=o,r._markStoreDirty())}s._bonePit.update()}function $S(s,e){let t=e.geometryDataStoreBuffer,r=s._renderablesToUpdate,i=r.list,o=r.index;for(let n=0;n<o;n++){let c=i[n];if(c.didRenderableUpdate=!1,c._view3d!==s)continue;let u=c.material,d=c.renderPassMask;d!==c._lastRenderPass&&s._sceneBatch.setPassesAt(s._meshSlots.getIndex(c),d);let h=!1;if(c._lastDescriptorDirtyId!==u._descriptorDirtyId&&(h=c._lastDescriptorDirtyId!==-1,c._lastDescriptorDirtyId=u._descriptorDirtyId,c._batchDirty=!0),c._lastRenderPass===0)continue;let p=c.geometry,f=p._geometryAtlasAllocation===null&&!p.dynamic;if(c._batchDirty||f){c._batchDirty=!1,h||(h=f&&p._atlasVacated),e.renderer.material3d.ensureMaterial(c,s._sceneBatch,s),p.dynamic||(p._geometryAtlasAllocation=e.atlasPool.allocate(p)),t.set(p);let m=c.renderPassMask&s._dirtyHookBits;for(;m;){let g=m&-m;s.passByBit[g].onRenderableDirty(c,s._sceneBatch,h),m^=g}}c._storeDirty&&(c._storeDirty=!1,s._sceneBatch.storeBuffer.set(c))}let a=r.index-o;for(let n=0;n<a;n++)i[n]=i[o+n];(0,N0.clearList)(i,a),r.index=a,s._sceneBatch.storeBuffer.update()}function jS(s,e){let t=e.geometryDataStoreBuffer;for(let r=1;r<s._meshBatches.length;r++){let i=s._meshBatches[r];i.writeBatchWorldMatrix(i.renderData.worldTransform);let o=i._dirtyIndices,a=i._dirtyCount;for(let n=0;n<a;n++){let c=i.items[o[n]];c._batchDirty=!1;let u=c._lastRenderPass;if(u===0)continue;let d=c.material,h=c.geometry._geometryAtlasAllocation===null&&!c.geometry.dynamic&&c.geometry._atlasVacated;c._lastDescriptorDirtyId!==d._descriptorDirtyId&&(h||(h=c._lastDescriptorDirtyId!==-1),c._lastDescriptorDirtyId=d._descriptorDirtyId),e.renderer.material3d.ensureMaterial(c,i,s),c.geometry.dynamic||(c.geometry._geometryAtlasAllocation=e.atlasPool.allocate(c.geometry)),t.set(c.geometry),i.storeBuffer.u32Data[c._storeIndex*24+17]=d._materialIndex,i.storeBuffer.u32Data[c._storeIndex*24+18]=c.geometry._geometryDataIndex,i.storeBuffer.markDirty(c._storeIndex);let p=u&s._dirtyHookBits;for(;p;){let f=p&-p;s.passByBit[f].onRenderableDirty(c,i,h),p^=f}}i._dirtyCount=0,i.storeBuffer.update(),i.instanceStoreBuffer?.update()}}function qS(s,e){let t=e.geometryDataStoreBuffer,r=e.atlasPool.bufferVersion;if(s._lastAtlasBufferVersion!==r){s._lastAtlasBufferVersion=r;let i=s._morphedMeshes.items;for(let o=0;o<i.length;o++)t.set(i[o].geometry)}}function HS(s){for(let t=0;t<s._meshBatches.length;t++){let r=s._meshBatches[t],i=r.storeBuffer.bufferVersion;r._lastStoreBufferVersion!==i&&(r._lastStoreBufferVersion=i,r.invalidateDrawCaches())}let e=s._bonePit.bufferVersion;s._lastBonePitBufferVersion!==e&&(s._lastBonePitBufferVersion=e,s._invalidateDrawCaches())}var N0,np=M(()=>{Nt();Ju();Jm();lg();N0=A(R(),1)});var Ua,up=M(()=>{Ua=class{constructor(s,e,t){l(this,"globalUniformGroup");l(this,"globalBindGroup");l(this,"globalTextureBindings");l(this,"lastMaterialStoreBufferVersion",-1);l(this,"lastAtlasBufferVersion",-1);l(this,"lastMorphStoreBufferVersion",-1);l(this,"lastGeometryStoreBufferVersion",-1);l(this,"_destroyed",!1);this.globalUniformGroup=s,this.globalBindGroup=e,this.globalTextureBindings=t}destroy(){this._destroyed||(this._destroyed=!0,this.globalBindGroup.destroy(),this.globalUniformGroup.buffer?.destroy())}}});function XS(){return{uEnvironmentMaxMipLevel:{value:0,type:"f32"}}}function yi(s,e){let t=s._gpuData[e.uid];if(!t){let r=Jo(s._lightDataList.data,s._shadowDataList.data,XS()),i=new ks.BindGroup({global:r,uEnvironmentTexture:Ue.source,uBrdfLutTexture:ks.Texture.EMPTY.source,uMaterialStorage:_t.source,uShadowMap:ts.source,uBonePitTexture:ks.Texture.EMPTY.source,uOpaqueDepthTexture:ks.Texture.EMPTY.source,uOpaqueColorTexture:ks.Texture.EMPTY.source,uMorphTexture:ks.Texture.EMPTY.source,uGeometryTexture:_t.source,uMeshStoreTexture:_t.source,uRenderInstanceTexture:_t.source,batchTransform:e.material3d.batcher.batchTransform,uInstanceStoreTexture:_t.source});t=new Ua(r,i,{opaqueColor:{group:i,slot:"uOpaqueColorTexture"},opaqueDepth:{group:i,slot:"uOpaqueDepthTexture"},shadowMap:{group:i,slot:"uShadowMap"}}),s._gpuData[e.uid]=t}return t}var ks,xi,fc=M(()=>{ke();Qe();$u();ys();up();ks=A(R(),1),xi={name:"globalGl",structs:{Light:Xd,ShadowData:ya},bindings:{global:{uGlobalLightParams:"vec4<f32>",uTime:"f32",uFogColor:"vec3<f32>",uDisplayExposure:"f32",uFogParams:"vec3<f32>",uExposure:"f32",uHemisphereSky:"vec3<f32>",uHemisphereGround:"vec3<f32>",uHemisphereUp:"vec3<f32>",uEnvironmentMaxMipLevel:"f32",uLightData:"array<vec4<f32>, 128>",uShadowData:`array<vec4<f32>, ${Ee*6}>`,uEnvironmentTexture:"texture_cube<f32>",uBrdfLutTexture:"texture_2d<f32>",uMaterialStorage:"texture_2d<u32>",uShadowMap:"texture_depth_2d_array",uBonePitTexture:"texture_2d<f32>",uOpaqueDepthTexture:"texture_2d<f32>",uOpaqueColorTexture:"texture_2d<f32>",uMorphTexture:"texture_2d<f32>",uGeometryTexture:"texture_2d<u32>"}},gl:{header:`
const float LIGHT_DIRECTIONAL = 0.0;
const float LIGHT_POINT = 1.0;
const float LIGHT_SPOT = 2.0;
`}}});var hp,dg,hg,j0=M(()=>{le();Ce();Xn();fc();hp=A(R(),1),hg=(dg=class{constructor(s){l(this,"_renderer");this._renderer=s}update(s,e){let t=s.passByBit[q.SHADOW];t?.beginFrame(s);let r=yi(s,this._renderer).globalUniformGroup.uniforms,i=r.uGlobalLightParams;i[0]=0,i[1]=0,i[2]=0;let o=s.environment;o!==null&&!(o instanceof hp.CubeTexture)&&bs(o,r.uHemisphereSky,r.uHemisphereGround,r.uHemisphereUp);let a=s._lightDataList;a.reset();for(let n=0;n<e.length;n++){let c=e[n];if(c._worldVisible){if(c.type==="ambient"){ho(i,0,c.color,c.intensity);continue}a.count>=32||(t?.prepareShadow(c,s),a.add(c))}}i[3]=a.count}},l(dg,"extension",{type:[hp.ExtensionType.WebGLSystem],name:"lighting3d"}),dg)});function q0(s){let e=s?" * 2":"";return{name:s?"morphTargetNormalGl":"morphTargetGl",bindings:{global:{uMorphTexture:"texture_2d<f32>",uGeometryTexture:"texture_2d<u32>"}},gl:{vertex:{header:`
        vec4 fetchMorphTexel(int texel) {
          return texelFetch(uMorphTexture, ${Oe("texel")}, 0);
        }

        float fetchMorphWeight(int index) {
          return fetchMorphTexel(index >> 2)[index & 3];
        }

        uvec4 fetchGeometryMorphFacts(int geometryIndex) {
          int texel = geometryIndex * 2 + 1;
          return texelFetch(uGeometryTexture, ${Oe("texel")}, 0);
        }
      `,input:`
        if (morphData.x != 0.0) {
          uvec4 morphFacts = fetchGeometryMorphFacts(int(morphData.y));
          int morphTargetCount = int(morphFacts.y);
          int vidLocal = gl_VertexID - int(morphFacts.z);
          int morphDeltaTexel = int(morphFacts.x) / 4 + vidLocal * morphTargetCount${e};
          int morphWeightIndex = int(morphData.x);
          vec3 morphedPosition = position.xyz;${s?`
          vec3 morphedNormal = normal;`:""}
          for (int morphIndex = 0; morphIndex < morphTargetCount; morphIndex++) {
            float morphWeight = fetchMorphWeight(morphWeightIndex + morphIndex);
            if (morphWeight != 0.0) {
              morphedPosition += fetchMorphTexel(morphDeltaTexel + morphIndex${e}).xyz * morphWeight;${s?`
              morphedNormal += fetchMorphTexel(morphDeltaTexel + morphIndex * 2 + 1).xyz * morphWeight;`:""}
            }
          }
          position = vec4(morphedPosition, position.w);${s?`
          normal = normalize(morphedNormal);`:""}
        }
      `}}}}var pp,fp,pg=M(()=>{tt();pp=q0(!1),fp=q0(!0)});function mp(s){return Number.isInteger(s)?`${s}.0`:`${s}`}function JS(s){let e=s.some(([i,o])=>i!==0||o!==0),t=([i,o])=>i===0&&o===0?"uv":`uv + vec2(${mp(i)}, ${mp(o)}) * texelSize`,r=["      float currentDepth = depth - params.x;"];if(e&&r.push("      float texelSize = 1.0 / params.z;"),r.push("      float fl = float(layer);",""),s.length===1)r.push(`      return texture(uShadowMap, vec4(${t(s[0])}, fl, currentDepth));`);else{let i=s.map(o=>`        texture(uShadowMap, vec4(${t(o)}, fl, currentDepth))`).join(` +
`);r.push(`      float shadow =
${i};`,"",`      return shadow / ${mp(s.length)};`)}return r.join(`
`)}function fg(s){return{name:`shadowGl:${s}`,structs:{ShadowData:ya},bindings:{global:{uShadowMap:"texture_depth_2d_array",uShadowData:`array<vec4<f32>, ${Ee*6}>`}},gl:{header:`

    ShadowData getShadowData(int index) {
      int offset = index * 6;
      ShadowData sd;
      sd.lightSpaceMatrix = mat4(
        uShadowData[offset + 0],
        uShadowData[offset + 1],
        uShadowData[offset + 2],
        uShadowData[offset + 3]
      );
      sd.shadowParams = uShadowData[offset + 4];
      sd.cascadeSplits = uShadowData[offset + 5];
      return sd;
    }

    float sampleShadowLayer(int layer, mat4 lightSpaceMatrix, vec3 worldPos, vec3 normal, vec3 params, float NdotL) {
      vec3 biasedPos = worldPos + normal * (params.y * (1.0 - NdotL));
      vec4 lightSpacePos = lightSpaceMatrix * vec4(biasedPos, 1.0);
      vec3 projPos = lightSpacePos.xyz / lightSpacePos.w;

      vec2 uv = projPos.xy * 0.5 + 0.5;
      float depth = projPos.z * 0.5 + 0.5;

      vec3 uvd = vec3(uv, depth);
      if (any(notEqual(clamp(uvd, 0.0, 1.0), uvd))) {
        return 1.0;
      }

${JS(va[s])}
    }

    float calculateShadow(
      Light light,
      vec3 worldPos,
      vec3 normal,
      float NdotL
    ) {
      int baseIndex = int(light.shadowDataIndex);

      if (baseIndex == -1) {
        return 1.0;
      }

      ShadowData base = getShadowData(baseIndex);
      int last = int(base.shadowParams.w) - 1;

      if (last < 1) {
        return sampleShadowLayer(baseIndex, base.lightSpaceMatrix, worldPos, normal, base.shadowParams.xyz, NdotL);
      }

      float viewDepth = -(uViewMatrix * vec4(worldPos, 1.0)).z;
      vec3 splits = base.cascadeSplits.xyz;

      vec3 crossed = step(splits, vec3(viewDepth));
      int cascadeIndex = int(min(dot(crossed, vec3(1.0)), float(last)));

      int idx = baseIndex + cascadeIndex;
      ShadowData sd = getShadowData(idx);
      float shadow = sampleShadowLayer(idx, sd.lightSpaceMatrix, worldPos, normal, sd.shadowParams.xyz, NdotL);

      if (cascadeIndex == last) {
        return shadow;
      }

      vec3 hot = vec3(float(cascadeIndex == 0), float(cascadeIndex == 1), float(cascadeIndex == 2));
      float splitFar = dot(splits, hot);
      float splitNear = dot(splits, vec3(hot.y, hot.z, 0.0));

      float band = max((splitFar - splitNear) * ${mp(Yo)}, 1e-4);
      float blend = clamp((viewDepth - splitFar + band) / band, 0.0, 1.0);

      if (blend <= 0.0) {
        return shadow;
      }

      ShadowData nd = getShadowData(idx + 1);
      float next = sampleShadowLayer(idx + 1, nd.lightSpaceMatrix, worldPos, normal, nd.shadowParams.xyz, NdotL);

      return mix(shadow, next, blend);
    }
  `}}}var gp,mg=M(()=>{jn();Qe();ys();Jd();gp={hard:fg("hard"),pcf:fg("pcf"),"pcf-high":fg("pcf-high")}});var $a,gg=M(()=>{tt();$a={name:"skinningGl",attributes:{aJoints:"uint8x4",aWeights:"float32x4"},bindings:{global:{uBonePitTexture:"texture_2d<f32>"}},gl:{vertex:{header:`
        void getBoneRows(uint jointIndex, uint bonePitIndex, out vec4 r0, out vec4 r1, out vec4 r2) {
          int baseTexel = int(bonePitIndex + jointIndex) * 3;

          r0 = texelFetch(uBonePitTexture, ${Oe("baseTexel")}, 0);
          r1 = texelFetch(uBonePitTexture, ${Oe("baseTexel + 1")}, 0);
          r2 = texelFetch(uBonePitTexture, ${Oe("baseTexel + 2")}, 0);
        }
      `,input:`
        vec4 skinRow0, skinRow1, skinRow2;
        vec4 b0, b1, b2;

        getBoneRows(uint(aJoints.x), uint(bonePitIndex), b0, b1, b2);
        skinRow0 = b0 * aWeights.x;
        skinRow1 = b1 * aWeights.x;
        skinRow2 = b2 * aWeights.x;

        getBoneRows(uint(aJoints.y), uint(bonePitIndex), b0, b1, b2);
        skinRow0 += b0 * aWeights.y;
        skinRow1 += b1 * aWeights.y;
        skinRow2 += b2 * aWeights.y;

        getBoneRows(uint(aJoints.z), uint(bonePitIndex), b0, b1, b2);
        skinRow0 += b0 * aWeights.z;
        skinRow1 += b1 * aWeights.z;
        skinRow2 += b2 * aWeights.z;

        getBoneRows(uint(aJoints.w), uint(bonePitIndex), b0, b1, b2);
        skinRow0 += b0 * aWeights.w;
        skinRow1 += b1 * aWeights.w;
        skinRow2 += b2 * aWeights.w;

        position = vec4(dot(skinRow0, position), dot(skinRow1, position), dot(skinRow2, position), position.w);
        normal = vec3(dot(skinRow0.xyz, normal), dot(skinRow1.xyz, normal), dot(skinRow2.xyz, normal));
        tangent = vec3(dot(skinRow0.xyz, tangent), dot(skinRow1.xyz, tangent), dot(skinRow2.xyz, tangent));
      `}}}});function ZS(s){let e=QS[s];return e||((0,bg.warn)(`[compileAttributesGlsl] Unknown vertex format: "${s}"`),"vec4")}function eC(s,e,t){(0,bg.warn)(`[compileAttributesGlsl] Attribute "${s}" redefined with different format: "${t}" \u2192 "${e}". Keeping original.`)}function tC(s,e={}){let{useLocations:t=!0}=e,r=new Map;for(let a of s)if(a.attributes)for(let[n,c]of Object.entries(a.attributes))r.has(n)?r.get(n)!==c&&eC(n,c,r.get(n)):r.set(n,c);let i=[],o=0;for(let[a,n]of r){let c=ZS(n);t?i.push(`layout(location = ${o++}) in ${c} ${a};`):i.push(`in ${c} ${a};`)}return i.join(`
`)}var bg,QS,bp,_g=M(()=>{bg=A(R(),1),QS={float32:"float",float32x2:"vec2",float32x3:"vec3",float32x4:"vec4",sint32:"int",sint32x2:"ivec2",sint32x3:"ivec3",sint32x4:"ivec4",uint32:"uint",uint32x2:"uvec2",uint32x3:"uvec3",uint32x4:"uvec4",float16x2:"vec2",float16x4:"vec4",unorm8x2:"vec2",unorm8x4:"vec4",snorm8x2:"vec2",snorm8x4:"vec4",uint8x2:"uvec2",uint8x4:"uvec4",sint8x2:"ivec2",sint8x4:"ivec4",unorm16x2:"vec2",unorm16x4:"vec4",snorm16x2:"vec2",snorm16x4:"vec4",uint16x2:"uvec2",uint16x4:"uvec4",sint16x2:"ivec2",sint16x4:"ivec4"};bp={collectData(s){var e;if(s.stage==="vertex"){let t=(e=s.data).glsl??(e.glsl={});t.attributes??(t.attributes=tC(s.bits,{useLocations:s.glslOptions?.useLocations}))}},injectCode(s){return s.stage==="vertex"?{header:s.data.glsl.attributes}:{}}}});var Nr,ja,mc=M(()=>{Nr={f32:"float",i32:"int",u32:"uint","vec2<f32>":"vec2","vec3<f32>":"vec3","vec4<f32>":"vec4","vec2<i32>":"ivec2","vec3<i32>":"ivec3","vec4<i32>":"ivec4","vec2<u32>":"uvec2","vec3<u32>":"uvec3","vec4<u32>":"uvec4"},ja={...Nr,bool:"bool","mat2x2<f32>":"mat2","mat3x3<f32>":"mat3","mat4x4<f32>":"mat4","mat2x3<f32>":"mat2x3","mat2x4<f32>":"mat2x4","mat3x2<f32>":"mat3x2","mat3x4<f32>":"mat3x4","mat4x2<f32>":"mat4x2","mat4x3<f32>":"mat4x3","texture_2d<f32>":"sampler2D","texture_2d<u32>":"usampler2D","texture_2d<i32>":"isampler2D","texture_2d_array<f32>":"sampler2DArray","texture_3d<f32>":"sampler3D","texture_cube<f32>":"samplerCube",texture_depth_2d:"sampler2DShadow",texture_depth_2d_array:"sampler2DArrayShadow",texture_depth_cube:"samplerCubeShadow",texture_depth_cube_array:"samplerCubeArrayShadow",sampler:"",sampler_comparison:""}});function H0(s){let e=s.match(/^array<(.+),\s*(\d+)>$/);return e?{baseType:e[1],size:e[2]}:null}function W0(s){let e=H0(s);if(e){let r=ja[e.baseType]??e.baseType;return r?{glslType:r,arraySize:e.size}:null}let t=ja[s];return t!==void 0?t||null:s}function gc(s){return`u${Br(s)}`}function vi(s,e){return`${s}_${e}`}function sC(s){let e=H0(s),t=e?e.baseType:s;return/^mat[234]x2</.test(t)?!e&&t==="mat2x2<f32>":!e||t.startsWith("vec4")||t.startsWith("mat")}function iC(s){let e=ja[s];return e!==void 0&&e||s}function xg(s,e,t){(0,yg.warn)(`[collectBindingsGlsl] Binding "${s}" redefined with different type: "${t}" \u2192 "${e}". Keeping original.`)}function oC(s,e){var o;let t=ft(e),r=Object.create(null);for(let{name:a}of t)r[a]={uniformGroups:Object.create(null),resources:Object.create(null),uniformBuffers:Object.create(null)};let i=Object.create(null);for(let a of s)if(a.structs)for(let[n,c]of Object.entries(a.structs))n in i||(i[n]=c);for(let a of s)if(a.bindings)for(let[n,c]of Object.entries(a.bindings)){if(!c)continue;let u=Br(n),d=n in r;for(let{name:h,spec:p,uniformGroup:f}of Ye(c,n)){let m=bt(p);if(tr(m))continue;if(rr(m)){if(!d)continue;let b=io(m);if(!b){(0,yg.warn)(`[collectBindingsGlsl] Bit "${a.name}" binding "${h}" has invalid uniform buffer type: "${m}". Expected format: uniform<StructName>`);continue}let w=r[n].uniformBuffers;h in w?w[h]!==b&&xg(h,b,w[h]):(w[h]=b,i[b]??(i[b]={}));continue}let g=W0(m);if(!g)continue;let _=typeof g=="object",x=_?g.glslType:g,y=_?g.arraySize:void 0;if(rC.has(x)){if(d){let b=r[n].resources;h in b?b[h]!==x&&xg(h,x,b[h]):b[h]=x}}else{let b=d?f:n;if(d){let v=(o=r[n].uniformGroups)[b]??(o[b]=Object.create(null));h in v||(v[h]={glslType:x,arraySize:y})}if(b!==n)continue;u in i||(i[u]={});let w=i[u];w[h]&&w[h]!==m?xg(h,m,w[h]):w[h]=m}}}return{groups:t,bindGroups:r,structs:i}}function aC(s,e,t){if(!sC(t))throw new Error(`[emitBindingsGlsl] Field "${e}" of uniform block "${s}" is "${t}", which std140 lays out differently from WGSL. A buffer-backed block takes scalars, vectors, mat2x2<f32>, matrices of vec3 or vec4 columns, and arrays of 16-byte elements.`);if(t==="mat2x2<f32>")return[`  vec2 ${vi(e,0)};`,`  vec2 ${vi(e,1)};`];let r=W0(t);return[`  ${_p(e,typeof r=="object"?r:{glslType:r})};`]}function _p(s,e){return e.arraySize?`${e.glslType} ${s}[${e.arraySize}]`:`${e.glslType} ${s}`}function nC(s,e){let{groups:t,bindGroups:r}=s;for(let o in r){let{uniformBuffers:a}=r[o];for(let n in a){let c=a[n];if(Object.keys(e[c]??{}).length===0)throw new Error(`[emitBindingsGlsl] Binding "${n}" is "uniform<${c}>", but no bit declares fields for a "${c}" struct.`)}}let i=[];for(let o in e){let a=o.charAt(0).toLowerCase()+o.slice(1);if(r[a]?.uniformGroups[a])continue;let n=e[o];i.push(`struct ${o} {`);for(let[c,u]of Object.entries(n))i.push(`  ${iC(u)} ${c};`);i.push("};")}for(let{name:o,ubo:a}of t){let n=r[o],c=n.uniformGroups[o];if(c&&a){i.push(`layout(std140) uniform ${o} {`);for(let u in c)i.push(`  ${_p(u,c[u])};`);i.push("};")}else if(c)for(let u in c)i.push(`uniform ${_p(u,c[u])};`);for(let u in n.resources)i.push(`uniform ${n.resources[u]} ${u};`);for(let u in n.uniformBuffers){let d=e[n.uniformBuffers[u]];i.push(`layout(std140) uniform ${u} {`);for(let h in d)i.push(...aC(u,h,d[h]));i.push(`} ${gc(u)};`)}for(let u in n.uniformGroups){if(u===o)continue;let d=n.uniformGroups[u];for(let h in d)i.push(`uniform ${_p(h,d[h])};`)}}return i.join(`
`)}var yg,rC,xp,yp=M(()=>{Os();es();mc();yg=A(R(),1);rC=new Set(["sampler2D","usampler2D","isampler2D","sampler2DArray","sampler3D","samplerCube","sampler2DShadow","sampler2DArrayShadow","samplerCubeShadow","samplerCubeArrayShadow"]);xp={collectData(s){var t;let e=(t=s.data).glsl??(t.glsl={});e.bindingGroups===void 0&&(e.bindingGroups=oC(s.bits,s.template),s.data.structs=e.bindingGroups.structs)},injectCode(s){let e=s.data.glsl;return e.bindings??(e.bindings=nC(e.bindingGroups,s.data.structs)),{header:e.bindings}}}});function K0(s){return`frag${s[0].toUpperCase()}${s.slice(1)}`}function lC(s,e){let t=["struct Outputs {"];for(let r in s)t.push(`  ${Nr[s[r]]} ${r};`);t.push("};","");for(let r=0;r<e.length;r++)s[e[r]]&&t.push(`layout(location = ${r}) out ${Nr[s[e[r]]]} ${K0(e[r])};`);return t.join(`
`)}var cC,vp,vg=M(()=>{Jr();mc();cC="{{writeOutputs}}";vp={collectData(s){s.templateString.includes(cC)&&(s.data.outputs=Yi(s.bits))},injectCode(s){let e=s.data.outputs;if(!e)return{};let t=s.outputLocations,r=[],i=[];for(let o in e)r.push(`${Nr[e[o]]}(0)`);for(let o=0;o<t.length;o++)e[t[o]]&&i.push(`${K0(t[o])} = outputs.${t[o]};`);return{header:lC(e,t),declareOutputs:`Outputs outputs = Outputs(${r.join(", ")});`,writeOutputs:i.join(`
`)}}}});var wp,wg=M(()=>{Xm();wp={collectData(s){s.data.groupMap||(s.data.groupMap=sh(s.bits,s.template))}}});var Sp,Sg=M(()=>{Sp={collectData(s){s.data.headers||(s.data.headers=s.bits.map(e=>e.gl?.header).filter(e=>!!(e&&/\S/.test(e))))},injectCode(s){return{header:s.data.headers.join(`
`)}}}});function Y0(s){return s==="i32"||s==="u32"||s.includes("<i32>")||s.includes("<u32>")}function X0(s){let e=Nr[s];return e||((0,Cg.warn)(`[compileInterStageGlsl] Unknown inter-stage type: "${s}"`),"vec4")}function dC(s,e,t){(0,Cg.warn)(`[compileInterStageGlsl] Inter-stage variable "${s}" redefined with different type: "${t}" \u2192 "${e}". Keeping original.`)}function hC(s,e={}){let{useLocations:t=!0}=e,r=new Map;for(let n of s)if(n.interStage)for(let[c,u]of Object.entries(n.interStage))uC.has(c)||(r.has(c)?r.get(c)!==u&&dC(c,u,r.get(c)):r.set(c,u));let i=[],o=0;for(let[n,c]of r){let u=X0(c),d=Y0(c)?"flat ":"";t?i.push(`layout(location = ${o++}) ${d}out ${u} ${n};`):i.push(`${d}out ${u} ${n};`)}let a=[];o=0;for(let[n,c]of r){let u=X0(c),d=Y0(c)?"flat ":"";t?a.push(`layout(location = ${o++}) ${d}in ${u} ${n};`):a.push(`${d}in ${u} ${n};`)}return{vertex:i.join(`
`),fragment:a.join(`
`)}}var Cg,uC,Cp,Tg=M(()=>{mc();Cg=A(R(),1),uC=new Set(["position","frontFacing","sampleIndex","sampleMask"]);Cp={collectData(s){var t;let e=(t=s.data).glsl??(t.glsl={});e.interStage??(e.interStage=hC(s.bits,{useLocations:s.glslOptions?.useLocations}))},injectCode(s){let e=s.data.glsl.interStage;return{header:s.stage==="vertex"?e.vertex:e.fragment}}}});var Tp,Dg=M(()=>{ch();Tp={collectData(s){s.data.overrides=Ma(s.bits)},injectCode(s){let e=s.glslOptions?.overrides??{};return{header:nh(s.data.overrides,e)}}}});var J0,Dp,pC,Bp,Bg=M(()=>{J0=A(R(),1),Dp="#version 300 es",pC=`precision highp float;
precision highp int;
precision highp sampler2D;
precision highp usampler2D;
precision highp isampler2D;
precision highp sampler3D;
precision highp samplerCube;
precision highp sampler2DArray;
precision highp sampler2DShadow;
precision highp samplerCubeShadow;
precision highp sampler2DArrayShadow;`,Bp={preCompile(s){let{templateString:e}=s;if(!e.includes(Dp)){(0,J0.warn)(`[compileShader] ${s.stage==="vertex"?"Vertex":"Fragment"} template has no '${Dp}' line - highp precision will not be declared.`);return}s.templateString=e.replace(Dp,`${Dp}
${pC}`)}}});function mC(s){let e=new Set;for(let t of Object.values(s))for(let r of t)if(r)for(let i of r.matchAll(fC))e.add(i[1]);return e}function gC(s,e,t){let r=ws(s),i=mC(e);for(let[o,a]of Object.entries(e))a.some(n=>n&&/\S/.test(n))&&!r.has(o)&&!i.has(o)&&(0,Q0.warn)(`[compileShader] ${t==="vertex"?"Vertex":"Fragment"} generated code for slot {{${o}}} but template doesn't have it.`)}var Q0,fC,Pp,Pg=M(()=>{th();ic();Q0=A(R(),1),fC=/\{\{(.*?)\}\}/g;Pp={injectCode(s){if(!s.stage)return{};let e=ti(s.bits,"gl",s.stage),t={};for(let[i,o]of Object.entries(e))t[i]=o.join(`
`);let r={};for(let[i,o]of Object.entries(t))r[i]=[o];return gC(s.templateString,r,s.stage),t}}});function bC(s,e){if(s.type==="mat2x2<f32>")return`mat2(uintBitsToFloat(${e}.xy), uintBitsToFloat(${e}.zw))`;let t=`${e}${s.swizzle}`;return s.scalar==="u32"?t:s.scalar==="i32"?`${s.type==="vec4<i32>"?"ivec4":"int"}(${t})`:`uintBitsToFloat(${t})`}function qa(s){let e=[];e.push(`${s.struct} ${s.name}(uint index) {`),e.push(`  int base = ${s.base};`),e.push(`  ${s.struct} m;`);for(let[t,r]of Pa(s.fields,s.read)){e.push(`  uvec4 t${t} = ${s.load(`base + ${t}`)};`);for(let i of r)e.push(`  m.${i.name} = ${bC(i,`t${t}`)};`)}return e.push("  return m;"),e.push("}"),e.join(`
`)}var Mp=M(()=>{oh()});function _C(s){let{layout:e,loaded:t,varyings:r}=s,i={},o=["Instance instance = getInstance(renderInstance.x);"],a=["Instance instance;"];for(let n of r){let c=e.struct[n],u=Ta(n),d=c==="vec4<f32>"?`floatBitsToUint(instance.${n})`:c==="vec4<i32>"?`uvec4(instance.${n})`:`instance.${n}`,h=c==="vec4<f32>"?`uintBitsToFloat(${u})`:c==="vec4<i32>"?`ivec4(${u})`:u;i[u]="vec4<u32>",o.push(`${u} = ${d};`),a.push(`instance.${n} = ${h};`)}return{name:`instanceAccess:${e.key}`,interStage:i,bindings:{global:{uInstanceStoreTexture:"texture_2d<u32>"}},gl:{vertex:{header:qa({name:"getInstance",struct:"Instance",fields:e.struct,read:t,base:`int(index) * ${e.stride/4}`,load:n=>`texelFetch(uInstanceStoreTexture, ${Oe(n)}, 0)`}),storeAccess:o.join(`
  `)},fragment:r.length?{storeAccess:a.join(`
  `)}:void 0}}}var Ip,Mg=M(()=>{tt();Ba();Mp();Ip={collectData(s){if(!br(s.bits))return;let e=Da(s.bits,"gl",s.instanceLayout,s.template);s.bits=[...s.bits,_C(e)]}}});function Z0(s,e,t){e&&/\S/.test(e)&&!s.includes("{{header}}")&&(0,ev.warn)(`[compileShader] ${t==="vertex"?"Vertex":"Fragment"} template missing {{header}} slot - bindings, attributes, and inter-stage variables will not be injected.`)}function Ha(s){let{bits:e,template:t,extraPlugins:r,instanceLayout:i,outputLocations:o=mt,...a}=s,n=Ia(e),c=[Ip,Bp,wp,Tp,xp,Cp,vp,bp,Sp,Pp],u=r?[...r,...c]:c,d={bits:n,template:t,templateString:t.gl.vertex,data:{},stage:"vertex",glslOptions:a,instanceLayout:i,outputLocations:o},h=ri(d,u);Z0(t.gl.vertex,d.data.headers.join(""),"vertex");let p={bits:n,template:t,templateString:t.gl.fragment,data:d.data,stage:"fragment",glslOptions:a,instanceLayout:i,outputLocations:o},f=ri(p,u);return Z0(t.gl.fragment,p.data.headers.join(""),"fragment"),{vertex:h,fragment:f,structs:p.data.structs??{},groupMap:p.data.groupMap,bits:p.bits}}var ev,Ig=M(()=>{Jr();lh();uh();_g();yp();vg();wg();Sg();Tg();Dg();Bg();Pg();Mg();ev=A(R(),1)});function xC(s){return qa({name:"getMaterial",struct:"Material",fields:s,base:"int(index)",load:e=>`texelFetch(uMaterialStorage, ${Oe(e)}, 0)`})}var kp,kg=M(()=>{tt();Mp();kp={injectCode(s){let e=s.data.structs?.Material;return e?{textureGetters:xC(e),storeAccess:"Material material = getMaterial(vMaterialIndex);"}:{}}}});function yC(s){let e=["Material getMaterial() {","  Material m;"];for(let t in s){let r=s[t]==="mat2x2<f32>"?`mat2(${Rg}.${vi(t,0)}, ${Rg}.${vi(t,1)})`:`${Rg}.${t}`;e.push(`  m.${t} = ${r};`)}return e.push("  return m;","}"),e.join(`
`)}var Rg,Rp,Ag=M(()=>{yp();Rg=gc("material");Rp={injectCode(s){let e=s.data.structs?.Material;return e?{textureGetters:yC(e),storeAccess:"Material material = getMaterial();"}:{}}}});var rv,tv,vC,Ap,Fg=M(()=>{ye();Qi();Dm();Js();rv=A(R(),1),tv={atlas:null,indexCount:void 0,firstIndex:void 0},vC=new Float32Array(24),Ap=class{constructor(){l(this,"batchTransform",new rv.UniformGroup({uBatchWorldMatrix:{value:new O,type:"mat4x4<f32>"}},{isStatic:!0,ubo:!1}))}build(s){let{renderables:e,list:t,globalBindGroup:r,passBit:i,bindsMaterial:o}=s,a=e.count,n=t.commandList;if(a===0)return 0;n.clear(),this._ensureCapacity(t,a);let c=e.indices,u=e.items,d=t.glData,h=d.indexStaging,p=u[c[0]],f=p._passCache[i],m=f.shader,g=f.batchKey,_=p.geometry,x=Xt(g,f.state),y=f.topology,b=p.material,w=_._geometryAtlasAllocation||tv,v=w.atlas?w.atlas.geometry:_,S=w.firstIndex,T=w.indexCount,B=0,C=b;o&&n.captureMaterialTextures(b),h[0]=p._storeIndex;for(let D=1;D<a;D++){p=u[c[D]],f=p._passCache[i],h[D]=p._storeIndex;let P=p.material,I=f.batchKey!==g;if(!I&&(!o||P===b))continue;if(!I&&b._textureSetId===P._textureSetId){b=P;continue}this._recordCommand(n,t.drawData,r,o?C._getMergedBindGroup():void 0,m,x,v,S,T,B,D-B,y,g,o?C._textureSetId:0,o),B=D;let k=P!==b;b=P,I&&(g=f.batchKey,_=p.geometry,m=f.shader,x=Xt(g,f.state),y=f.topology,w=_._geometryAtlasAllocation||tv,v=w.atlas?w.atlas.geometry:_,S=w.firstIndex,T=w.indexCount),C=P,o&&k&&n.captureMaterialTextures(P)}return this._recordCommand(n,t.drawData,r,o?C._getMergedBindGroup():void 0,m,x,v,S,T,B,a-B,y,g,o?C._textureSetId:0,o),n.endBuild(),d.lastVisibilityDirtyId=-1,a}draw(s,e,t,r,i){let o=e.glData.indexTexture;if(!o)return;let a=r!==null&&t.cull!=="off";(a||e.glData.lastVisibilityDirtyId!==t._visibilityDirtyId)&&this._compact(e,t,a?r:null,o),this.batchTransform.uniforms.uBatchWorldMatrix=t.renderData.worldTransform,this.batchTransform.update();let n=s.gl,c=s.shader,u=s.geometry,d=s.state,h=e.commandList,p=h.count,f=e.drawData.drawCalls;for(let m=0;m<p;m++){let g=m*5;if(f[g+1]===0||f[g]===0)continue;let _=h.commands[m];_.shader.groups[0]=_.globalBindGroup,_.shader.groups[1]=i.bindGroup,_.batchBindGroup&&(_.shader.groups[2]=_.batchBindGroup),c.bind(_.shader),u.bind(_.geometry,c._activeProgram),_.state&&d.set(_.state);let x=c._getProgramData(c._activeProgram).uniformData.uInstanceBase?.location;x!==void 0&&n.uniform1i(x,f[g+4]),u.draw(_.topology,f[g],f[g+2],f[g+1])}}_compact(s,e,t,r){let i=s.glData,o=s.commandList.count,a=s.drawData.drawCalls,n=s.view.count,c=e.storeBuffer.visible;t!==null&&e._ensureSpheres();let u=e.storeBuffer.boundingSpheres,d=i.indexStaging,h=r.data,p=t!==null?rt(t.planesData,e.storeBuffer.data):null,f=p??vC,m=n,g=0;for(let _=0;_<o;_++){let x=a[_*5+4],y=_+1<o?a[(_+1)*5+4]:n,b=x;for(let w=x;w<y;w++){let v=d[w];if(c[v]!==0){if(p!==null){let S=v*4,T=u[S+3];if(T>=0){let B=u[S],C=u[S+1],D=u[S+2];if(f[0]*B+f[1]*C+f[2]*D+f[3]<-T||f[4]*B+f[5]*C+f[6]*D+f[7]<-T||f[8]*B+f[9]*C+f[10]*D+f[11]<-T||f[12]*B+f[13]*C+f[14]*D+f[15]<-T||f[16]*B+f[17]*C+f[18]*D+f[19]<-T||f[20]*B+f[21]*C+f[22]*D+f[23]<-T)continue}}h[b]!==v&&(h[b]=v,b<m&&(m=b),g=b+1),b++}}a[_*5+1]=b-x}r.upload(m,g),s.glData.lastVisibilityDirtyId=e._visibilityDirtyId}_ensureCapacity(s,e){let t=s.glData,r=t.indexTexture??(t.indexTexture=new ku(Math.max(256,e)));r.ensureCapacity(e),(!t.indexStaging||t.indexStaging.length<r.data.length)&&(t.indexStaging=new Uint32Array(r.data.length))}_recordCommand(s,e,t,r,i,o,a,n,c,u,d,h,p,f,m){let g=s.next();g.geometry=a,g.shader=i,g.globalBindGroup=t,g.batchBindGroup=r,g.state=o,g.topology=h,g.batchKey=p,g.textureSetId=f,g.merged=m,s.captureGeometry(a);let _=(s.count-1)*5,x=e.ensureCapacity(s.count);x[_]=c??(a.indexCount||a.indexBuffer.data.length),x[_+1]=d,x[_+2]=n??0,x[_+3]=0,x[_+4]=u}}});function CC(s){let e=sv.get(s);return e===void 0&&(e=SC++,sv.set(s,e)),e}function Fp(s,e,t){let r=((e.data*32+e._blendModeId)*8+wC[t])*256+CC(e.polygonOffset);return s*16777216+r}var iv,wC,sv,SC,Eg=M(()=>{iv=16777216,wC={"point-list":0,"line-list":1,"line-strip":2,"triangle-list":3,"triangle-strip":4},sv=new Map,SC=0});function TC(s,e,t){let r=[`vec4 ${s}Direct(vec2 uv) {`,`  return textureLod(uMaterialTexture${e}, uv, 0.0);`,"}"];return t&&r.push(`vec4 ${s}(vec2 uv) {`,`  return texture(uMaterialTexture${e}, uv);`,"}"),r}function bc(s){return{collectData(e){e.bits.some(t=>t.name.startsWith("materialBindings:"))||e.bits.unshift(ha(e.bits,s))},injectCode(e){let t=0,r=[],i=e.stage==="fragment";for(let o of e.bits)if(o.textures)for(let a of o.textures){let n=`sample${a[0].toUpperCase()}${a.slice(1)}`;r.push(...TC(n,t,i)),t++}return{textureGetters:r.join(`
`)}}}}var Lg=M(()=>{$d()});var Wa,DC,BC,PC,MC,IC,kC,zg,Gg,ov=M(()=>{pn();Yt();fn();ro();le();ke();uo();In();Ys();sa();kd();Rd();Ad();Fd();zd();rc();jd();qd();Hd();Wd();Kd();Qd();Zd();eh();Ba();ih();fc();pg();mg();gg();Ig();kg();Ag();Fg();Eg();Lg();Wa=A(R(),1),DC=new De({}),BC={direct:[Ss,Rp,bc("direct")],merged:[Ss,kp,bc("merged")]},PC=`#version 300 es

{{header}}
{{textureGetters}}

void main() {
  mat4 modelMatrix;

  vec4 position;
  vec3 normal = vec3(0.0, 0.0, 1.0);
  vec3 tangent = vec3(0.0);
  vec2 uv = vec2(0.0);

  {{input}}

  {{storeAccess}}

  {{beforeTransform}}

  vec4 worldPosition = modelMatrix * position;
  mat3 modelMatrix3 = mat3(modelMatrix);

  vec3 normalScale = 1.0 / vec3(
    dot(modelMatrix3[0], modelMatrix3[0]),
    dot(modelMatrix3[1], modelMatrix3[1]),
    dot(modelMatrix3[2], modelMatrix3[2])
  );
  vec3 worldNormal = modelMatrix3 * (normal * normalScale);
  gl_Position = uViewProjectionMatrix * worldPosition;

  {{afterTransform}}

  {{end}}

  vPosition = worldPosition.xyz;
  vNormal   = worldNormal;
  vUV       = uv;
}`,MC=`#version 300 es

{{header}}

{{textureGetters}}

void main() {
  {{declareOutputs}}
  vec3 normal = normalize(vNormal);
  vec3 albedo = vec3(1.0);
  vec3 finalColor;
  float alpha = 1.0;

  {{storeAccess}}

  {{material}}

  finalColor = albedo;

  {{lighting}}

  finalColor *= inputExposure(uExposure, uDisplayExposure);

  {{end}}

  outputs.color = vec4(finalColor * alpha, alpha);

  {{writeOutputs}}
}`,IC={name:"layout",overrideDefs:{HAS_UVS:{type:"u32",required:!0}},outputs:{color:"vec4<f32>"},interStage:{vNormal:"vec3<f32>",vUV:"vec2<f32>",vPosition:"vec3<f32>",vMaterialIndex:"u32"}},kC={bindGroups:[{name:"global",ubo:!0},"camera","batch"],gl:{vertex:PC,fragment:MC}},Gg=(zg=class{constructor(s){l(this,"batcher",new Ap);l(this,"_destroyed",!1);l(this,"_renderer");l(this,"_shaderCache",new Map);this._renderer=s}computeBatchKey(s,e){let t=s._passCache[e];return Fp(t.shader.uid,t.state,t.topology)}compilePassShader(s,e){let t=Ha({bits:[xi,gr,...s],template:e,useLocations:!1});return Xr(t.bits,e),Wa.Shader.from({gl:t,groups:{},groupMap:t.groupMap})}compileIsolatedShader(s,e,t){let r=Ha({bits:s,template:e,useLocations:!1});return Wa.Shader.from({gl:r,groups:t,groupMap:r.groupMap})}compileShader(s,e,t,r,i=!1,o={useLocations:!1},a="direct"){let n=[],c="";(s.includeGlobal??!0)&&(n.push(xi),c+=`${xi.name}|`),(s.includeCamera??!0)&&(n.push(gr),c+=`${gr.name}|`),n.push(...s.bitsGl),c+=s.keyGl;let u=ba(e.geometry.attributes.aPosition.format);At(u),n.push(u),c+=`|${u.name}`,e._morph&&(e.geometry.hasMorphNormals?(n.push(fp),c+="|morphN"):(n.push(pp),c+="|morph")),e.skeleton&&(At($a),n.push($a),c+=`|${$a.name}`),t.instanceStoreBuffer&&br(n)&&(c+=`|inst:${t.instanceStoreBuffer.layout.key}`),c+=`|${a}`;let d=this._shaderCache.get(c);if(!d){let h=Ha({bits:n,template:s.template,extraPlugins:r,instanceLayout:t.instanceStoreBuffer?.layout,...o,overrides:s.overrides,outputLocations:s.outputLocations});Xr(h.bits,s.template),d={shader:Wa.Shader.from({gl:h,groups:{},overrides:s.overrides,groupMap:h.groupMap}),layout:no(h.bits)},this._shaderCache.set(c,d)}return i&&(lo(d.layout,e.material),co(d.layout,e.material)),d.shader}ensureMaterial(s,e,t){let r=s.material;this._renderer.renderPipes.view3d.materialStoreBuffer.register(r);let i=this.compileShader(this._materialDescriptor(s,t),s,e,BC.merged,!0,{useLocations:!1},"merged"),o=r._passBit&q.MATERIAL_PASS_MASK,a=r._passes[o],n=a&&a.state||r.state,c=a&&a.topology||r.topology||s.geometry.topology,u=s._passCache[o];return u?(u.shader=i,u.state=n,u.topology=c,u.lastGeometryUid=-1):s._passCache[o]=new Qr(i,n,c),i}_materialDescriptor(s,e){let t=s.geometry,r=s.material,i=r.fog?e._fogBit:null,o=e._toneMappingBit,a=!!t.attributes.aColor&&r.vertexColors,n=ca(r,o,!!i||a),c=r.getPrimaryDescriptor(e),u=[xi,IC,Ud,n];t.attributes.aNormal&&u.push(fa),t.attributes.aUV&&u.push(Sa(t.attributes.aUV.format)),r.doubleSided&&u.push(la),r.flatShading&&u.push(ua);let d=r.textures.normal;d&&d!==Ft&&t.attributes.aUV&&u.push(t.attributes.aTangent?wa:ma),a&&u.push(Ca);let h=s.material.lit;s.billboardMode!=="none"&&u.push(pa(s.billboardMode,h));let p=!!t.attributes.aTangent;for(let g=0;g<c.bitsGl.length;g++){let _=c.bitsGl[g];u.push(p?wo(_):_)}r.alphaMode==="opaque"&&u.push(na),i&&u.push(i),n!==ei&&o&&u.push(r._skipsToneCurve?fr:o),h&&u.push(s.receiveShadow&&e._hasShadows?gp[e.shadowFilter]:ga,cr(o!==null));let f=e.passByBit[r._passBit&q.MATERIAL_PASS_MASK],m=to(u,f,!!c.template);return DC.update({bitsGl:u,template:c.template??kC,overrides:{HAS_UVS:t.attributes.aUV?1:0,...c.overrides},outputLocations:m,includeGlobal:!1})}destroy(){if(!this._destroyed){this._destroyed=!0;for(let{shader:s}of this._shaderCache.values())s.destroy();this._shaderCache=null}}},l(zg,"extension",{type:[Wa.ExtensionType.WebGLSystem],name:"material3d"}),zg)});function Ep(s){let{pipe:e,bit:t,bindsMaterial:r,session:i,alwaysRebuild:o,sortBatch:a}=s,{view3d:n}=i,c=e.renderer.material3d.batcher,u=s.camera??n.camera,d=de(u),h=u.cullFrustum;d.setViewport(i.activeViewport);for(let p of n._meshBatches){if(!p.renderData._worldVisible)continue;let f=p.drawLists[t];if(!f)continue;let m=f.view;if(m.count===0)continue;let g;a?(a(m,p,d.position),g=f.isDrawStale()||f.isOrderStale()):g=f.nextBuild(n._updateTick,o),g&&(f.claimDrawBuilt(),c.build({renderables:m,list:f,globalBindGroup:i.globalBindGroup,passBit:t,bindsMaterial:r})),i.globalBindGroup.setResource(p.storeBuffer.texture.source,"uMeshStoreTexture"),f.glData.indexTexture&&i.globalBindGroup.setResource(f.glData.indexTexture.texture.source,"uRenderInstanceTexture"),i.globalBindGroup.setResource(p.instanceStoreBuffer?.texture.source??_t.source,"uInstanceStoreTexture"),c.draw(e.renderer,f,p,h,d)}}var Og=M(()=>{ke();Nt()});var Lp,Vg=M(()=>{Lp={name:"shadowGlobalGl",bindings:{global:{uBonePitTexture:"texture_2d<f32>",uMorphTexture:"texture_2d<f32>",uGeometryTexture:"texture_2d<u32>"}}}});var RC,zp,Ng=M(()=>{le();Ce();Qe();Cd();rc();Vg();RC={bindGroups:[{name:"global",ubo:!0},"camera"],gl:{vertex:`#version 300 es

{{header}}

void main() {
  mat4 modelMatrix;

  vec4 position;
  vec3 normal = vec3(0.0);
  vec3 tangent = vec3(0.0);

  {{input}}

  vec4 worldPosition = modelMatrix * position;
  gl_Position = uViewProjectionMatrix * worldPosition;

  {{end}}
}`,fragment:`#version 300 es
out vec4 fragColor;

{{header}}

void main() {
    fragColor = vec4(0.);
}`}},zp=class extends aa{constructor(e){let t=$s();t.depthTest=!0,t.culling=!0,t.clockwiseFrontFace=!0,t.blend=!1;super({renderer:e.renderer,name:"shadow",description:"Renders shadow-casting scene geometry into each light shadow map.",bit:q.SHADOW,shadowMapHandle:e.shadowMapHandle,descriptor:{shaderDescriptor:{bitsGl:[Lp,da],template:RC,includeGlobal:!1},state:t}});l(this,"_applyZRangeFix",!1)}render(e){let{view3d:t,lights:r}=e;if(!r.find(n=>n.canCastShadow))return;this._bindShadowSource(t,this.renderTarget.depthStencilTexture),this.pipe.renderer.colorMask.setMask(0);let i=this.pipe.renderer.material3d.batcher,o=e.globalBindGroup,a=r.some(n=>n.castShadow&&n._gpuShadowData&&n._shadowDataIndex>=0);for(let n of t._meshBatches){if(!n.renderData._worldVisible)continue;let c=n.drawLists[this.bit];if(!c)continue;let u=c.view;u.count===0||!a||c.nextBuild(t._updateTick)&&(c.claimDrawBuilt(),i.build({renderables:u,list:c,globalBindGroup:o,passBit:this.bit,bindsMaterial:!1}))}for(let n of r){if(!Lr(n))continue;let c=je(n);for(let u=0;u<c;u++){let d=this._cascadeSlot(n,u);if(!d.needsRender)continue;let h=d.cameraData.frustum;this.pipe.renderer.renderTarget.bind({target:this.renderTarget,clear:!0,layer:n._shadowDataIndex+u});for(let p of t._meshBatches){if(!p.renderData._worldVisible)continue;let f=p.drawLists[this.bit];!f||f.view.count===0||(o.setResource(p.storeBuffer.texture.source,"uMeshStoreTexture"),f.glData.indexTexture&&o.setResource(f.glData.indexTexture.texture.source,"uRenderInstanceTexture"),i.draw(this.pipe.renderer,f,p,h,d.cameraData))}}this._completeShadowUpdate(n)}this.pipe.renderer.colorMask.setMask(15),e.activeTarget=null}}});var ct,AC,av,Ug,$g,nv=M(()=>{ke();Ce();Gn();Tu();Pu();Mu();Fu();Hu();Sd();ec();Id();mh();Th();np();fc();Og();Ng();ct=A(R(),1),AC=13421772,av=new ct.Color,$g=(Ug=class{constructor(s){l(this,"renderer");l(this,"_brdfLutTexture");l(this,"_destroyed",!1);l(this,"_colorOutputDraw",null);l(this,"_iblEnvironmentMap",new Map);l(this,"_onEnvironmentDestroy",s=>{this._iblEnvironmentMap.get(s)?.source.unload(),this._iblEnvironmentMap.delete(s)});l(this,"_viewport",new ct.Rectangle);l(this,"_sortForwardByDistance",(s,e,t)=>{e.isUserBatch?Md(s,t,e.storeBuffer.data,e.renderData.worldTransform):Pd(s,t)});l(this,"_forwardOptions",{pipe:this,bit:0,bindsMaterial:!1,camera:null,session:null,alwaysRebuild:!0,sortBatch:void 0});l(this,"materialStoreBuffer");l(this,"_morphStoreBuffer",new jo);l(this,"geometryDataStoreBuffer",new Uo);l(this,"atlasPool",Fa.from({rebaseIndices:!0}));l(this,"_managedViews");l(this,"_depthClearState",null);this.renderer=s,this._managedViews=new Ra(s),s.runners.contextChange.add(this)}contextChange(){this.materialStoreBuffer??(this.materialStoreBuffer=new $o({alignment:this.renderer.limits.minUniformBufferOffsetAlignment,rendererType:this.renderer.type}))}createShadowPass(s){return new zp({renderer:this.renderer,shadowMapHandle:s.shadowMapHandle})}prepareForward(s,e){}renderForward(s,e){let t=this._forwardOptions;t.bit=s.bit,t.bindsMaterial=s.bindsMaterial,t.camera=s.camera,t.session=e,t.alwaysRebuild=!mr(s),t.sortBatch=s.sort==="distance"?this._sortForwardByDistance:void 0,Ep(t),t.camera=null,t.session=null}renderGeometry(s,e,t){this.renderer.encoder.draw({geometry:s,shader:e,state:t})}setViewport(s){this.renderer.gl.viewport(s.x,s.y,s.width,s.height)}clearDepth(s){if(!this._depthClearState){let r=new ct.State;r.depthMask=!0,r.depthTest=!1,r.culling=!1,r.blend=!1,this._depthClearState=r}let e=this.renderer.gl,t=s.activeViewport;this.renderer.state.set(this._depthClearState),e.enable(e.SCISSOR_TEST),e.scissor(t.x,t.y,t.width,t.height),this.renderer.renderTarget.clear(this.renderer.renderTarget.renderTarget,ct.CLEAR.DEPTH),e.disable(e.SCISSOR_TEST)}copyColor(s,e,t){let{target:r,viewport:i}=s;if(!r.colorTexture)return;let o=e.frame,a=e.source.resolution;this.renderer.renderTarget.copyToTexture(r,e,{x:i.x,y:i.y},{width:i.width,height:i.height},{x:Math.round(o.x*a),y:Math.round(o.y*a)}),t.activeTarget=null}outputColor(s,e,t,r){let{target:i}=s;if(!i.colorTexture)return;let o=this.renderer.renderTarget;(this._colorOutputDraw??(this._colorOutputDraw=new oa(this.renderer))).draw(this,s,e,r),o.finishRenderPass(),t.activeTarget=null}generateMips(s,e){let t=e.view3d._graph.getTexture(s,e).source;this.renderer.renderTarget.bind({target:e.defaultTarget,clear:ct.CLEAR.NONE}),e.activeTarget=null,t.updateMipmaps()}resolveColor(){this.renderer.renderTarget.finishRenderPass()}copyDepth(s,e,t){let{target:r,viewport:i}=s;r.depthStencilTexture&&(this.renderer.renderTarget.copyDepthTexture(r,e,{x:i.x,y:i.y},{width:i.width,height:i.height},{x:0,y:0}),t.activeTarget=null)}validateRenderable(){return!1}addRenderable(s,e){this.renderer.renderPipes.batch.break(e),e.add(s)}updateRenderable(){}execute(s){if(!s.isRenderable)return;let e=yi(s,this.renderer),t=this.renderer.renderTarget.renderTarget;s._ensureInitialized(this.renderer,e,t.colorTexture.source.resolution),this._managedViews.track(s);let r=s.environment;r&&(this._brdfLutTexture||(this._brdfLutTexture=Qo({renderer:this.renderer})),e.globalBindGroup.setResource(this._brdfLutTexture.source,"uBrdfLutTexture"));let i=this._prefilteredEnvironment(r);e.globalBindGroup.setResource(i,"uEnvironmentTexture"),e.globalUniformGroup.uniforms.uEnvironmentMaxMipLevel=i.mipLevelCount-1;let o=s.lights;if(s._meshSlots.count===0&&s._meshBatches.length===1)return;let a={view3d:s,lights:o,defaultTarget:t,defaultFrontFaceInverted:!1,activeTarget:null,needsDepthClear:!0,viewport:this._viewport,activeViewport:this._viewport,globalBindGroup:e.globalBindGroup,globalUniformGroup:e.globalUniformGroup,renderer:this.renderer};Oa(s,this,a)&&(e.globalBindGroup.setResource(s._bonePit.texture.source,"uBonePitTexture"),e.globalBindGroup.setResource(this._morphStoreBuffer.texture.source,"uMorphTexture"),e.globalBindGroup.setResource(this.geometryDataStoreBuffer.texture.source,"uGeometryTexture"),this.atlasPool.update(),this.materialStoreBuffer.update(),this.geometryDataStoreBuffer.update(),Ko(this.atlasPool,this.materialStoreBuffer,e,this._morphStoreBuffer)&&s._invalidateDrawCaches(),e.globalBindGroup.setResource(this.materialStoreBuffer.texture.source,"uMaterialStorage"),this.prepareView(a),s._graph.run(a))}destroy(){if(!this._destroyed){this._destroyed=!0,this._managedViews.destroy(),this._colorOutputDraw?.destroy(),this._colorOutputDraw=null,this._brdfLutTexture?.destroy(!0),this._brdfLutTexture=void 0;for(let[s,e]of this._iblEnvironmentMap)s.off("destroy",this._onEnvironmentDestroy),e.destroy(!0);this._iblEnvironmentMap=null,this.renderer.runners.contextChange.remove(this),this.materialStoreBuffer.destroy(),this.materialStoreBuffer=null,this._morphStoreBuffer.destroy(),this.geometryDataStoreBuffer.destroy(),this._depthClearState=null}}_prefilteredEnvironment(s){if(!(s instanceof ct.CubeTexture)||s.source.destroyed)return Ue.source;let e=this._iblEnvironmentMap.get(s.source);return e||(e=Fo({renderer:this.renderer,sourceTexture:s}),this._iblEnvironmentMap.set(s.source,e),s.source.once("destroy",this._onEnvironmentDestroy)),e.source}prepareView(s){let{view3d:e,lights:t}=s;this.renderer.lighting3d.update(e,t),this._updateGlobalUniforms(e)}_updateGlobalUniforms(s){let{fog:e}=s,t=yi(s,this.renderer),r=t.globalUniformGroup.uniforms;if(r.uTime=performance.now()/1e3,r.uExposure=s.exposure,r.uDisplayExposure=Math.pow(s.exposure,1/2.2),e){av.setValue(e.color??AC),Se(r.uFogColor,0,av,s.exposure);let i=r.uFogParams;i[0]=e.near||0,i[1]=e.far||99999999,i[2]=e.density||0}t.globalUniformGroup.update()}},l(Ug,"extension",{type:[ct.ExtensionType.WebGLPipes],name:"view3d"}),Ug)});var lv={};Rc(lv,{GL_STATE_KEY_RANGE:()=>iv,LightingSystemGl:()=>hg,MaterialSystemGl:()=>Gg,Mesh3DBatcherGl:()=>Ap,ShadowRenderPassGl:()=>zp,View3DPipeGl:()=>$g,WGSL_TO_GLSL_BINDING_TYPE:()=>ja,WGSL_TO_GLSL_TYPE:()=>Nr,compileGlslSource:()=>Ha,createTexturesPluginGl:()=>bc,generateGlslStructAccessor:()=>qa,getGlobalGlData:()=>yi,globalBitGl:()=>xi,glslAttributesPlugin:()=>bp,glslBindingsPlugin:()=>xp,glslFragmentOutputsPlugin:()=>vp,glslGroupMapPlugin:()=>wp,glslHeadersPlugin:()=>Sp,glslInterStagePlugin:()=>Cp,glslOverridesPlugin:()=>Tp,glslPrecisionPlugin:()=>Bp,glslStageSlotsPlugin:()=>Pp,instanceAccessPluginGl:()=>Ip,mat2ColumnMember:()=>vi,materialTextureAccessPluginGl:()=>kp,materialUniformAccessPluginGl:()=>Rp,morphTargetBitGl:()=>pp,morphTargetNormalBitGl:()=>fp,packGlBatchKey:()=>Fp,renderForwardBatchesGl:()=>Ep,shadowBitsGl:()=>gp,shadowGlobalBitGl:()=>Lp,skinningBitGl:()=>$a,uniformBlockInstanceName:()=>gc});var cv,jg=M(()=>{fc();j0();pg();mg();gg();_g();mc();yp();vg();wg();Sg();Tg();Dg();Bg();Pg();Mp();Mg();Ig();kg();Ag();Fg();Eg();Lg();ov();Og();Vg();Ng();nv();cv=A(R(),1);cv.extensions.add(hg,Gg,$g)});var _c,uv,FC,EC,qg,Hg,dv=M(()=>{Ct();_c=A(R(),1),uv=`
struct DrawArgs {
  indexCount: u32,
  instanceCount: atomic<u32>,
  firstIndex: u32,
  baseVertex: u32,
  firstInstance: u32,
};
`,FC=`
${uv}
@group(0) @binding(0) var<storage, read_write> drawCalls: array<DrawArgs>;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let k = gid.x;
  if (k >= arrayLength(&drawCalls)) { return; }
  atomicStore(&drawCalls[k].instanceCount, 0u);
}
`,EC=`
${uv}
struct Frustum { planes: array<vec4<f32>, 6> };

@group(0) @binding(0) var<storage, read>       srcInstances: array<u32>;
@group(0) @binding(1) var<storage, read_write> dstInstances: array<u32>;
@group(0) @binding(2) var<storage, read_write> drawCalls:    array<DrawArgs>;
@group(0) @binding(3) var<storage, read>       store:        array<u32>;
@group(0) @binding(4) var<storage, read>       geomBounds:   array<vec4<f32>>;
@group(0) @binding(5) var<uniform>             frustum:      Frustum;

const STRIDE: u32 = 24u;
const GEOM_LANE: u32 = 18u;
const VIS_LANE: u32 = 19u;
const NO_BOUNDS: u32 = 0xffffffffu;

fn loadMatrix(base: u32) -> mat4x4<f32> {
  return mat4x4<f32>(
    bitcast<f32>(store[base + 0u]),  bitcast<f32>(store[base + 1u]),  bitcast<f32>(store[base + 2u]),  bitcast<f32>(store[base + 3u]),
    bitcast<f32>(store[base + 4u]),  bitcast<f32>(store[base + 5u]),  bitcast<f32>(store[base + 6u]),  bitcast<f32>(store[base + 7u]),
    bitcast<f32>(store[base + 8u]),  bitcast<f32>(store[base + 9u]),  bitcast<f32>(store[base + 10u]), bitcast<f32>(store[base + 11u]),
    bitcast<f32>(store[base + 12u]), bitcast<f32>(store[base + 13u]), bitcast<f32>(store[base + 14u]), bitcast<f32>(store[base + 15u]),
  );
}

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  let instanceCount = arrayLength(&srcInstances);
  if (i >= instanceCount) { return; }

  let id = srcInstances[i];
  if (store[id * STRIDE + VIS_LANE] == 0u) { return; }

  var lo = 0u;
  var hi = arrayLength(&drawCalls) - 1u;
  while (lo < hi) {
    let mid = (lo + hi + 1u) >> 1u;
    if (drawCalls[mid].firstInstance <= i) { lo = mid; } else { hi = mid - 1u; }
  }

  let boundsSlot = store[id * STRIDE + GEOM_LANE];
  if (boundsSlot != NO_BOUNDS) {
    let sphere = geomBounds[boundsSlot * 2u];
    if (sphere.w >= 0.0) {
      let local = loadMatrix(id * STRIDE);
      let center = local * vec4<f32>(sphere.xyz, 1.0);
      let sx = dot(local[0].xyz, local[0].xyz);
      let sy = dot(local[1].xyz, local[1].xyz);
      let sz = dot(local[2].xyz, local[2].xyz);
      let radius = sphere.w * sqrt(max(sx, max(sy, sz)));
      for (var p = 0u; p < 6u; p = p + 1u) {
        let plane = frustum.planes[p];
        if (dot(plane.xyz, center.xyz) + plane.w < -radius) { return; }
      }
    }
  }

  let slot = atomicAdd(&drawCalls[lo].instanceCount, 1u);
  dstInstances[drawCalls[lo].firstInstance + slot] = id;
}
`,Hg=(qg=class{constructor(s){l(this,"_renderer");l(this,"_zeroPipeline",null);l(this,"_compactPipeline",null);l(this,"_zeroBinds",new WeakMap);l(this,"_compactBinds",new WeakMap);l(this,"_jobs",[]);l(this,"_jobCount",0);l(this,"_destroyed",!1);this._renderer=s}renderStart(){this._jobCount=0}dispatch(s,e,t,r,i,o,a,n){if(a===0||n===0)return;let c=this._jobs[this._jobCount];if(!c){let u=new Float32Array(24);c=this._jobs[this._jobCount]={drawCalls:null,src:null,dst:null,store:null,bounds:null,params:new ce({data:u,usage:_c.BufferUsage.UNIFORM|_c.BufferUsage.COPY_DST,label:"mesh3d_cull_frustum",shrinkToFit:!1}),paramsF32:u,commandCount:0,instanceCount:0}}c.drawCalls=s,c.src=e,c.dst=t,c.store=r,c.bounds=i,c.paramsF32.set(o),c.params.update(),c.commandCount=a,c.instanceCount=n,this._jobCount++}renderEnd(){let s=this._jobCount;if(this._jobCount=0,s===0)return;let e=this._renderer.gpu.device,t=this._renderer.buffer,r=this._zeroPipeline||this._buildPipeline(e,FC,"_zeroPipeline"),i=this._compactPipeline||this._buildPipeline(e,EC,"_compactPipeline"),o=e.createCommandEncoder(),a=this._jobs,n=o.beginComputePass();n.setPipeline(r);for(let u=0;u<s;u++){let d=a[u],h=t.getGPUBuffer(d.drawCalls);n.setBindGroup(0,this._zeroBindGroup(e,r,h,d.commandCount)),n.dispatchWorkgroups(Math.ceil(d.commandCount/64))}n.end();let c=o.beginComputePass();c.setPipeline(i);for(let u=0;u<s;u++){let d=a[u];c.setBindGroup(0,this._compactBindGroup(e,i,d,t)),c.dispatchWorkgroups(Math.ceil(d.instanceCount/64))}c.end(),e.queue.submit([o.finish()]);for(let u=0;u<s;u++)a[u].drawCalls=null,a[u].src=null,a[u].dst=null,a[u].store=null,a[u].bounds=null}_zeroBindGroup(s,e,t,r){let i=this._zeroBinds.get(t);if(i&&i.commandCount===r)return i.bindGroup;let o=s.createBindGroup({layout:e.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:t,offset:0,size:r*20}}]});return this._zeroBinds.set(t,{bindGroup:o,commandCount:r}),o}_compactBindGroup(s,e,t,r){let i=r.getGPUBuffer(t.src),o=r.getGPUBuffer(t.dst),a=r.getGPUBuffer(t.drawCalls),n=r.getGPUBuffer(t.store),c=r.getGPUBuffer(t.bounds),u=r.getGPUBuffer(t.params),d=this._compactBinds.get(a);if(d&&d.src===i&&d.dst===o&&d.drawCalls===a&&d.store===n&&d.bounds===c&&d.params===u&&d.commandCount===t.commandCount&&d.instanceCount===t.instanceCount)return d.bindGroup;let h=s.createBindGroup({layout:e.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:i,offset:0,size:t.instanceCount*4}},{binding:1,resource:{buffer:o,offset:0,size:t.instanceCount*4}},{binding:2,resource:{buffer:a,offset:0,size:t.commandCount*20}},{binding:3,resource:{buffer:n}},{binding:4,resource:{buffer:c}},{binding:5,resource:{buffer:u}}]});return this._compactBinds.set(a,{bindGroup:h,src:i,dst:o,drawCalls:a,store:n,bounds:c,params:u,commandCount:t.commandCount,instanceCount:t.instanceCount}),h}_buildPipeline(s,e,t){let r=s.createShaderModule({code:e}),i=s.createComputePipeline({layout:"auto",compute:{module:r,entryPoint:"main"}});return this[t]=i,i}destroy(){if(!this._destroyed){this._destroyed=!0;for(let s of this._jobs)s.params?.destroy();this._jobs=null,this._zeroPipeline=null,this._compactPipeline=null,this._zeroBinds=new WeakMap,this._compactBinds=new WeakMap,this._jobCount=0}}},l(qg,"extension",{type:[_c.ExtensionType.WebGPUSystem],name:"compute3d"}),qg)});function Si(s,e){let t=s._gpuData[e.uid];if(!t){let r=Jo(s._lightDataList.data,s._shadowDataList.data);e.ubo.ensureUniformGroup(r),r.buffer.autoGarbageCollect=!1;let i=new Ur.TextureStyle;i.addressMode="repeat";let o=new Ur.TextureStyle;o.compare="less";let a=new Ur.TextureStyle;a.addressMode="clamp-to-edge";let n=new Ur.BindGroup({global:r,uSampler:i,uEnvironmentTexture:Ue.source,uBrdfLutTexture:Ur.Texture.EMPTY.source,uBrdfLutSampler:a,uShadowMap:ts.source,uShadowSampler:o,uOpaqueDepthTexture:rs,uOpaqueColorTexture:Ur.Texture.EMPTY.source,uMaterialStorage:_t.source,uRenderableStorage:dr,uRenderableInstanceStorage:dr,uBonePitStorage:s._bonePit.bufferResource,uMorphStorage:dr,uGeometryStorage:dr,uInstanceStorage:dr});t=new Ua(r,n,{opaqueColor:{group:n,slot:"uOpaqueColorTexture"},opaqueDepth:{group:n,slot:"uOpaqueDepthTexture"},shadowMap:{group:n,slot:"uShadowMap"}}),s._gpuData[e.uid]=t}return t}var Ur,wi,xc=M(()=>{ke();Cu();Qe();$u();ys();up();Ur=A(R(),1),wi={name:"global",structs:{Renderable:_a,RenderableInstance:xa,BoneMatrix:xs,GeometryData:_s,Light:Yd},bindings:{global:{uGlobalLightParams:"vec4<f32>",uTime:"f32",uFogColor:"vec3<f32>",uDisplayExposure:"f32",uFogParams:"vec3<f32>",uExposure:"f32",uHemisphereSky:"vec3<f32>",uHemisphereGround:"vec3<f32>",uHemisphereUp:"vec3<f32>",uLightData:"array<vec4<f32>, 128>",uShadowData:`array<vec4<f32>, ${Ee*6}>`,uSampler:"sampler",uEnvironmentTexture:"texture_cube<f32>",uBrdfLutTexture:"texture_2d<f32>",uBrdfLutSampler:"sampler",uShadowMap:"texture_depth_2d_array",uShadowSampler:"sampler_comparison",uOpaqueDepthTexture:"texture_depth_2d",uOpaqueColorTexture:"texture_2d<f32>",uMaterialStorage:"texture_2d<u32>",uRenderableStorage:{type:"storage<Renderable>",visibility:"vertex"},uRenderableInstanceStorage:{type:"storage<RenderableInstance>",visibility:"vertex"},uBonePitStorage:{type:"storage<BoneMatrix>",visibility:"vertex"},uMorphStorage:{type:"storage<f32>",visibility:"vertex"},uGeometryStorage:{type:"storage<GeometryData>",visibility:"vertex"}}},gpu:{header:`
const LIGHT_DIRECTIONAL: f32 = 0.0;
const LIGHT_POINT: f32 = 1.0;
const LIGHT_SPOT: f32 = 2.0;
`}}});var Gp,Wg,Kg,hv=M(()=>{le();Ce();Xn();xc();Gp=A(R(),1),Kg=(Wg=class{constructor(s){l(this,"_renderer");this._renderer=s}update(s,e){let t=s.passByBit[q.SHADOW];t?.beginFrame(s);let{_lightDataList:r,environment:i}=s;r.reset();let o=Si(s,this._renderer).globalUniformGroup.uniforms,a=o.uGlobalLightParams;a[0]=0,a[1]=0,a[2]=0,i!==null&&!(i instanceof Gp.CubeTexture)&&bs(i,o.uHemisphereSky,o.uHemisphereGround,o.uHemisphereUp);for(let n=0;n<e.length;n++){let c=e[n];if(c._worldVisible){if(c.type==="ambient"){let u=c,d=u.color,h=u.intensity;ho(a,0,d,h);continue}r.count>=32||(t?.prepareShadow(c,s),r.add(c))}}a[3]=r.count}},l(Wg,"extension",{type:[Gp.ExtensionType.WebGPUSystem],name:"lighting3d"}),Wg)});var pv,LC,Yg,Xg,fv=M(()=>{pv=A(R(),1),LC=`
  var<private> pos: array<vec2<f32>, 3> = array<vec2<f32>, 3>(
    vec2<f32>(-1.0, -1.0), vec2<f32>(-1.0, 3.0), vec2<f32>(3.0, -1.0));

  struct VertexOutput {
    @builtin(position) position: vec4<f32>,
    @location(0) texCoord: vec2<f32>,
  };

  @vertex
  fn vertexMain(@builtin(vertex_index) vertexIndex: u32) -> VertexOutput {
    var output: VertexOutput;
    output.texCoord = pos[vertexIndex] * vec2<f32>(0.5, -0.5) + vec2<f32>(0.5);
    output.position = vec4<f32>(pos[vertexIndex], 0.0, 1.0);
    return output;
  }

  @group(0) @binding(0) var imgSampler: sampler;
  @group(0) @binding(1) var img: texture_2d<f32>;

  @fragment
  fn fragmentMain(@location(0) texCoord: vec2<f32>) -> @location(0) vec4<f32> {
    return textureSample(img, imgSampler, texCoord);
  }
`,Xg=(Yg=class{constructor(s){l(this,"_renderer");l(this,"_shaderModule",null);l(this,"_sampler",null);l(this,"_pipelines",Object.create(null));l(this,"_cache",Object.create(null));this._renderer=s}generate(s){if(s.mipLevelCount<=1)return;let e=this._renderer.gpu.device,t=this._renderer.encoder.commandEncoder,r=this._pipeline(e,s.format),{bindGroups:i,dstViews:o}=this._cache[s.uid]||this._buildCacheEntry(s);for(let a=0;a<o.length;a++){let n=t.beginRenderPass({colorAttachments:[{view:o[a],loadOp:"clear",storeOp:"store",clearValue:{r:0,g:0,b:0,a:0}}]});n.setPipeline(r),n.setBindGroup(0,i[a]),n.draw(3),n.end()}}_buildCacheEntry(s){let e=this._renderer.gpu.device,t=this._pipeline(e,s.format),r=this._renderer.texture.getGpuSource(s),i=[],o=[],a=t.getBindGroupLayout(0);for(let c=1;c<s.mipLevelCount;c++)o.push(r.createView({baseMipLevel:c,mipLevelCount:1,dimension:"2d"})),i.push(e.createBindGroup({layout:a,entries:[{binding:0,resource:this._sampler},{binding:1,resource:r.createView({baseMipLevel:c-1,mipLevelCount:1,dimension:"2d"})}]}));let n={bindGroups:i,dstViews:o};return this._cache[s.uid]=n,n}_pipeline(s,e){let t=this._pipelines[e];if(t)return t;this._shaderModule||(this._shaderModule=s.createShaderModule({code:LC})),this._sampler||(this._sampler=s.createSampler({minFilter:"linear"}));let r=s.createRenderPipeline({layout:"auto",vertex:{module:this._shaderModule,entryPoint:"vertexMain"},fragment:{module:this._shaderModule,entryPoint:"fragmentMain",targets:[{format:e}]}});return this._pipelines[e]=r,r}destroy(){this._shaderModule=null,this._sampler=null,this._pipelines=Object.create(null),this._cache=Object.create(null)}},l(Yg,"extension",{type:[pv.ExtensionType.WebGPUSystem],name:"mipChain3d"}),Yg)});function mv(s){let e=s?8:4;return{name:s?"morphTargetNormal":"morphTarget",structs:{GeometryData:_s},bindings:{global:{uMorphStorage:"storage<f32>",uGeometryStorage:"storage<GeometryData>"}},gpu:{vertex:{input:`
        if (renderable.morphWeightIndex != 0u) {
          let geometryData = uGeometryStorage[renderable.geometryDataIndex];
          let vidLocal = vid - geometryData.baseVertex;
          let morphDeltaBase = geometryData.morphDeltaBase + vidLocal * geometryData.morphTargetCount * ${e}u;
          var morphedPosition = position.xyz;${s?`
          var morphedNormal = normal;`:""}
          for (var morphIndex = 0u; morphIndex < geometryData.morphTargetCount; morphIndex = morphIndex + 1u) {
            let weight = uMorphStorage[renderable.morphWeightIndex + morphIndex];
            if (weight != 0.0) {
              let deltaOffset = morphDeltaBase + morphIndex * ${e}u;
              morphedPosition += vec3<f32>(
                uMorphStorage[deltaOffset],
                uMorphStorage[deltaOffset + 1u],
                uMorphStorage[deltaOffset + 2u],
              ) * weight;${s?`
              morphedNormal += vec3<f32>(
                uMorphStorage[deltaOffset + 4u],
                uMorphStorage[deltaOffset + 5u],
                uMorphStorage[deltaOffset + 6u],
              ) * weight;`:""}
            }
          }
          position = vec4<f32>(morphedPosition, position.w);${s?`
          normal = normalize(morphedNormal);`:""}
        }
      `}}}}var Op,Vp,Jg=M(()=>{ys();Op=mv(!1),Vp=mv(!0)});function Np(s){return Number.isInteger(s)?`${s}.0`:`${s}`}function zC(s){let e=s.some(([r,i])=>r!==0||i!==0),t=[];return e&&t.push("      let texel = 1.0 / sp.z;"),s.forEach(([r,i],o)=>{let a=r===0&&i===0?"uv":`uv + vec2<f32>(${Np(r)}, ${Np(i)}) * texel`;t.push(`      ${o===0?"var s = ":"s += "}textureSampleCompareLevel(uShadowMap, uShadowSampler, ${a}, idx, d);`)}),t.push(s.length===1?"      return s;":`      return s / ${Np(s.length)};`),t.join(`
`)}function Qg(s){return{name:`shadow:${s}`,bindings:{global:{uShadowMap:"texture_depth_2d_array",uShadowSampler:"sampler_comparison",uShadowData:`array<vec4<f32>, ${Ee*6}>`}},gpu:{header:`
    fn sampleShadowAtIndex(
      idx: i32,
      worldPos: vec3<f32>,
      normal: vec3<f32>,
      NdotL: f32,
    ) -> f32 {
      let slot = idx * 6;
      let lightSpaceMatrix = mat4x4<f32>(
        global.uShadowData[slot],
        global.uShadowData[slot + 1],
        global.uShadowData[slot + 2],
        global.uShadowData[slot + 3],
      );
      let sp = global.uShadowData[slot + 4];

      let biasedPos = worldPos + normal * (sp.y * (1.0 - NdotL));
      let lsp = lightSpaceMatrix * vec4<f32>(biasedPos, 1.0);
      let proj = lsp.xyz / lsp.w;

      let uv = proj.xy * vec2<f32>(0.5, -0.5) + vec2<f32>(0.5);

      if (any(uv < vec2<f32>(0.0)) || any(uv > vec2<f32>(1.0)) || proj.z < 0.0 || proj.z > 1.0) {
        return 1.0;
      }

      let d = proj.z - sp.x;

${zC(va[s])}
    }

    fn calculateShadow(
      shadowDataIndex: f32,
      cascadeCount: f32,
      worldPos: vec3<f32>,
      normal: vec3<f32>,
      NdotL: f32
    ) -> f32 {
      let baseIndex = i32(shadowDataIndex);

      if (baseIndex == -1) {
        return 1.0;
      }

      let last = i32(cascadeCount) - 1;

      if (last < 1) {
        return sampleShadowAtIndex(baseIndex, worldPos, normal, NdotL);
      }

      let viewDepth = -(camera.uViewMatrix * vec4<f32>(worldPos, 1.0)).z;
      let splits = global.uShadowData[baseIndex * 6 + 5].xyz;

      let crossed = step(splits, vec3<f32>(viewDepth));
      let cascadeIndex = i32(min(dot(crossed, vec3<f32>(1.0)), f32(last)));

      let shadow = sampleShadowAtIndex(baseIndex + cascadeIndex, worldPos, normal, NdotL);

      if (cascadeIndex == last) {
        return shadow;
      }

      let hot = vec3<f32>(f32(cascadeIndex == 0), f32(cascadeIndex == 1), f32(cascadeIndex == 2));
      let splitFar = dot(splits, hot);
      let splitNear = dot(splits, vec3<f32>(hot.y, hot.z, 0.0));

      let band = max((splitFar - splitNear) * ${Np(Yo)}, 1e-4);
      let blend = saturate((viewDepth - splitFar + band) / band);

      if (blend <= 0.0) {
        return shadow;
      }

      let next = sampleShadowAtIndex(baseIndex + cascadeIndex + 1, worldPos, normal, NdotL);

      return mix(shadow, next, blend);
    }
  `}}}var Up,Zg=M(()=>{jn();Qe();Jd();Up={hard:Qg("hard"),pcf:Qg("pcf"),"pcf-high":Qg("pcf-high")}});var Ka,eb=M(()=>{ys();Ka={name:"skinning",attributes:{aJoints:"uint8x4",aWeights:"float32x4"},structs:{BoneMatrix:xs},bindings:{global:{uBonePitStorage:"storage<BoneMatrix>"}},gpu:{vertex:{header:`
        fn getBoneRows(idx: u32, bonePitIndex: u32) -> mat3x4<f32> {
            return uBonePitStorage[(bonePitIndex) + idx].rows;
        }
      `,input:`
        var skinRows =
            getBoneRows(input.aJoints.x, renderable.bonePitIndex) * input.aWeights.x +
            getBoneRows(input.aJoints.y, renderable.bonePitIndex) * input.aWeights.y +
            getBoneRows(input.aJoints.z, renderable.bonePitIndex) * input.aWeights.z +
            getBoneRows(input.aJoints.w, renderable.bonePitIndex) * input.aWeights.w;

        position = vec4<f32>(dot(skinRows[0], position), dot(skinRows[1], position), dot(skinRows[2], position), position.w);
        normal = vec3<f32>(dot(skinRows[0].xyz, normal), dot(skinRows[1].xyz, normal), dot(skinRows[2].xyz, normal));
        tangent = vec3<f32>(dot(skinRows[0].xyz, tangent), dot(skinRows[1].xyz, tangent), dot(skinRows[2].xyz, tangent));
      `}}}});function GC(s,e){if(s.type==="mat2x2<f32>")return`mat2x2<f32>(bitcast<vec2<f32>>(${e}.xy), bitcast<vec2<f32>>(${e}.zw))`;let t=`${e}${s.swizzle}`;return s.scalar==="u32"?t:`bitcast<${s.type}>(${t})`}function Ya(s){let e=[];e.push(`fn ${s.name}(index: u32) -> ${s.struct} {`),e.push(`  let base = ${s.base};`),e.push(`  var m: ${s.struct};`);for(let[t,r]of Pa(s.fields,s.read)){e.push(`  let t${t} = ${s.load(`base + ${t}`)};`);for(let i of r)e.push(`  m.${i.name} = ${GC(i,`t${t}`)};`)}return e.push("  return m;"),e.push("}"),e.join(`
`)}var $p=M(()=>{oh()});function OC(s){let{layout:e,loaded:t,varyings:r}=s,i={},o=["let instance = getInstance(inst.id);"],a=["var instance: Instance;"];for(let n of r){let c=e.struct[n],u=Ta(n),d=c==="vec4<u32>"?`instance.${n}`:`bitcast<vec4<u32>>(instance.${n})`,h=c==="vec4<u32>"?`input.${u}`:`bitcast<${c}>(input.${u})`;i[u]="vec4<u32>",o.push(`output.${u} = ${d};`),a.push(`instance.${n} = ${h};`)}return{name:`instanceAccess:${e.key}`,interStage:i,bindings:{global:{uInstanceStorage:{type:"storage<vec4<u32>>",visibility:"vertex"}}},gpu:{vertex:{header:Ya({name:"getInstance",struct:"Instance",fields:e.struct,read:t,base:`index * ${e.stride/4}u`,load:n=>`uInstanceStorage[${n}]`}),storeAccess:o.join(`
  `)},fragment:r.length?{storeAccess:a.join(`
  `)}:void 0}}}var jp,tb=M(()=>{Ba();$p();jp={collectData(s){if(!br(s.bits))return;let e=Da(s.bits,"gpu",s.instanceLayout,s.template);s.bits=[...s.bits,OC(e)]}}});function NC(s){let e=VC[s];return e||((0,gv.warn)(`[compileAttributesWgsl] Unknown vertex format: "${s}"`),"vec4<f32>")}function UC(s){let e=Object.keys(s);if(e.length===0)return"";let t=[];t.push("struct VertexInput {");let r=0;for(let i of e){let o=NC(s[i]);t.push(`  @location(${r++}) ${i}: ${o},`)}return t.push("}"),t.join(`
`)}var gv,VC,qp,rb=M(()=>{sc();gv=A(R(),1),VC={float32:"f32",float32x2:"vec2<f32>",float32x3:"vec3<f32>",float32x4:"vec4<f32>",sint32:"i32",sint32x2:"vec2<i32>",sint32x3:"vec3<i32>",sint32x4:"vec4<i32>",uint32:"u32",uint32x2:"vec2<u32>",uint32x3:"vec3<u32>",uint32x4:"vec4<u32>",float16x2:"vec2<f32>",float16x4:"vec4<f32>",unorm8x2:"vec2<f32>",unorm8x4:"vec4<f32>",snorm8x2:"vec2<f32>",snorm8x4:"vec4<f32>",uint8x2:"vec2<u32>",uint8x4:"vec4<u32>",sint8x2:"vec2<i32>",sint8x4:"vec4<i32>",unorm16x2:"vec2<f32>",unorm16x4:"vec4<f32>",snorm16x2:"vec2<f32>",snorm16x4:"vec4<f32>",uint16x2:"vec2<u32>",uint16x4:"vec4<u32>",sint16x2:"vec2<i32>",sint16x4:"vec4<i32>"};qp={collectData(s){s.data.attributes=vs(s.bits)},injectCode(s){return{header:UC(s.data.attributes)}}}});function $C(s){return{groupIndex:s,bindingIndex:0,resources:Object.create(null),storages:Object.create(null),uniformBuffers:Object.create(null),uniformGroups:Object.create(null)}}function sb(s,e,t){(0,Hp.warn)(`[collectBindings] Binding "${s}" redefined with different type: "${t}" \u2192 "${e}". Keeping original.`)}function jC(s,e,t){(0,Hp.warn)(`[collectBindings] Bit "${s}" binding "${e}" has invalid storage type: "${t}". Expected format: storage<StructName>`)}function qC(s,e,t){(0,Hp.warn)(`[collectBindings] Bit "${s}" binding "${e}" has invalid uniform buffer type: "${t}". Expected format: uniform<StructName>`)}function ib(s,e){let t=Object.create(null);ft(e).forEach(({name:i},o)=>{t[i]=$C(o)});let r=Object.create(null);for(let i of s)if(i.structs)for(let[o,a]of Object.entries(i.structs))o in r||(r[o]=a);for(let i of s)if(i.bindings)for(let[o,a]of Object.entries(i.bindings)){if(!a)continue;let n=o in t;for(let{name:c,spec:u,uniformGroup:d}of Ye(a,o)){let h=bt(u);if(Zr.has(h)){if(n){let p=t[o].resources;c in p?p[c]!==h&&sb(c,h,p[c]):p[c]=h}}else if(tr(h)){if(n){let p=rl(h);if(!p){jC(i.name,c,h);continue}let f=t[o].storages;c in f||(f[c]=p)}}else if(rr(h)){if(n){let p=io(h);if(!p){qC(i.name,c,h);continue}let f=t[o].uniformBuffers;c in f?f[c]!==p&&sb(c,p,f[c]):(f[c]=p,r[p]??(r[p]={}))}}else{let p=n?d:o,f=Br(p);f in r||(r[f]={});let m=r[f];m[c]&&m[c]!==h?sb(c,h,m[c]):m[c]=h,n&&(t[o].uniformGroups[p]=!0)}}}return{structs:r,bindGroups:t}}function ob(s){let{bindGroups:e}=s,t=Object.create(null);for(let r in e){let i=e[r],o=[],a=i.bindingIndex;i.uniformGroups[r]&&o.push({name:r,binding:a++,kind:"uniform",type:Br(r)});for(let n in i.resources)o.push({name:n,binding:a++,kind:"resource",type:i.resources[n]});for(let n in i.storages)o.push({name:n,binding:a++,kind:"storage",type:i.storages[n]});for(let n in i.uniformBuffers)o.push({name:n,binding:a++,kind:"uniform",type:i.uniformBuffers[n]});for(let n in i.uniformGroups)n!==r&&o.push({name:n,binding:a++,kind:"uniform",type:Br(n)});t[r]={groupIndex:i.groupIndex,entries:o}}return t}function ab(s){let{structs:e,bindGroups:t}=s;for(let o in t){let{uniformBuffers:a}=t[o];for(let n in a){let c=a[n];if(Object.keys(e[c]??{}).length===0)throw new Error(`[emitBindingsWgsl] Binding "${n}" is "uniform<${c}>", but no bit declares fields for a "${c}" struct.`)}}let r=[];for(let o in e){let a=e[o];r.push(`struct ${o} {`);for(let[n,c]of Object.entries(a))r.push(`  ${n}: ${c},`);r.push("}")}let i=ob(s);for(let o in i){let{groupIndex:a,entries:n}=i[o];for(let c of n){let u=`@group(${a}) @binding(${c.binding})`;c.kind==="uniform"?r.push(`${u} var<uniform> ${c.name}: ${c.type};`):c.kind==="resource"?r.push(`${u} var ${c.name}: ${c.type};`):r.push(`${u} var<storage, read> ${c.name}: array<${c.type}>;`)}}return r.join(`
`)}var Hp,Wp,nb=M(()=>{Os();es();Hp=A(R(),1);Wp={collectData(s){s.data.bindings=ib(s.bits,s.template),s.data.structs=s.data.bindings.structs},injectCode(s){return{header:ab(s.data.bindings)}}}});function WC(s,e){let t=["struct Outputs {"];for(let r in s)t.push(`  ${r}: ${s[r]},`);t.push("}","","struct FragmentOutput {");for(let r=0;r<e.length;r++)s[e[r]]&&t.push(`  @location(${r}) ${e[r]}: ${s[e[r]]},`);return t.push("}"),t.join(`
`)}var HC,Kp,cb=M(()=>{Jr();HC="{{fragmentWriteOutputs}}";Kp={collectData(s){s.templateString.includes(HC)&&(s.data.outputs=Yi(s.bits))},injectCode(s){let e=s.data.outputs;if(!e)return{};let t=s.outputLocations;return{header:WC(e,t),fragmentDeclareOutputs:"var outputs: Outputs;",fragmentWriteOutputs:`return FragmentOutput(${t.filter(r=>e[r]).map(r=>`outputs.${r}`).join(", ")});`}}}});function KC(s){return s.charAt(0).toUpperCase()+s.slice(1)}function Rs(s,e){return`${s}${KC(e)}`}var Yp=M(()=>{});function YC(s){let e=ws(s);for(let t of e)if(!(t==="header"||t==="textureGetters"||t.startsWith("vertex")||t.startsWith("fragment"))){let r=Rs("vertex",t),i=Rs("fragment",t);(0,bv.warn)(`[compileShader] Template slot {{${t}}} is not prefixed with "vertex" or "fragment". Did you mean {{${r}}} or {{${i}}}?`)}}var bv,Xp,lb=M(()=>{ic();Yp();bv=A(R(),1);Xp={collectData(s){YC(s.templateString),s.data.headers=s.bits.map(e=>e.gpu?.header).filter(e=>!!e?.trim())},injectCode(s){return{header:s.data.headers.join(`

`)}}}});function _v(s){return s==="i32"||s==="u32"||s.includes("<i32>")||s.includes("<u32>")}function JC(s,e,t){(0,xv.warn)(`[compileInterStageWgsl] Inter-stage variable "${s}" redefined with different type: "${t}" \u2192 "${e}". Keeping original.`)}function QC(s){let e=Object.create(null);for(let t of s)if(t.interStage)for(let[r,i]of Object.entries(t.interStage))XC.has(r)||(r in e?e[r]!==i&&JC(r,i,e[r]):e[r]=i);return e}function ZC(s){let e=[],t=Object.keys(s);e.push("struct VertexOutput {"),e.push("  @builtin(position) position: vec4<f32>,");let r=0;for(let i of t){let o=s[i],a=_v(o)?" @interpolate(flat)":"";e.push(`  @location(${r++})${a} ${i}: ${o},`)}e.push("}"),e.push(""),e.push("struct FragmentInput {"),e.push("  @builtin(position) position: vec4<f32>,"),e.push("  @builtin(front_facing) frontFacing: bool,"),r=0;for(let i of t){let o=s[i],a=_v(o)?" @interpolate(flat)":"";e.push(`  @location(${r++})${a} ${i}: ${o},`)}return e.push("}"),e.join(`
`)}var xv,XC,Jp,ub=M(()=>{xv=A(R(),1),XC=new Set(["position","frontFacing","sampleIndex","sampleMask"]);Jp={collectData(s){s.data.interStage=QC(s.bits)},injectCode(s){return{header:ZC(s.data.interStage)}}}});var Qp,db=M(()=>{ch();Qp={collectData(s){s.data.overrides=Ma(s.bits)},injectCode(s){return{header:ah(s.data.overrides)}}}});function tT(s){let e=new Set;for(let t of s)if(t)for(let r of t.matchAll(eT))e.add(r[1]);return e}function rT(s,e){let t=ws(s),r=tT(Object.values(e));for(let[i,o]of Object.entries(e))o&&/\S/.test(o)&&!t.has(i)&&!r.has(i)&&(0,yv.warn)(`[compileShader] Generated code for slot {{${i}}} but template doesn't have it. Slot names are prefixed with stage: vertex.input \u2192 {{vertexInput}}, fragment.end \u2192 {{fragmentEnd}}.`)}var yv,eT,Zp,hb=M(()=>{th();ic();Yp();yv=A(R(),1),eT=/\{\{(.*?)\}\}/g;Zp={collectData(s){s.data.vertexSlots=ti(s.bits,"gpu","vertex"),s.data.fragmentSlots=ti(s.bits,"gpu","fragment")},injectCode(s){let e={};for(let[t,r]of Object.entries(s.data.vertexSlots))e[Rs("vertex",t)]=r.join(`
`);for(let[t,r]of Object.entries(s.data.fragmentSlots))e[Rs("fragment",t)]=r.join(`
`);return rT(s.templateString,e),e}}});function sT(s,e){let t=(0,Ci.extractStructAndGroups)(s),r=(0,Ci.generateGpuLayoutGroups)(t),i=Object.create(null);for(let o of e)if(o.bindings){for(let[a,n]of Object.entries(o.bindings))if(n)for(let{name:c,spec:u}of Ye(n,a))c in i||(i[c]=tl(u))}for(let o of t.groups){let a=i[o.name];if(!a||a==="both")continue;let n=r[o.group]?.find(c=>c.binding===o.binding);n&&(n.visibility=a==="vertex"?Ci.ShaderStage.VERTEX:Ci.ShaderStage.FRAGMENT)}return r}function Xa(s){let{bits:e,template:t,extraPlugins:r,instanceLayout:i,outputLocations:o=mt}=s,a=[jp,Qp,Wp,qp,Jp,Kp,Xp,Zp],n=r?[...r,...a]:a,c={bits:Ia(e),template:t,templateString:t.gpu,data:{},instanceLayout:i,outputLocations:o},u=`${iT}${ri(c,n)}`;return{vertex:{source:u,entryPoint:"mainVertex"},fragment:{source:u,entryPoint:"mainFragment"},structs:c.data.structs||{},gpuLayout:sT(u,c.bits),bits:c.bits}}var Ci,iT,pb=M(()=>{Jr();es();lh();uh();tb();rb();nb();cb();lb();ub();db();hb();Ci=A(R(),1);iT=`diagnostic(off, derivative_uniformity);
`});function oT(s){return Ya({name:"getMaterial",struct:"Material",fields:s,base:"i32(index)",load:e=>`textureLoad(uMaterialStorage, ${ol(e)}, 0)`})}var ef,fb=M(()=>{tt();$p();ef={injectCode(s){let e=s.data.structs?.Material;if(!e)return{};let t="var material = getMaterial(vMaterialIndex);";return{textureGetters:oT(e),vertexStoreAccess:t,fragmentStoreAccess:t}}}});function aT(s,e){let t=`uMaterialTexture${e}, uMaterialSampler${e}`;return[`fn ${s}Direct(uv: vec2<f32>) -> vec4<f32> {`,`  return textureSampleGrad(${t}, uv, vec2<f32>(0.0), vec2<f32>(0.0));`,"}",`fn ${s}(uv: vec2<f32>) -> vec4<f32> {`,`  return textureSample(${t}, uv);`,"}"]}function yc(s){return{collectData(e){e.bits.some(t=>t.name.startsWith("materialBindings:"))||e.bits.unshift(ha(e.bits,s))},injectCode(e){let t=0,r=[];for(let i of e.bits)if(i.textures)for(let o of i.textures){let a=`sample${o[0].toUpperCase()}${o.slice(1)}`;r.push(...aT(a,t)),t++}return{textureGetters:r.join(`
`)}}}}var mb=M(()=>{$d()});function pT(s,e,t,r,i){let{maxSamplersPerShaderStage:o,maxSampledTexturesPerShaderStage:a}=t;for(let[n,c]of hT){let u=0,d=0,h=0,p=0;for(let S=0;S<s.length;S++){let T=s[S];if(T)for(let B of T)B.visibility&n&&(B.texture&&(u++,S===e&&h++),B.sampler&&(d++,S===e&&p++))}let f=d>o;if(!f&&u<=a)continue;let m=`${d} samplers`,g=`${o} (maxSamplersPerShaderStage)`,_=`${u} sampled textures`,x=`${a} (maxSampledTexturesPerShaderStage)`,[y,b,w]=f?[m,g,`Sampled textures: ${u} of ${x}`]:[_,x,`Samplers: ${d} of ${g}`],v=Et(i);throw new Error(`[MaterialSystemGpu] ${r.material.constructor.name}'s shader binds ${y} in the ${c} stage, but this device allows ${b}. ${w}. The engine's globals take ${d-p} samplers and ${u-h} sampled textures, and the material's ${v.length} texture slots take ${p} samplers and ${h} sampled textures: ${v.join(", ")}. Turn off a feature group or remove a texture slot.`)}}var qt,nT,cT,vv,lT,uT,dT,hT,gb,bb,wv=M(()=>{Os();pn();Yt();fn();ro();le();ke();uo();In();Ys();wm();sa();kd();Rd();Ad();Fd();zd();jd();qd();Hd();Wd();Kd();Qd();Zd();eh();Ba();ih();xc();Jg();Zg();eb();pb();fb();mb();qt=A(R(),1),nT=new De({}),cT=new qt.ShaderOverrides({}),vv={direct:[Ss,yc("direct")],merged:[Ss,ef,yc("merged")]},lT=`


{{header}}
{{textureGetters}}
{{vertexHeader}}

@vertex
fn mainVertex(input: VertexInput,
  @builtin(instance_index) ii: u32,
  @builtin(vertex_index) vid: u32
) -> VertexOutput {
  var output: VertexOutput;

  var position: vec4<f32>;
  var normal = vec3<f32>(0.0, 0.0, 1.0);
  var tangent = vec3<f32>(0.0);
  var uv = vec2<f32>(0.0);
  
  let inst = uRenderableInstanceStorage[ii];
  let renderable = uRenderableStorage[inst.id];
  let vMaterialIndex = renderable.materialIndex;
  {{vertexStoreAccess}}

  let batchWorldMatrix = uRenderableStorage[0].transform;
  var modelMatrix = batchWorldMatrix * renderable.transform;

  {{vertexInput}}

  {{vertexBeforeTransform}}

  var worldPosition = modelMatrix * position;
  let modelMatrix3 = mat3x3<f32>(modelMatrix[0].xyz, modelMatrix[1].xyz, modelMatrix[2].xyz);

  let normalScale = 1.0 / vec3<f32>(
    dot(modelMatrix3[0], modelMatrix3[0]),
    dot(modelMatrix3[1], modelMatrix3[1]),
    dot(modelMatrix3[2], modelMatrix3[2])
  );
  var worldNormal = modelMatrix3 * (normal * normalScale);
  var clipPosition = camera.uViewProjectionMatrix * worldPosition;

  {{vertexAfterTransform}}

  {{vertexEnd}}

  output.position       = clipPosition;
  output.vPosition      = worldPosition.xyz;
  output.vNormal        = worldNormal;
  output.vUV            = uv;
  output.vMaterialIndex = renderable.materialIndex;

  return output;
}

@fragment
fn mainFragment(input: FragmentInput) -> FragmentOutput {
  {{fragmentDeclareOutputs}}
  var normal = normalize(input.vNormal);
  var albedo: vec3<f32> = vec3<f32>(1.0);
  var finalColor: vec3<f32>;
  var alpha: f32 = 1.0;

  let vMaterialIndex = input.vMaterialIndex;
  {{fragmentStoreAccess}}

  {{fragmentMaterial}}

  finalColor = albedo;

  {{fragmentLighting}}

  finalColor *= inputExposure(global.uExposure, global.uDisplayExposure);

  {{fragmentEnd}}

  outputs.color = vec4<f32>(finalColor * alpha, alpha);

  {{fragmentWriteOutputs}}
}
`,uT={name:"layout",overrideDefs:{HAS_UVS:{type:"u32",required:!0}},outputs:{color:"vec4<f32>"},interStage:{vNormal:"vec3<f32>",vUV:"vec2<f32>",vPosition:"vec3<f32>",vMaterialIndex:"u32"}},dT={bindGroups:[{name:"global",ubo:!0},"camera","batch"],gpu:lT},hT=[[qt.ShaderStage.VERTEX,"vertex"],[qt.ShaderStage.FRAGMENT,"fragment"]];bb=(gb=class{constructor(s){l(this,"batcher",new wu(this));l(this,"_destroyed",!1);l(this,"_renderer");l(this,"_shaderCache",new Map);this._renderer=s}computeBatchKey(s,e){let t=s._passCache[e];return this._renderer.pipeline.getPipelineKey(s.geometry,t.shader.gpuProgram,t.state,t.topology,t.shader._overrides??cT)}compilePassShader(s,e){let t=Xa({bits:[wi,gr,...s],template:e});return Xr(t.bits,e),qt.Shader.from({gpu:t})}compileIsolatedShader(s,e,t){return qt.Shader.from({gpu:Xa({bits:s,template:e}),groups:t})}compileShader(s,e,t,r,i,o="direct"){let a=[],n="";(s.includeGlobal??!0)&&(a.push(wi),n+=`${wi.name}|`),(s.includeCamera??!0)&&(a.push(gr),n+=`${gr.name}|`),a.push(...s.bitsGpu),n+=s.keyGpu;let c=ba(e.geometry.attributes.aPosition.format);At(c),a.push(c),n+=`|${c.name}`,e._morph&&(e.geometry.hasMorphNormals?(a.push(Vp),n+="|morphN"):(a.push(Op),n+="|morph")),e.skeleton&&(At(Ka),a.push(Ka),n+=`|${Ka.name}`),t.instanceStoreBuffer&&br(a)&&(n+=`|inst:${t.instanceStoreBuffer.layout.key}`),n+=`|${o}`;let u=this._shaderCache.get(n);if(!u){let d=Xa({bits:a,template:s.template,extraPlugins:r,instanceLayout:t.instanceStoreBuffer?.layout,outputLocations:s.outputLocations});Xr(d.bits,s.template),pT(d.gpuLayout,ft(s.template).findIndex(h=>h.name==="batch"),this._renderer.gpu.device.limits,e,d.bits),u={shader:qt.Shader.from({gpu:d,overrides:s.overrides}),layout:no(d.bits)},this._shaderCache.set(n,u)}return i&&(lo(u.layout,e.material),co(u.layout,e.material)),u.shader}ensureMaterial(s,e,t){let r=s.material;this._renderer.renderPipes.view3d.materialStoreBuffer.register(r);let i=this.compileShader(this._materialDescriptor(s,t),s,e,vv.direct,!0),o=r._passBit&q.MATERIAL_PASS_MASK,a=r._passes[o],n=a&&a.state||r.state,c=a&&a.topology||r.topology||s.geometry.topology,u=s._passCache[o];return u?(u.shader=i,u.mergedShader=null,u.state=n,u.topology=c,u.lastGeometryUid=-1):s._passCache[o]=new Qr(i,n,c),i}ensureMergedShader(s,e,t){let r=s._passCache[s.material._passBit&q.MATERIAL_PASS_MASK];if(r.mergedShader)return r.mergedShader;let i=this._materialDescriptor(s,t);return r.mergedShader=this.compileShader(i,s,e,vv.merged,!0,"merged"),r.mergedShader}_materialDescriptor(s,e){let t=s.geometry,r=s.material,i=r.fog?e._fogBit:null,o=e._toneMappingBit,a=!!t.attributes.aColor&&r.vertexColors,n=ca(r,o,!!i||a),c=r.getPrimaryDescriptor(e),u=[wi,uT,n];t.attributes.aNormal&&u.push(fa),t.attributes.aUV&&u.push(Sa(t.attributes.aUV.format)),r.doubleSided&&u.push(la),r.flatShading&&u.push(ua);let d=r.textures.normal;d&&d!==Ft&&t.attributes.aUV&&u.push(t.attributes.aTangent?wa:ma),a&&u.push(Ca);let h=s.material.lit;s.billboardMode!=="none"&&u.push(pa(s.billboardMode,h));let p=!!t.attributes.aTangent;for(let g=0;g<c.bitsGpu.length;g++){let _=c.bitsGpu[g];u.push(p?wo(_):_)}r.alphaMode==="opaque"&&u.push(na),i&&u.push(i),n!==ei&&o&&u.push(r._skipsToneCurve?fr:o),h&&u.push(s.receiveShadow&&e._hasShadows?Up[e.shadowFilter]:ga,cr(o!==null));let f=e.passByBit[r._passBit&q.MATERIAL_PASS_MASK],m=to(u,f,!!c.template);return nT.update({bitsGpu:u,template:c.template??dT,overrides:{HAS_UVS:t.attributes.aUV?1:0,...c.overrides},outputLocations:m,includeGlobal:!1})}destroy(){if(!this._destroyed){this._destroyed=!0;for(let{shader:s}of this._shaderCache.values())s.destroy();this._shaderCache=null}}},l(gb,"extension",{type:[qt.ExtensionType.WebGPUSystem],name:"material3d"}),gb)});function Ja(s,e,t,r,i){if(i.lastVisibilityDirtyId!==t._visibilityDirtyId){if(i.lastVisibilityDirtyId=t._visibilityDirtyId,i.direct||e.view.count<4e3){As(e,t,null,i);return}s.dispatch(i.indirectDrawData.drawCallsBuffer,e.gpuData.instanceBuffer.buffer,i.survivors.buffer,t.storeBuffer.buffer,r,Sv,e.commandList.count,e.view.count)}}function As(s,e,t,r){let i=s.gpuData.instanceBuffer.data,o=r.survivors,a=r.indirectDrawData,n=o.data,c=a.drawCalls,u=s.commandList.count,d=s.view.count,h=e.storeBuffer.visible;t!==null&&e._ensureSpheres();let p=e.storeBuffer.boundingSpheres,f=t!==null,m=f?rt(t,e.storeBuffer.data):Sv,g=m[0],_=m[1],x=m[2],y=m[3],b=m[4],w=m[5],v=m[6],S=m[7],T=m[8],B=m[9],C=m[10],D=m[11],P=m[12],I=m[13],k=m[14],E=m[15],L=m[16],G=m[17],V=m[18],H=m[19],Z=m[20],Y=m[21],$=m[22],K=m[23],U=!1;for(let W=0;W<u;W++){let J=c[W*5+4],ee=W+1<u?c[(W+1)*5+4]:d,se=J;for(let j=J;j<ee;j++){let te=i[j];if(h[te]!==0){if(f){let we=te*4,_e=p[we+3];if(_e>=0){let Te=p[we],ze=p[we+1],xe=p[we+2];if(g*Te+_*ze+x*xe+y<-_e||b*Te+w*ze+v*xe+S<-_e||T*Te+B*ze+C*xe+D<-_e||P*Te+I*ze+k*xe+E<-_e||L*Te+G*ze+V*xe+H<-_e||Z*Te+Y*ze+$*xe+K<-_e)continue}}n[se++]=te}}let N=se-J;c[W*5+1]!==N&&(c[W*5+1]=N,U=!0)}U&&r.countsDirtyId++,o.upload(d),r.direct||a.upload(u)}var Sv,Cv,tf=M(()=>{Js();Sv=new Float32Array(24),Cv=4e3});function of(s){let{pipe:e,bit:t,bindsMaterial:r,session:i,useBundles:o,sortBatch:a}=s;if(!o)return;let{view3d:n}=i,c=e.renderer.material3d.batcher,u=de(s.camera??n.camera).position;for(let d of n._meshBatches){if(!d.renderData._worldVisible)continue;let h=d.drawLists[t];if(!h)continue;let p=h.view;if(p.count===0||!(a?h.isDrawStale():h.nextBuild(n._updateTick)))continue;a&&a(p,d,u);let f=h.gpuData;f.instanceBuffer.populateIds(p),c.render({renderables:p,globalBindGroup:i.globalBindGroup,commandList:h.commandList,drawData:h.drawData,passBit:t,bindsMaterial:r,batch:d,view3d:n}),f.instanceBuffer.upload(p.count)}}function af(s){let{pipe:e,bit:t,cullResults:r,session:i,useBundles:o}=s;if(!o)return;let{view3d:a}=i,n=Xs("forward"),c=e.geometryDataStoreBuffer.buffer,u=(s.camera??a.camera).cullFrustum.planesData;r.removeDetached(a);for(let d of a._meshBatches){if(!d.renderData._worldVisible)continue;let h=d.drawLists[t];if(!h||h.view.count===0)continue;h.claimDrawBuilt();let p=h.view.count<=n,f=r.ensure(d);f.sync(h,p);let m=Er(d.cull,!p);if(m==="off"){Ja(e.renderer.compute3d,h,d,c,f);continue}if(m==="cpu"){As(h,d,u,f);continue}let g=rt(u,d.storeBuffer.data);e.renderer.compute3d.dispatch(f.indirectDrawData.drawCallsBuffer,h.gpuData.instanceBuffer.buffer,f.survivors.buffer,d.storeBuffer.buffer,c,g,h.commandList.count,h.view.count)}}function nf(s){let{pipe:e,bit:t,bindsMaterial:r,cullResults:i,session:o,useBundles:a,sortBatch:n}=s,{view3d:c}=o,u=e.renderer.encoder,d=e.renderer.material3d.batcher,h=e.renderer.gc.now,p=s.camera??c.camera,f=de(p),m=p.cullFrustum.planesData,g=e.geometryDataStoreBuffer.buffer,_=Xs("forward");a||i.removeDetached(c);let x=0;for(let y of c._meshBatches){if(!y.renderData._worldVisible)continue;let b=y.drawLists[t];if(!b)continue;let w=b.view;if(w.count===0){if(b.claimDrawEmpty(),a){let S=i.get(y);S&&(S.bundle=null,S.claimBundleRecorded(b,f.bindGroup))}continue}let v=i.ensure(y);if(a&&v.direct&&y.cull!=="off"){v.bundle=null,rf(o,y,v),b.claimDrawBuilt(),b.commandList.replayDirect(u,v.indirectDrawData,f);continue}if(a){let S=v.bundle;(!S||v.isBundleStale(b,f.bindGroup)||!u.isBundleValid(S))&&(rf(o,y,v),u.beginBundle(`view3d pass ${t} batch ${y.uid}`),v.direct?b.commandList.replayDirect(u,v.indirectDrawData,f):b.commandList.replay(u,e.renderer.buffer,v.indirectDrawData,f,0,b.commandList.bodyCount),v.bundle=u.endBundle(),v.claimBundleRecorded(b,f.bindGroup))}else{let S=!0;n?(n(w,y,f.position),S=b.isDrawStale()||b.isOrderStale()):b.nextBuild(c._updateTick,!0);let T=b.gpuData;S&&(T.instanceBuffer.populateIds(w),d.render({renderables:w,globalBindGroup:o.globalBindGroup,commandList:b.commandList,drawData:b.drawData,passBit:t,bindsMaterial:r,batch:y,view3d:c}),T.instanceBuffer.upload(w.count));let B=w.count<=_;v.sync(b,B),rf(o,y,v);let C=Er(y.cull,!n&&!B);if(C==="gpu"){let D=rt(m,y.storeBuffer.data);e.renderer.compute3d.dispatch(v.indirectDrawData.drawCallsBuffer,T.instanceBuffer.buffer,v.survivors.buffer,y.storeBuffer.buffer,g,D,b.commandList.count,b.view.count)}else As(b,y,C==="cpu"?m:null,v)}if(b.claimDrawBuilt(),a){let S=b.commandList;S.touch(h),sf[x++]=v.bundle,!v.direct&&S.count>S.bodyCount&&(rf(o,y,v),S.replay(u,e.renderer.buffer,v.indirectDrawData,f,S.bodyCount))}else v.direct?b.commandList.replayDirect(u,v.indirectDrawData,f):b.commandList.replay(u,e.renderer.buffer,v.indirectDrawData,f)}x>0&&(u.executeBundle(sf),sf.length=0)}function rf(s,e,t){s.globalBindGroup.setResource(e.storeBuffer.bufferResource,"uRenderableStorage"),s.globalBindGroup.setResource(t.survivors.bufferResource,"uRenderableInstanceStorage"),s.globalBindGroup.setResource(e.instanceStoreBuffer?.bufferResource??dr,"uInstanceStorage")}var Tv,sf,_b=M(()=>{Cu();Nt();Js();tf();Tv=A(R(),1);sf=[];Tv.GlobalResourceRegistry.register({clear:()=>{sf.length=0}})});var cf,xb=M(()=>{ys();cf={name:"shadowGlobal",structs:{Renderable:_a,RenderableInstance:xa,BoneMatrix:xs,GeometryData:_s},bindings:{global:{uRenderableStorage:{type:"storage<Renderable>",visibility:"vertex"},uRenderableInstanceStorage:{type:"storage<RenderableInstance>",visibility:"vertex"},uBonePitStorage:{type:"storage<BoneMatrix>",visibility:"vertex"},uMorphStorage:{type:"storage<f32>",visibility:"vertex"},uGeometryStorage:{type:"storage<GeometryData>",visibility:"vertex"}}}}});var fT,lf,yb=M(()=>{le();Ce();Js();Qe();pd();Cd();tf();xb();fT={bindGroups:[{name:"global",ubo:!0},"camera","local"],gpu:`

{{header}}
{{vertexHeader}}

@vertex
fn mainVertex(
  input: VertexInput,
  @builtin(instance_index) ii: u32,
  @builtin(vertex_index) vid: u32
) -> VertexOutput {
  var output: VertexOutput;

  var position: vec4<f32>;

  let renderable = uRenderableStorage[uRenderableInstanceStorage[ii].id];
  let batchWorldMatrix = uRenderableStorage[0].transform;

  var normal = vec3<f32>(0.0);
  var tangent = vec3<f32>(0.0);

  {{vertexInput}}

  let worldPosition = batchWorldMatrix * renderable.transform * position;
  let clipPosition = camera.uViewProjectionMatrix * worldPosition;

  output.position = clipPosition;

  {{vertexEnd}}

  return output;
}

@fragment
fn mainFragment(input: FragmentInput){
}
`},lf=class extends aa{constructor(e){let t=$s();t.depthTest=!0,t.depthMask=!0,t.culling=!0,t.clockwiseFrontFace=!1,t.blend=!1;super({renderer:e.renderer,name:"shadow",description:"Renders shadow-casting scene geometry into each light shadow map.",bit:q.SHADOW,shadowMapHandle:e.shadowMapHandle,descriptor:{shaderDescriptor:{bitsGpu:[cf],template:fT,includeGlobal:!1},state:t}});l(this,"_bundleRun",[]);l(this,"_applyZRangeFix",!0)}prepare(e){let{view3d:t,lights:r}=e;this._bindShadowSource(t,this.renderTarget.depthStencilTexture);let i=this.pipe.renderer.material3d.batcher,o=this.pipe.renderer.compute3d,a=this.pipe.geometryDataStoreBuffer.buffer;for(let n of t._meshBatches){if(!n.renderData._worldVisible)continue;let c=n.drawLists[this.bit];if(!c)continue;let u=c.gpuData,d=c.view;if(d.count===0){c.claimDrawEmpty();continue}c.nextBuild(t._updateTick)&&(c.claimDrawBuilt(),u.instanceBuffer.populateIds(d),i.render({renderables:d,globalBindGroup:e.globalBindGroup,commandList:c.commandList,drawData:c.drawData,passBit:this.bit,bindsMaterial:!1,batch:n,view3d:t}),u.instanceBuffer.upload(d.count))}for(let n=0;n<r.length;n++){let c=r[n],u=c._gpuShadowData;if(!u||(u.cullResults?.removeDetached(t),!Lr(c)))continue;let d=je(c),h=u.cascades,p=u.cullResults??(u.cullResults=new ra),f=Xs("shadow");for(let m=0;m<d;m++){let g=h?.[m];if(!g||!g.needsRender)continue;let _=g.cameraData.frustum;for(let x of t._meshBatches){if(!x.renderData._worldVisible)continue;let y=x.drawLists[this.bit];if(!y||y.view.count===0)continue;if(m===0)for(let S=d;S<4;S++)p.remove(x,S);let b=y.view.count<=f,w=p.ensure(x,m);w.sync(y,b);let v=Er(x.cull,!b);if(v==="off")Ja(o,y,x,a,w);else if(v==="cpu")As(y,x,_.planesData,w);else{let S=rt(_.planesData,x.storeBuffer.data);o.dispatch(w.indirectDrawData.drawCallsBuffer,y.gpuData.instanceBuffer.buffer,w.survivors.buffer,x.storeBuffer.buffer,a,S,y.commandList.count,y.view.count)}}}}}render(e){let{view3d:t,lights:r}=e,i=this.pipe.renderer,o=i.encoder,a=i.pipeline;a.setColorMask(0);for(let n of r){if(!Lr(n))continue;let c=this.getShadowGPUData(n).cullResults;if(!c)continue;let u=je(n);for(let d=0;d<u;d++){let h=this._cascadeSlot(n,d);if(!h.needsRender)continue;let p=n._shadowDataIndex+d,f=h.cameraData.bindGroup;i.renderTarget.bind({target:this.renderTarget,clear:!0,layer:p}),i.ubo.updateUniformGroup(h.cameraData.uniformGroup),h.cameraData.uniformGroup.buffer.autoGarbageCollect=!1;for(let m of t._meshBatches){if(!m.renderData._worldVisible)continue;let g=m.drawLists[this.bit];if(!g||g.view.count===0)continue;let _=c.get(m,d);if(!_)continue;if(_.direct&&m.cull!=="off"){_.bundle=null,e.globalBindGroup.setResource(m.storeBuffer.bufferResource,"uRenderableStorage"),e.globalBindGroup.setResource(_.survivors.bufferResource,"uRenderableInstanceStorage"),g.commandList.replayDirect(o,_.indirectDrawData,h.cameraData);continue}let x=_.bundle;if(!x||_.isBundleStale(g,f)||!o.isBundleValid(x)){let{globalBindGroup:b}=e;b.setResource(m.storeBuffer.bufferResource,"uRenderableStorage"),b.setResource(_.survivors.bufferResource,"uRenderableInstanceStorage"),o.beginBundle(`shadow cascade ${d} batch ${m.uid}`),_.direct?g.commandList.replayDirect(o,_.indirectDrawData,h.cameraData):g.commandList.replay(o,i.buffer,_.indirectDrawData,h.cameraData,0,g.commandList.bodyCount),_.bundle=o.endBundle(),_.claimBundleRecorded(g,f)}let y=g.commandList;y.touch(i.gc.now),this._bundleRun.push(_.bundle),!_.direct&&y.count>y.bodyCount&&(e.globalBindGroup.setResource(m.storeBuffer.bufferResource,"uRenderableStorage"),e.globalBindGroup.setResource(_.survivors.bufferResource,"uRenderableInstanceStorage"),y.replay(o,i.buffer,_.indirectDrawData,h.cameraData,y.bodyCount))}this._bundleRun.length>0&&(o.executeBundle(this._bundleRun),this._bundleRun.length=0)}this._completeShadowUpdate(n)}a.setColorMask(15),e.activeTarget=null}}});var lt,mT,Dv,uf,Qa,vb,wb,Bv=M(()=>{ke();Ce();Ks();Gn();Tu();Pu();Mu();Fu();Hu();Sd();ec();Id();mh();Th();np();xc();_b();yb();lt=A(R(),1),mT=13421772,Dv=new lt.Color,uf=new lt.Rectangle,Qa={x:0,y:0},wb=(vb=class{constructor(s){l(this,"renderer");l(this,"_brdfLutTexture");l(this,"_iblEnvironmentMap",new Map);l(this,"_onEnvironmentDestroy",s=>{this._iblEnvironmentMap.get(s)?.source.unload(),this._iblEnvironmentMap.delete(s)});l(this,"_viewport",new lt.Rectangle);l(this,"_sortForwardByDistance",(s,e,t)=>{Bd(s,e.storeBuffer.data,t)});l(this,"_forwardOptions",{pipe:this,bit:0,bindsMaterial:!1,cullResults:null,camera:null,session:null,useBundles:!1,sortBatch:void 0});l(this,"materialStoreBuffer");l(this,"_morphStoreBuffer",new jo);l(this,"geometryDataStoreBuffer",new Uo);l(this,"atlasPool",Fa.from({rebaseIndices:!1}));l(this,"_managedViews");l(this,"_destroyed",!1);l(this,"_colorOutputDraw",null);l(this,"_depthClearShader",null);l(this,"_depthClearState",null);this.renderer=s,this._managedViews=new Ra(this.renderer),this.renderer.runners.contextChange.add(this)}contextChange(s){if(!s.device.features.has("indirect-first-instance"))throw new Error("@pixi/3d requires the WebGPU 'indirect-first-instance' feature (used by the batched indirect draw path).");this.materialStoreBuffer??(this.materialStoreBuffer=new $o({alignment:this.renderer.limits.minUniformBufferOffsetAlignment,rendererType:this.renderer.type}))}createShadowPass(s){return new lf({renderer:this.renderer,shadowMapHandle:s.shadowMapHandle})}renderForward(s,e){nf(this._fillForwardOptions(s,e,s.sort==="distance")),this._releaseForwardOptions()}prepareForward(s,e){if(!mr(s))return;let t=this._fillForwardOptions(s,e,!1);of(t),af(t),this._releaseForwardOptions()}_fillForwardOptions(s,e,t){let r=this._forwardOptions;return r.useBundles=mr(s),r.bit=s.bit,r.bindsMaterial=s.bindsMaterial,r.cullResults=s.cullResults,r.camera=s.camera,r.session=e,r.sortBatch=t?this._sortForwardByDistance:void 0,r}_releaseForwardOptions(){this._forwardOptions.cullResults=null,this._forwardOptions.camera=null,this._forwardOptions.session=null}renderGeometry(s,e,t){this.renderer.encoder.draw({geometry:s,shader:e,state:t})}setViewport(s){this.renderer.encoder.setViewport(s)}clearDepth(s){this._depthClearShader||this._buildDepthClear();let{encoder:e,pipeline:t}=this.renderer;t.setColorMask(0),e.draw({geometry:wt(),shader:this._depthClearShader,state:this._depthClearState}),t.setColorMask(15)}_buildDepthClear(){let s=new lt.State;s.depthTest=!1,s.depthMask=!0,s.culling=!1,s.blend=!1,this._depthClearState=s,this._depthClearShader=lt.Shader.from({gpu:{vertex:{entryPoint:"mainVertex",source:`
            struct VertexOutput { @builtin(position) position: vec4<f32> };

            @vertex
            fn mainVertex(@location(0) aPosition: vec2<f32>) -> VertexOutput {
              var output: VertexOutput;
              output.position = vec4<f32>(aPosition, 1.0, 1.0);
              return output;
            }
          `},fragment:{entryPoint:"mainFragment",source:`
            @fragment
            fn mainFragment() -> @location(0) vec4<f32> {
              return vec4<f32>(0.0, 0.0, 0.0, 1.0);
            }
          `}}})}copyColor(s,e,t){let{target:r,viewport:i}=s;if(!r.colorTexture)return;this.renderer.renderTarget.finishRenderPass();let o=e.frame,a=e.source.resolution;Qa.x=Math.round(o.x*a),Qa.y=Math.round(o.y*a),this.renderer.renderTarget.copyToTexture(r,e,uf.copyFrom(i),uf,Qa),t.activeTarget=null}outputColor(s,e,t,r){s.target.colorTexture&&(this.renderer.renderTarget.finishRenderPass(),(this._colorOutputDraw??(this._colorOutputDraw=new oa(this.renderer))).draw(this,s,e,r),t.activeTarget=null)}generateMips(s,e){let t=e.view3d._graph.getTexture(s,e).source;this.renderer.renderTarget.finishRenderPass(),e.activeTarget=null,this.renderer.mipChain3d.generate(t)}resolveColor(){}copyDepth(s,e,t){let{target:r,viewport:i}=s;r.depthStencilTexture&&(this.renderer.renderTarget.finishRenderPass(),Qa.x=0,Qa.y=0,this.renderer.renderTarget.copyDepthTexture(r,e,uf.copyFrom(i),uf,Qa),t.activeTarget=null)}validateRenderable(){return!1}addRenderable(s,e){this.renderer.renderPipes.batch.break(e),e.add(s)}updateRenderable(){}execute(s){if(!s.isRenderable)return;let e=Si(s,this.renderer),t=this.renderer.renderTarget.renderTarget;s._ensureInitialized(this.renderer,e,t.colorTexture.source.resolution),this._managedViews.track(s);let r=s.environment;r&&(this._brdfLutTexture||(this._brdfLutTexture=Qo({renderer:this.renderer})),e.globalBindGroup.setResource(this._brdfLutTexture.source,"uBrdfLutTexture"));let i=this._prefilteredEnvironment(r);e.globalBindGroup.getResource("uEnvironmentTexture")!==i&&(e.globalBindGroup.setResource(i,"uEnvironmentTexture"),s._invalidateBundleCaches());let o=s.lights;if(s._meshSlots.count===0&&s._meshBatches.length===1)return;let a={view3d:s,lights:o,defaultTarget:t,defaultFrontFaceInverted:!1,activeTarget:null,needsDepthClear:!0,viewport:this._viewport,activeViewport:this._viewport,globalBindGroup:e.globalBindGroup,renderer:this.renderer};Oa(s,this,a)&&(e.globalBindGroup.setResource(this.materialStoreBuffer.texture.source,"uMaterialStorage"),e.globalBindGroup.setResource(s._bonePit.bufferResource,"uBonePitStorage"),e.globalBindGroup.setResource(this._morphStoreBuffer.bufferResource,"uMorphStorage"),e.globalBindGroup.setResource(this.geometryDataStoreBuffer.bufferResource,"uGeometryStorage"),this.materialStoreBuffer.update(),this.geometryDataStoreBuffer.update(),this.atlasPool.update(),Ko(this.atlasPool,this.materialStoreBuffer,e,this._morphStoreBuffer,this.geometryDataStoreBuffer)&&s._invalidateDrawCaches(),this.prepareView(a),s._graph.run(a))}destroy(){if(!this._destroyed){this._destroyed=!0,this._managedViews.destroy(),this._colorOutputDraw?.destroy(),this._colorOutputDraw=null,this._brdfLutTexture?.destroy(!0),this._brdfLutTexture=void 0;for(let[s,e]of this._iblEnvironmentMap)s.off("destroy",this._onEnvironmentDestroy),e.destroy(!0);this._iblEnvironmentMap=null,this.renderer.runners.contextChange.remove(this),this.materialStoreBuffer.destroy(),this.materialStoreBuffer=null,this._morphStoreBuffer.destroy(),this.geometryDataStoreBuffer.destroy(),this._depthClearShader?.destroy(),this._depthClearShader=null,this._depthClearState=null}}_prefilteredEnvironment(s){if(!(s instanceof lt.CubeTexture)||s.source.destroyed)return Ue.source;let e=this._iblEnvironmentMap.get(s.source);return e||(e=Fo({renderer:this.renderer,sourceTexture:s}),this._iblEnvironmentMap.set(s.source,e),s.source.once("destroy",this._onEnvironmentDestroy)),e.source}prepareView(s){let{view3d:e,lights:t}=s;this.renderer.lighting3d.update(e,t),this._updateGlobalUniforms(e)}_updateGlobalUniforms(s){let{fog:e}=s,t=Si(s,this.renderer).globalUniformGroup,r=t.uniforms;if(r.uTime=performance.now()/1e3,r.uExposure=s.exposure,r.uDisplayExposure=Math.pow(s.exposure,1/2.2),e){Dv.setValue(e.color??mT),Se(r.uFogColor,0,Dv,s.exposure);let i=r.uFogParams;i[0]=e.near||0,i[1]=e.far||99999999,i[2]=e.density||0}t.update(),this.renderer.ubo.updateUniformGroup(t)}},l(vb,"extension",{type:[lt.ExtensionType.WebGPUPipes],name:"view3d"}),vb)});var Mv={};Rc(Mv,{ComputeSystemGpu:()=>Hg,GPU_VISIBILITY_MIN:()=>Cv,LightingSystemGpu:()=>Kg,MaterialSystemGpu:()=>bb,MipChainSystemGpu:()=>Xg,ShadowRenderPassGpu:()=>lf,View3DPipeGpu:()=>wb,buildWgslBindingMap:()=>ob,collectBindings:()=>ib,compileWgslSource:()=>Xa,computeForwardBatchesGpu:()=>af,createTexturesPluginGpu:()=>yc,emitBindingsWgsl:()=>ab,generateWgslStructAccessor:()=>Ya,getGlobalGpuData:()=>Si,globalBitGpu:()=>wi,instanceAccessPlugin:()=>jp,materialTextureAccessPlugin:()=>ef,morphTargetBitGpu:()=>Op,morphTargetNormalBitGpu:()=>Vp,prefixSlotName:()=>Rs,prepareForwardBatchesGpu:()=>of,produceCpuCompaction:()=>As,produceVisibilityCompaction:()=>Ja,renderForwardBatchesGpu:()=>nf,shadowBitsGpu:()=>Up,shadowGlobalBitGpu:()=>cf,skinningBitGpu:()=>Ka,wgslAttributesPlugin:()=>qp,wgslBindingsPlugin:()=>Wp,wgslFragmentOutputsPlugin:()=>Kp,wgslHeadersPlugin:()=>Xp,wgslInterStagePlugin:()=>Jp,wgslOverridesPlugin:()=>Qp,wgslStageSlotsPlugin:()=>Zp});var Pv,Iv=M(()=>{dv();xc();hv();fv();Jg();Zg();eb();$p();tb();rb();nb();cb();Yp();lb();ub();db();hb();pb();fb();mb();wv();tf();_b();xb();yb();Bv();Pv=A(R(),1);Pv.extensions.add(Hg,Kg,Xg,bb,wb)});var ID={};Rc(ID,{ABSENT:()=>dw,ARGS_PER_COMMAND:()=>xx,AS_F32:()=>vw,AS_FRAME:()=>Cw,AS_PACKED:()=>Tw,AS_TINT:()=>ww,AS_UNORM8:()=>Sw,AmbientLight:()=>p0,Animation:()=>Ac,AnimationPlayer:()=>_l,AnimationState:()=>cl,BONE_MATRIX_FLOATS:()=>Cx,BUFFER_CALL_BYTES:()=>iu,BUFFER_SPAN_FLOOR_BYTES:()=>Lo,BackgroundPass:()=>dd,BaseMaterial3D:()=>Le,BatchInstanceData:()=>su,BatchMatrices:()=>lu,BatchedMesh3D:()=>di,Binding:()=>Ae,BlendedRefractionPass:()=>fd,BloomEffect:()=>Rw,BoneMatrixStruct:()=>xs,BonePit:()=>Su,Box:()=>oe,BoxShape:()=>aw,Buffer3D:()=>ce,CASCADE_BLEND_FRACTION:()=>Yo,CONSTANT:()=>hw,CUBETEXTURE_EMPTY:()=>Ue,Camera3D:()=>Ps,CameraData:()=>Un,CapsuleGeometry:()=>Oy,ColorCubeTexture:()=>wy,ColorOutputDraw:()=>oa,ConeGeometry:()=>Vy,ConeShape:()=>nw,Container3D:()=>ae,ContainerSource:()=>hh,ContainerTexture:()=>Cy,CopyDepthPass:()=>md,CopyOpaquePass:()=>gd,CubeGeometry:()=>Ny,CullResult:()=>hd,CullResults:()=>ra,CylinderGeometry:()=>Uy,Cylindrical:()=>s0,DATA_TEXTURE_WIDTH:()=>Ns,DEFAULT_OUTPUT_LOCATIONS:()=>mt,DEPTH_EMPTY:()=>ts,DEPTH_VIEW_PLACEHOLDER:()=>rs,DataStoreBuffer:()=>ds,DepthClearPass:()=>bd,DepthMapViewer:()=>Lv,DirectionalLight:()=>za,DirtySlots:()=>ou,DrawArgs:()=>zo,DrawCommand:()=>uu,DrawCommandCapture:()=>du,DrawCommandList:()=>pu,DrawList:()=>yu,EMPTY_BUFFER_RESOURCE:()=>dr,EmissivePropsClass:()=>Co,EulerDegrees:()=>Gc,EventBoundary3D:()=>vh,ExtractPass:()=>Jw,FLOATS_PER_LIGHT:()=>O_,FPSCamera:()=>Av,FROM_CLOCK:()=>bw,FROM_FRAME:()=>yw,FROM_PACKED:()=>xw,FROM_SPREAD:()=>gw,FROM_VELOCITY:()=>_w,FROM_ZERO:()=>mw,FUNCTION:()=>fw,FederatedContainer3D:()=>wh,FlatMaterial:()=>vo,FloatArrayBinding:()=>ll,ForwardRenderPass:()=>Ze,Frustum:()=>Wo,FullscreenPass:()=>pe,FxaaEffect:()=>Aw,GEOMETRY_DATA_STRIDE:()=>Tx,GLTF_SEMANTIC_TO_ATTRIBUTE:()=>fo,GRAPH_DEBUG_RECORDING_VERSION:()=>Vv,GRAPH_DEBUG_SNAPSHOT_VERSION:()=>Hv,Geometry3D:()=>Q,GeometryAtlas:()=>Ch,GeometryAtlasPool:()=>Fa,GeometryDataStoreBuffer:()=>Uo,GeometryDataStruct:()=>_s,GeometryThumbnailGenerator:()=>gf,GraphDebugOverlay:()=>Qv,GraphDebugRecording:()=>bf,HEMISPHERE_DEFAULT_UP:()=>id,INDICES_PER_PARTICLE:()=>R0,IcosahedronGeometry:()=>Hy,IndirectDrawData:()=>Du,InstanceDataStoreBuffer:()=>mu,LIGHT_DEPTH_BINS:()=>j_,LIGHT_DEPTH_LANES:()=>Do,LIGHT_TILES_X:()=>U_,LIGHT_TILES_Y:()=>$_,LIGHT_TILE_LANES:()=>To,Light:()=>at,LightDataList:()=>Wu,LightStructGl:()=>Xd,LightStructGpu:()=>Yd,LightTiles:()=>Rl,MAX_CASCADES:()=>Lx,MAX_LIGHTS:()=>G_,MAX_SHADOW_SLOTS:()=>Ee,MAX_U16_CAPACITY:()=>uc,MERGE_THRESHOLD:()=>rx,MESH3D_LANE_BONES:()=>cx,MESH3D_LANE_GEOMETRY:()=>ux,MESH3D_LANE_MATERIAL:()=>lx,MESH3D_LANE_MORPH_WEIGHT:()=>hx,MESH3D_LANE_VISIBILITY:()=>dx,MESH3D_SPHERE_STRIDE:()=>px,MESH3D_STORE_STRIDE:()=>nx,Material3D:()=>An,MaterialDataStoreBuffer:()=>$o,MaterialRowResource:()=>Bu,Matrix3:()=>Mh,Matrix4:()=>O,Mesh3D:()=>$e,Mesh3DBatch:()=>Vo,Mesh3DBatcher:()=>wu,Mesh3DDataStoreBuffer:()=>nu,Mesh3DSlot:()=>vu,MeshPass:()=>La,MeshPassCache:()=>Qr,Model3D:()=>lc,Model3DWinding:()=>Nf,Morph:()=>Dn,MorphStoreBuffer:()=>jo,MotionBlurEffect:()=>Fw,NORMALIZED_SCALE:()=>yo,NORMAL_MAP:()=>Ft,NumberBinding:()=>ul,NumberTrack:()=>C_,ObservableQuaternion:()=>ji,ObservableVector3:()=>Tr,OpaqueRenderPass:()=>_d,OrbitCamera:()=>Ev,OutlinePass:()=>Uw,OutputPass:()=>zh,PAIR:()=>pw,PICK_BARE:()=>Ey,PICK_BLOCKED:()=>Fy,PICK_COVERED:()=>Ly,PLANE_2D_OPAQUE_ALPHA_CUTOFF:()=>r3,ParticleContainer3D:()=>dc,ParticleMaterial:()=>Xh,ParticleSystem3D:()=>kw,Pass3D:()=>xr,PassBuilder:()=>Zu,PhongMaterial:()=>e0,Plane:()=>hr,PlaneGeometry:()=>Dh,PointLight:()=>Oh,PointShape:()=>Cf,PortalFeedPass:()=>kc,PortalMaterial:()=>rw,PortalPass:()=>Yw,PostEffect:()=>Me,PropertyAccumulator:()=>bl,Quaternion:()=>ne,QuaternionBinding:()=>dl,QuaternionTrack:()=>xl,RESOURCE_TYPES:()=>Zr,RG11B10_MAX:()=>us,Ray:()=>Ut,RenderGraph:()=>sd,RenderGraphDebugger:()=>xf,RenderInstanceBuffer:()=>Oo,RenderInstanceTexture:()=>ku,RenderPass:()=>Ge,RenderPassBit:()=>q,RenderTargetCache:()=>ed,RenderableInstanceStruct:()=>xa,RenderableStruct:()=>_a,SHADOW_QUALITY_SIZE:()=>qn,SHADOW_TAPS:()=>va,SHARED_DEFAULT_TEXTURES:()=>ir,Scene3DSource:()=>xo,ShaderDescriptor:()=>De,ShadowDataList:()=>dh,ShadowDataStructGl:()=>ya,ShadowRenderPassBase:()=>aa,Skeleton:()=>Nh,SkeletonPositionBinding:()=>hl,SkeletonRotationBinding:()=>pl,SkeletonScaleBinding:()=>fl,SortedMesh3DView:()=>gu,Sphere:()=>ve,SphereGeometry:()=>Ky,SphereShape:()=>lw,Spherical:()=>nc,SpotLight:()=>Vh,Sprite3D:()=>O0,SsaoEffect:()=>zw,StableList:()=>cp,TEXTURE_CALL_BYTES:()=>ax,TOKEN_NONE:()=>Gr,TONE_MAPPING_BITS:()=>Zs,TiltShiftEffect:()=>Gw,TintEffect:()=>Ow,ToonMaterial:()=>iw,TorusGeometry:()=>Yy,TorusKnotGeometry:()=>Xy,Track:()=>ar,TransmissionRenderPass:()=>Td,TransparentRenderPass:()=>Dd,UINT_EMPTY:()=>_t,UnstableList:()=>Qt,VERTS_PER_PARTICLE:()=>k0,Vector2:()=>Pe,Vector3:()=>z,Vector3Binding:()=>ml,Vector3Track:()=>po,Vector4:()=>ag,VelocityViewer:()=>Zv,View3D:()=>lp,View3DEvents:()=>Sh,View3DGCRegistry:()=>Ra,View3DGlobalData:()=>Ua,WORDS_PER_TEXEL:()=>h_,WireframePass:()=>Xw,ZERO3:()=>Pc,accessorToVertexFormat:()=>Tl,acesToneMappingBit:()=>xd,acquireQuadBuffers:()=>tp,addLinearRgb:()=>ho,addPassMaterialBits:()=>to,addUniformParsers:()=>dp,alignTo4Bytes:()=>Vs,alignToDataTextureRows:()=>et,alphaMaskBit:()=>Xe,alphaOpaqueBit:()=>na,anisotropyBit:()=>Pn,anisotropyTangentBit:()=>um,anisotropyTangentVariant:()=>wo,anisotropyTextureBit:()=>Mn,anisotropyTextureTangentBit:()=>dm,assertBindGroups:()=>Xr,assertBitIdentity:()=>At,assertColorAttachmentLimits:()=>Qu,assertFloatRenderable:()=>Ro,assertOutputName:()=>Ki,assertSceneOutput:()=>Zi,backgroundBit:()=>ad,backgroundGlTemplate:()=>nd,backgroundGradientBit:()=>Jn,backgroundGradientGlTemplate:()=>cd,binLightTiles:()=>pm,bindingFields:()=>Ye,bindingType:()=>bt,bindingVisibility:()=>tl,brdfLutGlslTemplate:()=>ju,brdfLutWgslTemplate:()=>qu,buildCylinderBuffers:()=>Aa,buildParticleLayout:()=>sp,cachesDrawWork:()=>mr,calculateDistancesFromStore:()=>Md,calculateDistancesFromWorldMatrix:()=>Pd,calculateTransparentDistances:()=>Bd,cameraBit:()=>gr,cameraFrameToPhysicalViewport:()=>Zo,capitalize:()=>Br,captureGraphDebugSnapshot:()=>Mb,cascadeCountFor:()=>je,cascadeRenderSkip:()=>Hn,castsShadowThisFrame:()=>Lr,clamp:()=>re,clampSegments:()=>he,clearcoatBit:()=>Ml,clearcoatNormalMapBit:()=>Il,collectAttributes:()=>vs,collectFragmentOutputs:()=>Yi,collectOverrideDefs:()=>Ma,collectSceneOutputs:()=>Yc,collectSlotCode:()=>ti,collectTextureNames:()=>Et,color2ReadBit:()=>Ah,colorReadBit:()=>Rh,compileShader:()=>ri,componentsOf:()=>Df,computeBoundsFromPositions:()=>Jc,computeCascadeMatrix:()=>Gu,computeCascadeSplits:()=>Lu,computeFixedBoxMatrix:()=>Ou,copyRaycastHit3D:()=>bh,copyState:()=>Ji,cpuSubmission:()=>Mm,cpuSubmissionLimit:()=>Xs,createBackgroundGeometry:()=>ld,createBackgroundState:()=>ud,createBinding:()=>gl,createDataTextureSource:()=>Us,createDefaultGraph3D:()=>ip,createFeaturePropsClass:()=>Ot,createGlobalUniformGroup:()=>Jo,createHitResult3D:()=>gh,createIndexBuffer:()=>Zc,createInstanceDataLayout:()=>fu,createLightingBit:()=>ns,createPlane2DBlendMaterial:()=>a3,createPlane2DOpaqueMaterial:()=>o3,createRaycastHit3D:()=>Cs,createShadowRenderTarget:()=>Nu,createStructLayout:()=>ss,dataTextureSize:()=>Pr,decodeDracoPrimitive:()=>Sl,decodeMeshoptBufferViews:()=>Cl,decodeModel3DData:()=>Zw,decodeToLinearBit:()=>cr,depthReadBitGl:()=>Eh,depthReadBitGpu:()=>Fh,derivativeTangentFrameBit:()=>as,deriveSetup:()=>Tf,detectSharedCacheInvalidation:()=>Ko,displayColorSpaceBit:()=>ei,dissolveBit:()=>ew,doubleSidedNormalBit:()=>la,dracoDecoderUrls:()=>go,emissiveBit:()=>So,emitOverridesGlsl:()=>nh,emitOverridesWgsl:()=>ah,ensurePick3D:()=>$t,ensureQuadBuffers:()=>cg,envSourceCubeBit:()=>Ed,envSourceDefaultBit:()=>tc,envSourceHemisphereBit:()=>Ld,equirectToCube:()=>eu,exp2FogBit:()=>Gd,expectShape:()=>vr,exponentialFogBit:()=>Od,fetchModel3DData:()=>Qw,fillTemplateSlots:()=>rh,flatMaterialBit:()=>Ws,flatShadingBit:()=>ua,floatRgbFormat:()=>Ao,frameCamera:()=>hc,frameToPhysicalViewport:()=>Yu,fullscreenEffectTemplate:()=>Lh,fullscreenTriangleGeometry:()=>wt,fxhBit:()=>kh,generateBrdfLut:()=>Qo,generateGroupMap:()=>sh,generateIblSpecialCubemap:()=>Fo,generateSpawn:()=>Pf,generateSpawnBurst:()=>kf,generateSpawnPolyfill:()=>Mf,getAncestorPickState:()=>Ds,getAttributeData:()=>Qy,getBuffer:()=>Gt,getCachedTemplateSlots:()=>ws,getCameraData:()=>de,getLocalBounds3D:()=>qi,getMaterialLayout:()=>no,getMeshBillboardBit:()=>pa,getOrCreateMaterialDataClass:()=>Tn,getOrCreateMaterialTexturesClass:()=>al,getParticleBit:()=>Ga,getPositionBit:()=>ba,getUvsBit:()=>Sa,glTexelAddress:()=>Oe,glbToGltf:()=>Wl,glossBit:()=>tw,hitVolumeBoundingRadiusSq:()=>xh,iblBit:()=>kn,iblSamplingFuncsBit:()=>ko,instanceFetchBitGl:()=>da,instanceFetchMaterialBitGl:()=>Ud,instanceVaryingName:()=>Ta,interleaveData:()=>Qc,intersectRayGeometry:()=>_h,intersectRayHitVolume:()=>yh,iridescenceBit:()=>kl,isLinearFormat:()=>Ar,isResolvableFormat:()=>ph,isStorageType:()=>tr,isUniformBufferType:()=>rr,kindOf:()=>Za,layoutStructTexels:()=>Pa,linearFogBit:()=>Vd,linearRgbToSrgb:()=>nr,linearToSrgb:()=>zt,loadCubemap:()=>yl,loadDracoOnWorker:()=>wl,loadGlb:()=>Yl,loadGltf:()=>Xl,loadHdr:()=>ru,loadImages:()=>Mo,materialBindingsBit:()=>ha,materialBitsFor:()=>Xc,materialStructPackPlugin:()=>Ss,materialStructSnapshot:()=>oo,mathConstantsBit:()=>Fe,mergeMaterialStruct:()=>sr,mirrorCameraThroughPortal:()=>zf,multiplyQuaternionData:()=>Cr,noShadowBit:()=>ga,normalBit:()=>fa,normalMappingBit:()=>ma,normalOutput:()=>tn,normalOutputBit:()=>Mc,normalizeMeshopt:()=>_o,normalizePassEntry:()=>Xi,packParticleColor:()=>bi,packParticleFrames:()=>Qh,packStructFields:()=>el,padTo4Components:()=>_n,parseGltf:()=>Po,parseModel3DWithOwnedTextures:()=>t3,parseRadianceHdr:()=>tu,parseStorageType:()=>rl,parseUniformBufferType:()=>io,particleAlphaOverLifeBit:()=>Uh,particleColorOverLifeBit:()=>$h,particleFlipbookOverLifeBit:()=>jh,particleFlipbookRateBit:()=>qh,particleLifetimeBit:()=>Hh,particleMotionBit:()=>Wh,particleSizeOverLifeBit:()=>Kh,particleSpinBit:()=>Yh,passBitRegistry:()=>pt,passthroughFragment:()=>Ea,pbrLightingBit:()=>Rn,pbrMaterialBit:()=>Bo,phongLightingBit:()=>Bh,phongMaterialBit:()=>ac,phongSpecularTextureBit:()=>Ph,pipelineState:()=>Xt,portalBit:()=>Cc,portalExitClipPlane:()=>Gf,prepareCamera:()=>ta,prepareLightSpaceTransform:()=>zu,prepareSkinnedModelSource:()=>Ib,processAnimations:()=>Dl,processCameras:()=>Bl,processLights:()=>Vl,processMaterial:()=>fm,processMaterials:()=>Ol,processMeshes:()=>Ul,processNodes:()=>$l,processScenes:()=>jl,processSkins:()=>ql,processTextures:()=>Hl,readFeatureProps:()=>yt,readsInstanceData:()=>br,refreshBindGroup:()=>nl,reinhardToneMappingBit:()=>yd,releaseQuadBuffers:()=>rp,releaseShadowCascades:()=>Vu,resolveAttribute:()=>bn,resolveAttributeInput:()=>gn,resolveBindGroups:()=>ft,resolveCullProducer:()=>Er,resolveDestroy3DFlag:()=>Ie,resolveHitVolume:()=>so,resolveInstanceAccess:()=>Da,resolveShaderBits:()=>Ia,sameSceneOutput:()=>eo,sampleSpread:()=>Bc,screenSpaceFuncsBit:()=>Ll,seededRandom:()=>Ih,selectColorSpaceBit:()=>ca,setDracoDecoderPath:()=>D_,sheenBit:()=>Fl,solidMeshDescriptor:()=>sn,spawnSignature:()=>If,specularBit:()=>El,srgbEncodeBit:()=>fr,srgbToLinear:()=>is,stateFor3D:()=>$s,storeFor:()=>Bf,tangentNormalMappingBit:()=>wa,textureSetId:()=>wn,toneOutputBits:()=>ia,toonLightingBit:()=>Dc,toonMaterialBit:()=>Tc,transformBoundingSphere:()=>Vn,transformFrustumToBatch:()=>rt,transmissionBit:()=>zl,uncharted2ToneMappingBit:()=>vd,unorm16:()=>Mt,unorm8:()=>Pt,updateCameraProjectionForTarget:()=>Lm,updateCameraProjectionForView:()=>Em,updateMesh3DKeys:()=>Wc,updateRateFor:()=>Qs,updateSpotShadowMatrices:()=>Uu,updateTransformAndChildren3D:()=>ap,updateTransformBackwards3D:()=>Dr,updateView3DScene:()=>Oa,updateView3DTransforms:()=>op,uploadCamera:()=>Yn,uploadFloatRange:()=>xt,uploadTexelRange:()=>Sn,uvTransformBit:()=>Je,validateCamera:()=>fh,validateMaterialStruct:()=>co,validateMaterialTextureSlots:()=>lo,velocityBit:()=>vf,velocityOutput:()=>Ls,vertexColorBit:()=>Ca,vertexCountFromAttributes:()=>xn,warnOnce:()=>ue,wgslTexelAddress:()=>ol,widenColorToRgba:()=>mo,writeHemisphere:()=>bs,writeLight:()=>Rm,writeLinearRgb:()=>Se,writeSpread:()=>Ht});var Ac=class{constructor(s){l(this,"label");l(this,"tracks");l(this,"duration",0);this.label=s.label,this.tracks=s.tracks||[],this.duration=s.duration??this._getDuration()}_getDuration(){let s=0;for(let e=0;e<this.tracks.length;e++){let t=this.tracks[e],r=t.times[t.times.length-1];r>s&&(s=r)}return s}};It();fe();ye();Kt();Lc();Ne();Hf();Oc();Wr();Vc();Nc();Rt();hn();Os();pn();jc();Jr();Yt();qc();fn();Hc();Qi();Kc();ro();le();Jt();mn();yn();Ne();Jt();mn();yn();var er=A(R(),1);var gt,Q=(gt=class extends er.Geometry{constructor(t){t={...gt.defaultOptions,...t};let{positions:r,uvs:i,normals:o,tangents:a,joints:n,weights:c,colors:u,colors1:d}=t,h=t.shrinkBuffersToFit,p={};if(t.attributes)p=t.attributes;else if(t.interleave)p=Qc(t,h);else{let f=(m,g,_,x,y)=>{let b=bn(m,g,_,x,y);if(!b)return;let w=new er.Buffer({data:b.data,label:`attribute-mesh-${g.toLowerCase().substring(1)}`,shrinkToFit:h,usage:er.BufferUsage.VERTEX|er.BufferUsage.COPY_DST});p[g]={buffer:w,format:b.format,stride:b.size*b.data.BYTES_PER_ELEMENT,offset:0}};f(r,"aPosition",3),f(i,"aUV",2),f(o,"aNormal",3,"norm",t.quantizeNormals??!0),f(a,"aTangent",4,"norm",t.quantizeTangents??!0),f(n,"aJoints",4,"int"),f(c,"aWeights",4,"norm"),f(u,"aColor",4,"norm"),f(d,"aColor1",4,"norm")}super({attributes:p,indexBuffer:t.indices instanceof er.Buffer?t.indices:Zc(t.indices,p,h),indexCount:t.indexCount,topology:t.topology});l(this,"bounds3D");l(this,"boundsSphere");l(this,"_geometryAtlasAllocation",null);l(this,"_atlasVacated",!1);l(this,"_meshes",new Qt("_geometryMeshIndex"));l(this,"_geometryDataIndex",-1);l(this,"_captureTick",-1);l(this,"_geometryDataStore",null);l(this,"dynamic");l(this,"morphTargetCount",0);l(this,"_morphDeltaBase",-1);l(this,"_morphDeltaFloats",0);l(this,"_morphStore",null);l(this,"hasMorphNormals");l(this,"_morphBoundsExpansion",0);l(this,"_morphTargets",null);l(this,"_attributeKey",null);l(this,"_destroyed",!1);if(this._morphTargets=t.morphTargets??null,this.morphTargetCount=t.morphTargets?.length??0,this.hasMorphNormals=this.morphTargetCount>0&&t.morphTargets.every(f=>!!f.normals),this.dynamic=t.dynamic??!1,t.bounds3D)this.bounds3D=t.bounds3D;else if(r){let{data:f,format:m}=gn(r);if(m&&!m.startsWith("float32"))throw new Error(`[Geometry3D] ${m} positions need bounds3D: only float positions are scanned for it.`);this.bounds3D=Jc(f)}else this.bounds3D=new oe;this.boundsSphere=new ve().setFromBox(this.bounds3D)}static get EMPTY(){return gt._empty??(gt._empty=(()=>{let t=new gt({attributes:{}});return t.destroy=er.NOOP,t})())}get vertexCount(){return xn(this.attributes)}get attributeKey(){if(this._attributeKey)return this._attributeKey;let t=this.attributes,r=Object.keys(t).sort(),i="";for(let o=0;o<r.length;o++){let a=r[o],n=t[a];n.instance||(i+=`${a}:${n.format}|`)}return this._attributeKey=i,i}destroy(t){this._destroyed||(this._geometryAtlasAllocation?.atlas.remove(this),this._geometryDataStore?.remove(this),this._geometryDataStore=null,this._morphStore?.freeDeltas(this),super.unload(),this._meshes.clear(),this._destroyed=!0,super.destroy(t))}unload(){if(this._destroyed)return;let t=this._geometryAtlasAllocation;t?.atlas.remove(this);let r=this.buffers;for(let o=0;o<r.length;o++)r[o].unload();if(super.unload(),t===null&&!this.dynamic)return;let i=this._meshes.items;for(let o=0;o<i.length;o++)i[o]._markBatchDirty()}get positions(){return this.attributes.aPosition.buffer.data}set positions(t){this.attributes.aPosition.buffer.data=t}get uvs(){return this.attributes.aUV?.buffer.data}set uvs(t){this.attributes.aUV&&(this.attributes.aUV.buffer.data=t)}get normals(){return this.attributes.aNormal?.buffer.data}set normals(t){this.attributes.aNormal&&(this.attributes.aNormal.buffer.data=t)}get tangents(){return this.attributes.aTangent?.buffer.data}set tangents(t){this.attributes.aTangent&&(this.attributes.aTangent.buffer.data=t)}get indices(){return this.indexBuffer.data}set indices(t){this.indexBuffer.data=t}},l(gt,"defaultOptions",{topology:"triangle-list",shrinkBuffersToFit:!1,interleave:!1,quantizeNormals:!0,quantizeTangents:!0}),l(gt,"_empty",null),gt);Ne();Vc();Jt();var vn=A(R(),1);function n_(s){return s.geometry instanceof Q}function so(s,e){return e===null?null:typeof e=="string"?e==="box"?n_(s)?s.geometry.bounds3D:qi(s,new oe,!1):e==="geometry"?n_(s)?s.geometry:((0,vn.warn)("hitVolume: 'geometry' requires a Mesh3D \u2014 plain Container3D has no geometry; ignoring hitVolume"),null):((0,vn.warn)(`hitVolume: unsupported string '${String(e)}'. Expected 'box' or 'geometry'; ignoring hitVolume`),null):e instanceof oe?e:e instanceof ve?e.radius<0?((0,vn.warn)("hitVolume: Sphere has a negative radius (empty) \u2014 ignoring hitVolume. Did you omit the radius argument?"),null):e:e instanceof Q||typeof e.raycast=="function"&&typeof e.boundingRadiusSq=="number"?e:((0,vn.warn)("hitVolume: expected Box, Sphere, Geometry3D, an IHitVolume3D, string shorthand, or null; ignoring hitVolume"),null)}em();tm();es();ao();ke();or();tt();Cn();im();om();am();uo();Ce();var Dn=class{constructor(s){l(this,"weights");l(this,"_weightIndex",0);l(this,"_slot",-1);l(this,"_slotSize",0);l(this,"_store",null);this.weights=s}};Wr();Rt();hn();le();Jt();Ce();var v_=A(R(),1);var nm=new ve,js,$e=(js=class extends ae{constructor(t={}){let{geometry:r=Q.EMPTY,material:i=Le.EMPTY,skeleton:o,castShadow:a,receiveShadow:n,billboardMode:c,weights:u,hitVolume:d,width:h,height:p,depth:f,parent:m,...g}={...js.defaultOptions,...(0,v_.definedProps)(t)};super({label:"Mesh3D",...g});l(this,"_geometry");l(this,"_material");l(this,"_placeholderMask",0);l(this,"_billboardMode");l(this,"_worldBoundsSphere",null);l(this,"_worldBoundsCacheId",-1);l(this,"skeleton");l(this,"receiveShadow");l(this,"_morph");l(this,"_enabledPassBits",0);l(this,"_disabledPassBits",0);l(this,"_passCache",Object.create(null));l(this,"_storeIndex",-1);l(this,"_lastBonePitIndex",-1);l(this,"_sortKey",0);l(this,"_batchDirty",!0);l(this,"didRenderableUpdate",!1);l(this,"_geometryMeshIndex",-1);l(this,"_materialMeshIndex",-1);l(this,"_lastRenderPass",0);l(this,"_lastDescriptorDirtyId",-1);l(this,"_lastWorldVisible",1);l(this,"_skinnedMeshIndex",-1);l(this,"_morphedMeshIndex",-1);l(this,"_allMeshIndex",-1);this._geometry=r,this._material=i,this._updatePlaceholderMask(),this.skeleton=o,a&&(this._enabledPassBits=q.SHADOW),this.receiveShadow=n,this._billboardMode=c,r.morphTargetCount>0&&(this._morph=new Dn(u??new Float32Array(r.morphTargetCount))),d!==void 0&&(this.hitVolume=d),h!==void 0&&(this.width=h),p!==void 0&&(this.height=p),f!==void 0&&(this.depth=f),m?.addChild(this)}get weights(){return this._morph?.weights}set weights(t){this._morph&&t&&(this._morph.weights=t)}get geometry(){return this._geometry}set geometry(t){this._geometry!==t&&(this._view3d&&(this._geometry._meshes.remove(this),t._meshes.add(this)),this._geometry=t,this._markBatchDirty(),this._markStoreDirty(),this._worldBoundsCacheId=-1,this._updatePlaceholderMask(),t.morphTargetCount!==(this._morph?.weights.length??0)&&this._replaceMorph(),typeof this._hitVolumeInput=="string"&&(this._hitVolumeResolved=so(this,this._hitVolumeInput)))}_replaceMorph(){let t=this._morph;t?._store?.freeSlot(t);let r=this._geometry.morphTargetCount,i=r>0?new Dn(new Float32Array(r)):void 0;this._morph=i;let o=this._view3d;o&&(t&&!i?o._morphedMeshes.remove(this):!t&&i&&o._morphedMeshes.add(this))}_getDefaultHitVolume(){return this._geometry.bounds3D}get material(){return this._material}set material(t){this._material!==t&&(this._view3d&&(this._material._meshes.remove(this),t._meshes.add(this)),this._material=t,this._markBatchDirty(),this._markStoreDirty(),this._lastDescriptorDirtyId=-1,this._updatePlaceholderMask())}_updatePlaceholderMask(){this._placeholderMask=this._geometry===Q.EMPTY||this._material===Le.EMPTY?0:-1}_markBatchDirty(){this._batchDirty=!0,this._queueMeshUpdate()}_markStoreDirty(){this._storeDirty=!0,this._queueMeshUpdate()}_queueMeshUpdate(){this.didRenderableUpdate||!this._view3d||(this.didRenderableUpdate=!0,this._view3d._onRenderableUpdate(this))}get castShadow(){return(this._enabledPassBits&q.SHADOW)!==0}set castShadow(t){t?this._enablePassBit(q.SHADOW):this._disablePassBit(q.SHADOW)}enablePass(t){this._enablePassBit(pt.getOrAllocate(t))}disablePass(t){let r=pt.get(t);r!==void 0&&this._disablePassBit(r)}_enablePassBit(t){this._enabledPassBits&t||(this._enabledPassBits|=t,this._disabledPassBits&=~t,this._markBatchDirty())}_disablePassBit(t){this._disabledPassBits&t||(this._enabledPassBits&=~t,this._disabledPassBits|=t,this._queueMeshUpdate())}get billboardMode(){return this._billboardMode}set billboardMode(t){this._billboardMode!==t&&(this._billboardMode=t,this._markBatchDirty())}get renderPassMask(){let t=this._material._passBit,r=(this._enabledPassBits|t)&~this._disabledPassBits&this._placeholderMask;return t&(q.TRANSPARENT|q.TRANSMISSION)?r&~q.SHADOW:r}get boundingSphere(){let t=this._worldBoundsSphere||(this._worldBoundsSphere=new ve);if(this._worldBoundsCacheId!==this._worldTransformId){this._worldBoundsCacheId=this._worldTransformId;let r=this._geometry;r.dynamic?t.makeEmpty():this._morph&&r._morphBoundsExpansion>0?(nm.copyFrom(r.boundsSphere),nm.radius+=r._morphBoundsExpansion,nm.applyMatrix4(this.worldTransform,t)):r.boundsSphere.applyMatrix4(this.worldTransform,t)}return t}invalidate(){this._markBatchDirty()}unload(){this.destroyed||(super.unload(),this._geometry.unload(),this._markBatchDirty(),this._markStoreDirty())}_storeWorldTransform(){let t=this._storeIndex;if(t<0){this._markStoreDirty();return}let r=this._view3d._sceneBatch.storeBuffer,i=this.worldTransform;if(r.writeWorldTransform(t,i.elements64),r.writesSpheres){let o=this._geometry;r.writeBoundingSphere(t,i.elements,0,o,this._morph?o._morphBoundsExpansion:0)}}_storeWorldVisible(){if(this._worldVisible===this._lastWorldVisible)return;this._lastWorldVisible=this._worldVisible;let t=this._view3d._sceneBatch;this._storeIndex<0?this._markStoreDirty():t.storeBuffer.writeVisibility(this._storeIndex,this._worldVisible),t._visibilityDirtyId++}destroy(t){this.destroyed||(super.destroy(t),this._passCache=Object.create(null),this._storeIndex=-1,this._allMeshIndex=-1,this._geometry._meshes.remove(this),this._material._meshes.remove(this),this._skinnedMeshIndex=-1,this._morphedMeshIndex=-1,Ie(t,"geometry")&&this._destroyGeometry(),Ie(t,"material")&&this._material.destroy(t),this._geometry=null,this._material=null)}_destroyGeometry(){this._geometry.destroy(!0)}},l(js,"defaultOptions",{castShadow:!0,receiveShadow:!0,billboardMode:"none"}),js);var Mr,cl=(Mr=class{constructor(e,t){l(this,"animation");l(this,"player");l(this,"time",0);l(this,"animationSpeed",1);l(this,"loop",!0);l(this,"weight",1);l(this,"onComplete",null);l(this,"onLoop",null);l(this,"_playing",!1);l(this,"_completed",!1);l(this,"_looped",!1);l(this,"_trackIndices");l(this,"_accumulators",[]);this.player=e,this.animation=t,this._trackIndices=new Int32Array(t.tracks.length);for(let r=0;r<t.tracks.length;r++)t.tracks[r].valueSize>Mr._scratchBuffer.length&&(Mr._scratchBuffer=new Float32Array(t.tracks[r].valueSize))}get playing(){return this._playing}play(){return this._playing||this.player.destroyed?this:(this._playing=!0,this.player._activate(this),this)}stop(){return this._playing?(this._playing=!1,this.player._deactivate(),this):this}gotoAndPlay(e){return this.time=e,this.play()}gotoAndStop(e){return this.player.destroyed?this:(this.stop(),this.time=e,this._applyPose(),this)}_update(e){if(!this._playing)return;let t=this.animation.duration,r=this.time+e*this.animationSpeed;(r>=t||r<0)&&(this.loop?t>0?(r%=t,r<0&&(r+=t),this._looped=!0):r=0:(r=r<0?0:t,this._completed=!0,this.stop())),this.time=r;let i=this.weight;if(i===0)return;let o=Mr._scratchBuffer,a=this.animation.tracks,n=this._accumulators,c=this._trackIndices;if(n.length!==0)for(let u=0;u<a.length;u++){let d=a[u],h=n[u];if(!h)continue;let p=c[u];if(!h.dirty)c[u]=d.evaluate(this.time,p,h.values),h.weight=i,h.dirty=!0;else{c[u]=d.evaluate(this.time,p,o);let f=h.weight+i;f>0&&d.blendInto(h.values,o,i/f),h.weight=f}}}_emitCallbacks(){this._looped&&(this._looped=!1,this.onLoop?.()),this._completed&&(this._completed=!1,this.onComplete?.())}_applyPose(){this.player._bind(this);let e=this.animation.tracks,t=this._accumulators,r=this._trackIndices;for(let i=0;i<e.length;i++){let o=t[i];r[i]=e[i].evaluate(this.time,r[i],o.values),o.binding.apply(o.values)}}},l(Mr,"_scratchBuffer",new Float32Array(4)),Mr);var Ae=class{};var ll=class extends Ae{constructor(e){super();l(this,"_target");this._target=e}apply(e){let t=this._target,r=e.length;for(let i=0;i<r;i++)t[i]=e[i]}};var ul=class extends Ae{constructor(e,t){super();l(this,"_target");l(this,"_key");this._target=e,this._key=t}apply(e){this._target[this._key]=e[0]}};var dl=class extends Ae{constructor(e){super();l(this,"_target");this._target=e}apply(e){let t=e[0],r=e[1],i=e[2],o=e[3],a=t*t+r*r+i*i+o*o;if(a===0){this._target.set(0,0,0,1);return}let n=1/Math.sqrt(a);this._target.set(t*n,r*n,i*n,o*n)}};var hl=class extends Ae{constructor(e,t){super();l(this,"_skel");l(this,"_offset3");this._skel=e,this._offset3=t}apply(e){let t=this._offset3,r=this._skel.localPosition;r[t]=e[0],r[t+1]=e[1],r[t+2]=e[2],this._skel.dirty=!0}};var pl=class extends Ae{constructor(e,t){super();l(this,"_skel");l(this,"_offset4");this._skel=e,this._offset4=t}apply(e){let t=this._offset4,r=this._skel.localRotation,i=e[0],o=e[1],a=e[2],n=e[3],c=i*i+o*o+a*a+n*n,u=c>0?1/Math.sqrt(c):0;r[t]=i*u,r[t+1]=o*u,r[t+2]=a*u,r[t+3]=u===0?1:n*u,this._skel.dirty=!0}};var fl=class extends Ae{constructor(e,t){super();l(this,"_skel");l(this,"_offset3");this._skel=e,this._offset3=t}apply(e){let t=this._offset3,r=this._skel.localScale;r[t]=e[0],r[t+1]=e[1],r[t+2]=e[2],this._skel.dirty=!0}};var ml=class extends Ae{constructor(e){super();l(this,"_target");this._target=e}apply(e){this._target.set(e[0],e[1],e[2])}};fe();Kt();Lc();Oc();var w_=class extends Ae{apply(){}};function gl(s){if(s.skeleton&&s.boneIndex!==void 0&&s.boneIndex!==-1){let i=s.boneIndex;switch(s.channel){case"position":return new hl(s.skeleton,i*3);case"quaternion":return new pl(s.skeleton,i*4);case"scale":return new fl(s.skeleton,i*3)}}let e=s.target;if(!e)return new w_;let t=s.channel,r=e[t];return r instanceof z||r instanceof Tr?new ml(r):r instanceof ne||r instanceof ji?new dl(r):typeof r=="number"?new ul(e,t):J3(r)?new ll(r):new w_}function J3(s){return Array.isArray(s)||s instanceof Float32Array||s instanceof Float64Array}var bl=class{constructor(s,e){l(this,"binding");l(this,"values");l(this,"weight",0);l(this,"dirty",!1);this.binding=s,this.values=new Float32Array(e)}};Rt();var Hs=A(R(),1);var qs,_l=(qs=class{constructor(e){l(this,"target");l(this,"_states",[]);l(this,"_stateCache",new Map);l(this,"_animations",new Map);l(this,"_animationLabels",null);l(this,"_autoUpdate");l(this,"_isConnectedToTicker",!1);l(this,"_updating",!1);l(this,"_destroyed",!1);l(this,"_accumulators",{});l(this,"_accumulatorList",[]);l(this,"_nodeMap");l(this,"_onTick",e=>{this.update(e)});let{target:t,animations:r,nodeMap:i,autoUpdate:o,autoPlay:a}={...qs.defaultOptions,...(0,Hs.definedProps)(e)};this.target=t,this._nodeMap=i,this._autoUpdate=o,r&&this.addAnimations(r);let n=a===!0?this.animationLabels[0]:a;typeof n=="string"&&this.play(n)}get animationLabels(){return this._animationLabels??(this._animationLabels=Array.from(this._animations.keys()))}addAnimations(e){Array.isArray(e)?e.forEach(t=>this._animations.set(t.label,t)):Object.entries(e).forEach(([t,r])=>this._animations.set(t,r)),this._animationLabels=null}getAnimation(e){return this._animations.get(e)}play(e){return this.getState(e).play()}stop(){let e=this._states,t=this._updating;this._updating=!0;for(let r=0;r<e.length;r++)e[r].stop();this._updating=t,t||this._removeStopped()}get playing(){let e=this._states;for(let t=0;t<e.length;t++)if(e[t].playing)return!0;return!1}getState(e){if(typeof e=="string"){let r=this._animations.get(e);if(!r)throw new Error(`[AnimationPlayer] Animation "${e}" is not registered.`);e=r}let t=this._stateCache.get(e);return t||(t=new cl(this,e),this._stateCache.set(e,t)),t}get autoUpdate(){return this._autoUpdate}set autoUpdate(e){e!==this._autoUpdate&&(this._autoUpdate=e,this._autoUpdate?this.playing&&this._connectTicker():this._disconnectTicker())}_activate(e){this._destroyed||(this._states.indexOf(e)===-1&&this._states.push(e),this._bind(e),this._autoUpdate&&this._connectTicker())}_bind(e){if(e._accumulators.length>0)return;let t=e.animation.tracks;for(let r=0;r<t.length;r++)e._accumulators[r]=this._getAccumulator(t[r])}_deactivate(){this._updating||this._removeStopped()}update(e){let t=e?e.deltaMS/1e3:.016666666666666666,r=this._states,i=r.length;this._updating=!0;for(let n=0;n<i;n++)r[n]._update(t);let o=this._accumulatorList,a=o.length;for(let n=0;n<a;n++){let c=o[n];c.dirty&&(c.binding.apply(c.values),c.dirty=!1,c.weight=0)}for(let n=0;n<i;n++)if(r[n]._emitCallbacks(),this._destroyed)return;this._updating=!1,this._removeStopped()}get destroyed(){return this._destroyed}destroy(){this._destroyed||(this._destroyed=!0,this._updating=!1,this._disconnectTicker(),this.stop(),this._stateCache.forEach(e=>{e.onComplete=null,e.onLoop=null}),this._states.length=0,this._stateCache.clear(),this._animations.clear(),this._animationLabels=null,this._accumulators={},this._accumulatorList.length=0)}_removeStopped(){let e=this._states,t=0;for(let r=0;r<e.length;r++)e[r].playing&&(e[t++]=e[r]);e.length=t,t===0&&this._disconnectTicker()}_connectTicker(){this._isConnectedToTicker||(Hs.Ticker.shared.add(this._onTick,void 0,Hs.UPDATE_PRIORITY.HIGH),this._isConnectedToTicker=!0)}_disconnectTicker(){this._isConnectedToTicker&&(Hs.Ticker.shared.remove(this._onTick),this._isConnectedToTicker=!1)}_getAccumulator(e){let t=e.label;if(this._accumulators[t])return this._accumulators[t];let r=t.split("."),i=r.pop(),o=r.join("."),a,n,c=-1;if(this._nodeMap){let h=parseInt(o,10);if(!isNaN(h)){let p=this._nodeMap[h];p&&(p instanceof ae?a=p:(n=p.skeleton,c=p.boneIndex))}}if(!a&&!n){let h=S_(this.target,o);a=h?.node,n=h?.skeleton,c=h?.boneIndex??-1}let u=gl({target:a,channel:i,skeleton:n,boneIndex:c}),d=new bl(u,e.valueSize);return this._accumulators[t]=d,this._accumulatorList.push(d),d}},l(qs,"defaultOptions",{autoUpdate:!0,autoPlay:!1}),qs);function S_(s,e){if(s.label===e)return{node:s};if(s instanceof $e&&s.skeleton)try{return{skeleton:s.skeleton,boneIndex:s.skeleton.indexOf(e)}}catch{}for(let t of s.children){let r=S_(t,e);if(r)return r}}function Q3(s,e,t){let r=0,i=t;for(;i-r>1;){let o=r+i>>1;s[o]<=e?r=o:i=o}return r}var ar=class{constructor(s){l(this,"label");l(this,"times");l(this,"values");l(this,"interpolation");l(this,"valueSize",0);this.label=s.label,this.times=s.times instanceof Float32Array?s.times:new Float32Array(s.times),this.values=s.values instanceof Float32Array?s.values:new Float32Array(s.values),this.interpolation=s.interpolation||"LINEAR",this.valueSize=s.valueSize??1}blendInto(s,e,t){let r=this.valueSize;for(let i=0;i<r;i++)s[i]+=(e[i]-s[i])*t}evaluate(s,e,t){let r=this.times,i=this.values,o=r.length,a=this.valueSize;if(s<=r[0]){if(this.interpolation==="CUBICSPLINE"){let h=a;for(let p=0;p<a;p++)t[p]=i[h+p]}else for(let h=0;h<a;h++)t[h]=i[h];return 0}if(s>=r[o-1]){if(this.interpolation==="CUBICSPLINE"){let h=(o-1)*3*a+a;for(let p=0;p<a;p++)t[p]=i[h+p]}else{let h=(o-1)*a;for(let p=0;p<a;p++)t[p]=i[h+p]}return o-2}for(r[e]>s&&(e=Q3(r,s,e));e<o-1&&r[e+1]<=s;)e++;let n=e+1;if(this.interpolation==="STEP"){let h=e*a;for(let p=0;p<a;p++)t[p]=i[h+p];return e}let c=r[e],u=r[n]-c,d=(s-c)/u;return this.interpolate(e,n,d,u,t),e}interpolate(s,e,t,r,i){let o=this.values,a=this.valueSize;if(this.interpolation==="CUBICSPLINE"){let n=a*3,c=s*n,u=e*n,d=t*t,h=d*t,p=3*d-2*h,f=h-d,m=1-p,g=f-d+t;for(let _=0;_<a;_++){let x=o[c+a+_],y=o[c+a*2+_]*r,b=o[u+_]*r,w=o[u+a+_];i[_]=m*x+g*y+p*w+f*b}}else{let n=s*a,c=e*a;for(let u=0;u<a;u++){let d=o[n+u],h=o[c+u];i[u]=d+(h-d)*t}}}};var C_=class extends ar{constructor(s){super({...s,valueSize:1})}blendInto(s,e,t){s[0]+=(e[0]-s[0])*t}};Kt();var xl=class extends ar{constructor(s){super({...s,valueSize:4})}blendInto(s,e,t){let r=s[0],i=s[1],o=s[2],a=s[3],n=e[0],c=e[1],u=e[2],d=e[3];r*n+i*c+o*u+a*d<0&&(n=-n,c=-c,u=-u,d=-d),s[0]=r+(n-r)*t,s[1]=i+(c-i)*t,s[2]=o+(u-o)*t,s[3]=a+(d-a)*t}interpolate(s,e,t,r,i){if(this.interpolation==="CUBICSPLINE"){super.interpolate(s,e,t,r,i);let o=i[0],a=i[1],n=i[2],c=i[3],u=1/Math.sqrt(o*o+a*a+n*n+c*c);i[0]*=u,i[1]*=u,i[2]*=u,i[3]*=u}else ne.slerpFlat(i,0,this.values,s*4,this.values,e*4,t)}};var po=class extends ar{constructor(s){super({...s,valueSize:3})}blendInto(s,e,t){s[0]+=(e[0]-s[0])*t,s[1]+=(e[1]-s[1])*t,s[2]+=(e[2]-s[2])*t}interpolate(s,e,t,r,i){if(this.interpolation==="CUBICSPLINE"){super.interpolate(s,e,t,r,i);return}let o=this.values,a=s*3,n=e*3,c=o[a],u=o[a+1],d=o[a+2];i[0]=c+(o[n]-c)*t,i[1]=u+(o[n+1]-u)*t,i[2]=d+(o[n+2]-d)*t}};var os=A(R(),1),T_=["right","left","top","bottom","front","back"],yl={extension:{type:os.ExtensionType.LoadParser,name:"loadCubemap"},name:"loadCubemap",id:"cubemap",test(s){return(0,os.checkExtension)(s,".cubemap")},async load(s,e,t){let r=await(await fetch(s)).json(),i=s.substring(0,s.lastIndexOf("/")+1),o=await Promise.all(T_.map(async c=>{let u=i+r[c];return[c,await t.load({src:u,parser:"texture"})]})),a=Object.fromEntries(o),n=os.path.basename(s,".cubemap");return os.CubeTexture.from({faces:a,label:n})},async unload(s,e,t){let r=s.source.faces,i=T_.map(o=>r[o]._sourceOrigin);s.destroy(!0),await t.unload(i)}};var fo={POSITION:"positions",NORMAL:"normals",TEXCOORD_0:"uvs",JOINTS_0:"joints",WEIGHTS_0:"weights",TANGENT:"tangents",COLOR_0:"colors",COLOR_1:"colors1"};function mo(s,e){if(e!==3)return s;let t=s.constructor,r=s.length/3,i=new t(r*4),o=s instanceof Float32Array?1:s instanceof Uint8Array?255:65535;for(let a=0;a<r;a++){let n=a*3,c=a*4;i[c]=s[n],i[c+1]=s[n+1],i[c+2]=s[n+2],i[c+3]=o}return i}var go={jsUrl:"https://www.gstatic.com/draco/versioned/decoders/1.5.7/draco_wasm_wrapper.js",wasmUrl:"https://www.gstatic.com/draco/versioned/decoders/1.5.7/draco_decoder.wasm"};function D_(s){Object.assign(go,s)}var Z3="(function(){let e,t;async function n(e,t){let n=new URL(e,self.location.origin).href,r=new URL(t,self.location.origin).href;importScripts(n);let i=await fetch(r).then(e=>{if(!e.ok)throw Error(`Failed to fetch Draco WASM: ${e.status} ${e.statusText}`);return e.arrayBuffer()});return await self.DracoDecoderModule({wasmBinary:i})}let r={5120:{ctor:Int8Array,bytes:1,dtKey:`DT_INT8`},5121:{ctor:Uint8Array,bytes:1,dtKey:`DT_UINT8`},5122:{ctor:Int16Array,bytes:2,dtKey:`DT_INT16`},5123:{ctor:Uint16Array,bytes:2,dtKey:`DT_UINT16`},5125:{ctor:Uint32Array,bytes:4,dtKey:`DT_UINT32`},5126:{ctor:Float32Array,bytes:4,dtKey:`DT_FLOAT32`}};async function i(n,i){if(!e)throw Error(`Draco decoder not initialized`);let a=await e;t||=new a.Decoder;let o=t,s=new a.DecoderBuffer,c=new a.Mesh,l=0;try{s.Init(new Int8Array(n),n.byteLength);let e=o.DecodeBufferToMesh(s,c);if(!e.ok())throw Error(`Draco decode failed: ${e.error_msg()}`);let t=c.num_faces()*3,u=c.num_points(),d=u<=65535,f=d?2:4;l=a._malloc(t*f),d?o.GetTrianglesUInt16Array(c,t*2,l):o.GetTrianglesUInt32Array(c,t*4,l);let p=new(d?Uint16Array:Uint32Array)(a.HEAPU8.buffer,l,t).slice();a._free(l),l=0;let m={},h=[p.buffer],g=Object.keys(i);for(let e=0;e<g.length;e++){let t=g[e],{dracoId:n,componentType:s}=i[t],d=r[s];if(!d)throw Error(`Unsupported Draco componentType: ${s}`);let f=o.GetAttributeByUniqueId(c,n);if(!f)throw Error(`Draco attribute not found for uniqueId ${n}`);let p=u*f.num_components(),_=p*d.bytes;l=a._malloc(_),o.GetAttributeDataArrayForAllPoints(c,f,a[d.dtKey],_,l);let v=new d.ctor(a.HEAPU8.buffer,l,p).slice();a._free(l),l=0,m[t]=v,h.push(v.buffer)}return{indices:p,attributes:m,transferables:h}}finally{l&&a._free(l),a.destroy(c),a.destroy(s)}}async function a(t){let r=t.data;if(r.type===`init`){e=n(r.jsUrl,r.wasmUrl);return}if(r.type===`decode`)try{let{indices:e,attributes:t,transferables:n}=await i(r.bufferViewBytes,r.attributeIds);self.postMessage({id:r.id,success:!0,indices:e,attributes:t},n)}catch(e){let t=e instanceof Error?e.message:String(e);self.postMessage({id:r.id,success:!1,error:t})}}self.onmessage=a})();",B_;function P_(){return B_??(B_=URL.createObjectURL(new Blob([Z3],{type:"text/javascript;charset=utf-8"})))}var Ir,e2=0,vl={},bo={};function M_(s){for(let e in bo)bo[e](new Error(`Draco worker: ${s}`)),delete vl[e],delete bo[e];Ir?.terminate(),Ir=void 0}function t2(){return Ir||(Ir=new Worker(P_()),Ir.onmessage=s=>{let{id:e,success:t,indices:r,attributes:i,error:o}=s.data;t&&r&&i?vl[e]?.({indices:r,attributes:i}):bo[e]?.(new Error(o??"Draco decode failed")),delete vl[e],delete bo[e]},Ir.onerror=s=>M_(s.message||"uncaught error"),Ir.onmessageerror=()=>M_("message deserialization failed"),Ir.postMessage({type:"init",jsUrl:go.jsUrl,wasmUrl:go.wasmUrl})),Ir}function wl(s,e){let t=t2(),r=e2++;return new Promise((i,o)=>{vl[r]=i,bo[r]=o,t.postMessage({type:"decode",id:r,bufferViewBytes:s,attributeIds:e},[s])})}or();async function Sl(s,e,t,r){let i=s.bufferViews[r.bufferView],o=e[i.buffer],a=i.byteOffset??0,n=o.slice(a,a+i.byteLength),c={},u=Object.keys(r.attributes);for(let p=0;p<u.length;p++){let f=u[p],m=t.attributes[f];if(m===void 0)continue;let g=s.accessors[m];c[f]={dracoId:r.attributes[f],componentType:g.componentType}}let d=await wl(n,c),h={indices:d.indices};for(let p=0;p<u.length;p++){let f=u[p];if(!d.attributes[f])continue;let m=fo[f];if(m){let g=d.attributes[f];h[m]=m==="colors"||m==="colors1"?mo(g,s.accessors[t.attributes[f]].type==="VEC3"?3:4):g}else ue(`pixijs-3d-custom-attribute-${f}`,`[@pixi/3d] custom attribute ${f} skipped`)}return h}var cm;function s2(){return cm||(cm=(async()=>{let{MeshoptDecoder:s}=await Promise.resolve().then(()=>(k_(),I_));await s.ready;let e=Math.max(1,Math.min((navigator.hardwareConcurrency??4)-1,4));return s.useWorkers(e),s})()),cm}async function Cl(s,e){let t=s.bufferViews;if(!t)return;let r=await s2();await Promise.all(t.map(async i=>{let o=i.extensions?.EXT_meshopt_compression??i.extensions?.KHR_meshopt_compression;if(!o)return;let a=e[o.buffer],n=new Uint8Array(a,o.byteOffset??0,o.byteLength),c=await r.decodeGltfBufferAsync(o.count,o.byteStride,n,o.mode,o.filter??"NONE"),u=e.length;e.push(c.buffer),i.buffer=u,i.byteOffset=0,i.byteLength=o.count*o.byteStride,delete i.extensions?.EXT_meshopt_compression,delete i.extensions?.KHR_meshopt_compression}))}async function _o(s,e){if(!(s.extensionsUsed?.includes("EXT_meshopt_compression")||s.extensionsUsed?.includes("KHR_meshopt_compression")))return;await Cl(s,e);let t=s.bufferViews;if(!t){e.length=0;return}let r=new Map,i=[];for(let o=0;o<t.length;o++){let a=t[o].buffer;r.has(a)||(r.set(a,i.length),i.push(e[a]))}for(let o=0;o<t.length;o++)t[o].buffer=r.get(t[o].buffer);e.length=0;for(let o=0;o<i.length;o++)e.push(i[o])}ke();var xo=class{constructor(s){l(this,"textures",[]);l(this,"materials",[]);l(this,"geometries",[]);l(this,"texture",{});l(this,"material",{});l(this,"geometry",{});l(this,"animations",{});l(this,"scene",{});l(this,"destroyed",!1);l(this,"_descriptor");l(this,"_imageUrls",[]);this._descriptor=s,s.scenes&&s.scenes.forEach(e=>{e.name&&(this.scene[e.name]=e)})}destroy(){if(!this.destroyed){this.destroyed=!0;for(let s of this.geometries)if(s)for(let e of s)e.destroy(!0);for(let s of this.materials)s?.destroy();for(let s of this.textures)s&&!s.destroyed&&!ir.has(s)&&s.destroy(!0);this.geometries=null,this.materials=null,this.textures=null,this._imageUrls=null,this.geometry=null,this.material=null,this.texture=null,this.animations=null,this.scene=null}}};var i2={SCALAR:1,VEC2:2,VEC3:3,VEC4:4},o2={5126:{raw:"float32",normalized:"float32"},5120:{raw:"sint8",normalized:"snorm8"},5121:{raw:"uint8",normalized:"unorm8"},5122:{raw:"sint16",normalized:"snorm16"},5123:{raw:"uint16",normalized:"unorm16"}},yo={5120:1/127,5121:1/255,5122:1/32767,5123:1/65535};function Tl(s){let e=i2[s.type];if(!e||e===1)throw new Error(`[accessorToVertexFormat] Unsupported accessor type: ${s.type}`);let t=o2[s.componentType];if(!t)throw new Error(`[accessorToVertexFormat] Unsupported componentType: ${s.componentType}`);let r=s.componentType===5126,i=e===3?r?"x3":"x4":`x${e}`;return`${s.normalized?t.normalized:t.raw}${i}`}var lm={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},a2={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4},R_={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16};function Gt(s,e,t,r=!1){let i=s.accessors[t];if(i.sparse)return n2(s,e,t);let o=s.bufferViews[i.bufferView],a=e[o.buffer],n=i.componentType,c=lm[n],u=R_[i.type],d=(o.byteOffset??0)+(i.byteOffset??0),h=a2[n],p=u*h,f=o.byteStride??p,m=i.count;if(f===p){let w=new c(a,d,m*u);return r?w.slice():w}let g=new c(a),_=d/h,x=f/h,y=new c(m*u),b=0;for(let w=0;w<m;w++){let v=_+w*x;for(let S=0;S<u;S++)y[b++]=g[v+S]}return y}function n2(s,e,t){let r=s.accessors[t],i=r.sparse,o=r.componentType,a=lm[o],n=R_[r.type],c=r.count*n,u=new a(c);if(r.bufferView!==void 0){let g=s.bufferViews[r.bufferView],_=(g.byteOffset??0)+(r.byteOffset??0);u.set(new a(e[g.buffer],_,c))}let d=s.bufferViews[i.indices.bufferView],h=lm[i.indices.componentType],p=new h(e[d.buffer],(d.byteOffset??0)+(i.indices.byteOffset??0),i.count),f=s.bufferViews[i.values.bufferView],m=new a(e[f.buffer],(f.byteOffset??0)+(i.values.byteOffset??0),i.count*n);if(n===3)for(let g=0;g<i.count;g++){let _=p[g]*3,x=g*3;u[_]=m[x],u[_+1]=m[x+1],u[_+2]=m[x+2]}else for(let g=0;g<i.count;g++){let _=p[g]*n,x=g*n;for(let y=0;y<n;y++)u[_+y]=m[x+y]}return u}var c2={translation:po,rotation:xl,scale:po},l2={translation:"position",rotation:"quaternion",scale:"scale",weights:"weights"};function Dl(s,e,t){s.animations&&s.animations.forEach((r,i)=>{let o=[];r.channels.forEach(n=>{let c=r.samplers[n.sampler],u=n.target,d=u2(u,c,s,e);d&&o.push(d)});let a=r.name||`anim_${i}`;t.animations[a]=new Ac({label:a,tracks:o})})}function A_(s,e,t){let r=Gt(s,e,t);if(r instanceof Float32Array)return r;let i=s.accessors[t],o=r,a=new Float32Array(o.length);if(i.normalized===!0){let n=yo[i.componentType]??1;if(i.componentType===5120||i.componentType===5122)for(let c=0;c<o.length;c++){let u=o[c]*n;a[c]=u<-1?-1:u}else for(let c=0;c<o.length;c++)a[c]=o[c]*n}else a.set(o);return a}function u2(s,e,t,r){let i=A_(t,r,e.input),o=A_(t,r,e.output),a=`${s.node.toString()}.${l2[s.path]??s.path}`,n=e.interpolation??"LINEAR";if(s.path==="weights"){let c=i.length>0?o.length/i.length:1,u=n==="CUBICSPLINE"?c/3:c;return new ar({label:a,times:i,values:o,interpolation:n,valueSize:u})}return new(c2[s.path]??po)({label:a,times:i,values:o,interpolation:n})}var F_=A(R(),1);function Bl(s,e){if(!s.cameras){e.cameras=[];return}e.cameras=s.cameras.map(t=>{if(t.type==="perspective"){let i=t.perspective;return{fov:i.yfov*F_.RAD_TO_DEG,near:i.znear,far:i.zfar,mode:0}}let r=t.orthographic;return{orthographicSize:r.xmag,near:r.znear,far:r.zfar,mode:1}})}var Xe={name:"alphaMask",bindings:{material:{alphaCutoff:"f32"}},gpu:{fragment:{material:`
  if (alpha < material.alphaCutoff) {
    discard;
  }
  alpha = 1.0;
`}},gl:{fragment:{material:`
  if (alpha < material.alphaCutoff) discard;
  alpha = 1.0;
`}}};var Je={name:"uvTransform",bindings:{material:{uvOffset:"vec2<f32>",uvTransformRow0:"vec4<f32>"}},gpu:{vertex:{end:`
  let m = material.uvTransformRow0;
  uv = vec2<f32>(m.x * uv.x + m.y * uv.y,
                 m.z * uv.x + m.w * uv.y) + material.uvOffset;
`}},gl:{vertex:{end:`
  vec4 m = material.uvTransformRow0;
  uv = vec2(m.x * uv.x + m.y * uv.y,
            m.z * uv.x + m.w * uv.y) + material.uvOffset;
`}}};var Ws={name:"flatMaterial",textures:["baseColor"],bindings:{material:{baseColor:"vec4<f32>",displayBaseColor:"vec4<f32>",alphaCutoff:"f32"}},gpu:{fragment:{material:`
  var baseColor = inputTint(material.baseColor, material.displayBaseColor);

  let baseTex = sampleBaseColor(input.vUV);
  baseColor *= vec4<f32>(decodeColor(baseTex.rgb / max(baseTex.a, 0.001)), baseTex.a);

  albedo *= baseColor.rgb;
  alpha *= baseColor.a;
`}},gl:{fragment:{material:`
  vec4 baseColor = inputTint(material.baseColor, material.displayBaseColor);

  vec4 baseTex = sampleBaseColor(vUV);
  baseColor *= vec4(decodeColor(baseTex.rgb / max(baseTex.a, 0.001)), baseTex.a);

  albedo *= baseColor.rgb;
  alpha *= baseColor.a;
`}}};Yt();Ce();var vo=class extends Le{constructor(e={}){super(e);l(this,"colorSpace","display");l(this,"lit",!1);this._descriptor=new De({});let t=[Ws,Je,...this.extraBits];this._deriveLayoutFromBits(t,{baseColor:e.baseColorTexture,...e.textures})}getPrimaryDescriptor(e){if(!this._variantDirty)return this._descriptor;let t=[Ws,Je];for(let r=0;r<this.extraBits.length;r++)t.push(this.extraBits[r]);return this._alphaMode==="mask"&&t.push(Xe),this._descriptor.update({bitsGpu:t,bitsGl:t}),this._variantDirty=!1,this._descriptor}};Bn();kr();In();var So={name:"emissive",textures:["emissive"],bindings:{material:{emissive:"vec3<f32>",emissiveStrength:"f32"}},gpu:{fragment:{material:`
  emissive = material.emissive * material.emissiveStrength;
  let emissiveTex = sampleEmissive(input.vUV).rgb;
  emissive *= pow(emissiveTex, vec3<f32>(2.2));
`}},gl:{fragment:{material:`
  emissive = material.emissive * material.emissiveStrength;
  vec3 emissiveTex = sampleEmissive(vUV).rgb;
  emissive *= pow(emissiveTex, vec3(2.2));
`}}};Ce();var hm=A(R(),1);function Ot(s){let e=Object.entries(s),t=e.filter(([,i])=>i.kind==="colour");class r{constructor(o){l(this,"_material");l(this,"_data");l(this,"_colours",Object.create(null));l(this,"_tints",Object.create(null));this._material=o,this._data=o.data;for(let[a,n]of t){let c=this._data[n.field].subarray(0,3);this._colours[a]=c,this._tints[a]=hm.Color.shared.setValue([zt(c[0]),zt(c[1]),zt(c[2])]).toNumber()}}}for(let[i,o]of e){let a;switch(o.kind){case"lane":{let{field:n,lane:c}=o;a={get(){return this._data[n][c]},set(u){let d=this._data[n];d[c]!==Math.fround(u)&&(d[c]=u,this._material.update())}};break}case"scalar":{let{field:n}=o;a={get(){return this._data[n]},set(c){this._data[n]=c}};break}case"colour":a={get(){return this._tints[i]},set(n){let c=hm.Color.shared.setValue(n);this._tints[i]=c.toNumber(),Se(this._colours[i],0,c),this._material.update()}};break;case"texture":{let{slot:n}=o;a={get(){return this._material.textures[n]}},o.readonly||(a.set=function(c){this._material.textures[n]=c});break}}a.enumerable=!0,a.configurable=!1,Object.defineProperty(r.prototype,i,a)}return r}function yt(s){let e={};for(let t of Object.keys(Object.getPrototypeOf(s)))e[t]=s[t];return e}var Co=Ot({color:{kind:"colour",field:"emissive"},strength:{kind:"scalar",field:"emissiveStrength"},texture:{kind:"texture",slot:"emissive"}});Bn();kr();var E_="normalize(select(-input.vNormal, input.vNormal, input.frontFacing))",L_="normalize(gl_FrontFacing ? vNormal : -vNormal)";function z_(s){let e=s?`
  let ccTangentNormal = sampleClearcoatNormal(input.vUV).rgb * 2.0 - 1.0;
  let ccScaledNormal = vec3<f32>(
    ccTangentNormal.xy * material.clearcoatParams.z,
    ccTangentNormal.z,
  );
  let ccTBN = calculateTBN(${E_}, input.vPosition, input.vUV);
  let ccNormal = normalize(ccTBN * ccScaledNormal);
`:`
  let ccNormal = ${E_};
`,t=s?`
  vec3 ccTangentNormal = sampleClearcoatNormal(vUV).rgb * 2.0 - 1.0;
  vec3 ccScaledNormal = vec3(ccTangentNormal.xy * material.clearcoatParams.z, ccTangentNormal.z);
  mat3 ccTBN = calculateTBN(${L_}, vPosition, vUV);
  vec3 ccNormal = normalize(ccTBN * ccScaledNormal);
`:`
  vec3 ccNormal = ${L_};
`;return{name:s?"clearcoat:normalMap":"clearcoat",requires:s?[Fe,as]:[Fe],textures:s?["clearcoat","clearcoatRoughness","clearcoatNormal"]:["clearcoat","clearcoatRoughness"],bindings:{material:{clearcoatParams:"vec4<f32>"}},gpu:{header:`const CLEARCOAT_F0: f32 = 0.04;
`,fragment:{lobePreLighting:`
  let ccFactor = material.clearcoatParams.x * sampleClearcoat(input.vUV).r;
  let ccRoughnessRaw = material.clearcoatParams.y * sampleClearcoatRoughness(input.vUV).g;
  let ccRoughnessIBL = clamp(ccRoughnessRaw, 0.0, 1.0);
  let ccRoughness = min(max(ccRoughnessIBL, 0.04) + geometricRoughness, 1.0);
${e}
  let ccA = ccRoughness * ccRoughness;
  let ccA2 = ccA * ccA;
  let ccA2InvPi = ccA2 * INV_PI;
  let ccOneMinusA = 1.0 - ccA;
  let ccNDotV = max(dot(ccNormal, viewDir), 0.0);
  let ccVisV = ccNDotV * ccOneMinusA + ccA;

  var clearcoatLight = vec3<f32>(0.0);
`,lobePerLight:`
    {
      let ccHalfVector = normalize(viewDir + lightDir);
      let ccNDotL = max(dot(ccNormal, lightDir), 0.0);
      if (ccNDotL > 0.0) {
        let ccNDotH = max(dot(ccNormal, ccHalfVector), 0.0);
        let ccDDenom = (ccNDotH * ccNDotH * (ccA2 - 1.0) + 1.0);
        let ccD = ccA2InvPi / (ccDDenom * ccDDenom);
        let ccVis = 0.5 / (ccNDotL * ccVisV + ccNDotV * (ccNDotL * ccOneMinusA + ccA));
        let ccHDotV = max(dot(ccHalfVector, viewDir), 0.0);
        let ccFc5 = exp2((-5.55473 * ccHDotV - 6.98316) * ccHDotV);
        let ccF = CLEARCOAT_F0 + (1.0 - CLEARCOAT_F0) * ccFc5;
        clearcoatLight += ccD * ccF * ccVis * light.color * attenuation * ccNDotL * shadow;
      }
    }
`,lobePostLighting:`
  let ccFcv5 = exp2((-5.55473 * ccNDotV - 6.98316) * ccNDotV);

  let ccR = reflect(-viewDir, ccNormal);
  let ccPrefiltered = sampleEnvironment(ccR, ccRoughnessIBL);
  let ccBrdf = textureSampleLevel(uBrdfLutTexture, uBrdfLutSampler, vec2<f32>(ccNDotV, ccRoughnessIBL), 0.0).rg;
  let clearcoatIBL = ccPrefiltered * (CLEARCOAT_F0 * ccBrdf.x + ccBrdf.y);

  let ccFv = CLEARCOAT_F0 + (1.0 - CLEARCOAT_F0) * ccFcv5;
  let ccAttenuation = 1.0 - ccFactor * ccFv;
  finalColor = finalColor * ccAttenuation + (clearcoatLight + clearcoatIBL) * ccFactor;
`}},gl:{fragment:{header:`
#define CLEARCOAT_F0 0.04
`,lobePreLighting:`
  float ccFactor = material.clearcoatParams.x * sampleClearcoat(vUV).r;
  float ccRoughnessRaw = material.clearcoatParams.y * sampleClearcoatRoughness(vUV).g;
  float ccRoughnessIBL = clamp(ccRoughnessRaw, 0.0, 1.0);
  float ccRoughness = min(max(ccRoughnessIBL, 0.04) + geometricRoughness, 1.0);
${t}
  float ccA = ccRoughness * ccRoughness;
  float ccA2 = ccA * ccA;
  float ccA2InvPi = ccA2 * INV_PI;
  float ccOneMinusA = 1.0 - ccA;
  float ccNDotV = max(dot(ccNormal, viewDir), 0.0);
  float ccVisV = ccNDotV * ccOneMinusA + ccA;

  vec3 clearcoatLight = vec3(0.0);
`,lobePerLight:`
    {
      vec3 ccHalfVector = normalize(viewDir + lightDir);
      float ccNDotL = max(dot(ccNormal, lightDir), 0.0);
      if (ccNDotL > 0.0) {
        float ccNDotH = max(dot(ccNormal, ccHalfVector), 0.0);
        float ccDDenom = (ccNDotH * ccNDotH * (ccA2 - 1.0) + 1.0);
        float ccD = ccA2InvPi / (ccDDenom * ccDDenom);
        float ccVis = 0.5 / (ccNDotL * ccVisV + ccNDotV * (ccNDotL * ccOneMinusA + ccA));
        float ccHDotV = max(dot(ccHalfVector, viewDir), 0.0);
        float ccFc5 = exp2((-5.55473 * ccHDotV - 6.98316) * ccHDotV);
        float ccF = CLEARCOAT_F0 + (1.0 - CLEARCOAT_F0) * ccFc5;
        clearcoatLight += ccD * ccF * ccVis * light.color * attenuation * ccNDotL * shadow;
      }
    }
`,lobePostLighting:`
  float ccFcv5 = exp2((-5.55473 * ccNDotV - 6.98316) * ccNDotV);

  vec3 ccR = reflect(-viewDir, ccNormal);
  vec3 ccPrefiltered = sampleEnvironment(ccR, ccRoughnessIBL);
  vec2 ccBrdf = texture(uBrdfLutTexture, vec2(ccNDotV, ccRoughnessIBL)).rg;
  vec3 clearcoatIBL = ccPrefiltered * (CLEARCOAT_F0 * ccBrdf.x + ccBrdf.y);

  float ccFv = CLEARCOAT_F0 + (1.0 - CLEARCOAT_F0) * ccFcv5;
  float ccAttenuation = 1.0 - ccFactor * ccFv;
  finalColor = finalColor * ccAttenuation + (clearcoatLight + clearcoatIBL) * ccFactor;
`}}}}var Ml=z_(!1),Il=z_(!0);var kn={name:"ibl",bindings:{global:{uBrdfLutTexture:"texture_2d<f32>"}},gpu:{fragment:{lighting:`
  {
    let NdotV_ibl = max(dot(normal, viewDir), 0.0);
    let R_ibl = reflect(-viewDir, specularNormal);

    let radiance = sampleEnvironment(R_ibl, roughness);
    let irradiance = sampleEnvironment(normal, 1.0);

    let f_ab = textureSampleLevel(uBrdfLutTexture, uBrdfLutSampler, vec2<f32>(NdotV_ibl, roughness), 0.0).rg;

    let Fr = max(vec3<f32>(f90 - f90 * roughness), fresnelF0) - fresnelF0;
    let k_S = fresnelF0 + Fr * exp2((-5.55473 * NdotV_ibl - 6.98316) * NdotV_ibl);
    let FssEss = k_S * f_ab.x + f90 * f_ab.y;

    let Ems = 1.0 - (f_ab.x + f_ab.y);
    let F_avg = fresnelF0 + (f90 - fresnelF0) / 21.0;
    let Fms = FssEss * F_avg / (1.0 - F_avg * Ems + 1e-5);
    let FmsEms = Fms * Ems;

    let k_D = albedo * (1.0 - FssEss - FmsEms) * (1.0 - metallic);

    ambient += FssEss * radiance + (FmsEms + k_D) * irradiance;
  }
`}},gl:{fragment:{lighting:`
  {
    float NdotV_ibl = max(dot(normal, viewDir), 0.0);
    vec3 R_ibl = reflect(-viewDir, specularNormal);

    vec3 radiance = sampleEnvironment(R_ibl, roughness);
    vec3 irradiance = sampleEnvironment(normal, 1.0);

    vec2 f_ab = texture(uBrdfLutTexture, vec2(NdotV_ibl, roughness)).rg;

    vec3 Fr = max(vec3(f90 - f90 * roughness), fresnelF0) - fresnelF0;
    vec3 k_S = fresnelF0 + Fr * exp2((-5.55473 * NdotV_ibl - 6.98316) * NdotV_ibl);
    vec3 FssEss = k_S * f_ab.x + f90 * f_ab.y;

    float Ems = 1.0 - (f_ab.x + f_ab.y);
    vec3 F_avg = fresnelF0 + (f90 - fresnelF0) / 21.0;
    vec3 Fms = FssEss * F_avg / (1.0 - F_avg * Ems + 1e-5);
    vec3 FmsEms = Fms * Ems;

    vec3 k_D = albedo * (1.0 - FssEss - FmsEms) * (1.0 - metallic);

    ambient += FssEss * radiance + (FmsEms + k_D) * irradiance;
  }
`}}};kr();var kl={name:"iridescence",requires:[Fe],textures:["iridescence"],bindings:{material:{transmissionVolume:"vec4<f32>",attenuationColorIrid:"vec4<f32>",iridescenceThickness:"f32",iridescenceThicknessMinimum:"f32"}},gpu:{header:`
const XYZ_TO_REC709 = mat3x3<f32>(
   3.2404542, -0.9692660,  0.0556434,
  -1.5371385,  1.8760108, -0.2040259,
  -0.4985314,  0.0415560,  1.0572252,
);

fn evalSensitivity(OPD: f32, shift: vec3<f32>) -> vec3<f32> {
  let phase = 2.0 * PI * OPD * 1e-9;
  let val = vec3<f32>(5.4856e-13, 4.4201e-13, 5.2481e-13);
  let pos = vec3<f32>(1.6810e+06, 1.7953e+06, 2.2084e+06);
  let vr  = vec3<f32>(4.3278e+09, 9.3046e+09, 6.6121e+09);
  var xyz = val * sqrt(2.0 * PI * vr) * cos(pos * phase + shift) * exp(-vr * phase * phase);
  xyz.x += 9.7470e-14 * sqrt(2.0 * PI * 4.5282e+09) * cos(2.2399e+06 * phase + shift.x) * exp(-4.5282e+09 * phase * phase);
  xyz /= 1.0685e-7;
  let srgb = XYZ_TO_REC709 * xyz;
  return srgb;
}

fn IorToFresnel0(transmittedIor: f32, incidentIor: f32) -> f32 {
  let r = (transmittedIor - incidentIor) / (transmittedIor + incidentIor);
  return r * r;
}

fn IorToFresnel0v(transmittedIor: vec3<f32>, incidentIor: f32) -> vec3<f32> {
  let r = (transmittedIor - vec3(incidentIor)) / (transmittedIor + vec3(incidentIor));
  return r * r;
}

fn Fresnel0ToIorV(f0: vec3<f32>) -> vec3<f32> {
  let sqrtF0 = sqrt(clamp(f0, vec3(0.0), vec3(0.9999)));
  return (vec3(1.0) + sqrtF0) / (vec3(1.0) - sqrtF0);
}

fn F_Schlick_scalar(f0: f32, f90: f32, VdotH: f32) -> f32 {
  let fc5 = exp2((-5.55473 * VdotH - 6.98316) * VdotH);
  return f0 + (f90 - f0) * fc5;
}

fn F_Schlick_v(f0: vec3<f32>, f90: f32, VdotH: f32) -> vec3<f32> {
  let fc5 = exp2((-5.55473 * VdotH - 6.98316) * VdotH);
  return f0 + (vec3(f90) - f0) * fc5;
}

fn evalIridescence(outsideIor: f32, iridescenceIor: f32, cosTheta: f32,
                    thinFilmThickness: f32, baseF0: vec3<f32>) -> vec3<f32> {
  let iridIor = mix(outsideIor, iridescenceIor, smoothstep(0.0, 0.03, thinFilmThickness));

  let sinTheta2Sq = (outsideIor * outsideIor) / (iridIor * iridIor)
                     * (1.0 - cosTheta * cosTheta);
  let cosTheta2Sq = 1.0 - sinTheta2Sq;
  if (cosTheta2Sq < 0.0) { return vec3<f32>(1.0); }
  let cosTheta2 = sqrt(cosTheta2Sq);

  let R12 = IorToFresnel0(iridIor, outsideIor);
  let R12s = F_Schlick_scalar(R12, 1.0, cosTheta);
  let T121 = 1.0 - R12s;
  var phi12: f32 = 0.0;
  if (iridIor < outsideIor) { phi12 = PI; }
  let phi21 = PI - phi12;

  let baseIor = Fresnel0ToIorV(baseF0);
  let R23 = IorToFresnel0v(baseIor, iridIor);
  let R23s = F_Schlick_v(R23, 1.0, cosTheta2);
  var phi23 = vec3<f32>(0.0);
  if (baseIor.x < iridIor) { phi23.x = PI; }
  if (baseIor.y < iridIor) { phi23.y = PI; }
  if (baseIor.z < iridIor) { phi23.z = PI; }

  let OPD = 2.0 * iridIor * thinFilmThickness * cosTheta2;
  let phi = vec3<f32>(phi21) + phi23;

  let R123 = clamp(R12s * R23s, vec3(1e-5), vec3(0.9999));
  let r123 = sqrt(R123);
  let Rs = (T121 * T121 * R23s) / (vec3(1.0) - R123);

  var I = vec3<f32>(R12s) + Rs;

  var Cm = Rs - vec3<f32>(T121);
  for (var m: i32 = 1; m <= 2; m = m + 1) {
    Cm *= r123;
    let mf = f32(m);
    let Sm = 2.0 * evalSensitivity(mf * OPD, mf * phi);
    I = I + Cm * Sm;
  }

  return max(I, vec3(0.0));
}
`,fragment:{material:`
  {
    let iridTex = sampleIridescence(input.vUV);
    let iridescenceFactor = material.transmissionVolume.w * iridTex.r;
    let iridescenceIor = material.attenuationColorIrid.w;
    let iridThickness = mix(
      material.iridescenceThicknessMinimum,
      material.iridescenceThickness,
      iridTex.g,
    );
    let iridNdotV = max(dot(normal, viewDir), 0.001);
    let iridF = evalIridescence(1.0, iridescenceIor, iridNdotV, iridThickness, fresnelF0);
    fresnelF0 = mix(fresnelF0, iridF, iridescenceFactor);
  }
`}},gl:{header:`
const mat3 XYZ_TO_REC709 = mat3(
   3.2404542, -0.9692660,  0.0556434,
  -1.5371385,  1.8760108, -0.2040259,
  -0.4985314,  0.0415560,  1.0572252
);

vec3 evalSensitivity(float OPD, vec3 shift) {
  float phase = 2.0 * PI * OPD * 1e-9;
  vec3 val = vec3(5.4856e-13, 4.4201e-13, 5.2481e-13);
  vec3 pos = vec3(1.6810e+06, 1.7953e+06, 2.2084e+06);
  vec3 vr  = vec3(4.3278e+09, 9.3046e+09, 6.6121e+09);
  vec3 xyz = val * sqrt(2.0 * PI * vr) * cos(pos * phase + shift) * exp(-vr * phase * phase);
  xyz.x += 9.7470e-14 * sqrt(2.0 * PI * 4.5282e+09) * cos(2.2399e+06 * phase + shift.x) * exp(-4.5282e+09 * phase * phase);
  xyz /= 1.0685e-7;
  vec3 srgb = XYZ_TO_REC709 * xyz;
  return srgb;
}

float IorToFresnel0(float transmittedIor, float incidentIor) {
  float r = (transmittedIor - incidentIor) / (transmittedIor + incidentIor);
  return r * r;
}

vec3 IorToFresnel0v(vec3 transmittedIor, float incidentIor) {
  vec3 r = (transmittedIor - vec3(incidentIor)) / (transmittedIor + vec3(incidentIor));
  return r * r;
}

vec3 Fresnel0ToIorV(vec3 f0) {
  vec3 sqrtF0 = sqrt(clamp(f0, 0.0, 0.9999));
  return (vec3(1.0) + sqrtF0) / (vec3(1.0) - sqrtF0);
}

float F_Schlick_scalar(float f0, float f90, float VdotH) {
  float fc5 = exp2((-5.55473 * VdotH - 6.98316) * VdotH);
  return f0 + (f90 - f0) * fc5;
}

vec3 F_Schlick_v(vec3 f0, float f90, float VdotH) {
  float fc5 = exp2((-5.55473 * VdotH - 6.98316) * VdotH);
  return f0 + (vec3(f90) - f0) * fc5;
}

vec3 evalIridescence(float outsideIor, float iridescenceIor, float cosTheta,
                      float thinFilmThickness, vec3 baseF0) {
  float iridIor = mix(outsideIor, iridescenceIor, smoothstep(0.0, 0.03, thinFilmThickness));

  float sinTheta2Sq = (outsideIor * outsideIor) / (iridIor * iridIor)
                       * (1.0 - cosTheta * cosTheta);
  float cosTheta2Sq = 1.0 - sinTheta2Sq;
  if (cosTheta2Sq < 0.0) { return vec3(1.0); }
  float cosTheta2 = sqrt(cosTheta2Sq);

  float R12 = IorToFresnel0(iridIor, outsideIor);
  float R12s = F_Schlick_scalar(R12, 1.0, cosTheta);
  float T121 = 1.0 - R12s;
  float phi12 = 0.0;
  if (iridIor < outsideIor) { phi12 = PI; }
  float phi21 = PI - phi12;

  vec3 baseIor = Fresnel0ToIorV(baseF0);
  vec3 R23 = IorToFresnel0v(baseIor, iridIor);
  vec3 R23s = F_Schlick_v(R23, 1.0, cosTheta2);
  vec3 phi23 = vec3(0.0);
  if (baseIor.x < iridIor) phi23.x = PI;
  if (baseIor.y < iridIor) phi23.y = PI;
  if (baseIor.z < iridIor) phi23.z = PI;

  float OPD = 2.0 * iridIor * thinFilmThickness * cosTheta2;
  vec3 phi = vec3(phi21) + phi23;

  vec3 R123 = clamp(R12s * R23s, 1e-5, 0.9999);
  vec3 r123 = sqrt(R123);
  vec3 Rs = (T121 * T121 * R23s) / (vec3(1.0) - R123);

  vec3 I = vec3(R12s) + Rs;

  vec3 Cm = Rs - vec3(T121);
  for (int m = 1; m <= 2; m++) {
    Cm *= r123;
    float mf = float(m);
    vec3 Sm = 2.0 * evalSensitivity(mf * OPD, mf * phi);
    I += Cm * Sm;
  }

  return max(I, vec3(0.0));
}
`,fragment:{material:`
  {
    vec4 iridTex = sampleIridescence(vUV);
    float iridescenceFactor = material.transmissionVolume.w * iridTex.r;
    float iridescenceIor = material.attenuationColorIrid.w;
    float iridThickness = mix(
      material.iridescenceThicknessMinimum,
      material.iridescenceThickness,
      iridTex.g
    );

    float iridNdotV = max(dot(normal, viewDir), 0.001);
    vec3 iridF = evalIridescence(1.0, iridescenceIor, iridNdotV, iridThickness, fresnelF0);
    fresnelF0 = mix(fresnelF0, iridF, iridescenceFactor);
  }
`}}};V_();Al();var d2=`
#ifndef PIXIJS_3D_GET_LIGHT_DEFINED
#define PIXIJS_3D_GET_LIGHT_DEFINED
Light getLight(int index) {
  int offset = index * 4;
  vec4 d0 = uLightData[offset + 0];
  vec4 d1 = uLightData[offset + 1];
  vec4 d2 = uLightData[offset + 2];
  vec4 d3 = uLightData[offset + 3];

  Light l;
  l.position = d0.xyz;
  l.type = d0.w;
  l.color = d1.xyz;
  l.rangeSq = d1.w;
  l.direction = d2.xyz;
  l.coneCos = d2.w;
  l.innerConeCos = d3.x;
  l.shadowDataIndex = d3.y;
  l.radiusPow4 = d3.w;
  return l;
}
#endif
`;function ns(s){let e=`
{
${s.preLighting?.gpu??""}
{{fragmentLobePreLighting}}

  let lightTile = clamp(
    vec2<i32>(input.position.xy * camera.uLightTileTransform.xy + camera.uLightTileTransform.zw),
    vec2<i32>(0),
    vec2<i32>(15, 8)
  );
  let lightTileIndex = lightTile.y * 16 + lightTile.x;
  let lightDepthIndex = i32(clamp(
    dot(camera.uLightDepthPlane, vec4<f32>(input.vPosition, 1.0)), 0.0, 31.0
  ));
  var lightMask = u32(camera.uLightTiles[lightTileIndex >> 2][lightTileIndex & 3]) &
    u32(camera.uLightDepthMasks[lightDepthIndex >> 2][lightDepthIndex & 3]);

  for (var n: i32 = 0; n < 32; n++) {
    if (lightMask == 0u) { break; }
    let i = i32(firstTrailingBit(lightMask));
    lightMask &= lightMask - 1u;

    let lightOffset = i * 4;
    let light0 = global.uLightData[lightOffset];
    let light1 = global.uLightData[lightOffset + 1];
    let light2 = global.uLightData[lightOffset + 2];
    let light3 = global.uLightData[lightOffset + 3];
    let light = Light(light0.xyz, light0.w, light1.xyz, light1.w, light2.xyz, light2.w, light3.x, light3.y, light3.z, light3.w);

    var lightDir: vec3<f32>;
    var attenuation: f32 = 1.0;

    if (light.kind == LIGHT_DIRECTIONAL) {
      lightDir = -light.direction;
    } else {
      let toLight = light.position - input.vPosition;
      let distanceSq = dot(toLight, toLight);

      if (light.rangeSq > 0.0) {
        if (distanceSq >= light.rangeSq) { continue; }

        let distRatio = distanceSq / light.rangeSq;
        let windowFalloff = saturate(1.0 - distRatio * distRatio);
        attenuation = windowFalloff * windowFalloff * inverseSqrt(distanceSq * distanceSq + light.radiusPow4);
      } else {
        attenuation = inverseSqrt(distanceSq * distanceSq + light.radiusPow4);
      }

      lightDir = toLight * inverseSqrt(distanceSq);

      if (light.kind == LIGHT_SPOT) {
        let spotCos = dot(-lightDir, light.direction);
        let spotAtten = saturate((spotCos - light.coneCos) / max(light.innerConeCos - light.coneCos, 1e-6));
        attenuation *= spotAtten * spotAtten;
      }
    }

    if (attenuation <= 0.0) { continue; }

    let nDotL = max(dot(normal, lightDir), 0.0);
    if (nDotL <= 0.0) { continue; }

    let shadow = calculateShadow(light.shadowDataIndex, light.cascadeCount, input.vPosition, normal, nDotL);

${s.perLight.gpu??""}
{{fragmentLobePerLight}}
  }

${s.postLighting?.gpu??""}
{{fragmentLobePostLighting}}
}
`,t=`
{
${s.preLighting?.gl??""}
{{lobePreLighting}}

  ivec2 lightTile = clamp(
    ivec2(gl_FragCoord.xy * uLightTileTransform.xy + uLightTileTransform.zw),
    ivec2(0),
    ivec2(15, 8)
  );
  int lightTileIndex = lightTile.y * 16 + lightTile.x;
  int lightDepthIndex = int(clamp(
    dot(uLightDepthPlane, vec4(vPosition, 1.0)), 0.0, 31.0
  ));
  uint lightMask = uint(uLightTiles[lightTileIndex >> 2][lightTileIndex & 3]) &
    uint(uLightDepthMasks[lightDepthIndex >> 2][lightDepthIndex & 3]);

  for (int n = 0; n < 32; n++) {
    if (lightMask == 0u) break;
    uint lowestBit = lightMask & (0u - lightMask);
    int i = int(floatBitsToUint(float(lowestBit)) >> 23u) - 127;
    lightMask &= lightMask - 1u;

    Light light = getLight(i);

    vec3 lightDir;
    float attenuation = 1.0;

    if (light.type == LIGHT_DIRECTIONAL) {
      lightDir = -light.direction;
    } else {
      vec3 toLight = light.position - vPosition;
      float distanceSq = dot(toLight, toLight);

      if (light.rangeSq > 0.0) {
        if (distanceSq >= light.rangeSq) continue;

        float distRatio = distanceSq / light.rangeSq;
        float windowFalloff = clamp(1.0 - distRatio * distRatio, 0.0, 1.0);
        attenuation = windowFalloff * windowFalloff * inversesqrt(distanceSq * distanceSq + light.radiusPow4);
      } else {
        attenuation = inversesqrt(distanceSq * distanceSq + light.radiusPow4);
      }

      lightDir = toLight * inversesqrt(distanceSq);

      if (light.type == LIGHT_SPOT) {
        float spotCos = dot(-lightDir, light.direction);
        float spotAtten = clamp((spotCos - light.coneCos) / max(light.innerConeCos - light.coneCos, 1e-6), 0.0, 1.0);
        attenuation *= spotAtten * spotAtten;
      }
    }

    if (attenuation <= 0.0) continue;

    float nDotL = max(dot(normal, lightDir), 0.0);
    if (nDotL <= 0.0) continue;

    float shadow = calculateShadow(light, vPosition, normal, nDotL);

${s.perLight.gl??""}
{{lobePerLight}}
  }

${s.postLighting?.gl??""}
{{lobePostLighting}}
}
`;return{name:s.name,requires:s.requires,structs:s.structs,bindings:s.bindings,textures:s.textures,gpu:{header:s.header?.gpu,fragment:{lighting:e}},gl:{header:`${d2}
${s.header?.gl??""}`,fragment:{lighting:t}}}}kr();var Rn=ns({name:"pbrLighting",requires:[Fe],preLighting:{gpu:`
  directLight = vec3<f32>(0.0);

  ambient += global.uGlobalLightParams.xyz * albedo * (1.0 - metallic) * INV_PI;

  let nDotV = max(dot(normal, viewDir), 0.0);
  let a = roughness * roughness;
  let a2 = a * a;
  let a2_inv_pi = a2 * INV_PI;
  let oneMinusA = 1.0 - a;
  let visV = nDotV * oneMinusA + a;
  let albedoOverPI = albedo * INV_PI;
`,gl:`
  directLight = vec3(0.0);

  ambient += uGlobalLightParams.xyz * albedo * (1.0 - metallic) * INV_PI;

  float nDotV = max(dot(normal, viewDir), 0.0);
  float a = roughness * roughness;
  float a2 = a * a;
  float a2_inv_pi = a2 * INV_PI;
  float oneMinusA = 1.0 - a;
  float visV = nDotV * oneMinusA + a;
  vec3 albedoOverPI = albedo * INV_PI;
`},perLight:{gpu:`
    let halfVector = normalize(viewDir + lightDir);
    let hDotV = max(dot(halfVector, viewDir), 0.0);

    let nDotH = max(dot(normal, halfVector), 0.0);
    let dDenom = (nDotH * nDotH * (a2 - 1.0) + 1.0);
    let distribution = a2_inv_pi / (dDenom * dDenom);

    let vis = 0.5 / max(nDotL * visV + nDotV * (nDotL * oneMinusA + a), 1e-6);

    let fc5 = exp2((-5.55473 * hDotV - 6.98316) * hDotV);
    let fresnel = fresnelF0 + (vec3<f32>(f90) - fresnelF0) * fc5;

    let specular = distribution * fresnel * vis;
    let diffuseWeight = (vec3<f32>(1.0) - fresnel) * (1.0 - metallic);

    let radiance = light.color * attenuation;
    directLight += (diffuseWeight * albedoOverPI + specular) * radiance * nDotL * shadow;
`,gl:`
    vec3 halfVector = normalize(viewDir + lightDir);
    float hDotV = max(dot(halfVector, viewDir), 0.0);

    float nDotH = max(dot(normal, halfVector), 0.0);
    float dDenom = (nDotH * nDotH * (a2 - 1.0) + 1.0);
    float distribution = a2_inv_pi / (dDenom * dDenom);

    float vis = 0.5 / max(nDotL * visV + nDotV * (nDotL * oneMinusA + a), 1e-6);

    float fc5 = exp2((-5.55473 * hDotV - 6.98316) * hDotV);
    vec3 fresnel = fresnelF0 + (vec3(f90) - fresnelF0) * fc5;

    vec3 specular = distribution * fresnel * vis;
    vec3 diffuseWeight = (vec3(1.0) - fresnel) * (1.0 - metallic);

    vec3 radiance = light.color * attenuation;
    directLight += (diffuseWeight * albedoOverPI + specular) * radiance * nDotL * shadow;
`},postLighting:{gpu:`
  finalColor = (ambient * occlusion) + directLight + emissive;
`,gl:`
  finalColor = (ambient * occlusion) + directLight + emissive;
`}});var Bo={name:"pbrMaterial",textures:["baseColor","metallicRoughness","occlusion","normal"],bindings:{material:{baseColor:"vec4<f32>",alphaCutoff:"f32",pbrParams:"vec4<f32>",transmissionVolume:"vec4<f32>",attenuationColorIrid:"vec4<f32>",normalScale:"f32"}},gpu:{fragment:{material:`
  var viewDir: vec3<f32>;
  var metallic: f32 = 0.0;
  var roughness: f32 = 1.0;
  var fresnelF0: vec3<f32>;
  var f90: f32 = 1.0;
  var emissive: vec3<f32> = vec3<f32>(0.0);
  var occlusion: f32 = 1.0;
  var directLight: vec3<f32> = vec3<f32>(0.0);
  var ambient: vec3<f32> = vec3<f32>(0.0);

  var baseColor = material.baseColor;
  metallic = material.pbrParams.x;
  roughness = material.pbrParams.y;
  occlusion = material.pbrParams.z;

  let ior = material.pbrParams.w;
  let iorRatio = (ior - 1.0) / (ior + 1.0);
  fresnelF0 = vec3<f32>(iorRatio * iorRatio);

  var baseTex = sampleBaseColor(input.vUV);
  let baseTexLinear = baseTex.rgb / max(baseTex.a, 0.001);
  baseTex = vec4<f32>(pow(baseTexLinear, vec3<f32>(2.2)), baseTex.a);
  baseColor *= baseTex;

  let mrTex = sampleMetallicRoughness(input.vUV);
  metallic *= mrTex.b;
  roughness *= mrTex.g;

  occlusion *= sampleOcclusion(input.vUV).r;

  let dNdx = abs(dpdx(normal));
  let dNdy = abs(dpdy(normal));
  let dN = max(dNdx, dNdy);
  let geometricRoughness = max(max(dN.x, dN.y), dN.z);
  roughness = clamp(max(roughness, 0.045) + geometricRoughness, 0.0, 1.0);

  albedo *= baseColor.rgb;
  alpha *= baseColor.a;

  viewDir = normalize(camera.uCameraPosition.xyz - input.vPosition);
  fresnelF0 = mix(fresnelF0, albedo, metallic);

  var specularNormal = normal;
`}},gl:{fragment:{material:`
  vec3 viewDir;
  float metallic = 0.0;
  float roughness = 1.0;
  vec3 fresnelF0;
  float f90 = 1.0;
  vec3 emissive = vec3(0.0);
  float occlusion = 1.0;
  vec3 directLight = vec3(0.0);
  vec3 ambient = vec3(0.0);

  vec4 baseColor = material.baseColor;
  metallic = material.pbrParams.x;
  roughness = material.pbrParams.y;
  occlusion = material.pbrParams.z;

  float ior = material.pbrParams.w;
  float iorRatio = (ior - 1.0) / (ior + 1.0);
  fresnelF0 = vec3(iorRatio * iorRatio);

  vec4 baseTex = sampleBaseColor(vUV);
  vec3 baseTexLinear = baseTex.rgb / max(baseTex.a, 0.001);
  baseTex.rgb = pow(baseTexLinear, vec3(2.2));
  baseColor *= baseTex;

  vec4 mrTex = sampleMetallicRoughness(vUV);
  metallic *= mrTex.b;
  roughness *= mrTex.g;

  occlusion *= sampleOcclusion(vUV).r;

  vec3 dNdx = abs(dFdx(normal));
  vec3 dNdy = abs(dFdy(normal));
  vec3 dN = max(dNdx, dNdy);
  float geometricRoughness = max(max(dN.x, dN.y), dN.z);
  roughness = clamp(max(roughness, 0.045) + geometricRoughness, 0.0, 1.0);

  albedo *= baseColor.rgb;
  alpha *= baseColor.a;

  viewDir = normalize(uCameraPosition.xyz - vPosition);
  fresnelF0 = mix(fresnelF0, albedo, metallic);

  vec3 specularNormal = normal;
`}}};kr();var Fl={name:"sheen",requires:[Fe],textures:["sheen"],bindings:{material:{sheenParams:"vec4<f32>"}},gpu:{header:`
fn charlieD(charlieScale: f32, invAlphaHalf: f32, NdotH: f32) -> f32 {
  let cos2h = NdotH * NdotH;
  let sin2h = max(1.0 - cos2h, 0.0078125);
  return charlieScale * pow(sin2h, invAlphaHalf);
}

fn ashikhminV(NdotL: f32, NdotV: f32) -> f32 {
  return 1.0 / (4.0 * (NdotL + NdotV - NdotL * NdotV) + 1e-5);
}

fn sheenE(NdotV: f32, sheenRoughness: f32) -> f32 {
  let r = sheenRoughness;
  let a = mix(21.5473, 25.3245, r);
  let b = mix(3.82987, 3.32435, r);
  let c = mix(0.19823, 0.16801, r);
  let d = mix(-1.97760, -1.27393, r);
  let e = mix(-4.32054, -4.85967, r);
  return a / (1.0 + b * pow(NdotV, c)) + d * NdotV + e;
}
`,fragment:{lobePreLighting:`
  let sheenTex = sampleSheen(input.vUV);
  let sheenTexStraight = sheenTex.rgb / max(sheenTex.a, 0.001);
  let sheenTexColor = pow(sheenTexStraight, vec3<f32>(2.2));
  let sheenColor = material.sheenParams.rgb * sheenTexColor;

  let sheenRoughnessIBL = clamp(material.sheenParams.a * sheenTex.a, 0.0, 1.0);
  let sheenRoughness = max(sheenRoughnessIBL, 0.07);
  let sheenAlpha = sheenRoughness * sheenRoughness;
  let sheenInvAlpha = 1.0 / sheenAlpha;
  let sheenInvAlphaHalf = sheenInvAlpha * 0.5;
  let sheenCharlieScale = (2.0 + sheenInvAlpha) * INV_PI * 0.5;
  let sheenMax = max(sheenColor.r, max(sheenColor.g, sheenColor.b));

  var sheenLight = vec3<f32>(0.0);
`,lobePerLight:`
    {
      let shD = charlieD(sheenCharlieScale, sheenInvAlphaHalf, nDotH);
      let shV = ashikhminV(nDotL, nDotV);
      sheenLight += sheenColor * shD * shV * nDotL * light.color * attenuation * shadow;
    }
`,lobePostLighting:`
  let shR = reflect(-viewDir, normal);
  let shPref = sampleEnvironment(shR, sheenRoughnessIBL);
  let shE = clamp(sheenE(nDotV, sheenRoughnessIBL), 0.0, 1.0);
  let sheenIBL = sheenColor * shPref * shE;
  let sheenAlbedoScale = 1.0 - sheenMax * shE;
  finalColor = finalColor * sheenAlbedoScale + sheenLight + sheenIBL;
`}},gl:{fragment:{header:`
float charlieD(float charlieScale, float invAlphaHalf, float NdotH) {
  float cos2h = NdotH * NdotH;
  float sin2h = max(1.0 - cos2h, 0.0078125);
  return charlieScale * pow(sin2h, invAlphaHalf);
}

float ashikhminV(float NdotL, float NdotV) {
  return 1.0 / (4.0 * (NdotL + NdotV - NdotL * NdotV) + 1e-5);
}

float sheenE(float NdotV, float sheenRoughness) {
  float r = sheenRoughness;
  float a = mix(21.5473, 25.3245, r);
  float b = mix(3.82987, 3.32435, r);
  float c = mix(0.19823, 0.16801, r);
  float d = mix(-1.97760, -1.27393, r);
  float e = mix(-4.32054, -4.85967, r);
  return a / (1.0 + b * pow(NdotV, c)) + d * NdotV + e;
}
`,lobePreLighting:`
  vec4 sheenTex = sampleSheen(vUV);
  vec3 sheenTexStraight = sheenTex.rgb / max(sheenTex.a, 0.001);
  vec3 sheenTexColor = pow(sheenTexStraight, vec3(2.2));
  vec3 sheenColor = material.sheenParams.rgb * sheenTexColor;

  float sheenRoughnessIBL = clamp(material.sheenParams.a * sheenTex.a, 0.0, 1.0);
  float sheenRoughness = max(sheenRoughnessIBL, 0.07);
  float sheenAlpha = sheenRoughness * sheenRoughness;
  float sheenInvAlpha = 1.0 / sheenAlpha;
  float sheenInvAlphaHalf = sheenInvAlpha * 0.5;
  float sheenCharlieScale = (2.0 + sheenInvAlpha) * INV_PI * 0.5;
  float sheenMax = max(sheenColor.r, max(sheenColor.g, sheenColor.b));

  vec3 sheenLight = vec3(0.0);
`,lobePerLight:`
    {
      float shD = charlieD(sheenCharlieScale, sheenInvAlphaHalf, nDotH);
      float shV = ashikhminV(nDotL, nDotV);
      sheenLight += sheenColor * shD * shV * nDotL * light.color * attenuation * shadow;
    }
`,lobePostLighting:`
  vec3 shR = reflect(-viewDir, normal);
  vec3 shPref = sampleEnvironment(shR, sheenRoughnessIBL);
  float shE = clamp(sheenE(nDotV, sheenRoughnessIBL), 0.0, 1.0);
  vec3 sheenIBL = sheenColor * shPref * shE;
  float sheenAlbedoScale = 1.0 - sheenMax * shE;
  finalColor = finalColor * sheenAlbedoScale + sheenLight + sheenIBL;
`}}};var El={name:"specular",textures:["specular"],bindings:{material:{specularParams:"vec4<f32>"}},gpu:{fragment:{material:`
  {
    let specTex = sampleSpecular(input.vUV);
    let specTexStraight = specTex.rgb / max(specTex.a, 0.001);
    let specTexColor = pow(specTexStraight, vec3<f32>(2.2));
    let specColor = material.specularParams.rgb * specTexColor;
    let specFactor = material.specularParams.w * specTex.a;

    let ior = material.pbrParams.w;
    let iorRatio = (ior - 1.0) / (ior + 1.0);
    let iorF0 = vec3<f32>(iorRatio * iorRatio);
    let dielectricF0 = min(iorF0 * specColor, vec3<f32>(1.0)) * specFactor;

    fresnelF0 = mix(dielectricF0, albedo, metallic);
    f90 = mix(specFactor, 1.0, metallic);
  }
`}},gl:{fragment:{material:`
  {
    vec4 specTex = sampleSpecular(vUV);
    vec3 specTexStraight = specTex.rgb / max(specTex.a, 0.001);
    vec3 specTexColor = pow(specTexStraight, vec3(2.2));
    vec3 specColor = material.specularParams.rgb * specTexColor;
    float specFactor = material.specularParams.w * specTex.a;

    float ior = material.pbrParams.w;
    float iorRatio = (ior - 1.0) / (ior + 1.0);
    vec3 iorF0 = vec3(iorRatio * iorRatio);
    vec3 dielectricF0 = min(iorF0 * specColor, vec3(1.0)) * specFactor;

    fresnelF0 = mix(dielectricF0, albedo, metallic);
    f90 = mix(specFactor, 1.0, metallic);
  }
`}}};var Ll={name:"screenSpaceFuncs",gpu:{header:`
fn screenUVFromWorld(worldPos: vec3<f32>) -> vec2<f32> {
  let clip = camera.uViewProjectionMatrix * vec4<f32>(worldPos, 1.0);
  let ndc = clip.xy / clip.w;
  let uv = vec2<f32>(ndc.x * 0.5 + 0.5, 1.0 - (ndc.y * 0.5 + 0.5)) * camera.uViewportUVScale;
  return clamp(uv, vec2<f32>(0.0), camera.uViewportUVScale);
}

fn sampleScreenCopy(tex: texture_2d<f32>, samp: sampler, worldPos: vec3<f32>, lod: f32) -> vec4<f32> {
  let texDims = vec2<f32>(textureDimensions(tex));
  let inset = min(exp2(lod) * 0.5 / texDims, camera.uViewportUVScale * 0.5);
  let uv = clamp(screenUVFromWorld(worldPos), inset, camera.uViewportUVScale - inset);
  return textureSampleLevel(tex, samp, uv, lod);
}
`},gl:{header:`
vec2 screenUVFromWorld(vec3 worldPos) {
  vec4 clip = uViewProjectionMatrix * vec4(worldPos, 1.0);
  vec2 uv = (clip.xy / clip.w * 0.5 + 0.5) * uViewportUVScale;
  return clamp(uv, vec2(0.0), uViewportUVScale);
}

vec4 sampleScreenCopy(sampler2D tex, vec3 worldPos, float lod) {
  vec2 texDims = vec2(textureSize(tex, 0));
  vec2 inset = min(exp2(lod) * 0.5 / texDims, uViewportUVScale * 0.5);
  vec2 uv = clamp(screenUVFromWorld(worldPos), inset, uViewportUVScale - inset);
  return textureLod(tex, uv, lod);
}
`}};var zl={name:"transmission",requires:[Ll],textures:["transmission","thickness"],interStage:{vModelScale:"vec3<f32>"},bindings:{material:{pbrParams:"vec4<f32>",transmissionVolume:"vec4<f32>",attenuationColorIrid:"vec4<f32>"}},gpu:{vertex:{end:`
  output.vModelScale = vec3<f32>(
    length(modelMatrix[0].xyz),
    length(modelMatrix[1].xyz),
    length(modelMatrix[2].xyz)
  );
`},fragment:{material:`
  {
    let transmissionFactor = material.transmissionVolume.x;
    let thicknessFactor = material.transmissionVolume.y;
    let ior = material.pbrParams.w;

    let txFactor = transmissionFactor * sampleTransmission(input.vUV).r;
    let thickness = thicknessFactor * sampleThickness(input.vUV).g;

    let colorTexDims = vec2<f32>(textureDimensions(uOpaqueColorTexture));

    let refractedDir = refract(-viewDir, normal, 1.0 / ior);
    let transmissionRay = normalize(refractedDir) * thickness * input.vModelScale;
    let exitPoint = input.vPosition + transmissionRay;

    let txRoughness = roughness * clamp(ior * 2.0 - 2.0, 0.0, 1.0);
    let txLod = log2(colorTexDims.x) * txRoughness;

    var transmittedColor = sampleScreenCopy(uOpaqueColorTexture, uBrdfLutSampler, exitPoint, txLod).rgb;

    transmittedColor = decodeToLinear(transmittedColor);

    let attenuationDistance = material.transmissionVolume.z;
    if (thickness > 0.0 && attenuationDistance < 1e9) {
      let attenuationColor = material.attenuationColorIrid.rgb;
      let attCoeff = -log(max(attenuationColor, vec3(1e-6))) / attenuationDistance;
      transmittedColor *= exp(-attCoeff * length(transmissionRay));
    }

    let txIorRatio = (ior - 1.0) / (ior + 1.0);
    let txF0 = txIorRatio * txIorRatio;
    let txNdotV = max(dot(normal, viewDir), 0.0);
    let txFc5 = exp2((-5.55473 * txNdotV - 6.98316) * txNdotV);
    let txF = f90 * (txF0 + (1.0 - txF0) * txFc5);
    let effectiveTx = txFactor * (1.0 - txF);

    emissive += transmittedColor * albedo * effectiveTx;
    albedo *= (1.0 - txFactor);
  }
`}},gl:{vertex:{end:`
  vModelScale = vec3(
    length(modelMatrix[0].xyz),
    length(modelMatrix[1].xyz),
    length(modelMatrix[2].xyz)
  );
`},fragment:{material:`
  {
    float transmissionFactor = material.transmissionVolume.x;
    float thicknessFactor = material.transmissionVolume.y;
    float ior = material.pbrParams.w;

    float txFactor = transmissionFactor * sampleTransmission(vUV).r;
    float thickness = thicknessFactor * sampleThickness(vUV).g;

    vec2 colorTexDims = vec2(textureSize(uOpaqueColorTexture, 0));

    vec3 refractedDir = refract(-viewDir, normal, 1.0 / ior);
    vec3 transmissionRay = normalize(refractedDir) * thickness * vModelScale;
    vec3 exitPoint = vPosition + transmissionRay;

    float txRoughness = roughness * clamp(ior * 2.0 - 2.0, 0.0, 1.0);
    float txLod = log2(colorTexDims.x) * txRoughness;

    vec3 transmittedColor = sampleScreenCopy(uOpaqueColorTexture, exitPoint, txLod).rgb;

    transmittedColor = decodeToLinear(transmittedColor);

    float attenuationDistance = material.transmissionVolume.z;
    if (thickness > 0.0 && attenuationDistance < 1e9) {
      vec3 attenuationColor = material.attenuationColorIrid.rgb;
      vec3 attCoeff = -log(max(attenuationColor, vec3(1e-6))) / attenuationDistance;
      transmittedColor *= exp(-attCoeff * length(transmissionRay));
    }

    float txIorRatio = (ior - 1.0) / (ior + 1.0);
    float txF0 = txIorRatio * txIorRatio;
    float txNdotV = max(dot(normal, viewDir), 0.0);
    float txFc5 = exp2((-5.55473 * txNdotV - 6.98316) * txNdotV);
    float txF = f90 * (txF0 + (1.0 - txF0) * txFc5);
    float effectiveTx = txFactor * (1.0 - txF);

    emissive += transmittedColor * albedo * effectiveTx;
    albedo *= (1.0 - txFactor);
  }
`}}};Yt();le();ke();Ce();In();var q_=A(R(),1);var h2=Ot({factor:{kind:"lane",field:"specularParams",lane:3},color:{kind:"colour",field:"specularParams"},texture:{kind:"texture",slot:"specular"}}),p2=Ot({factor:{kind:"lane",field:"transmissionVolume",lane:3},ior:{kind:"lane",field:"attenuationColorIrid",lane:3},thicknessMinimum:{kind:"scalar",field:"iridescenceThicknessMinimum"},thicknessMaximum:{kind:"scalar",field:"iridescenceThickness"},texture:{kind:"texture",slot:"iridescence"}}),f2=Ot({factor:{kind:"lane",field:"transmissionVolume",lane:0},thickness:{kind:"lane",field:"transmissionVolume",lane:1},attenuationDistance:{kind:"lane",field:"transmissionVolume",lane:2},attenuationColor:{kind:"colour",field:"attenuationColorIrid"},texture:{kind:"texture",slot:"transmission"},thicknessTexture:{kind:"texture",slot:"thickness"}}),m2=Ot({factor:{kind:"lane",field:"clearcoatParams",lane:0},roughness:{kind:"lane",field:"clearcoatParams",lane:1},normalScale:{kind:"lane",field:"clearcoatParams",lane:2},texture:{kind:"texture",slot:"clearcoat"},roughnessTexture:{kind:"texture",slot:"clearcoatRoughness"},normalTexture:{kind:"texture",slot:"clearcoatNormal",readonly:!0}}),g2=Ot({color:{kind:"colour",field:"sheenParams"},roughness:{kind:"lane",field:"sheenParams",lane:3},texture:{kind:"texture",slot:"sheen"}}),b2=Ot({strength:{kind:"lane",field:"anisotropyParams",lane:0},rotation:{kind:"lane",field:"anisotropyParams",lane:1},texture:{kind:"texture",slot:"anisotropy",readonly:!0}}),An=class extends Le{constructor(e={}){let{emissive:t,specular:r,iridescence:i,transmission:o,clearcoat:a,sheen:n,anisotropy:c}=e;super({...e,alphaMode:e.alphaMode??"opaque",doubleSided:e.doubleSided??!1});l(this,"emissive");l(this,"specular");l(this,"iridescence");l(this,"transmission");l(this,"clearcoat");l(this,"sheen");l(this,"anisotropy");l(this,"_featureBits",[]);l(this,"_descriptorByEnvKey",Object.create(null));o&&(this._passBit=this._passBit&~q.MATERIAL_PASS_MASK|q.TRANSMISSION);let u={baseColor:e.baseColorTexture,metallicRoughness:e.metallicRoughnessTexture,occlusion:e.occlusionTexture,normal:e.normalTexture??Ft,...e.textures};t&&(u.emissive=t.texture,this._featureBits.push(So)),r&&(u.specular=r.colorTexture??r.texture,this._featureBits.push(El)),i&&(u.iridescence=i.texture??i.thicknessTexture,this._featureBits.push(kl)),o&&(u.transmission=o.texture,u.thickness=o.thicknessTexture,this._featureBits.push(zl)),a&&(u.clearcoat=a.texture,u.clearcoatRoughness=a.roughnessTexture,a.normalTexture?(u.clearcoatNormal=a.normalTexture,this._featureBits.push(Il)):this._featureBits.push(Ml)),n&&(u.sheen=n.texture??n.roughnessTexture,this._featureBits.push(Fl)),c&&(c.texture?(u.anisotropy=c.texture,this._featureBits.push(Mn)):this._featureBits.push(Pn)),this._deriveLayoutFromBits([Bo,Je,...this._featureBits,...this.extraBits],u);let d=this.data;d.pbrParams[0]=e.metallic??0,d.pbrParams[1]=e.roughness??1,d.pbrParams[2]=e.occlusionStrength??1,d.pbrParams[3]=e.ior??1.5,d.normalScale=e.normalScale??1,d.transmissionVolume[2]=1e10;let h=d.attenuationColorIrid;if(Se(h,0,q_.Color.shared.setValue(16777215)),h[3]=1.3,t){let p=this.emissive=new Co(this);p.color=t.color??16777215,p.strength=t.strength??1}if(r){let p=this.specular=new h2(this);p.color=r.color??16777215,p.factor=r.factor??1}if(i){let p=this.iridescence=new p2(this);p.factor=i.factor??1,p.ior=i.ior??1.3,p.thicknessMaximum=i.thicknessMaximum??400,p.thicknessMinimum=i.thicknessMinimum??0}if(o){let p=this.transmission=new f2(this);p.factor=o.factor??1,p.thickness=o.thickness??0,p.attenuationDistance=o.attenuationDistance??1e10,p.attenuationColor=o.attenuationColor??16777215}if(a){let p=this.clearcoat=new m2(this);p.factor=a.factor??1,p.roughness=a.roughness??0,p.normalScale=a.normalScale??1}if(n){let p=this.sheen=new g2(this);p.color=n.color??16777215,p.roughness=n.roughness??0}if(c){let p=this.anisotropy=new b2(this);p.strength=c.strength??1,p.rotation=c.rotation??0}}getPrimaryDescriptor(e){this._variantDirty&&(this._descriptorByEnvKey=Object.create(null),this._variantDirty=!1);let t=e._envBit,r=t.name,i=this._descriptorByEnvKey[r];if(i)return i;let o=[Bo,t],a=[Bo,t];return e.environment!==null&&(o.push(kn),a.push(kn)),o.push(Rn),a.push(Rn),o.push(Je),a.push(Je),o.push(...this._featureBits),a.push(...this._featureBits),o.push(...this.extraBits),a.push(...this.extraBits),this._alphaMode==="mask"&&(o.push(Xe),a.push(Xe)),i=new De({}),i.update({bitsGpu:o,bitsGl:a}),this._descriptorByEnvKey[r]=i,i}_toOptions(){let{emissive:e,specular:t,iridescence:r,transmission:i,clearcoat:o,sheen:a,anisotropy:n,textures:c}=this;return{...super._toOptions(),metallic:this.metallic,roughness:this.roughness,occlusionStrength:this.occlusionStrength,ior:this.ior,normalScale:this.normalScale,normalTexture:c.normal,metallicRoughnessTexture:c.metallicRoughness,occlusionTexture:c.occlusion,emissive:e&&yt(e),specular:t&&yt(t),iridescence:r&&yt(r),transmission:i&&yt(i),clearcoat:o&&yt(o),sheen:a&&yt(a),anisotropy:n&&yt(n)}}get metallic(){return this.data.pbrParams[0]}set metallic(e){this.data.pbrParams[0]!==Math.fround(e)&&(this.data.pbrParams[0]=e,this.update())}get roughness(){return this.data.pbrParams[1]}set roughness(e){this.data.pbrParams[1]!==Math.fround(e)&&(this.data.pbrParams[1]=e,this.update())}get occlusionStrength(){return this.data.pbrParams[2]}set occlusionStrength(e){this.data.pbrParams[2]!==Math.fround(e)&&(this.data.pbrParams[2]=e,this.update())}get ior(){return this.data.pbrParams[3]}set ior(e){this.data.pbrParams[3]!==Math.fround(e)&&(this.data.pbrParams[3]=e,this.update())}get normalScale(){return this.data.normalScale}set normalScale(e){this.data.normalScale=e}destroy(e){if(this.destroyed)return;super.destroy(e),this._descriptorByEnvKey=null,this._featureBits=null;let t=this;t.emissive=void 0,t.specular=void 0,t.iridescence=void 0,t.transmission=void 0,t.clearcoat=void 0,t.sheen=void 0,t.anisotropy=void 0}};Ce();var Rr=A(R(),1);function _2(s){let e=s.pbrMetallicRoughness,t=s.extensions,r=[e?.baseColorTexture,e?.metallicRoughnessTexture,s.normalTexture,s.occlusionTexture,s.emissiveTexture,t?.KHR_materials_transmission?.transmissionTexture,t?.KHR_materials_volume?.thicknessTexture,t?.KHR_materials_clearcoat?.clearcoatTexture,t?.KHR_materials_clearcoat?.clearcoatRoughnessTexture,t?.KHR_materials_clearcoat?.clearcoatNormalTexture,t?.KHR_materials_sheen?.sheenColorTexture,t?.KHR_materials_sheen?.sheenRoughnessTexture,t?.KHR_materials_specular?.specularTexture,t?.KHR_materials_specular?.specularColorTexture,t?.KHR_materials_iridescence?.iridescenceTexture,t?.KHR_materials_iridescence?.iridescenceThicknessTexture,t?.KHR_materials_anisotropy?.anisotropyTexture];for(let i of r){let o=i?.extensions?.KHR_texture_transform;if(o)return o}}var Gl=new Set;function Ve(s,e,t){if(!e)return;let r=e.texCoord??0;if(r!==0){let o=`binding:${s}:${r}`;Gl.has(o)||(Gl.add(o),(0,Rr.warn)(`[@pixi/3d] ${s} on material "${t}" uses texCoord=${r}; multi-UV-set support is not yet implemented and the texture will sample from UV0 (may apply to other materials in this asset).`))}let i=e.extensions?.KHR_texture_transform?.texCoord;if(i!==void 0&&i!==r){let o=`transform:${s}:${i}`;Gl.has(o)||(Gl.add(o),(0,Rr.warn)(`[@pixi/3d] KHR_texture_transform on ${s} (material "${t}") overrides texCoord (binding=${r}, transform=${i}); per-binding texCoord overrides are not supported and the binding's texCoord will be used instead.`))}}function x2(s){let e=s.name??"<unnamed>",t=s.pbrMetallicRoughness;Ve("baseColorTexture",t?.baseColorTexture,e),Ve("metallicRoughnessTexture",t?.metallicRoughnessTexture,e),Ve("normalTexture",s.normalTexture,e),Ve("occlusionTexture",s.occlusionTexture,e),Ve("emissiveTexture",s.emissiveTexture,e),Ve("transmissionTexture",s.extensions?.KHR_materials_transmission?.transmissionTexture,e),Ve("thicknessTexture",s.extensions?.KHR_materials_volume?.thicknessTexture,e),Ve("clearcoatTexture",s.extensions?.KHR_materials_clearcoat?.clearcoatTexture,e),Ve("clearcoatRoughnessTexture",s.extensions?.KHR_materials_clearcoat?.clearcoatRoughnessTexture,e),Ve("clearcoatNormalTexture",s.extensions?.KHR_materials_clearcoat?.clearcoatNormalTexture,e),Ve("sheenColorTexture",s.extensions?.KHR_materials_sheen?.sheenColorTexture,e),Ve("sheenRoughnessTexture",s.extensions?.KHR_materials_sheen?.sheenRoughnessTexture,e),Ve("specularTexture",s.extensions?.KHR_materials_specular?.specularTexture,e),Ve("specularColorTexture",s.extensions?.KHR_materials_specular?.specularColorTexture,e),Ve("anisotropyTexture",s.extensions?.KHR_materials_anisotropy?.anisotropyTexture,e)}function y2(s){let e=s.name??"<unnamed>";Ve("baseColorTexture",s.pbrMetallicRoughness?.baseColorTexture,e)}function H_(s){let[e,t]=s.offset??[0,0],[r,i]=s.scale??[1,1],o=s.rotation??0,a=Math.cos(o),n=Math.sin(o);return new Rr.Matrix(r*a,r*n,-i*n,i*a,e,t)}function W_(s){return s.alphaMode==="BLEND"?"blend":s.alphaMode==="MASK"?"mask":"opaque"}function nr(s){return[zt(s[0]),zt(s[1]),zt(s[2])]}function v2(s,e){y2(s);let t={alphaMode:W_(s),alphaCutoff:s.alphaCutoff,doubleSided:s.doubleSided??!1,vertexColors:!0},r=s.pbrMetallicRoughness;r?.baseColorFactor!==void 0&&(t.baseColor=nr(r.baseColorFactor),t.alpha=r.baseColorFactor[3]),r?.baseColorTexture!==void 0&&(t.baseColorTexture=e.textures[r.baseColorTexture.index]);let i=r?.baseColorTexture?.extensions?.KHR_texture_transform;return i&&(t.uvTransform=H_(i)),new vo(t)}function w2(s,e){x2(s);let t={alphaMode:W_(s),alphaCutoff:s.alphaCutoff,doubleSided:s.doubleSided??!1,metallic:1,roughness:1,vertexColors:!0};if(s.normalTexture!==void 0&&(t.normalTexture=e.textures[s.normalTexture.index],s.normalTexture.scale!==void 0&&(t.normalScale=s.normalTexture.scale)),s.emissiveFactor||s.emissiveTexture){let h={color:nr(s.emissiveFactor??[0,0,0]),strength:s.extensions?.KHR_materials_emissive_strength?.emissiveStrength??1};s.emissiveTexture&&(h.texture=e.textures[s.emissiveTexture.index]),t.emissive=h}if(s.occlusionTexture&&(t.occlusionTexture=e.textures[s.occlusionTexture.index],s.occlusionTexture.strength!==void 0&&(t.occlusionStrength=s.occlusionTexture.strength)),s.pbrMetallicRoughness){let h=s.pbrMetallicRoughness;h.baseColorFactor!==void 0&&(t.baseColor=nr(h.baseColorFactor),t.alpha=h.baseColorFactor[3]),h.metallicFactor!==void 0&&(t.metallic=h.metallicFactor),h.roughnessFactor!==void 0&&(t.roughness=h.roughnessFactor),h.baseColorTexture!==void 0&&(t.baseColorTexture=e.textures[h.baseColorTexture.index]),h.metallicRoughnessTexture!==void 0&&(t.metallicRoughnessTexture=e.textures[h.metallicRoughnessTexture.index])}let r=_2(s);r&&(t.uvTransform=H_(r));let i=s.extensions?.KHR_materials_transmission;if(i){let h={factor:i.transmissionFactor??0};i.transmissionTexture&&(h.texture=e.textures[i.transmissionTexture.index]);let p=s.extensions?.KHR_materials_volume;p&&(h.thickness=p.thicknessFactor??0,h.attenuationDistance=p.attenuationDistance??1/0,h.attenuationColor=nr(p.attenuationColor??[1,1,1]),p.thicknessTexture&&(h.thicknessTexture=e.textures[p.thicknessTexture.index])),t.transmission=h,((h.factor??0)>0||h.texture!==void 0)&&t.alphaMode!=="opaque"&&((0,Rr.warn)(`[@pixi/3d] Material "${s.name??"<unnamed>"}" combines KHR_materials_transmission with alphaMode="${s.alphaMode??"OPAQUE"}"; the glTF spec leaves this undefined. Coercing alphaMode to OPAQUE so the transmission pass handles transparency.`),t.alphaMode="opaque")}let o=s.extensions?.KHR_materials_ior;o&&(t.ior=o.ior??1.5);let a=s.extensions?.KHR_materials_iridescence;if(a){let h={factor:a.iridescenceFactor??0,ior:a.iridescenceIor??1.3,thicknessMinimum:a.iridescenceThicknessMinimum??100,thicknessMaximum:a.iridescenceThicknessMaximum??400},p=a.iridescenceTexture?.index,f=a.iridescenceThicknessTexture?.index;p!==void 0&&(h.texture=e.textures[p]),f!==void 0&&(h.thicknessTexture=e.textures[f]),t.iridescence=h,p!==void 0&&f!==void 0&&p!==f&&(0,Rr.warn)(`[@pixi/3d] KHR_materials_iridescence on material "${s.name??"<unnamed>"}" references two different textures for iridescenceTexture (R=factor) and iridescenceThicknessTexture (G=thickness); PixiJS 3D packs both into one slot (R+G). The factor texture will be used and iridescence thickness will be sampled from its G channel. Repack into a single image with factor in R and thickness in G for the intended look.`)}let n=s.extensions?.KHR_materials_clearcoat;if(n){let h={factor:n.clearcoatFactor??0,roughness:n.clearcoatRoughnessFactor??0};n.clearcoatTexture&&(h.texture=e.textures[n.clearcoatTexture.index]),n.clearcoatRoughnessTexture&&(h.roughnessTexture=e.textures[n.clearcoatRoughnessTexture.index]),n.clearcoatNormalTexture&&(h.normalTexture=e.textures[n.clearcoatNormalTexture.index],n.clearcoatNormalTexture.scale!==void 0&&(h.normalScale=n.clearcoatNormalTexture.scale)),t.clearcoat=h}let c=s.extensions?.KHR_materials_sheen;if(c){let h={color:nr(c.sheenColorFactor??[0,0,0]),roughness:c.sheenRoughnessFactor??0},p=c.sheenColorTexture?.index,f=c.sheenRoughnessTexture?.index;p!==void 0&&(h.texture=e.textures[p]),f!==void 0&&(h.roughnessTexture=e.textures[f]),t.sheen=h,p!==void 0&&f!==void 0&&p!==f&&(0,Rr.warn)(`[@pixi/3d] KHR_materials_sheen on material "${s.name??"<unnamed>"}" references two different textures for sheenColor and sheenRoughness; PixiJS 3D packs both into one slot (RGB+A). The colour texture will be used and sheen roughness will be sampled from its alpha channel (usually 1.0 on an sRGB colour texture, effectively giving factor-only roughness). Repack into a single RGBA image with roughness in alpha for the intended look.`)}let u=s.extensions?.KHR_materials_specular;if(u){let h={factor:u.specularFactor??1,color:nr(u.specularColorFactor??[1,1,1])},p=u.specularColorTexture?.index,f=u.specularTexture?.index;p!==void 0&&(h.colorTexture=e.textures[p]),f!==void 0&&(h.texture=e.textures[f]),t.specular=h,p!==void 0&&f!==void 0&&p!==f&&(0,Rr.warn)(`[@pixi/3d] KHR_materials_specular on material "${s.name??"<unnamed>"}" references two different textures for specularColor (RGB) and specular (A); PixiJS 3D packs both into one slot (RGB+A). The colour texture will be used and specular factor will be sampled from its alpha channel (usually 1.0 on an sRGB colour texture, effectively giving factor-only strength). Repack into a single RGBA image with factor in alpha for the intended look.`)}let d=s.extensions?.KHR_materials_anisotropy;if(d){let h={strength:d.anisotropyStrength??0,rotation:d.anisotropyRotation??0},p=d.anisotropyTexture?.index;p!==void 0&&(h.texture=e.textures[p]),t.anisotropy=h}return new An(t)}function fm(s,e){return s.extensions?.KHR_materials_unlit?v2(s,e):w2(s,e)}function Ol(s,e){let t=s.materials??[];t.forEach((r,i)=>{let o=fm(r,e);o.label=r.name,e.materials[i]=o,r.name&&(e.material[r.name]=o)}),s.meshes?.some(r=>r.primitives.some(i=>i.material===void 0))&&(e.materials[t.length]=new An({metallic:1,roughness:1}))}var K_=A(R(),1),S2={directional:0,point:1,spot:2};function Vl(s,e){s.extensions?.KHR_lights_punctual?.lights&&(e.lights=s.extensions.KHR_lights_punctual.lights.map(t=>{let r=t.spot?.outerConeAngle??Math.PI/4,i=t.spot?.innerConeAngle??0;return{name:t.name,color:nr(t.color??[1,1,1]),intensity:t.intensity,type:S2[t.type],range:t.range??0,coneAngle:r*K_.RAD_TO_DEG,penumbra:r>0?Math.max(0,Math.min(1,1-i/r)):0}}))}fe();Ne();yn();or();var Vt=A(R(),1),Nl=5126,C2={0:"point-list",1:"line-list",2:"line-strip",3:"line-strip",4:"triangle-list",5:"triangle-strip",6:"triangle-list"};async function T2(s,e,t){let r={},i=t.extensions?.KHR_draco_mesh_compression;if(i)Object.assign(r,await Sl(s,e,t,i));else{if(t.indices!==void 0){let n=Gt(s,e,t.indices);r.indices=n instanceof Uint8Array?new Uint16Array(n):n}for(let n in t.attributes){let c=fo[n];if(c){let u=t.attributes[n],d=Gt(s,e,u),h=s.accessors?.[u];if((c==="colors"||c==="colors1")&&h){r[c]=mo(d,h.type==="VEC3"?3:4);continue}r[c]=d}else ue(`pixijs-3d-custom-attribute-${n}`,`[@pixi/3d] custom attribute ${n} skipped`)}if(t.targets){let n=D2(s,e,t.targets);n&&(r.morphTargets=n)}}let o=t.attributes.TEXCOORD_0;o!==void 0&&s.accessors&&(r.uvs=Y_(r.uvs,s.accessors[o]));let a=t.attributes.POSITION;if(a!==void 0&&s.accessors){let n=s.accessors[a];r.positions=Y_(r.positions,n);let{min:c,max:u}=n;if(c&&u){let d=n.normalized?yo[n.componentType]:1;r.bounds3D=new oe(new z(c[0]*d,c[1]*d,c[2]*d),new z(u[0]*d,u[1]*d,u[2]*d))}else if(n.componentType!==Nl)throw new Error(`[@pixi/3d] POSITION accessor ${a} stores integers but has no min and max, which glTF requires and the bounds come from.`)}return r.topology=C2[t.mode??4],new Q(r)}function Y_(s,e){return e.componentType===Nl||!ArrayBuffer.isView(s)?s:{buffer:new Vt.Buffer({data:e.type==="VEC3"?_n(s):s,usage:Vt.BufferUsage.VERTEX|Vt.BufferUsage.COPY_DST}),format:Tl(e)}}function D2(s,e,t){let r=[],i=0;for(let o=0;o<t.length;o++){let a=t[o].POSITION;if(a===void 0){(0,Vt.warn)(`[@pixi/3d] morph target ${o} has no POSITION deltas; rendering base pose.`);return}let n=s.accessors?.[a];if(n&&n.componentType!==Nl){(0,Vt.warn)(`[@pixi/3d] morph target ${o} uses non-float POSITION deltas, which are not supported; rendering base pose.`);return}let c={positions:Gt(s,e,a,!0)},u=t[o].NORMAL;if(u!==void 0){let d=s.accessors?.[u];d&&d.componentType!==Nl?(0,Vt.warn)(`[@pixi/3d] morph target ${o} has non-float NORMAL deltas; morphing positions only.`):(c.normals=Gt(s,e,u,!0),i++)}r.push(c)}if(i>0&&i<r.length){(0,Vt.warn)("[@pixi/3d] morph targets mix NORMAL deltas; morphing positions only.");for(let o of r)o.normals=void 0}return r.length>0?r:void 0}async function Ul(s,e,t){s.meshes&&await Promise.all(s.meshes.map(async(r,i)=>{let o=await Promise.all(r.primitives.map(n=>T2(s,e,n))),a=o[0]?.morphTargetCount??0;for(let n=1;n<o.length;n++)o[n].morphTargetCount!==a&&(0,Vt.warn)(`[@pixi/3d] mesh ${i} primitive ${n} has ${o[n].morphTargetCount} morph targets, expected ${a} (all primitives of a mesh must match).`);t.geometries[i]=o,r.name&&o.length>0&&(t.geometry[r.name]=o[0])}))}function $l(s,e){s.nodes&&(e.nodes=s.nodes.map((t,r)=>{let i=t.children??[],o={label:t.name||`node_${r}`,children:i};if(t.matrix&&t.matrix.length===16?(o.position=new Float32Array(3),o.rotation=new Float32Array(4),o.scale=new Float32Array(3),B2(t.matrix,o.position,o.rotation,o.scale)):(t.translation&&(o.position=new Float32Array(t.translation)),t.scale&&(o.scale=new Float32Array(t.scale)),t.rotation&&(o.rotation=new Float32Array(t.rotation))),t.camera!==void 0&&(o.camera=t.camera),t.mesh!==void 0){o.geometry=t.mesh;let a=s.meshes?.[t.mesh];if(a){let n=s.materials?.length??0;o.materials=a.primitives.map(u=>u.material??n);let c=t.weights??a.weights;c&&(o.weights=c)}}return t.extensions&&(t.extensions.KHR_lights_punctual&&(o.light=t.extensions.KHR_lights_punctual.light),t.extensions.KHR_node_visibility?.visible===!1&&(o.visible=!1)),t.skin!==void 0&&(o.skin=t.skin),o}))}function B2(s,e,t,r){let i=s,o=Math.sqrt(i[0]*i[0]+i[1]*i[1]+i[2]*i[2]),a=Math.sqrt(i[4]*i[4]+i[5]*i[5]+i[6]*i[6]),n=Math.sqrt(i[8]*i[8]+i[9]*i[9]+i[10]*i[10]);i[0]*(i[5]*i[10]-i[9]*i[6])-i[4]*(i[1]*i[10]-i[9]*i[2])+i[8]*(i[1]*i[6]-i[5]*i[2])<0&&(o=-o),e[0]=i[12],e[1]=i[13],e[2]=i[14];let c=1/o,u=1/a,d=1/n,h=i[0]*c,p=i[1]*c,f=i[2]*c,m=i[4]*u,g=i[5]*u,_=i[6]*u,x=i[8]*d,y=i[9]*d,b=i[10]*d,w=h+g+b;if(w>0){let v=.5/Math.sqrt(w+1);t[3]=.25/v,t[0]=(_-y)*v,t[1]=(x-f)*v,t[2]=(p-m)*v}else if(h>g&&h>b){let v=2*Math.sqrt(1+h-g-b);t[3]=(_-y)/v,t[0]=.25*v,t[1]=(m+p)/v,t[2]=(x+f)/v}else if(g>b){let v=2*Math.sqrt(1+g-h-b);t[3]=(x-f)/v,t[0]=(m+p)/v,t[1]=.25*v,t[2]=(y+_)/v}else{let v=2*Math.sqrt(1+b-h-g);t[3]=(p-m)/v,t[0]=(x+f)/v,t[1]=(y+_)/v,t[2]=.25*v}r[0]=o,r[1]=a,r[2]=n}function jl(s,e){s.scenes&&(e.scenes=s.scenes.map(t=>({children:t.nodes,name:t.name})),s.scene!==void 0&&s.scene<e.scenes.length&&(e.defaultScene=s.scene))}fe();ye();Kt();var cs=new O,P2=new O,M2=new O,Fn=new z,En=new ne,mm=new z,I2=new z(1,1,1),k2=1e-6;function ql(s,e,t){if(!s.skins){t.skins=[];return}let r=A2(s.nodes),i=new Map,o=[],a=[],n=s.skins.map(d=>({skinRaw:d,parentNode:F2(d.joints,r),nodes:[]})),c=d=>{if(d.nodes=L2(d.skinRaw.joints,d.parentNode,r),!!t.nodes)for(let h of d.nodes){if(J_(s.nodes,h,i))continue;let p=t.nodes[h];p&&(p.isJoint=!0)}};n.forEach(c);let u=!0;for(;u;){u=!1;for(let d of n){let h=E2(d.parentNode,r,s.nodes,t.nodes);h!==d.parentNode&&(d.parentNode=h,c(d),u=!0)}}for(let{skinRaw:d,parentNode:h,nodes:p}of n){let f=Gt(s,e,d.inverseBindMatrices),m=d.joints,g=new Map;p.forEach((S,T)=>g.set(S,T));let _=p.length,x=new Int16Array(_),y=new Int32Array(_);for(let S=0;S<_;S++){let T=p[S],B=r[T];y[S]=T;let C=g.get(B);x[S]=C!==void 0?C:-1}let b=new Int16Array(m.length);for(let S=0;S<m.length;S++)b[S]=g.get(m[S]);let w=p.map(S=>s.nodes?.[S]?.name||`node_${S}`),v=o.findIndex(S=>X_(S.skeletonNodes,y)&&X_(S.inverseBindMatrices,f));if(v!==-1){a.push(v);continue}a.push(o.length),o.push({name:d.name,inverseBindMatrices:f,skeletonParent:x,skeletonNodes:y,skeletonJoints:b,skeletonLabels:w,parentNode:h,bindShapeMatrix:R2(m[0],h,r,t.nodes,f)})}if(t.skins=o,t.nodes)for(let d of t.nodes)d.skin!==void 0&&(d.skin=a[d.skin])}function R2(s,e,t,r,i){if(s===void 0||!r)return;cs.identity();for(let c=s;c!==-1&&c!==e;c=t[c]){let u=r[c];u&&(u.position?Fn.fromArray(u.position):Fn.set(0,0,0),u.rotation?En.fromArray(u.rotation):En.set(0,0,0,1),cs.premultiply(P2.compose(Fn,En,u.scale?mm.fromArray(u.scale):I2)))}cs.multiply(M2.fromArray(i));let o=cs.elements,a=!0;for(let c=0;c<16&&a;c++)a=Math.abs(o[c]-(c%5===0?1:0))<k2;if(a)return;let n=cs.determinant();if(!(n===0||!Number.isFinite(n)))return cs.decompose(Fn,En,mm),cs.compose(Fn,En,mm),new Float32Array(cs.elements)}function X_(s,e){if(s===e)return!0;if(s.length!==e.length)return!1;for(let t=0;t<s.length;t++)if(s[t]!==e[t])return!1;return!0}function A2(s){let e=new Int32Array(s?.length||0).fill(-1);return s?.forEach((t,r)=>{t.children?.forEach(i=>{e[i]=r})}),e}function J_(s,e,t){let r=t.get(e);if(r!==void 0)return r;t.set(e,!1);let i=s?.[e],o=i?.mesh!==void 0;if(!o&&i?.children){for(let a of i.children)if(J_(s,a,t)){o=!0;break}}return t.set(e,o),o}function F2(s,e){let t=new Set(s),r;for(let i of s){let o=e[i];if(t.has(o))continue;let a=[];for(let n=o;n!==-1;n=e[n])a.push(n);if(r=r?r.filter(n=>a.includes(n)):a,!r.length)return-1}return r?.[0]??-1}function E2(s,e,t,r){let i=s;for(let o=s;o!==-1;o=e[o]){let a=t?.[o];(a?.mesh!==void 0&&a.skin!==void 0||r?.[o]?.isJoint)&&(i=e[o])}return i}function L2(s,e,t){let r=new Set;for(let a of s){let n=a;for(;n!==-1&&n!==e&&!r.has(n);)r.add(n),n=t[n]}let i=new Map,o=a=>{if(i.has(a))return i.get(a);let n=0,c=a;for(;c!==-1;)n++,c=t[c];return i.set(a,n),n};return Array.from(r).sort((a,n)=>o(a)-o(n))}var Z_=A(R(),1),z2={wrapS:10497,wrapT:10497,magFilter:9729,minFilter:9987};function Hl(s,e,t){s.textures&&s.textures.forEach((r,i)=>{let o=e[r.source],a={...z2,...s.samplers?.[r.sampler]},n=o.source.style;n.addressModeU=Q_(a.wrapS),n.addressModeV=Q_(a.wrapT),n.magFilter=G2(a.magFilter),n.minFilter=O2(a.minFilter),o.source.autoGenerateMipmaps=!(o.source instanceof Z_.CompressedSource)&&V2(a.minFilter),t.textures[i]=o,r.name&&(t.texture[r.name]=o)})}function Q_(s){switch(s){case 33071:return"clamp-to-edge";case 33648:return"mirror-repeat";case 10497:return"repeat";default:return"repeat"}}function G2(s){return s===9728?"nearest":"linear"}function O2(s){return s===9728||s===9984||s===9986?"nearest":"linear"}function V2(s){return s!==9728&&s!==9729}async function Po(s,e=[],t=[]){let r={};$l(s,r),jl(s,r),Vl(s,r),Bl(s,r);let i=new xo(r);return Dl(s,e,i),ql(s,e,r),Hl(s,t,i),await Ul(s,e,i),Ol(s,i),i}function Wl(s){let e=new DataView(s),t=e.getUint32(0,!0),r=e.getUint32(4,!0),i=e.getUint32(8,!0);if(t!==1179937895)throw new Error(`Invalid GLB magic: ${t.toString(16)}`);if(r<2)throw new Error(`Unsupported GLB version: ${r}`);let o,a=[],n=12;for(;n<i;){let c=e.getUint32(n,!0),u=e.getUint32(n+4,!0);if(n+=8,u===1313821514){let d=new TextDecoder().decode(new Uint8Array(s,n,c));o=JSON.parse(d)}else if(u===5130562){let d=s.slice(n,n+c);a.push(d)}n+=c}if(!o)throw new Error("GLB file contains no JSON chunk");return{json:o,buffers:a}}var Kl=A(R(),1),gm;Kl.GlobalResourceRegistry.register({clear:()=>{gm=void 0}});async function Mo(s,e,t,r){let i=s.images??[],o=[],a=[],n=Array.from(await U2(s,r),async([u,d])=>{let h=i[u];if(h.uri){let p=h.uri.startsWith("data:")?h.uri:e+h.uri;o.push(p),a[u]=await r.load({src:p,parser:d})}else if(h.bufferView!==void 0){let p=await $2(h.bufferView,h.mimeType,s,await t);o.push(p);try{a[u]=await r.load({src:p,parser:d})}finally{URL.revokeObjectURL(p)}}}),c=(await Promise.allSettled([...n,t])).find(u=>u.status==="rejected");if(c)throw await r.unload(o),c.reason;return{textures:a,urls:o}}var N2=[{name:"KHR_texture_basisu",parser:"ktx2"},{name:"EXT_texture_avif",parser:"texture"},{name:"EXT_texture_webp",parser:"texture"}];async function U2(s,e){let t=new Map,r=s.textures??[],i={KHR_texture_basisu:e.parsers.some(o=>o.id==="ktx2"),EXT_texture_avif:r.some(o=>o.extensions?.EXT_texture_avif)&&await(gm??(gm=Kl.detectAvif.test())),EXT_texture_webp:!0};return r.forEach((o,a)=>{let n=o.extensions??{},c=N2.find(({name:u})=>i[u]&&n[u]);if(c)o.source=n[c.name].source,t.set(o.source,c.parser);else if(o.source!==void 0)t.set(o.source,"texture");else throw n.KHR_texture_basisu?new Error(`[@pixi/3d] glTF texture ${a} has only a KHR_texture_basisu (KTX2) image, which needs pixi's KTX2 loader: import 'pixi.js/ktx2' before loading the model`):n.EXT_texture_avif?new Error(`[@pixi/3d] glTF texture ${a} has only an EXT_texture_avif image, and this browser can't decode AVIF`):new Error(`[@pixi/3d] glTF texture ${a} has no PNG, JPEG, WebP, AVIF or KTX2 image`)}),t}async function $2(s,e,t,r){let i=t.bufferViews[s],o=r[i.buffer],a=new Blob([new Uint8Array(o,i.byteOffset||0,i.byteLength)],{type:e||"image/png"});return URL.createObjectURL(a)}var ls=A(R(),1),Yl={extension:{type:ls.ExtensionType.LoadParser,name:"loadGlb"},name:"loadGlb",id:"glb",test(s){return(0,ls.checkDataUrl)(s,"model/gltf-binary")||(0,ls.checkExtension)(s,".glb")},async load(s,e,t){let r=await(await fetch(s)).arrayBuffer(),i=s.substring(0,s.lastIndexOf("/")+1),{json:o,buffers:a}=Wl(r);j2(o.buffers??[],a),await _o(o,a);let n=await Mo(o,i,a,t),c=await Po(o,a,n.textures);return c._imageUrls.push(...n.urls),c},async unload(s,e,t){for(let r of s.materials)r.destroy();await t.unload(s._imageUrls),s.destroy()}};function j2(s,e){for(let t=e.length;t<s.length;t++)s[t].extensions?.EXT_meshopt_compression?.fallback===!0||s[t].extensions?.KHR_meshopt_compression?.fallback===!0||(0,ls.warn)(`[@pixi/3d] GLB buffer ${t} ("${s[t].uri??"no uri"}") lives outside the container; external GLB buffers are not loaded, so anything reading it will come back empty.`),e.push(new ArrayBuffer(0))}var Io=A(R(),1),Xl={extension:{type:Io.ExtensionType.LoadParser,name:"loadGltf"},name:"loadGltf",id:"gltf",test(s){return(0,Io.checkDataUrl)(s,"model/gltf+json")||(0,Io.checkExtension)(s,".gltf")},async load(s,e,t){let r=await(await fetch(s)).json(),i=s.substring(0,s.lastIndexOf("/")+1),o=(r.buffers||[]).map(async u=>{if(u.uri){if(u.uri.startsWith("data:"))return await(await fetch(u.uri)).arrayBuffer();let d=i+u.uri;return await(await fetch(d)).arrayBuffer()}if(u.extensions?.EXT_meshopt_compression?.fallback===!0||u.extensions?.KHR_meshopt_compression?.fallback===!0)return new ArrayBuffer(0);throw new Error("GLTF buffer has no URI")}),a=Promise.all(o).then(async u=>(await _o(r,u),u)),n=await Mo(r,i,a,t),c=await Po(r,await a,n.textures);return c._imageUrls.push(...n.urls),c},async unload(s,e,t){for(let r of s.materials)r.destroy();await t.unload(s._imageUrls),s.destroy()}};Ks();Ys();Ql();zn();Gn();Gn();var Zl=A(R(),1),tx=new Float32Array(1),K2=new Uint32Array(tx.buffer);function _m(s,e){if(!(s>0))return 0;tx[0]=Math.min(s,us);let t=K2[0],r=(t>>>23&255)-112;if(r<=0)return 0;let i=23-e;return(r<<e|t>>>i&(1<<e)-1)+(t>>>i-1&1)}function Y2(s,e,t,r){switch(s){case 0:r[0]=1,r[1]=-t,r[2]=-e;break;case 1:r[0]=-1,r[1]=-t,r[2]=e;break;case 2:r[0]=e,r[1]=1,r[2]=t;break;case 3:r[0]=e,r[1]=-1,r[2]=-t;break;case 4:r[0]=e,r[1]=-t,r[2]=1;break;default:r[0]=-e,r[1]=-t,r[2]=-1}}function X2(s,e){let t=e>>1;for(let r=0;r<t;r++)for(let i=0;i<t;i++){let o=(r*2*e+i*2)*3,a=o+e*3,n=(r*t+i)*3;for(let c=0;c<3;c++)s[n+c]=.25*(s[o+c]+s[o+3+c]+s[a+c]+s[a+3+c])}}function ex(s,e){let t=new Uint32Array(e);for(let r=0;r<e;r++)t[r]=(_m(s[r*3],6)|_m(s[r*3+1],6)<<11|_m(s[r*3+2],5)<<22)>>>0;return t}function eu(s,e,t){let{width:r,height:i,data:o}=s,a=new Float64Array(3),n=new Float32Array(e*e*3),c=[];for(let g=0;g<6;g++){for(let x=0;x<e;x++){let y=(x+.5)/e*2-1;for(let b=0;b<e;b++){let w=(b+.5)/e*2-1;Y2(g,w,y,a);let v=Math.sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2]),S=(Math.atan2(a[2],a[0])/(2*Math.PI)+.5)*r-.5,T=(.5-Math.asin(a[1]/v)/Math.PI)*i-.5,B=Math.floor(S),C=Math.max(0,Math.floor(T)),D=S-B,P=Math.min(1,Math.max(0,T-C)),I=(B%r+r)%r,k=(I+1)%r,E=Math.min(C,i-1)*r,L=Math.min(C+1,i-1)*r,G=(x*e+b)*3;for(let V=0;V<3;V++){let H=o[(E+I)*3+V]*(1-D)+o[(E+k)*3+V]*D,Z=o[(L+I)*3+V]*(1-D)+o[(L+k)*3+V]*D;n[G+V]=H*(1-P)+Z*P}}}let _=[ex(n,e*e)];for(let x=e;x>1;x>>=1)X2(n,x),_.push(ex(n,(x>>1)**2));c.push(new Zl.CompressedSource({resource:_,format:"rg11b10ufloat",width:e,height:e,label:t}))}let[u,d,h,p,f,m]=c;return Zl.CubeTexture.from({faces:{right:u,left:d,top:h,bottom:p,front:f,back:m},label:t,mipLevelCount:u.mipLevelCount})}var J2=new TextDecoder("latin1");function tu(s){let e=new Uint8Array(s),t=0,r=()=>{let h=t;for(;t<e.length&&e[t]!==10;)t++;let p=J2.decode(e.subarray(h,t));return t++,p};for(let h=r();h!=="";h=r())if(h.startsWith("FORMAT=")&&h!=="FORMAT=32-bit_rle_rgbe")throw new Error(`parseRadianceHdr: unsupported pixel format "${h.slice(7)}"; only 32-bit_rle_rgbe is read.`);let i=/^-Y (\d+) \+X (\d+)$/.exec(r().trim());if(!i)throw new Error('parseRadianceHdr: only the standard "-Y <height> +X <width>" orientation is read.');let o=Number(i[1]),a=Number(i[2]),n=new Float32Array(a*o*3),c=new Uint8Array(a*4),u=a>=8&&a<32768,d=new Float64Array(256);for(let h=1;h<256;h++)d[h]=2**(h-136);for(let h=0;h<o;h++){if(u&&e[t]===2&&e[t+1]===2&&(e[t+2]<<8|e[t+3])===a){t+=4;for(let f=0;f<4;f++){let m=0;for(;m<a;){if(t>=e.length)throw new Error("parseRadianceHdr: the file ends inside a scanline.");let g=e[t++];if(g>128){g-=128;let _=e[t++];for(let x=0;x<g;x++)c[m++*4+f]=_}else for(let _=0;_<g;_++)c[m++*4+f]=e[t++]}}}else{if(t+a*4>e.length)throw new Error("parseRadianceHdr: the file ends inside a scanline.");c.set(e.subarray(t,t+a*4)),t+=a*4}let p=h*a*3;for(let f=0;f<a;f++){let m=d[c[f*4+3]];n[p]=(c[f*4]+.5)*m,n[p+1]=(c[f*4+1]+.5)*m,n[p+2]=(c[f*4+2]+.5)*m,p+=3}}return{width:a,height:o,data:n}}var Eo=A(R(),1);function Q2(s){return Math.min(512,Math.max(16,2**Math.floor(Math.log2(s/4))))}var ru={extension:{type:Eo.ExtensionType.LoadParser,name:"loadHdr"},name:"loadHdr",id:"hdr",test(s){return(0,Eo.checkExtension)(s,".hdr")},async load(s,e){let t=await fetch(s);if(!t.ok)throw new Error(`loadHdr: fetching ${s} failed with status ${t.status}.`);let r=tu(await t.arrayBuffer()),i=e?.data?.faceSize??Q2(r.width);return eu(r,i,Eo.path.basename(s,".hdr"))},unload(s){let e=Object.values(s.source.faces);s.destroy(!0);for(let t of e)t.destroy()}};sx();var su=class{constructor(s,e,t){l(this,"stride",0);l(this,"offset",0);l(this,"fields");l(this,"_store");l(this,"_baseIndex",0);l(this,"_size",0);let{layout:r}=s;this._store=s,this._baseIndex=e,this._size=t,this.stride=r.stride,this.offset=e*r.stride,this.fields=r.offsets}get data(){return this._store.data}get u32Data(){return this._store.u32Data}update(s=0,e=this._size-s){let t=this._size;if(!(s>=0&&e>=0&&s+e<=t))throw new RangeError(`update: slots ${s} to ${s+e-1} are outside the batch (${t} slots).`);if(e===0)return;let r=this._baseIndex+s;this._store.markDirtyRange(r,r+e-1)}destroy(){this._store=null}};Ct();au();On();cu();var lu=class{constructor(s,e){l(this,"stride",24);l(this,"offset",0);l(this,"_batch");l(this,"_baseIndex",0);this._batch=s,this._baseIndex=e,this.offset=e*24}get data(){return this._batch.storeBuffer.data}update(s=0,e=this._batch.items.length-s){let t=this._batch,r=t.items;if(!(s>=0&&e>=0&&s+e<=r.length))throw new RangeError(`update: slots ${s} to ${s+e-1} are outside the batch (${r.length} slots).`);if(e===0)return;let i=this._baseIndex+s;if(t.storeBuffer.markDirtyRange(i,i+e-1),t.storeBuffer.writesSpheres)for(let o=s,a=s+e;o<a;o++)t._writeSlotSphere(o)}destroy(){this._batch=null}};var uu=class{constructor(){l(this,"geometry",null);l(this,"shader",null);l(this,"globalBindGroup",null);l(this,"batchBindGroup");l(this,"state",null);l(this,"topology",null);l(this,"batchKey",0);l(this,"textureSetId",0);l(this,"merged",!1);l(this,"dead",!1);l(this,"leftOut",!1);l(this,"captures",[])}};var du=class{constructor(s,e,t){l(this,"resource");l(this,"generation",0);l(this,"tailOwners",0);l(this,"geometries");this.resource=s,this.generation=e,this.geometries=t?[t]:null}};ke();Ct();var bx=A(R(),1);var hu=0;function mx(s){let e=s._resourceId,t=s.style?s.style._resourceId:-1,r=s._capturedResourceId!==void 0&&(s._capturedResourceId!==e||s._capturedStyleId!==t);return s._capturedResourceId=e,s._capturedStyleId=t,r}var r1={geometry:null,shader:null,state:null,topology:"triangle-list",size:0,instanceCount:0,start:0,baseVertex:0,firstInstance:0},gx=0,pu=class{constructor(){l(this,"commands",[]);l(this,"count",0);l(this,"bodyCount",0);l(this,"dirtyId",0);l(this,"onCaptureLost");l(this,"_captures",new Map);l(this,"_destroyed",!1);l(this,"captureTick",++gx);l(this,"_onCaptureResourceLost",s=>{let e=this._captures.get(s)?.geometries;if(e)for(let t of e)bx.Geometry.prototype.unload.call(t);else mx(s),hu++;this.onCaptureLost?.()})}next(){var t;let s=this.count,e=(t=this.commands)[s]??(t[s]=new uu);return e.dead=!1,e.leftOut=!1,this.count=s+1,e}captureGeometry(s){let e=s;if(e._captureTick===this.captureTick)return;e._captureTick=this.captureTick;let t=s.buffers;for(let r=0;r<t.length;r++)this._capture(t[r],s)}captureMaterialTextures(s){if(s._captureTick===this.captureTick)return;s._captureTick=this.captureTick;let e=s._textures;for(let t=0;t<e.length;t++)ir.has(e[t])||this._capture(e[t].source,null);this.refreshMaterialBindings(s)}captureTail(s,e,t){let r=s.captures,i=e.buffers;for(let a=0;a<i.length;a++){let n=this._capture(i[a],e,!0);n&&r.push(n)}if(!t)return;let o=t._textures;for(let a=0;a<o.length;a++){if(ir.has(o[a]))continue;let n=this._capture(o[a].source,null,!0);n&&r.push(n)}this.refreshMaterialBindings(t)}releaseTail(s){let e=s.captures,t=s.geometry,r=!1;for(let o=this.bodyCount;o<this.count&&!r;o++){let a=this.commands[o];r=a!==s&&a.geometry===t&&a.captures.length>0}let i=r||t._captureTick===this.captureTick;for(let o=0;o<e.length;o++){let a=e[o];if(--a.tailOwners>0||a.generation===this.captureTick){if(!i&&a.geometries){let n=a.geometries.indexOf(t);n>=0&&a.geometries.splice(n,1)}continue}this._unwatch(a),this._captures.delete(a.resource)}e.length=0}refreshMaterialBindings(s){s._lastTextureDirtyId!==hu&&(s._lastTextureDirtyId=hu,s._refreshTextureBindings())}_capture(s,e,t=!1){if(s instanceof ce)return;let r=t?-1:this.captureTick,i=this._captures.get(s);return i===void 0?(i=new du(s,r,e),this._captures.set(s,i),s.on("change",this._onCaptureResourceLost),e===null&&this._watchTexture(s)):(!t&&i.generation!==r&&(i.generation=r,i.geometries&&(i.geometries.length=0)),e&&i.geometries&&!i.geometries.includes(e)&&i.geometries.push(e)),t&&i.tailOwners++,i}_watchTexture(s){s.on("styleChange",this._onCaptureResourceLost),mx(s)&&hu++}_unwatch(s){let e=s.resource;e.off("change",this._onCaptureResourceLost),s.geometries===null&&e.off("styleChange",this._onCaptureResourceLost)}_dropCaptures(){for(let s of this._captures.values())this._unwatch(s);this._captures.clear()}clear(){for(let s=this.bodyCount;s<this.count;s++){let e=this.commands[s].captures;for(let t=0;t<e.length;t++)e[t].tailOwners=0;e.length=0}this.captureTick=++gx,this.count=0,this.bodyCount=0,this.dirtyId++}endBuild(){this.bodyCount=this.count;let s=this.captureTick;for(let e of this._captures.values())e.generation!==s&&(this._unwatch(e),this._captures.delete(e.resource))}touch(s){for(let e of this._captures.keys())e._gcLastUsed=s}releaseCaptures(){this.clear(),this._dropCaptures()}replayDirect(s,e,t){let r=e.drawCalls,{bindGroup:i}=t,o=r1;for(let a=0;a<this.count;a++){let n=a*5,c=r[n+1];if(c===0||r[n]===0)continue;let u=this.commands[a];u.shader.groups[0]=u.globalBindGroup,u.shader.groups[1]=i,u.batchBindGroup&&(u.shader.groups[2]=u.batchBindGroup),o.geometry=u.geometry,o.shader=u.shader,o.state=u.state,o.topology=u.topology,o.size=r[n],o.instanceCount=c,o.start=r[n+2],o.baseVertex=r[n+3],o.firstInstance=r[n+4],s.draw(o)}o.geometry=null,o.shader=null,o.state=null}replay(s,e,t,r,i=0,o=this.count){let a=e.getGPUBuffer(t.drawCallsBuffer),{bindGroup:n}=r;for(let c=i;c<o;c++){let u=this.commands[c];if(u.dead){u.leftOut=!0;continue}u.shader.groups[0]=u.globalBindGroup,u.shader.groups[1]=n,u.batchBindGroup&&(u.shader.groups[2]=u.batchBindGroup),s.drawIndirect({geometry:u.geometry,shader:u.shader,state:u.state,topology:u.topology,indirectBuffer:a,indirectOffset:c*20})}}destroy(){this._destroyed||(this._destroyed=!0,this._dropCaptures(),this.onCaptureLost=void 0,this.count=0,this.commands=null)}};Cn();var s1=/^[A-Za-z][A-Za-z0-9_]*$/,_x=["vec4<f32>","vec4<u32>","vec4<i32>"];function fu(s){let e=Object.keys(s);if(e.length===0)throw new Error("instanceData: no fields declared. Declare at least one, or leave the option out.");let t={};for(let n of e){let c=s[n];if(!s1.test(n)||n.includes("__"))throw new Error(`instanceData: "${n}" is not a usable field name. Use letters, digits and single underscores, starting with a letter.`);if(!_x.includes(c.type))throw new Error(`instanceData: field "${n}" is "${c.type}". Use ${_x.join(", ")}.`);if(c.value?.length!==4)throw new Error(`instanceData: field "${n}" needs a value of four numbers.`);t[n]=c.type}let r=ss(t),i=new Uint32Array(r.size/4),o=new Float32Array(i.buffer),a={};for(let n of r.elements){let c=n.offset/4,{type:u,value:d}=s[n.name],h=u==="vec4<f32>"?o:i;a[n.name]=c;for(let p=0;p<4;p++)h[c+p]=d[p]}return{struct:t,offsets:a,stride:i.length,defaults:i,key:e.map(n=>`${n}:${s[n].type}`).join(",")}}On();var i1=()=>{},mu=class extends ds{constructor(e,t,r){let i=fu(e),o=t+r;super({stride:i.stride,initialSize:o,indexKey:"_instanceStoreIndex",copier:i1});l(this,"layout");this.layout=i,this.allocateBlock({_instanceStoreIndex:-1},o);let{defaults:a,stride:n}=i,c=this.u32Data;for(let u=t;u<o;u++)c.set(a,u*n)}};var gu=class{constructor(s,e=32){l(this,"items");l(this,"count",0);l(this,"dirty",!0);l(this,"orderDirtyId",0);l(this,"indices");l(this,"renderableIndices");l(this,"_sortKeys");l(this,"_localIndices");l(this,"_uidToLocal",new Map);l(this,"_sortedCount",-1);l(this,"_sortedKeys");l(this,"_mergeIndices");l(this,"_mergeKeys");l(this,"_changes",new Uint8Array(0));l(this,"_hasChanges",!1);l(this,"_pending",[]);l(this,"_pendingCount",0);l(this,"_orderForced",!1);l(this,"_insertionSkip",0);l(this,"_insertionBackoff",0);this.items=s,this.renderableIndices=new Uint32Array(e),this._sortKeys=new Float64Array(e),this._localIndices=new Uint32Array(e),this.indices=new Uint32Array(e),this._sortedKeys=new Float64Array(e),this._mergeIndices=new Uint32Array(e),this._mergeKeys=new Float64Array(e)}get orderForced(){return this._orderForced}indexOf(s){let e=this._uidToLocal.get(s);return e===void 0?-1:this.renderableIndices[e]}add(s,e,t){let r=this.count++;r>=this.renderableIndices.length&&this._grow(Math.max(this.renderableIndices.length*2,256)),this.renderableIndices[r]=e,this._sortKeys[r]=t,this._uidToLocal.set(s,r),this.dirty=!0,this._sortedCount>=0&&this._markPending(s,e)}remove(s){let e=this._uidToLocal.get(s);if(e===void 0)return;let t=this.renderableIndices[e],r=--this.count;if(e!==r){let i=this.renderableIndices[r],o=this._sortKeys[r],a=this._getUidAtLocal(r);this.renderableIndices[e]=i,this._sortKeys[e]=o,this._uidToLocal.set(a,e)}this._uidToLocal.delete(s),this.dirty=!0,this._sortedCount>=0&&(this._setChange(t,1),this._changes[t]&=-3)}updateKey(s,e){let t=this._uidToLocal.get(s);if(t!==void 0&&this._sortKeys[t]!==e&&(this._sortKeys[t]=e,this.dirty=!0,this._sortedCount>=0)){let r=this.renderableIndices[t];this._setChange(r,1),this._markPending(s,r)}}sort(){let s=this.count;if(s===0){this._resetOrder(0);return}this.dirty&&((this._sortedCount<0||this._orderForced||this._pendingCount>s>>1||!this._patchOrder())&&this._sortFull(),this.orderDirtyId++,this._orderForced=!1,this.dirty=!1)}sortForced(s){let e=this.count;if(e===0){this._resetOrder(0),this.orderDirtyId++;return}let t=!1;if(this._orderForced&&this._sortedCount===e&&!this._hasChanges&&(this._insertionSkip>0?this._insertionSkip--:t=this._insertionSort(s)),!t){let r=this.items,i=this._sortKeys,o=this.renderableIndices;for(let a=0;a<e;a++)i[a]=s(r[o[a]]);this._sortFull()}this._orderForced=!0,this.dirty=!1}clear(){this.orderDirtyId++,this.count=0,this._uidToLocal.clear(),this.dirty=!0,this._resetOrder(-1),this._orderForced=!1,this._insertionSkip=0,this._insertionBackoff=0}_sortFull(){let s=this.count,e=this._sortKeys,t=this._localIndices,r=this.renderableIndices,i=this.indices,o=this._sortedKeys;for(let a=0;a<s;a++)t[a]=a;t.subarray(0,s).sort((a,n)=>e[a]-e[n]);for(let a=0;a<s;a++){let n=t[a];i[a]=r[n],o[a]=e[n]}this.orderDirtyId++,this._resetOrder(s)}_insertionSort(s){let e=this.count,t=this.items,r=this.indices,i=this._sortedKeys;for(let n=0;n<e;n++)i[n]=s(t[r[n]]);let o=e*32,a=0;for(let n=1;n<e;n++){let c=i[n];if(i[n-1]<=c)continue;let u=r[n],d=n-1;do i[d+1]=i[d],r[d+1]=r[d],d--;while(d>=0&&i[d]>c);if(i[d+1]=c,r[d+1]=u,a+=n-1-d,a>o)return this._insertionBackoff=Math.min(64,Math.max(1,this._insertionBackoff*2)),this._insertionSkip=this._insertionBackoff,!1}return this._insertionBackoff=0,a>0&&this.orderDirtyId++,!0}_patchOrder(){let s=this.count,e=this._sortKeys,t=this.renderableIndices;this._changes.length<this.items.length&&this._growChanges(this.items.length);let r=this._changes,i=this._localIndices,o=0;for(let m=0;m<this._pendingCount;m++){let g=this._uidToLocal.get(this._pending[m]);if(g===void 0)continue;let _=t[g];(r[_]&2)!==0&&(r[_]&=-3,i[o++]=g)}o>1&&i.subarray(0,o).sort((m,g)=>e[m]-e[g]);let a=this.indices,n=this._sortedKeys,c=this._sortedCount,u=this._mergeIndices,d=this._mergeKeys,h=0,p=0,f=0;for(;;){for(;h<c&&(r[a[h]]&1)!==0;)h++;if(h<c&&(p===o||n[h]<=e[i[p]]))u[f]=a[h],d[f++]=n[h++];else if(p<o){let m=i[p++];u[f]=t[m],d[f++]=e[m]}else break}return f!==s?!1:(this.indices=u,this._mergeIndices=a,this._sortedKeys=d,this._mergeKeys=n,this._resetOrder(s),!0)}_markPending(s,e){this._setChange(e,2)&&(this._pending[this._pendingCount++]=s,this._pendingCount>this.renderableIndices.length&&this._resetOrder(-1))}_setChange(s,e){s>=this._changes.length&&this._growChanges(s+1);let t=this._changes,r=t[s];return(r&e)!==0?!1:(t[s]=r|e,this._hasChanges=!0,!0)}_growChanges(s){let e=new Uint8Array(Math.max(s,this._changes.length*2,256));e.set(this._changes),this._changes=e}_resetOrder(s){this._hasChanges&&(this._changes.fill(0),this._hasChanges=!1,this._pendingCount=0),this._sortedCount=s}_getUidAtLocal(s){let e=this.renderableIndices[s];return this.items[e].uid}_grow(s){let e=this.renderableIndices,t=this._sortKeys;this.renderableIndices=new Uint32Array(s),this._sortKeys=new Float64Array(s),this._localIndices=new Uint32Array(s),this.indices=new Uint32Array(s),this._sortedKeys=new Float64Array(s),this._mergeIndices=new Uint32Array(s),this._mergeKeys=new Float64Array(s),this.renderableIndices.set(e),this._sortKeys.set(t),this._resetOrder(-1)}};bu();_u();Qi();bu();_u();var xm=new Uint32Array(0),ym=new Uint32Array(0),xu=-1,yx=-2,vm=64,o1=60;function vx(s,e){let t=Math.imul(s>>>0,2654435761)^Math.imul(s/4294967296>>>0,2246822507)^Math.imul(e,3266489909);return t^t>>>15}var yu=class{constructor(s){l(this,"view");l(this,"drawDirtyId",0);l(this,"lastDrawDirtyId",-1);l(this,"lastOrderDirtyId",-1);l(this,"rangesDirtyId",0);l(this,"bit",0);l(this,"commandList",new pu);l(this,"drawData",new zo);l(this,"gpuData");l(this,"glData");l(this,"_rowCommand",new Int32Array(0));l(this,"_memberCounts",new Uint32Array(0));l(this,"_left",new Uint8Array(0));l(this,"_deadCount",0);l(this,"_recordCount",0);l(this,"_joining",new Uint32Array(64));l(this,"_joiningCount",0);l(this,"_firstEdited",1/0);l(this,"_readDirtyId",-1);l(this,"_alwaysRebuilt",!1);l(this,"_kinds",new Int32Array(0));l(this,"_kindsUsed",-1);l(this,"_edited",!1);l(this,"_quietFrames",0);l(this,"_lastQuietTick",-1);l(this,"_destroyed",!1);this.view=new gu(s.items,s.initialCapacity),this.bit=s.bit,this.glData={indexTexture:null,indexStaging:null,lastVisibilityDirtyId:-1},this.gpuData={instanceBuffer:new Oo(s.label),bundleDirtyId:0},this.commandList.onCaptureLost=()=>{this.drawDirtyId++}}get records(){return this.glData.indexStaging??this.gpuData.instanceBuffer.data}isDrawStale(){return this.drawDirtyId!==this.lastDrawDirtyId||this._edited}nextBuild(s,e=!1){if(this._alwaysRebuilt=e,!e&&!this.isDrawStale()){let t=this.commandList;if(t.count===t.bodyCount||s===this._lastQuietTick||(this._lastQuietTick=s,++this._quietFrames<o1))return!1;this.drawDirtyId++}return this._quietFrames=0,this._edited=!1,this.view.sort(),!0}isOrderStale(){return this.view.orderDirtyId!==this.lastOrderDirtyId}claimDrawBuilt(){this.lastDrawDirtyId=this.drawDirtyId,this.lastOrderDirtyId=this.view.orderDirtyId}claimDrawEmpty(){this.lastDrawDirtyId=this.drawDirtyId}add(s,e){let t=this._editable();this.view.add(s.uid,e,s._sortKey),t&&this._queueJoin(e),this._edited=!0}remove(s){this._editable()&&this._dropFromCommand(s._storeIndex),this.view.remove(s.uid),this._edited=!0}move(s){this._editable()&&this._dropFromCommand(s._storeIndex)&&this._queueJoin(this.view.indexOf(s.uid)),this._edited=!0}applyEdits(){this._edited&&(this._edited=!1,!(this.lastDrawDirtyId<0)&&(!this._editable()||!this._repack())&&(this._joiningCount=0,this.drawDirtyId++))}_editable(){let s=this.commandList;return this.drawDirtyId!==this.lastDrawDirtyId||s.count===0||this._alwaysRebuilt||this.view.orderForced?!1:(this._readDirtyId!==s.dirtyId&&this._readBuild(),!0)}_readBuild(){let s=this.commandList,e=s.count,t=this.drawData.drawCalls,r=this.records,i=this.view.count,o=e+vm;this._memberCounts.length<o&&(this._memberCounts=new Uint32Array(o*2),this._left=new Uint8Array(o*2));let a=this._memberCounts;this._left.fill(0);let n=this._rowCommand.fill(xu);for(let c=0;c<e;c++){let u=t[c*5+4],d=c+1<e?t[(c+1)*5+4]:i;a[c]=d-u;for(let h=u;h<d;h++){let p=r[h];p>=n.length&&(n=this._growRows(p+1)),n[p]=c}}this._recordCount=i,this._deadCount=0,this._joiningCount=0,this._firstEdited=1/0,this._kindsUsed=-1,this._readDirtyId=s.dirtyId}_growRows(s){let e=Math.min(this._rowCommand.length*2,this.view.items.length+1),t=new Int32Array(Math.max(s,e,256)).fill(xu);return t.set(this._rowCommand),this._rowCommand=t}_queueJoin(s){if(this._joiningCount===this._joining.length){if(this._joiningCount>=this.view.items.length){this._joiningCount=0,this.drawDirtyId++;return}let e=new Uint32Array(this._joining.length*2);e.set(this._joining),this._joining=e}this._joining[this._joiningCount++]=s}_dropFromCommand(s){let e=this._rowCommand;if(s<0||s>=e.length)return!1;let t=e[s];if(t<0)return!1;if(e[s]=xu,this._left[t]=1,t<this._firstEdited&&(this._firstEdited=t),--this._memberCounts[t]>0)return!0;let r=this.commandList;return t>=r.bodyCount?r.releaseTail(r.commands[t]):++this._deadCount*2>r.bodyCount&&this.drawDirtyId++,!0}_repack(){let s=this.view,e=s.items,t=this.bit,r=this._joining,i=this._rowCommand,o=this._firstEdited,a=0;for(let C=0;C<this._joiningCount;C++){let D=e[r[C]];if(!D||(D._lastRenderPass&t)===0)continue;let P=D._storeIndex;if(P>=i.length&&(i=this._growRows(P+1)),i[P]!==xu)continue;let I=D._passCache[t];if(!I)return!1;let k=this._find(D,I);if(k<0&&(k=this._record(D,I),k<0))return!1;this._memberCounts[k]++===0&&k<this.commandList.bodyCount&&this._deadCount--,i[P]=yx-k,r[a++]=P,k<o&&(o=k)}this._joiningCount=0,this._firstEdited=1/0;let n=this.commandList,c=n.bodyCount,u=this._memberCounts,d=n.count;for(;n.count>c&&u[n.count-1]===0;)n.count--;let h=n.count;if(o===1/0)return!0;o>h&&(o=h);let p=s.count;xm.length<p&&(xm=new Uint32Array(Math.ceil(p*1.5))),ym.length<h&&(ym=new Uint32Array(h*2));let f=xm,m=ym,g=this.records,_=this._recordCount,x=n.commands,y=this.drawData.drawCalls,b=this._left,w=y[o*5+4],v=w,S=!1;for(let C=o;C<h;C++){let D=x[C],P=u[C],I=y[C*5+4],k=C+1<d?y[(C+1)*5+4]:_;if(y[C*5+4]=v,y[C*5+1]=P,b[C]===0)for(let E=I;E<k;E++)f[v++]=g[E];else{b[C]=0;for(let E=I;E<k;E++){let L=g[E];i[L]>=0&&(f[v++]=L)}}m[C]=v,v=y[C*5+4]+P,D.leftOut&&P>0&&C<c&&(S=!0,D.leftOut=!1),D.dead=P===0}if(v!==p)return!1;for(let C=0;C<a;C++){let D=r[C],P=yx-i[D];i[D]=P,f[m[P]++]=D}let T=f.subarray(w,p),B=this.glData;if(B.indexStaging){let C=B.indexTexture;C.ensureCapacity(p),g.length<C.data.length&&(B.indexStaging=new Uint32Array(C.data.length),B.indexStaging.set(g.subarray(0,w))),B.indexStaging.set(T,w),B.lastVisibilityDirtyId=-1}else{if(p>w){let C=this.gpuData.instanceBuffer,D=C.ensureSize(p);D!==g&&D.set(g.subarray(0,w)),D.set(T,w),C.upload(p,D!==g?0:w)}S&&this.gpuData.bundleDirtyId++}return this._recordCount=p,this.rangesDirtyId++,!0}_find(s,e){this._kindsUsed<0&&this._indexKinds();let t=this._kinds,r=t.length-1,i=this.commandList.commands[0].batchBindGroup?s.material._textureSetId:0;for(let o=vx(e.batchKey,i)&r;;o=o+1&r){let a=t[o];if(a===0)return-1;if(this._fits(a-1,s,e))return a-1}}_indexKinds(){let s=this.commandList.count,e=256;for(;e<(s+vm)*2;)e*=2;this._kinds.length===e?this._kinds.fill(0):this._kinds=new Int32Array(e),this._kindsUsed=0;for(let t=0;t<s;t++)this._indexKind(t)}_indexKind(s){let e=this._kinds,t=e.length-1,r=this.commandList.commands[s],i=vx(r.batchKey,r.textureSetId)&t;for(;e[i]!==0;)i=i+1&t;e[i]=s+1,++this._kindsUsed*2>e.length&&(this._kindsUsed=-1)}_fits(s,e,t){let r=this.commandList,i=r.commands[s];if(t.batchKey!==i.batchKey||s>=r.bodyCount&&this._memberCounts[s]===0)return!1;let o=e.geometry._geometryAtlasAllocation;if(i.geometry!==(o?o.atlas.geometry:e.geometry))return!1;if(o){let n=this.drawData.drawCalls;if(n[s*5]!==o.indexCount||n[s*5+2]!==o.firstIndex)return!1}let a=i.batchBindGroup;return a?i.merged?i.textureSetId===e.material._textureSetId:a===e.material._getBindGroup():!0}_record(s,e){let t=this.commandList,r=t.commands,i=t.bodyCount;for(;i<t.count&&this._memberCounts[i]>0;)i++;if(i===t.count){if(i-t.bodyCount===vm)return-1;t.next(),this._memberCounts[i]=0,this.drawData.ensureCapacity(i+1)[i*5+4]=this._recordCount}let o=this.glData.indexStaging!==null,a=r[0].batchBindGroup!==void 0,n=s.material,c=s.geometry._geometryAtlasAllocation,u=c?c.atlas.geometry:s.geometry,d=r[i];t.captureTail(d,u,a?n:null),d.geometry=u,d.shader=e.shader,d.globalBindGroup=r[0].globalBindGroup,d.batchBindGroup=a?o?n._getMergedBindGroup():n._getBindGroup():void 0,d.state=Xt(e.batchKey,e.state),d.topology=e.topology,d.batchKey=e.batchKey,d.textureSetId=a?n._textureSetId:0,d.merged=a&&o,d.dead=!1,d.leftOut=!1;let h=this.drawData.drawCalls;return h[i*5]=c?c.indexCount:u.indexCount||u.indexBuffer.data.length,h[i*5+2]=c?c.firstIndex:0,h[i*5+3]=c&&!o?c.baseVertex:0,this._kindsUsed>=0&&this._indexKind(i),this._quietFrames=0,i}unload(){this._destroyed||(this.commandList.releaseCaptures(),this.drawDirtyId++,this.gpuData.bundleDirtyId++,this.gpuData.instanceBuffer.unload(),this.glData.indexTexture?.unload())}destroy(){this._destroyed||(this._destroyed=!0,this.gpuData.instanceBuffer.destroy(),this.glData.indexTexture?.destroy(),this.glData.indexTexture=null,this.glData.indexStaging=null,this.view=null,this.commandList.destroy(),this.drawData.destroy())}};Jt();cu();var a1=new Float32Array(4),vu=class{constructor(s,e,t){l(this,"uid",0);l(this,"_sortKey",0);l(this,"_storeIndex",0);l(this,"_batchDirty",!0);l(this,"_lastRenderPass",0);l(this,"_lastDescriptorDirtyId",-1);l(this,"skeleton");l(this,"_passCache",{});l(this,"geometry");l(this,"material");l(this,"receiveShadow",!0);l(this,"billboardMode","none");l(this,"_worldVisible",1);l(this,"_batch");l(this,"_boundingSphere",null);this.uid=s,this._storeIndex=e,this._batch=t}get boundingSphere(){let s=this._boundingSphere||(this._boundingSphere=new ve),e=this._batch.storeBuffer,t=e.boundingSpheres,r=this._storeIndex*4;if(!e.writesSpheres||t===null){let i=this.geometry;if(i===void 0)return s.makeEmpty();t=a1,r=0,Vn(t,0,e.data,this._storeIndex*24,i,0)}return s.center.set(t[r],t[r+1],t[r+2]),s.radius=t[r+3],s}destroy(){this._batch=null}};ye();cu();var n1=0,wx=new O,c1={worldTransform:wx,_worldVisible:1},Vo=class{constructor(s){l(this,"uid",++n1);l(this,"items");l(this,"storeBuffer");l(this,"drawLists",Object.create(null));l(this,"instanceStoreBuffer",null);l(this,"_batchWorldMatrixIndex",0);l(this,"renderData");l(this,"isUserBatch");l(this,"_dirtyIndices",null);l(this,"_dirtyCount",0);l(this,"_editsPending",!1);l(this,"destroyed",!1);l(this,"_visibilityDirtyId",0);l(this,"_cull","off");l(this,"_lastStoreBufferVersion",0);l(this,"_baseIndex",0);l(this,"_matrices",null);l(this,"_instanceData",null);this.renderData=s.renderData??c1,this.storeBuffer=new nu;let e={_storeIndex:-1};if(this._batchWorldMatrixIndex=this.storeBuffer.allocateBlock(e,1),s.items!==void 0)this.items=s.items,this._baseIndex=0,this.isUserBatch=!1;else{let t=s.size,r={_storeIndex:-1};this._baseIndex=this.storeBuffer.allocateBlock(r,t);let i=[],o=new Uint32Array(t);for(let a=0;a<t;a++)i.push(new vu(a,this._baseIndex+a,this)),o[a]=a;this.storeBuffer.writeVisibilityRange(this._baseIndex,t,1),this.items=i,this._dirtyIndices=o,this._dirtyCount=t,this.isUserBatch=!0,s.instanceData&&(this.instanceStoreBuffer=new mu(s.instanceData,this._baseIndex,t))}this.writeBatchWorldMatrix(wx)}writeBatchWorldMatrix(s){let e=this._batchWorldMatrixIndex,t=this.storeBuffer.fl64Data,r=s.elements64,i=e*12;t[i]=r[0],t[i+1]=r[1],t[i+2]=r[2],t[i+3]=r[3],t[i+4]=r[4],t[i+5]=r[5],t[i+6]=r[6],t[i+7]=r[7],this.storeBuffer.markDirty(e)}setMatrixAt(s,e){let t=this._baseIndex+s,r=this.storeBuffer.fl64Data,i=e.elements64,o=t*12;r[o]=i[0],r[o+1]=i[1],r[o+2]=i[2],r[o+3]=i[3],r[o+4]=i[4],r[o+5]=i[5],r[o+6]=i[6],r[o+7]=i[7],this.storeBuffer.markDirty(t),this._writeSlotSphere(s)}_writeSlotSphere(s){let e=this.storeBuffer;if(!e.writesSpheres)return;let t=this.items[s].geometry;if(t===void 0)return;let r=this._baseIndex+s;e.writeBoundingSphere(r,e.data,r*24,t,0)}get matrices(){return this._matrices??(this._matrices=new lu(this,this._baseIndex))}get instanceData(){if(this._instanceData)return this._instanceData;let s=this.instanceStoreBuffer;if(!s)throw new Error("instanceData: this batch has no instance data. Declare the fields in the instanceData option.");return this._instanceData=new su(s,this._baseIndex,this.items.length)}setInstanceDataAt(s,e,t,r,i,o){let a=this.instanceStoreBuffer,n=a?.layout.offsets[e];if(!a||n===void 0){let p=a?`It declares: ${Object.keys(a.layout.offsets).join(", ")}.`:"It declares none.";throw new Error(`setInstanceDataAt: this batch has no instanceData field "${e}". ${p}`)}let{layout:c}=a,u=this._baseIndex+s,d=u*c.stride+n,h=c.struct[e]==="vec4<f32>"?a.data:a.u32Data;h[d]=t,h[d+1]=r,h[d+2]=i,h[d+3]=o,a.markDirty(u)}setGeometryAt(s,e){let t=this.items[s];t.geometry=e,this._writeSlotSphere(s),t._batchDirty||(t._batchDirty=!0,this._dirtyIndices[this._dirtyCount++]=s)}setMaterialAt(s,e){let t=this.items[s];if(t.material=e,t._lastDescriptorDirtyId=-1,t._batchDirty||(t._batchDirty=!0,this._dirtyIndices[this._dirtyCount++]=s),e._materialIndex!==-1){let r=this._baseIndex+s;this.storeBuffer.u32Data[r*24+17]=e._materialIndex,this.storeBuffer.markDirty(r)}}invalidate(s){let e=this.items[s];e._batchDirty||(e._batchDirty=!0,this._dirtyIndices&&(this._dirtyIndices[this._dirtyCount++]=s))}setVisibleAt(s,e){let t=this.items[s],r=e?1:0;t._worldVisible!==r&&(t._worldVisible=r,this.storeBuffer.writeVisibility(this._baseIndex+s,r),this._visibilityDirtyId++)}getVisibleAt(s){return this.items[s]._worldVisible===1}setPassesAt(s,e){let t=this.items[s],r=t._lastRenderPass,i=e&~r,o=r&~e,a=o;for(;a;){let n=a&-a,c=this.drawLists[n];c.remove(t),c.view.count===0&&(c.drawDirtyId++,c.commandList.releaseCaptures()),a^=n}for(a=i;a;){let n=a&-a,c=this.drawLists[n];c||(c=this.drawLists[n]=new yu({items:this.items,label:`pass_${n}`,bit:n})),c.add(t,s),a^=n}t._lastRenderPass=e,i|o&&(this._editsPending=!0),i&&!t._batchDirty&&(t._batchDirty=!0,this._dirtyIndices&&(this._dirtyIndices[this._dirtyCount++]=s))}get cull(){return this._cull}set cull(s){s!==this._cull&&(this._cull=s,this._visibilityDirtyId++,this.storeBuffer.writesSpheres&&this.storeBuffer.enableSphereWrites(!1))}_ensureSpheres(){let s=this.storeBuffer;s.writesSpheres||(s.enableSphereWrites(!0),this._sweepSpheres())}_sweepSpheres(){if(this.destroyed)return;let s=this.storeBuffer,e=s.data,t=this.items;for(let r=0;r<t.length;r++){let i=t[r];if(i===null)continue;let o=i._storeIndex,a=i.geometry;o<0||a===void 0||s.writeBoundingSphere(o,e,o*24,a,i._morph?a._morphBoundsExpansion:0)}}applyEdits(){if(this._editsPending){this._editsPending=!1;for(let s in this.drawLists)this.drawLists[s].applyEdits()}}invalidateDrawCaches(){for(let s in this.drawLists)this.drawLists[s].drawDirtyId++}invalidateBundleCaches(){for(let s in this.drawLists)this.drawLists[s].gpuData.bundleDirtyId++}unload(){if(!this.destroyed){this.storeBuffer.unload(),this.instanceStoreBuffer?.unload();for(let s in this.drawLists)this.drawLists[s].unload()}}destroy(){if(!this.destroyed){this.destroyed=!0,this.storeBuffer.destroy(),this.instanceStoreBuffer?.destroy(),this.instanceStoreBuffer=null;for(let s in this.drawLists)this.drawLists[s].destroy();if(this.drawLists=null,this.isUserBatch)for(let s of this.items)s.destroy();this._dirtyIndices=null,this._matrices?.destroy(),this._matrices=null,this._instanceData?.destroy(),this._instanceData=null}}};wm();tt();Ct();var ur=A(R(),1);var Cx=12,Su=class{constructor(s={}){l(this,"data");l(this,"_buffer",null);l(this,"_bufferResource",null);l(this,"_boneCount",0);l(this,"_tick",0);l(this,"bufferVersion",0);l(this,"_texture",null);l(this,"_textureSource",null);l(this,"_retiredBuffers",[]);l(this,"_slotWorldIds",[]);l(this,"_addCount",0);l(this,"_changed",!1);let e=s.initialBoneCapacity??256;this.data=new Float32Array(et(e*12))}get buffer(){return this._buffer??(this._buffer=new ce({data:this.data,usage:ur.BufferUsage.STORAGE|ur.BufferUsage.COPY_DST|ur.BufferUsage.COPY_SRC,label:"BonePit",shrinkToFit:!1}))}get bufferResource(){return this._bufferResource??(this._bufferResource=new ur.BufferResource({buffer:this.buffer}))}get texture(){return this._texture||this._initTexture()}_initTexture(){let{width:s,height:e}=Pr(this.data.length);return this._textureSource=new ur.BufferImageSource({resource:this.data,width:s,height:e,format:"rgba32float",scaleMode:"nearest",alphaMode:"no-premultiply-alpha"}),this._texture=new ur.Texture({source:this._textureSource}),this._texture}clear(){this._boneCount=0,this._addCount=0,this._tick++}add(s){if(s._bonePitTick===this._tick)return s._bonePitIndex;s._bonePitTick=this._tick;let e=this._boneCount,t=this._addCount++;return this._boneCount+=s.jointCount,s._bonePitIndex=e,!this._changed&&this._slotWorldIds[t]===s._worldId||(this._changed=!0,this._slotWorldIds[t]=s._worldId,this._ensureCapacity(this._boneCount),this.data.set(s.worldMatrix,e*12)),e}update(){if(this._slotWorldIds.length!==this._addCount&&(this._slotWorldIds.length=this._addCount),!this._changed||(this._changed=!1,this._boneCount===0))return;let s=this._boneCount*12;this._buffer?.update(s*4,0),this._textureSource&&xt(this._textureSource,0,s)}_ensureCapacity(s){let e=s*12;if(e<=this.data.length)return;let t=this.data.length;for(;t<e;)t*=2;t=et(t);let r=new Float32Array(t);if(r.set(this.data),this.data=r,this._buffer&&(this._retiredBuffers.push(this._buffer),this._buffer=null,this._bufferResource=null),this.bufferVersion++,this._textureSource){let{width:i,height:o}=Pr(this.data.length);this._textureSource.resource=this.data,(this._textureSource.width!==i||this._textureSource.height!==o)&&this._textureSource.resize(i,o),this._textureSource.update()}}_freeRetired(){for(let s=0;s<this._retiredBuffers.length;s++)this._retiredBuffers[s].destroy();this._retiredBuffers.length=0}unload(){this.data&&(this._buffer?.unload(),this._textureSource?.unload(),this._freeRetired())}destroy(){this.data&&(this._bufferResource?.destroy(!1),this._buffer?.destroy(),this._freeRetired(),this._texture?.destroy(!0),this.data=null,this._slotWorldIds=null,this._buffer=null,this._bufferResource=null,this._texture=null,this._textureSource=null)}};Cu();Tu();Sm();Cm();Pu();Mu();Dm();qo();Ru();Nt();Js();Fu();jn();Qe();$u();Im();km();Hu();Ce();Qe();var qx=A(R(),1);var Nx=.01,Ux=s=>s>0?s*s:0,$x=s=>{let e=s>Nx?s:Nx,t=e*e;return t*t},jx=(s,e,t)=>{let r=-t[8],i=-t[9],o=-t[10],a=1/Math.sqrt(r*r+i*i+o*o);s[e+8]=r*a,s[e+9]=i*a,s[e+10]=o*a},Rm=(s,e,t)=>{let r=s.worldTransform.elements;if(e[t]=r[12],e[t+1]=r[13],e[t+2]=r[14],Se(e,t+4,s.color,s.intensity),s.type==="directional")e[t+3]=0,e[t+7]=0,jx(e,t,r);else if(s.type==="point"){e[t+3]=1;let i=s;e[t+7]=Ux(i.range),e[t+15]=$x(i.radius)}else if(s.type==="spot"){e[t+3]=2;let i=s;e[t+7]=Ux(i.range),e[t+15]=$x(i.radius),jx(e,t,r);let o=i.coneAngle*qx.DEG_TO_RAD;e[t+11]=Math.cos(o),e[t+12]=Math.cos(o*(1-i.penumbra))}e[t+13]=s._shadowDataIndex,e[t+14]=je(s)},Wu=class{constructor(){l(this,"data",new Float32Array(512));l(this,"_count",0)}get count(){return this._count}reset(){this._count=0}add(s){Rm(s,this.data,this._count*16),this._count++}};Xu();Ju();var Zx=A(R(),1),Qx={r8unorm:[1,1],r8uint:[1,1],r8sint:[1,1],rg8unorm:[2,1],rg8uint:[2,1],rg8sint:[2,1],rgba8unorm:[8,1],"rgba8unorm-srgb":[8,1],rgba8uint:[4,1],rgba8sint:[4,1],bgra8unorm:[8,1],"bgra8unorm-srgb":[8,1],r16uint:[2,2],r16sint:[2,2],r16float:[2,2],rg16uint:[4,2],rg16sint:[4,2],rg16float:[4,2],rgba16uint:[8,2],rgba16sint:[8,2],rgba16float:[8,2],r32uint:[4,4],r32sint:[4,4],r32float:[4,4],rg32uint:[8,4],rg32sint:[8,4],rg32float:[8,4],rgba32uint:[16,4],rgba32sint:[16,4],rgba32float:[16,4],rgb10a2unorm:[8,4],rg11b10ufloat:[8,4]};function Qu(s,e,t){let r,i=1/0;if(t.type===Zx.RendererType.WEBGPU){let a=t.gpu.device.limits;r=a.maxColorAttachments,i=a.maxColorAttachmentBytesPerSample}else{let a=t.gl;r=Math.min(a.getParameter(a.MAX_DRAW_BUFFERS),a.getParameter(a.MAX_COLOR_ATTACHMENTS))}if(e.length>r)throw new Error(`RenderGraph: pass "${s}" attaches ${e.length} colour textures, over this GPU's limit of ${r}: ${e.map((a,n)=>a.label??`attachment ${n}`).join(", ")}. Each scene output adds one to the scene passes, so list fewer.`);let o=0;for(let a=0;a<e.length;a++){let n=Qx[e[a].format];n&&(o=Math.ceil(o/n[1])*n[1]+n[0])}if(o>i){let a=e.map((n,c)=>{let{label:u,format:d}=n;return`${u??`attachment ${c}`} (${d}, ${Qx[d]?.[0]??"?"} bytes)`});throw new Error(`RenderGraph: pass "${s}" needs ${o} bytes per pixel for its colour textures, over WebGPU's limit of ${i}: ${a.join(", ")}. Give scene outputs smaller formats or list fewer. rgba8unorm counts 8 bytes, the same as rgba16float; rg16float counts 4, rg8unorm 2 and r8unorm 1.`)}}var Zu=class{constructor(s){l(this,"_graph");l(this,"_current",null);l(this,"_targetColor");l(this,"_targetDepth");this._graph=s}get targetColor(){return this._mustBeInSetup("targetColor"),this._targetColor}get targetDepth(){return this._mustBeInSetup("targetDepth"),this._targetDepth}get defaultColor(){return this._graph.defaultColor}get defaultDepth(){return this._graph.defaultDepth}getSceneOutput(s){return this._graph.getSceneOutput(s)}writeColor(s){return this._mustBeInSetup("writeColor").accesses.push({handle:s,mode:"write_attachment"}),s}writeDepth(s){return this._mustBeInSetup("writeDepth").accesses.push({handle:s,mode:"write_attachment"}),s}produce(s){return this._mustBeInSetup("produce").accesses.push({handle:s,mode:"produce"}),s}readDepthAttachment(s){return this._mustBeInSetup("readDepthAttachment").accesses.push({handle:s,mode:"read_attachment"}),s}get globalTextureBindings(){return this._graph.globalTextureBindings}sample(s,e){let t=this._mustBeInSetup("sample");if(e.styleSlot!==void 0&&s._kind==="depth")throw new Error("PassBuilder.sample: a depth handle binds as a depth view, which has no sampler to bind beside it");return t.accesses.push({handle:s,mode:"sample",binding:e}),s}read(s){return this._mustBeInSetup("read").accesses.push({handle:s,mode:"read"}),s}sideEffect(){this._mustBeInSetup("sideEffect").hasSideEffect=!0}createColor(s={}){return this._mustBeInSetup("createColor"),this._graph.createColor(s)}createDepth(s={}){return this._mustBeInSetup("createDepth"),this._graph.createDepth(s)}_beginPass(s,e){if(this._current=s,e?.renderTexture){let t=this._graph._cameraTarget(e);this._targetColor=t.color,this._targetDepth=t.depth}else this._targetColor=this._graph.sceneColor,this._targetDepth=this._graph.sceneDepth}_endPass(){this._current=null}_mustBeInSetup(s){if(!this._current)throw new Error(`PassBuilder.${s}: called outside a pass.setup()`);return this._current}};var ey=A(R(),1);var ed=class{constructor(){l(this,"_targets",Object.create(null));l(this,"_ownedKeys",new Set)}get(s){let e=this._renderTargetKey(s);return this._targets[e]||(this._targets[e]=this._createRenderTarget(s),this._ownedKeys.add(e)),this._targets[e]}addToCache(s,e){let t=this._renderTargetKey(s);this._targets[t]=e,this._ownedKeys.delete(t)}reset(){this._releaseOwned();for(let s in this._targets)delete this._targets[s]}destroy(){this.reset()}_releaseOwned(){for(let s of this._ownedKeys)this._targets[s].destroy();this._ownedKeys.clear()}_createRenderTarget(s){let e={colorAttachments:[]};if(s.colors)for(let t=0;t<s.colors.length;t++)e.colorAttachments[t]={texture:s.colors[t].texture,storeOp:"store"};if(e.colorAttachments.length===0&&!s.depth)throw new Error("RenderTargetCache: cannot build a render target with no color or depth attachment");return s.depth&&(e.depthStencilAttachment={texture:s.depth.texture,depthReadOnly:s.depthReadOnly}),new ey.RenderTarget(e)}_renderTargetKey(s){let e=[];if(s.colors)for(let t=0;t<s.colors.length;t++)e.push(s.colors[t].texture.uid);return s.depth&&e.push(`depth${s.depth.texture.uid}${s.depthReadOnly?"_ro":""}`),e.join("_")}};Kc();ke();Ys();Nt();Xu();Ju();var ie=A(R(),1);var td="depth24plus-stencil8",T1=new ie.Rectangle,D1={target:null,flipY:!1,frame:null},zm={},Gm=[{texture:ie.Texture.EMPTY.source}],Om={texture:ie.Texture.EMPTY.source},rd={target:null,viewport:new ie.Rectangle,colorSource:null,depthSource:null};function Vm(s,e,t){return t.x=Math.round(s.x*e),t.y=Math.round(s.y*e),t.width=Math.max(1,Math.round(s.width*e)),t.height=Math.max(1,Math.round(s.height*e)),t}var sd=class{constructor(s){l(this,"_resources",[]);l(this,"_passes",[]);l(this,"_builder");l(this,"_renderTargetCache",new ed);l(this,"_defaultCacheKey",{colors:[{texture:ie.Texture.EMPTY.source}],depth:{texture:ie.Texture.EMPTY.source}});l(this,"_defaultCacheKeyReadOnlyDepth",{colors:this._defaultCacheKey.colors,depth:this._defaultCacheKey.depth,depthReadOnly:!0});l(this,"_cameraTargets",new Map);l(this,"_sceneDrawTarget",null);l(this,"_camerasSeen",new Set);l(this,"_cameraTargetColors",new Set);l(this,"sceneColor");l(this,"sceneDepth");l(this,"sceneOutputs");l(this,"resolution",1);l(this,"_sceneOutputsByName",new Map);l(this,"_clearValueById",Object.create(null));l(this,"_sceneColorOptions");l(this,"defaultColor");l(this,"defaultDepth");l(this,"_lastColorUid",-1);l(this,"_lastDepthUid",-1);l(this,"_lastWidth",-1);l(this,"_lastHeight",-1);l(this,"_activePasses",[]);l(this,"_acquireAt",[]);l(this,"_releaseAt",[]);l(this,"_firstUseByResId",new Int32Array(0));l(this,"_lastUseByResId",new Int32Array(0));l(this,"_firstWriterByResId",new Int32Array(0));l(this,"_lastWriterByResId",new Int32Array(0));l(this,"_lastWrittenHandleByResId",[]);l(this,"_depthResolveByResId",[]);l(this,"_depthResolvedAtByResId",new Int32Array(0));l(this,"_resolveTick",0);l(this,"_limitsChecked",!1);l(this,"_resolveCandidates",[]);l(this,"_resolveStack",[]);l(this,"_savedBind");l(this,"_bindOptions",{target:null,clear:ie.CLEAR.NONE,frame:void 0,flipY:!1});l(this,"_destroyed",!1);l(this,"globalTextureBindings");this.globalTextureBindings=s.globalTextureBindings,this.defaultColor=this.importColor(s.defaultColor),this.defaultDepth=this.importDepth(s.defaultDepth);let e=s.sceneColor;if(this.sceneColor=e?this.createColor(e):this.defaultColor,this.sceneDepth=s.sceneDepth?this.createDepth(s.sceneDepth):this.defaultDepth,this._sceneColorOptions=e??null,this.sceneOutputs=s.sceneOutputs??[],this.sceneOutputs.length>0){if(!e)throw new Error("RenderGraph: sceneOutputs need a sceneColor. The scene passes attach each output beside the scene colour, and the screen can't hold extra attachments, so give the graph a `sceneColor` and `sceneDepth`, as createDefaultGraph3D does whenever a pass requires an output.");for(let t of this.sceneOutputs){Zi(t);let r=this.createColor({width:e.width,height:e.height,antialias:e.antialias,format:t.format,scaleMode:t.format.includes("int")?"nearest":void 0,label:t.name});this._sceneOutputsByName.set(t.name,{output:t,color:r}),t.clearValue&&(this._clearValueById[r._id]=t.clearValue)}}this._builder=new Zu(this)}get sceneIsLinear(){let s=this._sceneColorOptions?.format;return s!==void 0&&Ar(s)}getSceneOutput(s){let e=this._sceneOutputsByName.get(s.name);if(!e)throw new Error(`RenderGraph.getSceneOutput: this graph doesn't attach '${s.name}'. List it in the pass's \`requiredOutputs\`, so the view attaches it. A custom graph builder forwards \`options.passes\` to createDefaultGraph3D, or gives the output to its RenderGraph's \`sceneOutputs\` option.`);return e.color}hasSceneOutput(s){let e=this._sceneOutputsByName.get(s.name);return e!==void 0&&eo(e.output,s)}importColor(s){return this._importResource("color",s)}importDepth(s){return this._importResource("depth",s)}createColor(s={}){let e=s.format??this._sceneColorOptions?.format;return this._createTransient("color",this._describe("color",{...s,format:e}))}createDepth(s={}){return this._createTransient("depth",this._describe("depth",s))}_cameraTarget(s){if(!s.renderTexture)throw new Error("RenderGraph._cameraTarget: this camera has no renderTexture.");let e=this._cameraTargets.get(s);if(e)return e;let t={width:0,height:0,format:this._cameraTargetFormat(s),label:"cameraTarget"},r={width:0,height:0,format:td,label:"cameraTargetDepth"},i=o=>{let{frame:a,source:n}=s.renderTexture;return o.width=Math.max(1,Math.round(a.width*n.resolution)),o.height=Math.max(1,Math.round(a.height*n.resolution)),o};return e={color:this._createTransient("color",()=>(t.format=this._cameraTargetFormat(s),t.antialias=s.renderTexture.source.antialias,i(t))),depth:this._createTransient("depth",()=>(r.antialias=s.renderTexture.source.antialias,i(r))),texture:this._importResource("color",()=>s.renderTexture),draw:null},this._cameraTargetColors.add(e.color._id),this._cameraTargets.set(s,e),e}_cameraTargetFormat(s){return this.sceneIsLinear?this._sceneColorOptions.format:s.renderTexture.source.format}_drawTarget(s,e){let t=s?.renderTexture?this._cameraTarget(s):null,r=this._resources[(t?.color??this.sceneColor)._id],i=this._resources[(t?.depth??this.sceneDepth)._id],o=this._liveSource(r,e),a=this._liveSource(i,e),n=t?t.draw:this._sceneDrawTarget;if(n===null||n.colorSource!==o||n.depthSource!==a){o&&(Gm[0].texture=o),a&&(Om.texture=a),zm.colors=o?Gm:void 0,zm.depth=a?Om:void 0;let u=this._renderTargetCache.get(zm);Gm[0].texture=ie.Texture.EMPTY.source,Om.texture=ie.Texture.EMPTY.source,n===null?(n={target:u,viewport:new ie.Rectangle,colorSource:o,depthSource:a},t?t.draw=n:this._sceneDrawTarget=n):(n.target=u,n.colorSource=o,n.depthSource=a)}let c=(r.kind==="transient"?r.texture:null)??(i.kind==="transient"?i.texture:null);return c?Vm(c.frame,c.source.resolution,n.viewport):n.viewport.copyFrom(e.viewport),n}get passes(){let s=[];for(let e=0;e<this._passes.length;e++)s.push(this._passes[e].pass);return s}setViewportUvScale(s,e,t){let r=ie.TexturePool.getOptimalSize(s,e);t.x=s/r.width,t.y=e/r.height}sceneViewport(s,e){let t=this._sceneColorOptions;return t?(e.x=0,e.y=0,this._contentSize(t,this.resolution,s,e)):e.copyFrom(s.viewport)}_contentSize(s,e,t,r){let i=t.defaultTarget.colorTexture.source.resolution,o=s.width??t.viewport.width/i,a=s.height??t.viewport.height/i;return r.width=Math.max(1,Math.round(o*e)),r.height=Math.max(1,Math.round(a*e)),r}_describe(s,e){let t=s==="depth",r=e.scaleMode??(t?"nearest":void 0),i={width:0,height:0,format:td,autoGenerateMipmaps:e.autoGenerateMipmaps??!1,label:e.label??(t?"depthTransient":"colorTransient")};return r&&(i.scaleMode=r),e.antialias&&(i.antialias=!0),o=>{let a=typeof e.resolution=="number"?e.resolution:this.resolution;return this._contentSize(e,a,o,i),i.format=e.format??(t?td:o.defaultTarget.colorTexture.source.format??"bgra8unorm"),i}}addPass(s){let e={accesses:[],hasSideEffect:!1};this._passes.push({pass:s,record:e,dependsOn:[],isAnchored:!1,attachments:null,colorHandles:[],depthHandle:null,sampleAccesses:[],lastSampleSourceUids:[],cachedTarget:null,candidateTick:0,neededTick:0,copyCameras:[],finishedColors:[],depthResolves:[],resolvesColor:!1}),this._builder._beginPass(e,s.camera);try{s.setup(this._builder)}finally{this._builder._endPass()}return s}compile(){this._limitsChecked=!1;for(let r=0;r<this._passes.length;r++){let i=this._passes[r];i.dependsOn.length=0,i.isAnchored=i.record.hasSideEffect,i.attachments=null,i.colorHandles.length=0,i.depthHandle=null,i.sampleAccesses.length=0,i.lastSampleSourceUids.length=0,i.cachedTarget=null}let s=Object.create(null),e=Object.create(null);for(let r=0;r<this._passes.length;r++){let i=this._passes[r],o=i.record.accesses,a=!1,n=!1;for(let u=0;u<o.length;u++){let d=o[u],h=d.handle._id;if(d.mode==="write_attachment"||d.mode==="produce"){let p=s[h]??(s[h]=[]),f=p[p.length-1];f&&f!==i&&!i.dependsOn.includes(f)&&i.dependsOn.push(f),p.push(i),(this._resources[h].kind==="imported"||this._cameraTargetColors.has(h))&&(i.isAnchored=!0)}else{for(let f=0;f<o.length;f++){let m=o[f];if(f!==u&&(m.mode==="write_attachment"||m.mode==="produce")&&m.handle._id===h)throw new Error(`RenderGraph.compile: pass "${i.pass.name}" both writes and reads (mode=${d.mode}) the same resource (id ${h}). A texture can only be one of (writable attachment) or (sampled / read-only) within a single pass.`)}let p=s[h];if(p)for(let f=0;f<p.length;f++){let m=p[f];m!==i&&!i.dependsOn.includes(m)&&i.dependsOn.push(m)}d.mode==="sample"&&(i.sampleAccesses.push(d),i.lastSampleSourceUids.push(-1),d.handle._kind==="depth"&&this._resources[h].kind==="transient"&&this._ensureDepthResolve(d.handle))}if(d.mode==="write_attachment")a=!0,d.handle._kind==="color"?i.colorHandles.push(d.handle):i.depthHandle=d.handle;else if(d.mode==="read_attachment")a=!0,i.depthHandle=d.handle,n=!0;else continue;this._resources[h].kind==="transient"&&(e[h]??(e[h]=i))}if(!a)continue;let c={};if(i.colorHandles.length>0){let u=[];for(let d=0;d<i.colorHandles.length;d++)u.push({texture:ie.Texture.EMPTY.source});c.colors=u}i.depthHandle!==null&&(c.depth={texture:ie.Texture.EMPTY.source},n&&(c.depthReadOnly=!0)),i.attachments=c}let t=this.globalTextureBindings.opaqueDepth.group;for(let r=0;r<this._passes.length;r++){let i=this._passes[r];for(let o=0;o<i.sampleAccesses.length;o++){let a=i.sampleAccesses[o],n=e[a.handle._id];if(a.binding.group===t&&n)throw new Error(`RenderGraph.compile: pass "${i.pass.name}" samples resource ${a.handle._id} through the view's global bind group, and pass "${n.pass.name}" attaches it. The global group stays bound while every pass draws, so a texture it holds cannot also be a render target. Sample it through a bind group the pass owns.`)}}}run(s){this.resolve(s),this.prepareCameras(s),this.execute(s)}resolve(s){this._activePasses.length=0,this._limitsChecked||this._assertAttachmentLimits(s);let e=++this._resolveTick,t=this._resolveCandidates;t.length=0;for(let f=0;f<this._passes.length;f++){let m=this._passes[f];(m.pass.condition?.(s)??!0)&&(m.candidateTick=e,t.push(m))}if(t.length===0)return;let r=this._resolveStack;r.length=0;for(let f=0;f<t.length;f++){let m=t[f];m.isAnchored&&(m.neededTick=e,r.push(m))}for(;r.length>0;){let f=r.pop().dependsOn;for(let m=0;m<f.length;m++){let g=f[m];g.candidateTick!==e||g.neededTick===e||(g.neededTick=e,r.push(g))}}for(let f=0;f<this._passes.length;f++){let m=this._passes[f];m.neededTick===e&&this._activePasses.push(m)}let i=this._activePasses.length;for(;this._acquireAt.length<i;)this._acquireAt.push([]),this._releaseAt.push([]);for(let f=0;f<i;f++)this._acquireAt[f].length=0,this._releaseAt[f].length=0,this._activePasses[f].copyCameras.length=0,this._activePasses[f].finishedColors.length=0,this._activePasses[f].depthResolves.length=0,this._activePasses[f].resolvesColor=!1;let o=this._resources.length;this._firstUseByResId.length<o&&(this._firstUseByResId=new Int32Array(o),this._lastUseByResId=new Int32Array(o),this._firstWriterByResId=new Int32Array(o),this._lastWriterByResId=new Int32Array(o),this._lastWrittenHandleByResId.length=o,this._depthResolvedAtByResId=new Int32Array(o));let a=this._firstUseByResId,n=this._lastUseByResId,c=this._firstWriterByResId,u=this._lastWriterByResId,d=this._lastWrittenHandleByResId,h=this._depthResolvedAtByResId;a.fill(-1,0,o),n.fill(-1,0,o),c.fill(-1,0,o),u.fill(-1,0,o),h.fill(-1,0,o);for(let f=0;f<i;f++){let m=this._activePasses[f].record.accesses;for(let g=0;g<m.length;g++){let _=m[g],x=_.handle._id,y=this._resources[x];if(y.kind==="transient"&&(a[x]===-1&&(a[x]=f),n[x]=f),_.mode==="write_attachment"||_.mode==="produce")c[x]===-1&&(c[x]=f),u[x]=f,y.type==="color"&&(d[x]=_.handle);else if(_.mode==="sample"&&_.handle._kind==="depth"&&y.kind==="transient"&&u[x]!==-1&&y.describe(s).antialias){let b=u[x],w=this._depthResolveByResId[x]._id;h[x]!==b&&(h[x]=b,this._activePasses[b].depthResolves.push(_.handle),a[w]===-1&&(a[w]=b)),n[w]=f}else _.mode==="sample"&&_.handle._kind==="color"&&y.kind==="transient"&&u[x]!==-1&&!this._activePasses[u[x]].resolvesColor&&y.describe(s).antialias&&(this._activePasses[u[x]].resolvesColor=!0)}}for(let f=0;f<o;f++){let m=a[f];m!==-1&&(this._acquireAt[m].push(f),this._releaseAt[n[f]].push(f));let g=u[f];g!==-1&&this._resources[f].type==="color"&&this._activePasses[g].finishedColors.push(d[f])}let p=this._camerasSeen;p.clear();for(let f=i-1;f>=0;f--){let m=this._activePasses[f],g=m.pass.camera;if(!g?.renderTexture||p.has(g))continue;let _=this._cameraTarget(g);u[_.color._id]===f&&(p.add(g),m.copyCameras.push(g),m.finishedColors.push(_.texture))}}prepareCameras(s){Yn(s.view3d.camera,s);for(let e=0;e<this._activePasses.length;e++){let t=this._activePasses[e].pass.camera;t&&(ta(t,s),Yn(t,s))}}execute(s){this._maybeResetRenderTargetCache(s),this._prepareDefaultTarget(s);let e=s.renderer,t=e.renderPipes.view3d,r=this._savedBind=e.renderTarget.getBindState(this._savedBind),i=r.target,o=!!r.flipY,a=this._bindOptions,n=e.renderTarget.isFrontFaceInverted(s.defaultTarget,o),c=n!==(e.type===ie.RendererType.WEBGL);s.defaultFrontFaceInverted=n;for(let u=0;u<this._activePasses.length;u++)this._activePasses[u].pass.prepare?.(s);for(let u=0;u<this._activePasses.length;u++){let d=this._activePasses[u],{pass:h}=d,p=this._acquireAt[u];for(let C=0;C<p.length;C++){let D=this._resources[p[C]],P=D.describe(s),I=ie.TexturePool.getOptimalTexture(P);P.label&&(I.source.label=P.label),D.texture=I}let{target:f,flipY:m,frame:g}=this._resolveTarget(d,u,s,c,o);if(f===s.defaultTarget)s.activeTarget!==f&&(a.target=i,a.clear=ie.CLEAR.NONE,a.frame=de(s.view3d.camera).frame,a.flipY=o,e.renderTarget.bind(a),s.activeTarget=f,s.activeViewport=s.viewport);else if(f!==null&&f!==s.activeTarget){let C=this._resolveClear(d,u);if(a.target=f,a.clear=C,a.frame=g??void 0,a.flipY=m,e.renderTarget.bind(a),(C&ie.CLEAR.DEPTH)!==0&&d.depthHandle!==null&&d.depthHandle._id===this.sceneDepth._id&&(s.needsDepthClear=!1),s.activeTarget=f,g){let D=(f.colorTexture?.source??f.depthStencilTexture.source).resolution;s.activeViewport=Vm(g,D,T1)}}let _=d.sampleAccesses,x=d.lastSampleSourceUids;for(let C=0;C<_.length;C++){let D=_[C],P=D.binding,I=D.handle;I._kind==="depth"&&this._depthResolvedAtByResId[I._id]!==-1&&(I=this._depthResolveByResId[I._id]);let k=this._bindResource(I,s);P.group.setResource(k,P.slot),P.styleSlot!==void 0&&P.group.setResource(k.style,P.styleSlot);let E=k,L=E?.source?.uid??E?.uid??-1;if(L!==x[C]&&(x[C]=L,e.type===ie.RendererType.WEBGPU&&h.bit!==void 0)){let G=s.view3d._meshBatches;for(let V=0;V<G.length;V++){let H=G[V].drawLists[h.bit];H&&H.gpuData.bundleDirtyId++}}}let y=f!==null&&h.camera&&h.camera!==s.view3d.camera?h.camera:null,b=y&&Zo(y,s,s.activeViewport,this.resolution);if(y===null)h.render(s);else if(b){let C=s.activeViewport;t.setViewport(b),s.activeViewport=b,h.render(s),s.activeViewport=C,t.setViewport(C)}let w=d.depthResolves;for(let C=0;C<w.length;C++)this._resolveDepth(d,w[C],f,t,s);let v=w.length>0;!v&&d.resolvesColor&&(t.resolveColor(),v=!0);let S=d.copyCameras;for(let C=0;C<S.length;C++){let D=S[C],P=D.renderTexture,I=this._drawTarget(D,s),k=P.source.format;this._cameraTargetFormat(D)===k?t.copyColor(I,P,s):(!v&&I.target.colorTexture.source.antialias&&(t.resolveColor(),v=!0),t.outputColor(I,P,s,Ar(k)?null:s.view3d.toneMapping))}let T=d.finishedColors;for(let C=0;C<T.length;C++){let D=T[C],P=this.getTexture(D,s).source;!v&&P.antialias&&this._resources[D._id].kind==="transient"&&!this._cameraTargetColors.has(D._id)&&(t.resolveColor(),v=!0),P.autoGenerateMipmaps&&t.generateMips(D,s)}let B=this._releaseAt[u];for(let C=0;C<B.length;C++){let D=this._resources[B[C]];ie.TexturePool.returnTexture(D.texture),D.texture=null}}e.renderTarget.bind(r),s.activeTarget=null,a.target=null,a.frame=void 0}unload(){if(!this._destroyed)for(let s=0;s<this._passes.length;s++)this._passes[s].pass.unload?.()}destroy(){if(!this._destroyed){this._destroyed=!0,this._releaseTransients();for(let s=0;s<this._passes.length;s++)this._passes[s].pass.destroy?.();this._renderTargetCache.destroy();for(let s=0;s<this._resources.length;s++){let e=this._resources[s];e.cachedTexture&&(e.cachedTexture.destroy(!1),e.cachedTexture=null),e.cachedDepthView&&(e.cachedDepthView.destroy(),e.cachedDepthView=null,e.cachedDepthViewSource=null)}this._resources=null,this._passes=null,this._activePasses=null,this._cameraTargets=null,this._cameraTargetColors=null,this._sceneDrawTarget=null}}_bindResource(s,e){let t=this.getTexture(s,e).source;if(s._kind!=="depth")return t;let r=this._resources[s._id];return r.cachedDepthViewSource!==t&&(r.cachedDepthView?.destroy(),r.cachedDepthView=new ie.TextureView(t,{aspect:"depth-only"}),r.cachedDepthViewSource=t),r.cachedDepthView}getTexture(s,e){let t=this._resources[s._id];if(t.kind==="transient"){if(t.texture===null)throw new Error(`RenderGraph.getTexture: '${t.describe(e).label}' isn't alive here. A graph texture only exists inside the render of a pass that declared it, with b.read, b.sample or a write, so resolve it there and use it before render returns.`);return t.texture}let r=t.getter(e);if(r instanceof ie.Texture)return r;let i=r.source;return(!t.cachedTexture||t.cachedTexture.source!==i)&&(t.cachedTexture?.destroy(!1),t.cachedTexture=new ie.Texture({source:i})),t.cachedTexture}_assertAttachmentLimits(s){let e=s.renderer;for(let t=0;t<this._passes.length;t++){let r=this._passes[t];if(r.colorHandles.length<2)continue;let i=[];for(let o=0;o<r.colorHandles.length;o++){let a=this._resources[r.colorHandles[o]._id];i.push(a.kind==="transient"?a.describe(s):a.getter(s).source)}Qu(r.pass.name,i,e)}this._limitsChecked=!0}_attachmentSource(s,e){if(s.kind==="imported")return s.getter(e).source;if(s.texture===null)throw new Error("RenderGraph._resolveTarget: a transient attachment has not been allocated");return s.texture.source}_liveSource(s,e){return s.kind==="transient"&&s.texture===null?null:this._attachmentSource(s,e)}_importResource(s,e){let t=this._resources.length;return this._resources.push({kind:"imported",type:s,getter:e,cachedTexture:null,cachedDepthView:null,cachedDepthViewSource:null}),{_kind:s,_id:t}}_ensureDepthResolve(s){let e=s._id;if(this._depthResolveByResId[e])return;let t=this._resources[e],r={width:0,height:0,format:td,scaleMode:"nearest"};this._depthResolveByResId[e]=this._createTransient("depth",i=>{let o=t.describe(i);return r.width=o.width,r.height=o.height,r.format=o.format,r.label??(r.label=`${o.label??"depthTransient"}Resolve`),r})}_resolveDepth(s,e,t,r,i){if(t===null||s.depthHandle===null||s.depthHandle._id!==e._id)throw new Error(`RenderGraph: pass "${s.pass.name}" is the last writer of a multisampled depth before a pass samples it, but doesn't attach it; a multisampled depth is resolved from the target that drew it.`);let{frame:o,source:a}=this.getTexture(e,i),n=this.getTexture(this._depthResolveByResId[e._id],i);rd.target=t,Vm(o,a.resolution,rd.viewport),r.copyDepth(rd,n,i),rd.target=null}_createTransient(s,e){let t=this._resources.length;return this._resources.push({kind:"transient",type:s,describe:e,texture:null,cachedTexture:null,cachedDepthView:null,cachedDepthViewSource:null}),{_kind:s,_id:t}}_resolveTarget(s,e,t,r,i){let o=D1,a=s.attachments;if(a===null)return o.target=null,o.flipY=i,o.frame=null,o;let n=s.colorHandles,c=!1,u=null,d=i;if(a.colors)for(let h=0;h<n.length;h++){let p=n[h]._id,f=this._resources[p],m=this._attachmentSource(f,t);u===null&&f.kind==="transient"&&(u=f.texture.frame,d=this._cameraTargetColors.has(p)?i:r),a.colors[h].texture!==m&&(a.colors[h].texture=m,c=!0)}if(s.depthHandle!==null){let h=this._resources[s.depthHandle._id],p=this._attachmentSource(h,t);u===null&&h.kind==="transient"&&(u=h.texture.frame,d=r),a.depth.texture!==p&&(a.depth.texture=p,c=!0)}return o.flipY=d,(c||s.cachedTarget===null)&&(s.cachedTarget=this._renderTargetCache.get(a)),o.target=s.cachedTarget,a.colors&&o.target!==t.defaultTarget&&this._setColorAttachments(o.target,s,e),o.frame=u,o}_inputClamp(s,e,t){if(this._resources[s._id].kind!=="transient")throw new Error(`RenderGraph._inputClamp: resource ${s._id} is imported, not a transient`);let{frame:r,source:i}=this.getTexture(s,e),o=.5/i.pixelWidth,a=.5/i.pixelHeight;t[0]=o,t[1]=a,t[2]=r.width/i.pixelWidth-o,t[3]=r.height/i.pixelHeight-a}_invalidatePerPassTargets(){for(let s=0;s<this._passes.length;s++)this._passes[s].cachedTarget=null;for(let s of this._cameraTargets.values())s.draw=null;this._sceneDrawTarget=null}_prepareDefaultTarget(s){s.defaultTarget.ensureDepthStencilTexture();let e=s.defaultTarget.colorTexture.source,t=s.defaultTarget.depthStencilTexture.source,r=this._defaultCacheKey;r.colors[0].texture===e&&r.depth.texture===t||(r.colors[0].texture=e,r.depth.texture=t,this._renderTargetCache.addToCache(r,s.defaultTarget),this._renderTargetCache.addToCache(this._defaultCacheKeyReadOnlyDepth,s.defaultTarget))}_setColorAttachments(s,e,t){let r=s.colorAttachments,i=r.length>1;for(let o=0;o<r.length;o++){let a=r[o],n=e.colorHandles[o]._id,c=this._clearValueById[n];if(a.clearValue!==c&&(a.clearValue=c),i){let u=this._effectiveLoadOp(n,t);a.loadOp!==u&&(a.loadOp=u)}}}_resolveClear(s,e){let t=s.record.accesses,r=!1,i=!1;for(let o=0;o<t.length;o++){let a=t[o];a.mode==="write_attachment"&&this._effectiveLoadOp(a.handle._id,e)==="clear"&&(a.handle._kind==="color"?r=!0:a.handle._kind==="depth"&&(i=!0))}return r&&i?ie.CLEAR.ALL:r?ie.CLEAR.COLOR:i?ie.CLEAR.DEPTH:ie.CLEAR.NONE}_effectiveLoadOp(s,e){return this._firstWriterByResId[s]!==e?"load":this._resources[s].kind==="transient"||s===this.defaultDepth._id?"clear":"load"}_maybeResetRenderTargetCache(s){let e=s.defaultTarget.colorTexture.source,t=s.defaultTarget.depthStencilTexture?.source,r=e.uid,i=t?t.uid:-1,o=this._lastColorUid!==-1&&r!==this._lastColorUid,a=this._lastDepthUid!==-1&&i!==this._lastDepthUid,n=this._lastWidth!==-1&&(e.pixelWidth!==this._lastWidth||e.pixelHeight!==this._lastHeight);(o||a||n)&&(this._renderTargetCache.reset(),this._invalidatePerPassTargets(),this._defaultCacheKey.colors[0].texture=ie.Texture.EMPTY.source,this._defaultCacheKey.depth.texture=ie.Texture.EMPTY.source),this._lastColorUid=r,this._lastDepthUid=i,this._lastWidth=e.pixelWidth,this._lastHeight=e.pixelHeight}_releaseTransients(){for(let s=0;s<this._passes.length;s++){let e=this._passes[s].sampleAccesses;for(let t=0;t<e.length;t++){let r=e[t];if(this._resources[r.handle._id].kind!=="transient")continue;let i=r.binding,o=r.handle._kind==="depth"?rs:ie.Texture.EMPTY.source;i.group.setResource(o,i.slot),i.styleSlot!==void 0&&i.group.setResource(ie.Texture.EMPTY.source.style,i.styleSlot)}}}};Nm();Xn();var od=A(R(),1),ad={name:"background",attributes:{aPosition:"float32x3"},interStage:{vDir:"vec3<f32>"},bindings:{background:{uCube:"texture_cube<f32>",uCubeSampler:"sampler"}}},Jn={name:"backgroundGradient",attributes:{aPosition:"float32x3"},interStage:{vDir:"vec3<f32>"},bindings:{background:{uSkyColor:"vec3<f32>",uGroundColor:"vec3<f32>",uUp:"vec3<f32>"}}},ty=`#version 300 es

{{header}}

void main() {
  vDir = aPosition;

  mat4 view = uViewMatrix;
  view[3].xyz = vec3(0.0);

  vec4 clip = uProjectionMatrix * view * vec4(aPosition, 1.0);
  gl_Position = clip.xyww;
}
`,nd={vertex:ty,fragment:`#version 300 es

{{header}}

out vec4 fragColor;

void main() {
  vec4 sampleColor = texture(uCube, normalize(vDir));
  vec3 sampleLinear = decodeToLinear(sampleColor.rgb);
  vec3 finalColor = sampleLinear * uExposure;
  {{end}}
  fragColor = vec4(finalColor, sampleColor.a);
}
`},cd={vertex:ty,fragment:`#version 300 es

{{header}}

out vec4 fragColor;

void main() {
  float t = dot(normalize(vDir), uUp) * 0.5 + 0.5;
  vec3 finalColor = mix(uGroundColor, uSkyColor, t) * uExposure;
  {{end}}
  fragColor = vec4(finalColor, 1.0);
}
`};function ld(){let e=[],t=r=>{let i=[0,1,2,0,2,3];for(let o=0;o<i.length;o++){let a=r[i[o]];e.push(a[0],a[1],a[2])}};return t([[1,-1,-1],[1,-1,1],[1,1,1],[1,1,-1]]),t([[-1,-1,1],[-1,-1,-1],[-1,1,-1],[-1,1,1]]),t([[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1]]),t([[-1,-1,1],[1,-1,1],[1,-1,-1],[-1,-1,-1]]),t([[-1,-1,1],[-1,1,1],[1,1,1],[1,-1,1]]),t([[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,-1]]),new od.Geometry({attributes:{aPosition:e}})}function ud(){let s=new od.State;return s.depthTest=!1,s.depthMask=!1,s.culling=!1,s.blend=!1,s}le();ke();Ce();Ys();Nt();Xn();var zr=A(R(),1);var ry=`
@vertex
fn mainVertex(input: VertexInput) -> VertexOutput {
  var output: VertexOutput;

  output.vDir = input.aPosition;

  var view = camera.uViewMatrix;
  view[3] = vec4<f32>(0.0, 0.0, 0.0, view[3].w);

  let clip = camera.uProjectionMatrix * view * vec4<f32>(input.aPosition, 1.0);
  output.position = vec4<f32>(clip.x, clip.y, clip.w, clip.w);

  return output;
}
`,M1={bindGroups:[{name:"global",ubo:!0},"camera","background"],gpu:`
{{header}}
${ry}
@fragment
fn mainFragment(input: FragmentInput) -> @location(0) vec4<f32> {
  let sample = textureSample(uCube, uCubeSampler, normalize(input.vDir));
  let sampleLinear = decodeToLinear(sample.rgb);
  var finalColor = sampleLinear * global.uExposure;
  {{fragmentEnd}}
  return vec4<f32>(finalColor, sample.a);
}
`,gl:nd},I1={bindGroups:[{name:"global",ubo:!0},"camera","background"],gpu:`
{{header}}
${ry}
@fragment
fn mainFragment(input: FragmentInput) -> @location(0) vec4<f32> {
  let t = dot(normalize(input.vDir), background.uUp) * 0.5 + 0.5;
  var finalColor = mix(background.uGroundColor, background.uSkyColor, t) * global.uExposure;
  {{fragmentEnd}}
  return vec4<f32>(finalColor, 1.0);
}
`,gl:cd},dd=class extends Ge{constructor(e){super({renderer:e.renderer,name:"background",description:"Draws the View3D cubemap, hemisphere or colour background behind scene geometry.",bit:q.BACKGROUND,camera:e.camera,attachedOutputs:e.attachedOutputs});l(this,"_geometry");l(this,"_state");l(this,"_cubeBindGroup");l(this,"_skyColor",new Float32Array(3));l(this,"_groundColor",new Float32Array(3));l(this,"_up",new Float32Array(3));l(this,"_gradientUniforms");l(this,"_gradientBindGroup");l(this,"_shader",null);l(this,"_cachedToneBit",null);l(this,"_cachedBackgroundBit",null);l(this,"_cachedDecodeBit",null);l(this,"_destroyed",!1);this._geometry=ld(),this._state=ud(),this._cubeBindGroup=new zr.BindGroup({uCube:Ue.source,uCubeSampler:Ue.source.style}),this._gradientUniforms=new zr.UniformGroup({uSkyColor:{value:this._skyColor,type:"vec3<f32>"},uGroundColor:{value:this._groundColor,type:"vec3<f32>"},uUp:{value:this._up,type:"vec3<f32>"}}),this._gradientBindGroup=new zr.BindGroup({background:this._gradientUniforms})}setup(e){this._writeTarget(e)}condition(e){return e.view3d.background!==null}render(e){let{view3d:t}=e,r=t.background;if(r===null)return;let i,o,a,n=null;r instanceof zr.CubeTexture?(i=ad,n=cr(!Ar(r.source.format)),o=M1,this._cubeBindGroup.setResource(r.source,"uCube"),this._cubeBindGroup.setResource(r.source.style,"uCubeSampler"),a=this._cubeBindGroup):(i=Jn,o=I1,typeof r=="number"?(Se(this._skyColor,0,zr.Color.shared.setValue(r)),this._groundColor.set(this._skyColor),this._up.fill(0)):bs(r,this._skyColor,this._groundColor,this._up),a=this._gradientBindGroup);let c=t._toneMappingBit;if(this._shader&&(this._cachedToneBit!==c||this._cachedBackgroundBit!==i||this._cachedDecodeBit!==n)&&(this._shader.destroy(),this._shader=null),!this._shader){let u=[i];n&&u.push(n),c&&u.push(c),this._shader=this.pipe.renderer.material3d.compilePassShader(u,o),this._cachedToneBit=c,this._cachedBackgroundBit=i,this._cachedDecodeBit=n,i===Jn&&(this._cubeBindGroup.setResource(Ue.source,"uCube"),this._cubeBindGroup.setResource(Ue.source.style,"uCubeSampler"))}this._shader.groups[0]=e.globalBindGroup,this._shader.groups[1]=de(this.camera??t.camera).bindGroup,this._shader.groups[2]=a,this.pipe.renderGeometry(this._geometry,this._shader,this._state)}unload(){this._gradientUniforms.buffer?.unload()}destroy(){this._destroyed||(this._destroyed=!0,this._shader?.destroy(),this._shader=null,this._geometry.destroy(!0),this._cubeBindGroup.destroy(),this._gradientBindGroup.destroy(),this._gradientUniforms.buffer?.destroy())}};$m();pd();le();pd();var Ze=class extends Ge{constructor(e){super(e);l(this,"_forward");l(this,"cullResults",new ra);this._forward={bit:this.bit,bindsMaterial:!this.descriptor?.shaderDescriptor&&(this.bit&q.MATERIAL_PASS_MASK)!==0,cullResults:this.cullResults,camera:this.camera,sort:e.sort,cache:e.cache},this._updatesViewKey=e.sort==="key"}setup(e){this._writeTarget(e)}condition(e){let t=e.view3d._meshBatches;for(let r=0;r<t.length;r++){let i=t[r].drawLists[this.bit];if(i&&i.view.count>0)return!0}return!1}prepare(e){this.pipe.prepareForward(this._forward,e)}render(e){this.pipe.renderForward(this._forward,e)}unload(){this.cullResults.unload()}destroy(){this.cullResults.release(),super.destroy()}};le();var fd=class extends Ze{constructor(e){super({renderer:e.renderer,name:"blendedRefraction",description:"Draws distance-sorted refractive materials using opaque color and depth copies.",bit:q.BLENDED_REFRACTION,sort:"distance",camera:e.camera});l(this,"opaqueColorHandle");l(this,"opaqueDepthHandle");this.opaqueColorHandle=e.opaqueColorHandle,this.opaqueDepthHandle=e.opaqueDepthHandle}setup(e){e.writeColor(e.targetColor),e.readDepthAttachment(e.targetDepth),e.sample(this.opaqueColorHandle,e.globalTextureBindings.opaqueColor),e.sample(this.opaqueDepthHandle,e.globalTextureBindings.opaqueDepth)}};le();var md=class extends Ge{constructor(e){super({renderer:e.renderer,name:"copyDepth",description:"Copies opaque depth into a texture for later screen-space sampling.",bit:q.NONE,camera:e.camera});l(this,"opaqueDepthHandle");this.opaqueDepthHandle=e.opaqueDepthHandle}setup(e){e.read(e.targetDepth),e.produce(this.opaqueDepthHandle)}render(e){let t=e.view3d._graph;this.pipe.copyDepth(t._drawTarget(this.camera,e),t.getTexture(this.opaqueDepthHandle,e),e)}};le();or();var sy=A(R(),1);var gd=class extends Ge{constructor(e){super({renderer:e.renderer,name:"copyOpaque",description:"Copies opaque color for transmission and refraction passes to sample.",bit:q.NONE,camera:e.camera});l(this,"opaqueColorHandle");l(this,"_backBufferWarned",!1);this.opaqueColorHandle=e.opaqueColorHandle}setup(e){e.read(e.targetColor),e.produce(this.opaqueColorHandle)}render(e){if(!this.camera&&!this._backBufferWarned){this._backBufferWarned=!0;let r=this.pipe.renderer;r.type===sy.RendererType.WEBGL&&!r.backBuffer.useBackBuffer&&ue(`pixijs-3d-copy-opaque-backbuffer-${r.uid}`,"[@pixi/3d] Glass is drawing with useBackBuffer off, so a View3D drawn straight to an opaque canvas refracts nothing. Pass useBackBuffer: true when you create the Application or renderer.")}let t=e.view3d._graph;this.pipe.copyColor(t._drawTarget(this.camera,e),t.getTexture(this.opaqueColorHandle,e),e)}};le();var bd=class extends Ge{constructor(s){super({renderer:s.renderer,name:"depthClear",description:"Clears this View3D depth region before scene geometry renders.",bit:q.NONE,camera:s.camera,attachedOutputs:s.attachedOutputs})}setup(s){this._writeTarget(s)}render(s){if(!this.camera){if(!s.needsDepthClear)return;s.needsDepthClear=!1}this.pipe.clearDepth(s)}};le();var _d=class extends Ze{constructor(s){super({renderer:s.renderer,name:"opaque",description:"Draws opaque scene geometry into scene color and depth.",bit:q.OPAQUE,sort:"key",camera:s.camera,attachedOutputs:s.attachedOutputs})}};jm();qm();sa();Hm();Zn();Sd();ec();Cd();le();var Td=class extends Ze{constructor(e){super({renderer:e.renderer,name:"transmission",description:"Draws transmissive materials using the opaque scene color behind them.",bit:q.TRANSMISSION,sort:"key",camera:e.camera,attachedOutputs:e.attachedOutputs});l(this,"opaqueColorHandle");this.opaqueColorHandle=e.opaqueColorHandle}setup(e){super.setup(e),e.sample(this.opaqueColorHandle,e.globalTextureBindings.opaqueColor)}};le();var Dd=class extends Ze{constructor(s){super({renderer:s.renderer,name:"transparent",description:"Draws distance-sorted transparent scene geometry after opaque and refractive content.",bit:q.TRANSPARENT,sort:"distance",camera:s.camera,attachedOutputs:s.attachedOutputs})}};Id();kd();Rd();Ad();Fd();var Ed={name:"envSourceCube",gpu:{header:`
fn sampleEnvironment(dir: vec3<f32>, roughness: f32) -> vec3<f32> {
  let maxMip = f32(textureNumLevels(uEnvironmentTexture) - 1u);
  return textureSampleLevel(uEnvironmentTexture, uSampler, dir, roughness * maxMip).rgb;
}
`},gl:{header:`
vec3 sampleEnvironment(vec3 dir, float roughness) {
  return textureLod(uEnvironmentTexture, dir, roughness * uEnvironmentMaxMipLevel).rgb;
}
`}};var tc={name:"envSourceDefault",gpu:{header:`
fn sampleEnvironment(dir: vec3<f32>, roughness: f32) -> vec3<f32> {
  return vec3<f32>(0.0);
}
`},gl:{header:`
vec3 sampleEnvironment(vec3 dir, float roughness) {
  return vec3(0.0);
}
`}};var Ld={name:"envSourceHemisphere",gpu:{header:`
fn sampleEnvironment(dir: vec3<f32>, roughness: f32) -> vec3<f32> {
  let t = dot(dir, global.uHemisphereUp) * 0.5 + 0.5;
  return mix(global.uHemisphereGround, global.uHemisphereSky, t);
}
`},gl:{header:`
vec3 sampleEnvironment(vec3 dir, float roughness) {
  float t = dot(dir, uHemisphereUp) * 0.5 + 0.5;
  return mix(uHemisphereGround, uHemisphereSky, t);
}
`}};zd();var Gd={name:"exp2Fog",interStage:{vFogDepth:"f32"},gpu:{vertex:{afterTransform:`
  output.vFogDepth = -(camera.uViewMatrix * worldPosition).z;
`},fragment:{end:`
  let fogD = global.uFogParams.z * input.vFogDepth;
  let fogFactor = 1.0 - exp(-fogD * fogD);
  finalColor = mix(finalColor, global.uFogColor, fogFactor);
`}},gl:{vertex:{afterTransform:`
  vFogDepth = -(uViewMatrix * worldPosition).z;
`},fragment:{end:`
  float fogD = uFogParams.z * vFogDepth;
  float fogFactor = 1.0 - exp(-fogD * fogD);
  finalColor = mix(finalColor, uFogColor, fogFactor);
`}}};var Od={name:"exponentialFog",interStage:{vFogDepth:"f32"},gpu:{vertex:{afterTransform:`
  output.vFogDepth = -(camera.uViewMatrix * worldPosition).z;
`},fragment:{end:`
  let fogFactor = 1.0 - exp(-global.uFogParams.z * input.vFogDepth);
  finalColor = mix(finalColor, global.uFogColor, fogFactor);
`}},gl:{vertex:{afterTransform:`
  vFogDepth = -(uViewMatrix * worldPosition).z;
`},fragment:{end:`
  float fogFactor = 1.0 - exp(-uFogParams.z * vFogDepth);
  finalColor = mix(finalColor, uFogColor, fogFactor);
`}}};var Vd={name:"linearFog",interStage:{vFogDepth:"f32"},gpu:{vertex:{afterTransform:`
  output.vFogDepth = -(camera.uViewMatrix * worldPosition).z;
`},fragment:{end:`
  let fogFactor = smoothstep(global.uFogParams.x, global.uFogParams.y, input.vFogDepth);
  finalColor = mix(finalColor, global.uFogColor, fogFactor);
`}},gl:{vertex:{afterTransform:`
  vFogDepth = -(uViewMatrix * worldPosition).z;
`},fragment:{end:`
  float fogFactor = smoothstep(uFogParams.x, uFogParams.y, vFogDepth);
  finalColor = mix(finalColor, uFogColor, fogFactor);
`}}};rc();$d();jd();qd();Hd();Wd();Kd();ys();Jd();Qd();Zd();eh();sc();th();Ym();Xm();ic();Ba();ih();oh();ch();lh();uh();Qe();var vy=24;function fS(s,e,t){e.set(s.cameraData.viewProjection.elements,t),e[t+16]=s.bias,e[t+17]=s.normalBias,e[t+18]=s.mapSize,e[t+19]=s.cascadeCount;let r=s.splits;e[t+20]=r?.[0]??1e30,e[t+21]=r?.[1]??1e30,e[t+22]=r?.[2]??1e30,e[t+23]=r?.[3]??1e30}var dh=class{constructor(){l(this,"data",new Float32Array(Ee*vy));l(this,"_count",0)}get count(){return this._count}reset(){this._count=0}add(s){fS(s,this.data,this._count*vy),this._count++}};var ka=A(R(),1),wy=class{static from(s,e=255,t){let r=s>>16&255,i=s>>8&255,o=s&255;return this.fromRGB(r,i,o,e,t)}static fromRGB(s,e,t,r=255,i){let o=a=>new ka.Texture({source:new ka.BufferImageSource({resource:new Uint8Array([s,e,t,r]),format:"rgba8unorm",width:1,height:1,alphaMode:"premultiply-alpha-on-upload",label:i?`${i}-${a}`:`color-cube-${a}`}),label:i?`${i}-${a}`:`color-cube-${a}`});return ka.CubeTexture.from({faces:{left:o("left"),right:o("right"),top:o("top"),bottom:o("bottom"),front:o("front"),back:o("back")},label:i??"color-cube-texture"})}};var Be=A(R(),1);var hh=class extends Be.TextureSource{constructor(e){let{container:t}=e,r=e.width===void 0||e.height===void 0?t.getLocalBounds():void 0,i=Math.max(1,Math.ceil(e.width??r.width)),o=Math.max(1,Math.ceil(e.height??r.height));e.width===void 0&&r.width===0&&(0,Be.warn)("ContainerSource: container has zero width bounds and no explicit width; defaulting to 1."),e.height===void 0&&r.height===0&&(0,Be.warn)("ContainerSource: container has zero height bounds and no explicit height; defaulting to 1.");super({width:i,height:o,resolution:e.resolution??1,antialias:e.antialias??!1});l(this,"_container");l(this,"_root");l(this,"_transform",new Be.Matrix);l(this,"_clearColor");l(this,"_clearRgba",[0,0,0,1]);l(this,"_renderer",null);l(this,"_autoUpdate",!1);l(this,"_isConnectedToTicker",!1);l(this,"_onTick",()=>{this.render()});l(this,"_onRendererDestroy",{destroy:()=>{this._renderer=null,this._configureAutoUpdate()}});this._root=new Be.Container,this._root.addChild(t),this._container=t,e.transform?this._transform.copyFrom(e.transform):e.width===void 0&&e.height===void 0&&this._transform.translate(-r.minX,-r.minY),this._clearColor=new Be.Color(e.clearColor??"transparent"),e.renderer&&this._setRenderer(e.renderer),(e.firstRender??!0)&&(this._renderer?this.render():e.firstRender&&(0,Be.warn)("ContainerSource: `firstRender` was set without a `renderer`; nothing was rendered.")),e.autoUpdate&&(this.autoUpdate=!0)}get container(){return this._container}get renderer(){return this._renderer}set renderer(e){this._setRenderer(e)}get autoUpdate(){return this._autoUpdate}set autoUpdate(e){e!==this._autoUpdate&&(this._autoUpdate=e,e&&!this._renderer&&(0,Be.warn)("ContainerSource: `autoUpdate` was enabled without a `renderer`; set one to drive it."),this._configureAutoUpdate())}get transform(){return this._transform}set transform(e){this._transform.copyFrom(e)}get clearColor(){return this._clearColor}set clearColor(e){this._clearColor.setValue(e)}setContainer(e){e!==this._container&&(this._root.removeChildren(),this._root.addChild(e),this._container=e)}render(e){let t=e??this._renderer;if(!t){(0,Be.warn)("ContainerSource.render: no renderer passed and none retained; nothing was rendered.");return}this._setRenderer(t);let r=this._clearColor.toArray(this._clearRgba),i=r[3];r[0]*=i,r[1]*=i,r[2]*=i,t.render({container:this._root,target:this,clear:!0,clearColor:r,transform:this._transform,flipY:!0})}destroy(e=!1){this._autoUpdate=!1,this._setRenderer(null),this._root.removeChildren(),e&&this._container.destroy({children:!0}),this._root.destroy(),super.destroy()}_setRenderer(e){e!==this._renderer&&(this._renderer?.runners.destroy.remove(this._onRendererDestroy),this._renderer=e,e?.runners.destroy.add(this._onRendererDestroy),this._configureAutoUpdate())}_configureAutoUpdate(){let e=this._autoUpdate&&this._renderer!==null;e!==this._isConnectedToTicker&&(e?Be.Ticker.shared.add(this._onTick,this,Be.UPDATE_PRIORITY.LOW+1):Be.Ticker.shared.remove(this._onTick,this),this._isConnectedToTicker=e)}};var Sy=A(R(),1),Cy=class extends Sy.Texture{constructor(s){super({source:new hh(s)})}get containerSource(){return this.source}get container(){return this.containerSource.container}get renderer(){return this.containerSource.renderer}set renderer(s){this.containerSource.renderer=s}get autoUpdate(){return this.containerSource.autoUpdate}set autoUpdate(s){this.containerSource.autoUpdate=s}get transform(){return this.containerSource.transform}set transform(s){this.containerSource.transform=s}get clearColor(){return this.containerSource.clearColor}set clearColor(s){this.containerSource.clearColor=s}setContainer(s){this.containerSource.setContainer(s)}render(s){this.containerSource.render(s)}destroy(s=!1){let e=typeof s=="boolean"?s:s.source??!1,t=typeof s=="boolean"?!1:s.container??!1;(e||t)&&this.containerSource.destroy(t),super.destroy(!1)}};var Ty=A(R(),1),mS=new Set(["r8unorm","rg8unorm","rgba8unorm","rgba8unorm-srgb","bgra8unorm","rgb10a2unorm","r16float","rg16float","rgba16float","rg11b10ufloat"]);function ph(s,e){return e==="rgba8unorm"&&s.type===Ty.RendererType.WEBGL?!1:mS.has(e)}Jm();mh();fe();var Ut=class Dy{constructor(e,t){l(this,"origin");l(this,"direction");l(this,"type","ray");this.origin=e!==void 0?e:new z,this.direction=t!==void 0?t:new z(0,0,-1)}set(e,t){return this.origin.copyFrom(e),this.direction.copyFrom(t),this}copyFrom(e){return this.origin.copyFrom(e.origin),this.direction.copyFrom(e.direction),this}copyTo(e){return e.origin.copyFrom(this.origin),e.direction.copyFrom(this.direction),e}clone(){return new Dy().copyFrom(this)}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}at(e,t){return t||(t=new z),t.x=this.origin.x+this.direction.x*e,t.y=this.origin.y+this.direction.y*e,t.z=this.origin.z+this.direction.z*e,t}closestPointToPoint(e,t){t||(t=new z);let r=e.x-this.origin.x,i=e.y-this.origin.y,o=e.z-this.origin.z,a=r*this.direction.x+i*this.direction.y+o*this.direction.z;return a<0?t.copyFrom(this.origin):t.copyFrom(this.origin).addScaledVector(this.direction,a)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=e.x-this.origin.x,r=e.y-this.origin.y,i=e.z-this.origin.z,o=t*this.direction.x+r*this.direction.y+i*this.direction.z;if(o<0)return this.origin.distanceToSquared(e);let a=this.origin.x+this.direction.x*o,n=this.origin.y+this.direction.y*o,c=this.origin.z+this.direction.z*o,u=a-e.x,d=n-e.y,h=c-e.z;return u*u+d*d+h*h}intersectSphere(e,t){let r=this.intersectSphereT(e);return r===-1?null:this.at(r,t)}intersectSphereT(e){if(e.radius<0)return-1;let t=e.center.x-this.origin.x,r=e.center.y-this.origin.y,i=e.center.z-this.origin.z,o=t*this.direction.x+r*this.direction.y+i*this.direction.z,a=t*t+r*r+i*i-o*o,n=e.radius*e.radius;if(a>n)return-1;let c=Math.sqrt(n-a),u=o-c,d=o+c;return d<0?-1:u<0?d:u}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}intersectPlane(e,t){let r=e.normal.dot(this.direction);if(r===0)return e.distanceToPoint(this.origin)===0?(t||(t=new z),t.copyFrom(this.origin)):null;let i=-e.distanceToPoint(this.origin)/r;return i<0?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0?!0:e.normal.dot(this.direction)*t<0}intersectBox(e,t){let r=this.intersectBoxT(e);return r===-1?null:this.at(r,t)}intersectsBox(e){return this.intersectBoxT(e)!==-1}applyMatrix4(e,t=this){return t!==this&&t.copyFrom(this),t.origin.applyAffineMatrix4(e),t.direction.transformDirection(e),t}intersectBoxT(e){let t=1/this.direction.x,r=1/this.direction.y,i=1/this.direction.z,o=this.origin,a,n,c,u,d,h;return t>=0?(a=(e.min.x-o.x)*t,n=(e.max.x-o.x)*t):(a=(e.max.x-o.x)*t,n=(e.min.x-o.x)*t),r>=0?(c=(e.min.y-o.y)*r,u=(e.max.y-o.y)*r):(c=(e.max.y-o.y)*r,u=(e.min.y-o.y)*r),a>u||c>n||((c>a||Number.isNaN(a))&&(a=c),(u<n||Number.isNaN(n))&&(n=u),i>=0?(d=(e.min.z-o.z)*i,h=(e.max.z-o.z)*i):(d=(e.max.z-o.z)*i,h=(e.min.z-o.z)*i),a>h||d>n)||((d>a||Number.isNaN(a))&&(a=d),(h<n||Number.isNaN(n))&&(n=h),n<0)?-1:a>=0?a:n}toString(){return`[@pixi/3d/math:Ray origin=(${this.origin.x}, ${this.origin.y}, ${this.origin.z}) direction=(${this.direction.x}, ${this.direction.y}, ${this.direction.z})]`}};It();var Pe=class By{constructor(e=0,t=0){l(this,"x",0);l(this,"y",0);this.x=e,this.y=t}static get shared(){return Qm.x=0,Qm.y=0,Qm}set(e=0,t=e){return this.x=e,this.y=t,this}copyFrom(e){return this.x=e.x,this.y=e.y,this}copyTo(e){return e.set(this.x,this.y),e}equals(e){return e.x===this.x&&e.y===this.y}clone(){return new By(this.x,this.y)}toString(){return`[@pixi/3d/math:Vector2 x=${this.x} y=${this.y}]`}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}add(e,t=this){return t.x=this.x+e.x,t.y=this.y+e.y,t}subtract(e,t=this){return t.x=this.x-e.x,t.y=this.y-e.y,t}multiply(e,t=this){return t.x=this.x*e.x,t.y=this.y*e.y,t}multiplyScalar(e,t=this){return t.x=this.x*e,t.y=this.y*e,t}divide(e,t=this){return t.x=this.x/e.x,t.y=this.y/e.y,t}divideScalar(e,t=this){return this.multiplyScalar(1/e,t)}addScaledVector(e,t,r=this){return r.x=this.x+e.x*t,r.y=this.y+e.y*t,r}negate(e=this){return e.x=-this.x,e.y=-this.y,e}min(e,t=this){return t.x=Math.min(this.x,e.x),t.y=Math.min(this.y,e.y),t}max(e,t=this){return t.x=Math.max(this.x,e.x),t.y=Math.max(this.y,e.y),t}clamp(e,t,r=this){return r.x=re(this.x,e.x,t.x),r.y=re(this.y,e.y,t.y),r}normalize(e=this){let t=1/(Math.sqrt(this.x*this.x+this.y*this.y)||1);return e.x=this.x*t,e.y=this.y*t,e}setLength(e,t=this){let r=e/(Math.sqrt(this.x*this.x+this.y*this.y)||1);return t.x=this.x*r,t.y=this.y*r,t}magnitude(){return Math.sqrt(this.x*this.x+this.y*this.y)}magnitudeSquared(){return this.x*this.x+this.y*this.y}distanceTo(e){let t=this.x-e.x,r=this.y-e.y;return Math.sqrt(t*t+r*r)}distanceToSquared(e){let t=this.x-e.x,r=this.y-e.y;return t*t+r*r}dot(e){return this.x*e.x+this.y*e.y}angle(){return Math.atan2(this.y,this.x)}cross(e){return this.x*e.y-this.y*e.x}applyMatrix3(e,t=this){let r=this.x,i=this.y,o=e.elements;return t.x=o[0]*r+o[3]*i+o[6],t.y=o[1]*r+o[4]*i+o[7],t}rotate(e,t=this){let r=Math.cos(e),i=Math.sin(e),o=this.x,a=this.y;return t.x=o*r-a*i,t.y=o*i+a*r,t}rotateAround(e,t,r=this){let i=Math.cos(t),o=Math.sin(t),a=this.x-e.x,n=this.y-e.y;return r.x=a*i-n*o+e.x,r.y=a*o+n*i+e.y,r}},Qm=new Pe;fe();function gh(){return{point:new z,normal:new z,uv:new Pe,distance:-1,triangleIndex:-1}}function Cs(){return{target:null,point:new z,localPoint:new z,normal:new z,uv:new Pe,distance:-1,triangleIndex:-1}}function bh(s,e){e.target=s.target,e.point.copyFrom(s.point),e.localPoint.copyFrom(s.localPoint),e.normal.copyFrom(s.normal),e.uv.copyFrom(s.uv),e.distance=s.distance,e.triangleIndex=s.triangleIndex}function _h(s,e,t,r=1/0){if(e.topology!=="triangle-list")return-1;let i=e.bounds3D,o=s.intersectBoxT(i);if(o===-1||o>=r&&!i.containsPoint(s.origin))return-1;let a=e.attributes.aPosition;if(!a)return-1;let n=a.buffer.data;if(!(n instanceof Float32Array))return-1;let c=e.indexBuffer,u=c?c.data:null,d=u?u.length/3:n.length/9,h=s.origin.x,p=s.origin.y,f=s.origin.z,m=s.direction.x,g=s.direction.y,_=s.direction.z,x=r,y=-1,b=0,w=0,v=0,S=0,T=0;for(let D=0;D<d;D++){let P=u?u[D*3]:D*3,I=u?u[D*3+1]:D*3+1,k=u?u[D*3+2]:D*3+2,E=n[P*3],L=n[P*3+1],G=n[P*3+2],V=n[I*3],H=n[I*3+1],Z=n[I*3+2],Y=n[k*3],$=n[k*3+1],K=n[k*3+2],U=V-E,W=H-L,J=Z-G,ee=Y-E,se=$-L,N=K-G,j=g*N-_*se,te=_*ee-m*N,we=m*se-g*ee,_e=U*j+W*te+J*we;if(_e>-1e-7&&_e<1e-7)continue;let Te=1/_e,ze=h-E,xe=p-L,dt=f-G,ht=Te*(ze*j+xe*te+dt*we);if(ht<0||ht>1)continue;let Wt=xe*J-dt*W,on=dt*U-ze*J,an=ze*W-xe*U,Uf=Te*(m*Wt+g*on+_*an);if(Uf<0||ht+Uf>1)continue;let $f=Te*(ee*Wt+se*on+N*an);$f<1e-7||$f>=x||(x=$f,y=D,b=ht,w=Uf,v=W*N-J*se,S=J*ee-U*N,T=U*se-W*ee)}if(y<0)return-1;let B=Math.sqrt(v*v+S*S+T*T);B>0?t.normal.set(v/B,S/B,T/B):t.normal.set(0,0,0),t.point.set(h+m*x,p+g*x,f+_*x),t.distance=x,t.triangleIndex=y;let C=e.attributes.aUV?.buffer.data;if(C instanceof Float32Array&&u){let D=u[y*3],P=u[y*3+1],I=u[y*3+2],k=1-b-w;t.uv.x=C[D*2]*k+C[P*2]*b+C[I*2]*w,t.uv.y=C[D*2+1]*k+C[P*2+1]*b+C[I*2+1]*w}else if(C instanceof Float32Array){let D=y*3,P=y*3+1,I=y*3+2,k=1-b-w;t.uv.x=C[D*2]*k+C[P*2]*b+C[I*2]*w,t.uv.y=C[D*2+1]*k+C[P*2+1]*b+C[I*2+1]*w}else t.uv.x=b,t.uv.y=w;return x}Ne();Jt();function xh(s){if(s instanceof ve){let e=s.center,t=Math.sqrt(e.x*e.x+e.y*e.y+e.z*e.z)+Math.max(s.radius,0);return t*t}if(s instanceof oe||s instanceof Q){let{min:e,max:t}=s instanceof Q?s.bounds3D:s,r=Math.max(e.x*e.x,t.x*t.x),i=Math.max(e.y*e.y,t.y*t.y),o=Math.max(e.z*e.z,t.z*t.z);return r+i+o}return s.boundingRadiusSq}function yh(s,e,t,r=1/0){if(e instanceof oe){let i=s.intersectBoxT(e);return i===-1?-1:(s.at(i,t.point),t.distance=i,t.normal.set(0,0,0),t.uv.x=0,t.uv.y=0,t.triangleIndex=-1,i)}if(e instanceof ve){let i=s.intersectSphereT(e);return i===-1?-1:(s.at(i,t.point),t.distance=i,t.normal.set(0,0,0),t.uv.x=0,t.uv.y=0,t.triangleIndex=-1,i)}return e instanceof Q?_h(s,e,t,r):e.raycast(s,t)}var Py=A(R(),1),Gr={};function $t(s){let e=s,t=e._pick3D;return t===void 0&&(t=e._pick3D={token:Gr,hit:Cs(),hasHit:!1,target:null,currentTarget:null},Object.defineProperties(e,My)),t}var My={hit3D:{configurable:!0,get(){let s=$t(this);return s.token===this.nativeEvent&&s.hasHit?s.hit:null}},target3D:{configurable:!0,get(){let s=$t(this);return s.token===this.nativeEvent?s.target:null}},currentTarget3D:{configurable:!0,get(){let s=$t(this);return s.token===this.nativeEvent?s.currentTarget:null}}};Object.defineProperties(Py.FederatedMouseEvent.prototype,My);fe();ye();Ne();Jt();var Ts=A(R(),1);var Ry=["pointerdown","pointerup","pointermove","pointerupoutside","pointerout","pointerover","pointertap","click","tap","rightclick","contextmenu","mousedown","mouseup","mousemove","mouseupoutside","rightdown","rightup","rightupoutside","touchstart","touchmove","touchend","touchendoutside"],Iy=200,gS=6e4,Ay=Object.create(null);for(let s of[...Ry,"mouseover","mouseout","wheel"])s.endsWith("outside")||(Ay[s]={onKey:"on"+s,captureKey:s+"capture"});function Dt(s,e,t){let r=s,i=s._events[e];if(i)if("fn"in i)i.once&&r.removeListener(e,i.fn,void 0,!0),i.fn.call(i.context,t);else for(let o=0,a=i.length;o<a&&!t.propagationImmediatelyStopped;o++)i[o].once&&r.removeListener(e,i[o].fn,void 0,!0),i[o].fn.call(i[o].context,t)}var bS=0,_S=1,ky=2,Zm=3;function _r(s,e){return s[e]}var tg=!1;Ts.GlobalResourceRegistry.register({clear:()=>{tg=!1}});function eg(s){if(s.length===0)return null;let e=s[0];for(let t=1;t<s.length&&s[t].parent===e;t++)e=s[t];return e}var vh=class{constructor(s){l(this,"_view");l(this,"_interactiveList",[]);l(this,"enableGlobalMoveEvents",!0);l(this,"_dynamicPickCount",0);l(this,"_clipVolumeCount",0);l(this,"_currentPick3D",null);l(this,"_hitAreaShape",null);l(this,"_hitAreaProxy",{contains:(s,e)=>{let t=this._hitAreaShape;return t!==null&&!t.contains(s,e)?(this._currentPick3D=null,!1):this._containsPoint(s,e)}});l(this,"_pointerRecords",new Map);l(this,"_recordPool",[]);l(this,"_pathPool",[]);l(this,"_clickHistories",new Map);l(this,"_clickHistoryPool",[]);l(this,"_movePickToken",Gr);l(this,"_movePick3D",null);l(this,"_cursorFallback");l(this,"_lastHit",Cs());l(this,"_raycastHit",Cs());l(this,"_scratchWorldRay",new Ut);l(this,"_scratchGlobal",new Pe);l(this,"_scratchLocalRay",new Ut);l(this,"_scratchNormalMatrix",new O);l(this,"_scratchWorldPoint",new z);l(this,"_scratchCenter",new z);l(this,"_scratchHit",gh());l(this,"_scratchClipRay",new Ut);l(this,"_scratchClipPoint",new z);this._view=s,s.eventMode="static";for(let e of Ry)s.on(e,t=>this._dispatch3DEvent(e,t));s.on("wheel",e=>this._forwardToPick(e,"wheel",this._currentPick3D)),s.on("globalpointermove",e=>this._dispatchGlobalMove(e))}destroy(){for(let[e,t]of this._pointerRecords)this._freePointerRecord(e,t);this._clickHistories=null,this._clickHistoryPool=null,this._recordPool=null,this._pathPool=null;let s=this._interactiveList;for(let e=0;e<s.length;e++)s[e]._pickIndex=-1;s.length=0,this._currentPick3D=null,this._hitAreaShape=null,this._movePick3D=null,this._movePickToken=Gr,this._clipVolumeCount=0}get _cursor(){return this._currentPick3D?.cursor??this._cursorFallback}set _cursor(s){this._cursorFallback=s}_containsPoint(s,e){if(!tg&&Ts.EventSystem.defaultEventMode!==void 0&&(tg=!0,Ts.EventSystem.defaultEventMode!=="passive"&&(0,Ts.warn)(`The renderer eventMode default ('${Ts.EventSystem.defaultEventMode}') applies only to 2D containers; 3D nodes default to 'passive'. Set eventMode per node or group.`)),!this._inViewRect(s,e))return this._currentPick3D=null,!1;let t=this._view;return t.worldTransform.apply(this._scratchGlobal.set(s,e),this._scratchGlobal),t.screenToRay(this._scratchGlobal,this._scratchWorldRay,!0),this._currentPick3D=this._pickWithWorldRay(this._scratchWorldRay,this._lastHit)?this._lastHit.target:null,!0}_inViewRect(s,e){let t=this._view,r=t.width,i=t.height,o=(s+t.anchor.x*r)/r,a=(e+t.anchor.y*i)/i;return o>=0&&o<=1&&a>=0&&a<=1}_raycast(s,e){let t=this._view,r=t.worldTransform.applyInverse(s,this._scratchGlobal);if(!this._inViewRect(r.x,r.y))return null;t.screenToRay(s,this._scratchWorldRay,!0);let i=e??this._raycastHit;return this._pickWithWorldRay(this._scratchWorldRay,i)?(e||(this._raycastHit=Cs()),i):null}_addInteractive(s){s._pickIndex===-1&&(s._pickIndex=this._interactiveList.push(s)-1,s._eventMode==="dynamic"&&this._changeDynamicCount(1))}_removeInteractive(s,e=s._eventMode==="dynamic"){let t=s._pickIndex;if(t===-1)return;let r=this._interactiveList,i=r.pop();i!==s&&(r[t]=i,i._pickIndex=t),s._pickIndex=-1,this._clearPickState(s),e&&this._changeDynamicCount(-1)}_changeDynamicCount(s){this._dynamicPickCount+=s;let e=this._dynamicPickCount>0?"dynamic":"static",t=this._view.eventMode;(t==="static"||t==="dynamic")&&t!==e&&(this._view.eventMode=e)}_clearPickState(s){this._currentPick3D===s&&(this._currentPick3D=null),this._movePick3D===s&&(this._movePick3D=null)}_pickWithWorldRay(s,e){let t=this._interactiveList,r=s.origin.x,i=s.origin.y,o=s.origin.z,a=this._clipVolumeCount>0?++bS:0,n=1/0,c=null,u=null,d=!1;for(let h=0;h<t.length;h++){let p=t[h],f=p._hitVolumeResolved??p._getDefaultHitVolume();if(!f||p._worldVisible===0)continue;let m=p.worldTransform.elements;this._scratchCenter.set(m[12],m[13],m[14]);let g=xh(f)*p._getWorldScaleSq();if(s.distanceSqToPoint(this._scratchCenter)>g||a!==0&&!this._passesClipPrefilter(p,s,a))continue;let _=this._toLocalRay(s,p._getInverseWorldTransform());if(yh(this._scratchLocalRay,f,this._scratchHit,n*_)<0)continue;this._scratchHit.point.applyAffineMatrix4(p.worldTransform,this._scratchWorldPoint);let x=this._scratchWorldPoint.x-r,y=this._scratchWorldPoint.y-i,b=this._scratchWorldPoint.z-o,w=Math.sqrt(x*x+y*y+b*b);if(w>=n)continue;let v=this._resolvePickTarget(p,this._scratchWorldPoint);v&&(n=w,c=v,u=p,d=this._scratchHit.triangleIndex!==-1,e.point.copyFrom(this._scratchWorldPoint),e.localPoint.copyFrom(this._scratchHit.point),e.normal.copyFrom(this._scratchHit.normal),e.uv.copyFrom(this._scratchHit.uv),e.triangleIndex=this._scratchHit.triangleIndex)}return c?(d?(u._getInverseWorldTransform().transpose(this._scratchNormalMatrix),e.normal.transformDirection(this._scratchNormalMatrix)):e.normal.set(0,0,0),e.target=c,e.distance=n,!0):!1}_toLocalRay(s,e){let t=this._scratchLocalRay;s.origin.applyAffineMatrix4(e,t.origin);let r=s.direction,i=e.elements,o=i[0]*r.x+i[4]*r.y+i[8]*r.z,a=i[1]*r.x+i[5]*r.y+i[9]*r.z,n=i[2]*r.x+i[6]*r.y+i[10]*r.z,c=Math.sqrt(o*o+a*a+n*n)||1,u=1/c;return t.direction.x=o*u,t.direction.y=a*u,t.direction.z=n*u,c}_resolvePickTarget(s,e=null){let t=e!==null&&this._clipVolumeCount>0,r=s.isInteractive()?s:null,i=s.parent;for(;i;){if(!i._interactiveChildren||i._eventMode==="none"||t&&i._hitVolumeInput!==null&&!this._clipContains(i,e))return null;r===null&&i.isInteractive()&&(r=i),i=i.parent}return r}_passesClipPrefilter(s,e,t){let r=s.parent;for(;r;){let i=r._hitVolumeInput!==null?r._hitVolumeResolved:null;if(i!==null){if(r._clipRayStamp!==t){r._clipRayStamp=t;let o=e.applyMatrix4(r._getInverseWorldTransform(),this._scratchClipRay);i instanceof oe?r._clipRayHit=o.intersectBoxT(i)!==-1:i instanceof ve?r._clipRayHit=o.intersectSphereT(i)!==-1:i instanceof Q?r._clipRayHit=o.intersectBoxT(i.bounds3D)!==-1:r._clipRayHit=!0}if(!r._clipRayHit)return!1}r=r.parent}return!0}_clipContains(s,e){let t=s._hitVolumeResolved;if(t===null)return!0;let r=e.applyAffineMatrix4(s._getInverseWorldTransform(),this._scratchClipPoint);return t instanceof oe||t instanceof ve?t.containsPoint(r):t instanceof Q?t.bounds3D.containsPoint(r):t.containsPoint===void 0||t.containsPoint(r)}_dispatch3DEvent(s,e){switch(s){case"pointerout":{let t=this._pointerRecords.get(e.pointerId),r=!1;if(t){t.lastEventTime=e.timeStamp;let i=t.overPath?eg(t.overPath):null;if(t.overPath&&(this._releasePath(t.overPath),t.overPath=null),this._writeFields(e,i,null),i){let o=e.pointerType==="mouse"||e.pointerType==="pen";r=this._emit3DChain(e,"pointerout",i),o&&this._emit3DChain(e,"mouseout",i),this._emitEnterLeaveWalk(e,i,null,!1,o)}t.heldPressCount===0&&this._freePointerRecord(e.pointerId,t)}else this._writeFields(e,null,null);this._currentPick3D=null,r&&this._stopViewPropagation(e);return}case"pointerover":{let t=this._currentPick3D;if(!t){this._writeFields(e,null,null);return}let r=this._getPointerRecord(e.pointerId,e.timeStamp),i=e.pointerType==="mouse"||e.pointerType==="pen";this._writeFields(e,t,t);let o=this._emit3DChain(e,"pointerover",t);i&&this._emit3DChain(e,"mouseover",t),this._emitEnterLeaveWalk(e,t,null,!0,i),r.overPath&&this._releasePath(r.overPath),r.overPath=this._capturePath(t),o&&this._stopViewPropagation(e);return}case"pointerdown":{let t=this._currentPick3D,r=this._getPointerRecord(e.pointerId,e.timeStamp),i=e.button??0,o=r.pressPathByButton[i];o?this._releasePath(o):r.heldPressCount++,r.pressPathByButton[i]=t?this._capturePath(t):this._acquirePath(),r.clickToken=Gr,this._forwardToPick(e,s,t);return}case"pointermove":{let t=this._currentPick3D;this._movePickToken=e.nativeEvent,this._movePick3D=t;let r=this._pointerRecords.get(e.pointerId);if(!r&&t&&(r=this._getPointerRecord(e.pointerId,e.timeStamp)),r){r.lastEventTime=e.timeStamp;let i=r.overPath?eg(r.overPath):null;if(i!==t){let o=e.pointerType==="mouse"||e.pointerType==="pen";i&&(this._writeFields(e,i,t),this._emit3DChain(e,"pointerout",i),o&&this._emit3DChain(e,"mouseout",i),this._isInChain(i,t)||this._emitEnterLeaveWalk(e,i,t,!1,o)),t&&(this._writeFields(e,t,t),this._emit3DChain(e,"pointerover",t),o&&this._emit3DChain(e,"mouseover",t),(!i||!this._isInChain(t,i))&&this._emitEnterLeaveWalk(e,t,i,!0,o)),r.overPath&&this._releasePath(r.overPath),r.overPath=t?this._capturePath(t):null}}this._forwardToPick(e,s,t);return}case"pointerup":{let t=this._currentPick3D,r=t?this._capturePath(t):null,i=!1;this._writeFields(e,t,t),t&&(i=this._emit3DChain(e,s,t,r)),this._reconcileRelease(e,r,!0),r&&this._releasePath(r),i&&this._stopViewPropagation(e);return}case"pointerupoutside":this._writeFields(e,null,null),this._reconcileRelease(e,null,!1);return;case"mouseupoutside":case"rightupoutside":case"touchendoutside":return;case"click":case"rightclick":case"tap":case"pointertap":{let t=this._pointerRecords.get(e.pointerId);if(t&&t.clickToken===e.nativeEvent){let r=t.clickTarget3D;if(this._writeFields(e,r,this._currentPick3D),!r)return;let i=e.detail;e.detail=t.clickDetail;let o;try{o=this._emit3DChain(e,s,r)}finally{e.detail=i}o&&this._stopViewPropagation(e);return}this._forwardToPick(e,s,this._currentPick3D);return}case"mousedown":case"rightdown":case"touchstart":case"mousemove":case"touchmove":case"mouseup":case"rightup":case"touchend":this._forwardToPick(e,s,this._currentPick3D);return;case"contextmenu":this._forwardToPick(e,s,this._currentPick3D);return}}_forwardToPick(s,e,t){this._writeFields(s,t,t),t&&this._emit3DChain(s,e,t)&&this._stopViewPropagation(s)}_reconcileRelease(s,e,t){let r=this._pointerRecords.get(s.pointerId);r&&(r.lastEventTime=s.timeStamp);let i=s.button??0,o=r?r.pressPathByButton[i]:null;if(!r||!o)return;let a=eg(o);r.pressPathByButton[i]=null,r.heldPressCount--,this._releasePath(o);let n=a;a&&(e===null||!e.includes(a))&&(n=this._emitUpOutsideWalk(s,a,e)),t?(r.clickTarget3D=n,r.clickDetail=n?this._countClick(s.pointerId,i,n):0,r.clickToken=s.nativeEvent):r.heldPressCount===0&&this._freePointerRecord(s.pointerId,r)}_emitUpOutsideWalk(s,e,t){let r=s.pointerType,i=null,o="";r==="touch"?(i="touchendoutside",o="ontouchendoutside"):(r==="mouse"||r==="pen")&&(i=s.button===2?"rightupoutside":"mouseupoutside",o=s.button===2?"onrightupoutside":"onmouseupoutside");let a=$t(s),n=s,c=n.type,u=s.target,d=s.currentTarget,h=a.target,p=a.currentTarget,f=s.path,m=s.eventPhase,g=s.propagationStopped,_=s.propagationImmediatelyStopped;s.propagationStopped=!1,s.propagationImmediatelyStopped=!1,s.eventPhase=Zm,s.target=e,a.target=e;let x=e;try{for(;x&&(t===null||!t.includes(x));)x.isInteractive()&&(s.currentTarget=x,a.currentTarget=x,n.type="pointerupoutside",_r(x,"onpointerupoutside")?.call(x,s),Dt(x,"pointerupoutside",s),i&&(n.type=i,_r(x,o)?.call(x,s),Dt(x,i,s))),x=x.parent}finally{n.type=c,s.target=u,s.currentTarget=d,a.target=h,a.currentTarget=p,s.path=f,s.eventPhase=m,s.propagationStopped=g,s.propagationImmediatelyStopped=_}return x}_isInChain(s,e){let t=e;for(;t;){if(t===s)return!0;t=t.parent}return!1}_countClick(s,e,t){let r=performance.now(),i=this._clickHistories.get(s);i||(this._sweepClickHistories(r),i=this._clickHistoryPool.pop()??{byButton:[],lastClickTime:0},this._clickHistories.set(s,i)),i.lastClickTime=r;let o=i.byButton[e];return o||(o=i.byButton[e]={clickCount:0,target:null,timeStamp:0}),o.target===t&&r-o.timeStamp<Iy?o.clickCount++:o.clickCount=1,o.target=t,o.timeStamp=r,o.clickCount}_sweepClickHistories(s){for(let[e,t]of this._clickHistories)if(s-t.lastClickTime>=Iy){let r=t.byButton;for(let i=0;i<r.length;i++){let o=r[i];o&&(o.clickCount=0,o.target=null,o.timeStamp=0)}this._clickHistoryPool.push(t),this._clickHistories.delete(e)}}_stopViewPropagation(s){s.propagationStopped=!0,s.propagationImmediatelyStopped=!0}_getPointerRecord(s,e){let t=this._pointerRecords.get(s);return t||(this._sweepStaleRecords(e),t=this._recordPool.pop()??{pressPathByButton:[],heldPressCount:0,overPath:null,lastEventTime:0,clickTarget3D:null,clickDetail:0,clickToken:Gr},this._pointerRecords.set(s,t)),t.lastEventTime=e,t}_sweepStaleRecords(s){for(let[e,t]of this._pointerRecords)s-t.lastEventTime>=gS&&this._freePointerRecord(e,t)}_freePointerRecord(s,e){this._pointerRecords.delete(s);let t=e.pressPathByButton;for(let r=0;r<t.length;r++){let i=t[r];i&&(this._releasePath(i),t[r]=null)}e.heldPressCount=0,e.overPath&&(this._releasePath(e.overPath),e.overPath=null),e.clickTarget3D=null,e.clickDetail=0,e.clickToken=Gr,this._recordPool.push(e)}_acquirePath(){return this._pathPool.pop()??[]}_releasePath(s){s.length=0,this._pathPool.push(s)}_capturePath(s){let e=this._acquirePath(),t=s;for(;t;)e.push(t),t=t.parent;return e.reverse(),e}_writeFields(s,e,t){let r=$t(s);t!==null&&bh(this._lastHit,r.hit),r.hasHit=t!==null,r.target=e,r.token=s.nativeEvent}_emit3DChain(s,e,t,r){let i=$t(s),o=s,a=o.type,n=s.target,c=s.currentTarget,u=i.currentTarget,d=s.path,h=s.eventPhase,p=s.propagationStopped,f=s.propagationImmediatelyStopped;s.propagationStopped=!1,s.propagationImmediatelyStopped=!1,o.type=e,s.target=t;let{onKey:m,captureKey:g}=Ay[e],_=r==null,x=r??this._capturePath(t);s.path=x;let y=!1;try{s.eventPhase=_S;for(let b=0,w=x.length-1;b<w;b++){let v=x[b];if(v.isInteractive()&&(s.currentTarget=v,i.currentTarget=v,_r(v,m)?.call(v,s),Dt(v,g,s),s.propagationStopped||s.propagationImmediatelyStopped)){y=!0;break}}if(!y&&t.isInteractive()&&(s.eventPhase=ky,s.currentTarget=t,i.currentTarget=t,_r(t,m)?.call(t,s),Dt(t,g,s),Dt(t,e,s),(s.propagationStopped||s.propagationImmediatelyStopped)&&(y=!0)),!y){s.eventPhase=Zm;for(let b=x.length-2;b>=0;b--){let w=x[b];if(w.isInteractive()&&(s.currentTarget=w,i.currentTarget=w,_r(w,m)?.call(w,s),Dt(w,e,s),s.propagationStopped||s.propagationImmediatelyStopped)){y=!0;break}}}}finally{_&&this._releasePath(x),o.type=a,s.target=n,s.currentTarget=c,i.currentTarget=u,s.path=d,s.eventPhase=h,s.propagationStopped=p,s.propagationImmediatelyStopped=f}return y}_emitEnterLeaveWalk(s,e,t,r,i){let o=r?"pointerenter":"pointerleave",a=r?"pointerentercapture":"pointerleavecapture",n=r?"onpointerenter":"onpointerleave",c=r?"mouseenter":"mouseleave",u=r?"mouseentercapture":"mouseleavecapture",d=r?"onmouseenter":"onmouseleave",h=$t(s),p=s,f=p.type,m=s.target,g=s.currentTarget,_=s.path,x=s.eventPhase,y=s.propagationStopped,b=s.propagationImmediatelyStopped,w=h.target,v=h.currentTarget;s.propagationStopped=!1,s.propagationImmediatelyStopped=!1,s.eventPhase=ky;let S=e;try{for(;S&&(r?S!==t:!this._isInChain(S,t));)S.isInteractive()&&(h.target=S,h.currentTarget=S,s.target=S,s.currentTarget=S,p.type=o,_r(S,n)?.call(S,s),Dt(S,a,s),Dt(S,o,s),i&&(p.type=c,_r(S,d)?.call(S,s),Dt(S,u,s),Dt(S,c,s))),S=S.parent}finally{h.target=w,h.currentTarget=v,p.type=f,s.target=m,s.currentTarget=g,s.path=_,s.eventPhase=x,s.propagationStopped=y,s.propagationImmediatelyStopped=b}}_dispatchGlobalMove(s){if(!this.enableGlobalMoveEvents)return;let e=this._interactiveList;if(e.length===0)return;let t=this._movePickToken===s.nativeEvent?this._movePick3D:null;this._writeFields(s,t,t);let r=$t(s),i=s.pointerType,o=null,a="";i==="touch"?(o="globaltouchmove",a="onglobaltouchmove"):(i==="mouse"||i==="pen")&&(o="globalmousemove",a="onglobalmousemove");let n=s,c=n.type,u=s.currentTarget,d=r.currentTarget,h=s.eventPhase,p=s.propagationStopped,f=s.propagationImmediatelyStopped;s.propagationStopped=!1,s.propagationImmediatelyStopped=!1,s.eventPhase=Zm;try{for(let m=0;m<e.length;m++){let g=e[m],_=g._events;_.globalpointermove===void 0&&!g.onglobalpointermove&&(o===null||_[o]===void 0&&!_r(g,a))||g.isInteractive()&&g._worldVisible!==0&&this._resolvePickTarget(g)&&(s.currentTarget=g,r.currentTarget=g,n.type="globalpointermove",_r(g,"onglobalpointermove")?.call(g,s),Dt(g,"globalpointermove",s),o&&(n.type=o,_r(g,a)?.call(g,s),Dt(g,o,s)))}}finally{n.type=c,s.currentTarget=u,r.currentTarget=d,s.eventPhase=h,s.propagationStopped=p,s.propagationImmediatelyStopped=f}}};ye();var Fy=0,Ey=1,Ly=2;function Ds(s){let e=!1,t=s.parent;for(;t;){let r=t._eventMode;if(r==="none"||!t._interactiveChildren)return 0;(r==="static"||r==="dynamic")&&(e=!0),t=t.parent}return e?2:1}function rg(s,e,t){let r=s.children;for(let i=0;i<r.length;i++){let o=r[i],a=o._eventMode;if(a==="none")continue;let n=a==="static"||a==="dynamic";(n||a==="auto"||t&&o._hasPickVolume())&&e._addInteractive(o),o._interactiveChildren&&rg(o,e,t||n)}}function sg(s,e){let t=s.children;for(let r=0;r<t.length;r++){let i=t[r];i._pickIndex!==-1&&e._removeInteractive(i),i._eventMode!=="none"&&i._interactiveChildren&&sg(i,e)}}function zy(s,e){let t=s.children;for(let r=0;r<t.length;r++){let i=t[r],o=i._eventMode;o!=="none"&&(o==="static"||o==="dynamic"||(o!=="auto"&&i._hasPickVolume()&&e._addInteractive(i),i._interactiveChildren&&zy(i,e)))}}function Gy(s,e){let t=s.children;for(let r=0;r<t.length;r++){let i=t[r],o=i._eventMode;o!=="none"&&(o==="static"||o==="dynamic"||(o!=="auto"&&i._pickIndex!==-1&&e._removeInteractive(i),i._interactiveChildren&&Gy(i,e)))}}var wh={onclick:null,oncontextmenu:null,onmousedown:null,onmouseenter:null,onmouseleave:null,onmousemove:null,onglobalmousemove:null,onmouseout:null,onmouseover:null,onmouseup:null,onmouseupoutside:null,onpointercancel:null,onpointerdown:null,onpointerenter:null,onpointerleave:null,onpointermove:null,onglobalpointermove:null,onpointerout:null,onpointerover:null,onpointertap:null,onpointerup:null,onpointerupoutside:null,onrightclick:null,onrightdown:null,onrightup:null,onrightupoutside:null,ontap:null,ontouchcancel:null,ontouchend:null,ontouchendoutside:null,ontouchmove:null,onglobaltouchmove:null,ontouchstart:null,onwheel:null,_eventMode:void 0,get eventMode(){return this._eventMode??"passive"},set eventMode(s){let e=this._eventMode??"passive";if(this._eventMode=s,!this._view3d||s===e)return;let t=this._view3d.events,r=e==="dynamic",i=-1,o=!1;s!=="none"&&(this._isPickCandidate()||this._hasPickVolume())&&(i=Ds(this),i!==0&&(o=this._isPickCandidate()||i===2));let a=this._pickIndex!==-1;o!==a?o?t._addInteractive(this):t._removeInteractive(this,r):a&&r!==(s==="dynamic")&&t._changeDynamicCount(s==="dynamic"?1:-1);let n=e==="static"||e==="dynamic",c=s==="static"||s==="dynamic",u=e==="none"||!this._interactiveChildren,d=s==="none"||!this._interactiveChildren;n===c&&u===d||u&&d||this.children.length===0||(i===-1&&(i=Ds(this)),i!==0&&(d?sg(this,t):u?rg(this,t,c||i===2):i!==2&&(c?zy(this,t):Gy(this,t))))},get interactive(){return this.isInteractive()},set interactive(s){this.eventMode=s?"static":"passive"},isInteractive(){return this._eventMode==="static"||this._eventMode==="dynamic"},_isPickCandidate(){return this._eventMode==="static"||this._eventMode==="dynamic"||this._eventMode==="auto"},_pickIndex:-1,_hasPickVolume(){return this._hitVolumeInput!==null||this._getDefaultHitVolume()!==null},_interactiveChildren:!0,get interactiveChildren(){return this._interactiveChildren},set interactiveChildren(s){let e=this._interactiveChildren;if(this._interactiveChildren=s,!this._view3d||s===e||this.children.length===0||this._eventMode==="none")return;let t=Ds(this);if(t===0)return;let r=this._view3d.events;s?rg(this,r,this.isInteractive()||t===2):sg(this,r)},cursor:null,_hitVolumeInput:null,_hitVolumeResolved:null,_clipRayStamp:0,_clipRayHit:!1,get hitVolume(){return this._hitVolumeInput},set hitVolume(s){let e=this._hitVolumeInput!==null;this._hitVolumeInput=s,this._hitVolumeResolved=so(this,s),this._view3d&&(e!==(s!==null)&&(this._view3d.events._clipVolumeCount+=s!==null?1:-1),!(this._eventMode!==void 0&&this._eventMode!=="passive")&&(this._hasPickVolume()&&Ds(this)===2?this._view3d.events._addInteractive(this):this._view3d.events._removeInteractive(this)))},_getDefaultHitVolume(){return null},_invWorldTransform:null,_invWorldTransformId:-1,_worldScaleSq:0,_worldScaleSqId:-1,_getInverseWorldTransform(){return this._invWorldTransform===null&&(this._invWorldTransform=new O,this._invWorldTransformId=-1),this._invWorldTransformId!==this._worldTransformId&&(this._invWorldTransform.getInverse(this.worldTransform),this._invWorldTransformId=this._worldTransformId),this._invWorldTransform},_getWorldScaleSq(){return this._worldScaleSqId!==this._worldTransformId&&(this._worldScaleSq=this.worldTransform.getMaxSingularValueSq(),this._worldScaleSqId=this._worldTransformId),this._worldScaleSq}};var Sh={containsPoint(s){return this.events._containsPoint(s.x,s.y)},get cursor(){return this.events._cursor},set cursor(s){this.events._cursor=s},get hitArea(){return this.events._hitAreaShape!==null?this.events._hitAreaProxy:null},set hitArea(s){s!==this.events._hitAreaProxy&&(this.events._hitAreaShape=s??null)},raycast(s,e){return this.events._raycast(s,e)}};function he(s,e){return Number.isFinite(s)?Math.max(e,Math.floor(s)):e}var si,Oy=(si=class extends Q{constructor(e={}){let t={...si.defaultOptions,...e},{radius:r,height:i}=t,o=he(t.radialSegments,3),a=he(t.heightSegments,1),n=Math.max(1,Math.ceil(o/2)),c=Math.max(0,i-2*r),u=c*.5,d=1/(c+2*r),h=r*d,p=c*d,f=1/o,m=1/a,g=1/n,_=o+1,x=new Float32Array(_),y=new Float32Array(_),b=Math.PI*2*f;for(let Y=0;Y<_;Y++){let $=Y*b;x[Y]=Math.sin($),y[Y]=Math.cos($)}let w=n,v=a+1,S=n,T=w+v+S,B=T-1,C=T*_,D=(B-1)*o*6,P=new Float32Array(C*3),I=new Float32Array(C*3),k=new Float32Array(C*2),E=new(C>65536?Uint32Array:Uint16Array)(D),L=0,G=0,V=0,H=0;for(let Y=0;Y<n;Y++){let $=Y*g,K=(1-$)*(Math.PI/2),U=h*$,W=Math.cos(K),J=Math.sin(K),ee=W*r,se=J*r+u;for(let N=0;N<=o;N++){let j=N*f,te=y[N],we=x[N];P[L++]=ee*te,P[L++]=se,P[L++]=ee*we,I[G++]=W*te,I[G++]=J,I[G++]=W*we,k[V++]=j,k[V++]=U}}for(let Y=0;Y<=a;Y++){let $=Y*m,K=u-$*c,U=h+$*p;for(let W=0;W<=o;W++){let J=W*f,ee=y[W],se=x[W];P[L++]=r*ee,P[L++]=K,P[L++]=r*se,I[G++]=ee,I[G++]=0,I[G++]=se,k[V++]=J,k[V++]=U}}for(let Y=1;Y<=n;Y++){let $=Y*g,K=$*(Math.PI/2),U=h+p+h*$,W=Math.cos(K),J=Math.sin(K),ee=W*r,se=-J*r-u;for(let N=0;N<=o;N++){let j=N*f,te=y[N],we=x[N];P[L++]=ee*te,P[L++]=se,P[L++]=ee*we,I[G++]=W*te,I[G++]=-J,I[G++]=W*we,k[V++]=j,k[V++]=U}}let Z=B-1;for(let Y=0;Y<B;Y++){let $=Y===0,K=Y===Z;for(let U=0;U<o;U++){let W=Y*_+U,J=W+1,ee=W+_,se=ee+1;$||(E[H++]=W,E[H++]=J,E[H++]=ee),K||(E[H++]=J,E[H++]=se,E[H++]=ee)}}super({...t,positions:P,normals:I,uvs:k,indices:E})}},l(si,"defaultOptions",{...Q.defaultOptions,radius:.5,height:2,radialSegments:32,heightSegments:8}),si);function Aa(s,e,t,r,i,o){let a=he(r,3),n=he(i,1),c=t*.5,u=(e-s)/t,d=1/Math.sqrt(1+u*u),h=u*d,p=1/a,f=1/n,m=a+1,g=new Float32Array(m),_=new Float32Array(m),x=Math.PI*2*p;for(let K=0;K<m;K++){let U=K*x;g[K]=Math.sin(U),_[K]=Math.cos(U)}let y=s===0,b=e===0,w=m*(n+1),v=a*n*6-((y?a*3:0)+(b?a*3:0)),S=!o&&!y,T=!o&&!b,B=S?m+1:0,C=T?m+1:0,D=S?a*3:0,P=T?a*3:0,I=w+B+C,k=v+D+P,E=new Float32Array(I*3),L=new Float32Array(I*3),G=new Float32Array(I*2),V=new(I>65536?Uint32Array:Uint16Array)(k),H=0,Z=0,Y=0,$=0;for(let K=0;K<=n;K++){let U=K*f,W=U*(e-s)+s,J=c-U*t;for(let ee=0;ee<=a;ee++){let se=ee*p,N=g[ee],j=_[ee];E[H++]=W*j,E[H++]=J,E[H++]=W*N,L[Z++]=j*d,L[Z++]=h,L[Z++]=N*d,G[Y++]=se,G[Y++]=U}}for(let K=0;K<n;K++){let U=y&&K===0,W=b&&K===n-1;for(let J=0;J<a;J++){let ee=K*m+J,se=ee+1,N=ee+m,j=N+1;U||(V[$++]=ee,V[$++]=se,V[$++]=N),W||(V[$++]=se,V[$++]=j,V[$++]=N)}}if(S){let K=H/3;E[H++]=0,E[H++]=c,E[H++]=0,L[Z++]=0,L[Z++]=1,L[Z++]=0,G[Y++]=.5,G[Y++]=.5;for(let U=0;U<=a;U++){let W=_[U],J=g[U];E[H++]=s*W,E[H++]=c,E[H++]=s*J,L[Z++]=0,L[Z++]=1,L[Z++]=0,G[Y++]=W*.5+.5,G[Y++]=J*.5+.5}for(let U=0;U<a;U++)V[$++]=K,V[$++]=K+U+2,V[$++]=K+U+1}if(T){let K=H/3;E[H++]=0,E[H++]=-c,E[H++]=0,L[Z++]=0,L[Z++]=-1,L[Z++]=0,G[Y++]=.5,G[Y++]=.5;for(let U=0;U<=a;U++){let W=_[U],J=g[U];E[H++]=e*W,E[H++]=-c,E[H++]=e*J,L[Z++]=0,L[Z++]=-1,L[Z++]=0,G[Y++]=W*.5+.5,G[Y++]=J*.5+.5}for(let U=0;U<a;U++)V[$++]=K,V[$++]=K+U+1,V[$++]=K+U+2}return{positions:E,normals:L,uvs:G,indices:V}}var ii,Vy=(ii=class extends Q{constructor(e={}){let t={...ii.defaultOptions,...e},{radius:r,height:i,radialSegments:o,heightSegments:a,openEnded:n}=t,c=Aa(0,r,i,o,a,n);super({...t,...c})}},l(ii,"defaultOptions",{...Q.defaultOptions,radius:1,height:2,radialSegments:32,heightSegments:1,openEnded:!1}),ii);fe();Ne();var oi,Ny=(oi=class extends Q{constructor(e={}){let t={...oi.defaultOptions,...e},{width:r,height:i,depth:o}=t,a=he(t.widthSegments,1),n=he(t.heightSegments,1),c=he(t.depthSegments,1),u=r/2,d=i/2,h=o/2,p=2*((a+1)*(n+1))+2*((a+1)*(c+1))+2*((c+1)*(n+1)),f=2*(a*n*6)+2*(a*c*6)+2*(c*n*6),m=new Float32Array(p*3),g=new Float32Array(p*3),_=new Float32Array(p*2),x=p<=65536?new Uint16Array(f):new Uint32Array(f),y={pos:0,nrm:0,uv:0,idx:0,vert:0},b=(v,S,T,B,C,D)=>{let P=y.vert,I=C+1,k=v[0][0],E=v[0][1],L=v[0][2],G=v[1][0],V=v[1][1],H=v[1][2],Z=v[2][0],Y=v[2][1],$=v[2][2],K=v[3][0],U=v[3][1],W=v[3][2],J=y.pos,ee=y.nrm,se=y.uv;for(let j=0;j<=D;j++){let te=j/D,we=k+(K-k)*te,_e=E+(U-E)*te,Te=L+(W-L)*te,ze=G+(Z-G)*te,xe=V+(Y-V)*te,dt=H+($-H)*te;for(let ht=0;ht<=C;ht++){let Wt=ht/C;m[J++]=we+(ze-we)*Wt,m[J++]=_e+(xe-_e)*Wt,m[J++]=Te+(dt-Te)*Wt,g[ee++]=S,g[ee++]=T,g[ee++]=B,_[se++]=Wt,_[se++]=te}}y.pos=J,y.nrm=ee,y.uv=se,y.vert=P+I*(D+1);let N=y.idx;for(let j=0;j<D;j++){let te=P+j*I,we=te+I;for(let _e=0;_e<C;_e++){let Te=te+_e,ze=Te+1,xe=we+_e,dt=xe+1;x[N++]=Te,x[N++]=ze,x[N++]=dt,x[N++]=Te,x[N++]=dt,x[N++]=xe}}y.idx=N};b([[-u,-d,h],[u,-d,h],[u,d,h],[-u,d,h]],0,0,1,a,n),b([[u,-d,-h],[-u,-d,-h],[-u,d,-h],[u,d,-h]],0,0,-1,a,n),b([[-u,d,h],[u,d,h],[u,d,-h],[-u,d,-h]],0,1,0,a,c),b([[-u,-d,-h],[u,-d,-h],[u,-d,h],[-u,-d,h]],0,-1,0,a,c),b([[u,-d,h],[u,-d,-h],[u,d,-h],[u,d,h]],1,0,0,c,n),b([[-u,-d,-h],[-u,-d,h],[-u,d,h],[-u,d,-h]],-1,0,0,c,n);let w=t.bounds3D??new oe(new z(-u,-d,-h),new z(u,d,h));super({...t,bounds3D:w,positions:m,normals:g,uvs:_,indices:x})}},l(oi,"defaultOptions",{...Q.defaultOptions,width:1,height:1,depth:1,widthSegments:1,heightSegments:1,depthSegments:1}),oi);var ai,Uy=(ai=class extends Q{constructor(e={}){let t={...ai.defaultOptions,...e},{radiusTop:r,radiusBottom:i,height:o,radialSegments:a,heightSegments:n,openEnded:c}=t,u=Aa(r,i,o,a,n,c);super({...t,...u})}},l(ai,"defaultOptions",{...Q.defaultOptions,radiusTop:1,radiusBottom:1,height:2,radialSegments:32,heightSegments:1,openEnded:!1}),ai);ig();Th();var vS=7,ni,Hy=(ni=class extends Q{constructor(e={}){let t={...ni.defaultOptions,...e},{radius:r}=t,i=t.detail,o=Number.isFinite(i)?Math.max(0,Math.min(vS,Math.floor(i))):0,a=(1+Math.sqrt(5))/2,n=[-1,a,0,1,a,0,-1,-a,0,1,-a,0,0,-1,a,0,1,a,0,-1,-a,0,1,-a,a,0,-1,a,0,1,-a,0,-1,-a,0,1],c=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],u=10*4**o+2,d=new Float32Array(u*3),h=new Float32Array(u*3),p=new Float32Array(u*2),f=0,m=(v,S,T)=>{let B=Math.sqrt(v*v+S*S+T*T),C=v/B,D=S/B,P=T/B,I=f,k=I*3;d[k]=C*r,d[k+1]=D*r,d[k+2]=P*r,h[k]=C,h[k+1]=D,h[k+2]=P;let E=.5+Math.atan2(P,C)/(2*Math.PI),L=.5-Math.asin(D)/Math.PI,G=I*2;return p[G]=E,p[G+1]=L,f++,I};for(let v=0;v<n.length;v+=3)m(n[v],n[v+1],n[v+2]);let g=new Map,_=(v,S)=>{let T=v<S?v:S,B=v<S?S:v,C=T*1048576+B,D=g.get(C);if(D!==void 0)return D;let P=T*3,I=B*3,k=(d[P]+d[I])/2,E=(d[P+1]+d[I+1])/2,L=(d[P+2]+d[I+2])/2,G=m(k,E,L);return g.set(C,G),G},x=new Uint32Array(c.length);for(let v=0;v<c.length;v++)x[v]=c[v];let y=c.length/3;for(let v=0;v<o;v++){let S=new Uint32Array(y*4*3),T=0;for(let B=0;B<y;B++){let C=B*3,D=x[C],P=x[C+1],I=x[C+2],k=_(D,P),E=_(P,I),L=_(I,D);S[T]=D,S[T+1]=k,S[T+2]=L,S[T+3]=P,S[T+4]=E,S[T+5]=k,S[T+6]=I,S[T+7]=L,S[T+8]=E,S[T+9]=k,S[T+10]=E,S[T+11]=L,T+=12}x=S,y*=4}let b=y*3,w=f>65536?new Uint32Array(b):new Uint16Array(b);for(let v=0;v<b;v++)w[v]=x[v];super({...t,positions:d,normals:h,uvs:p,indices:w})}},l(ni,"defaultOptions",{...Q.defaultOptions,radius:1,detail:0}),ni);var Wy=A(R(),1);var Bt,Dh=(Bt=class extends Q{static get spriteQuad(){return Bt._spriteQuad??(Bt._spriteQuad=(()=>{let e=new Bt({flipV:!0});return e.destroy=Wy.NOOP,e})())}constructor(e={}){let t={...Bt.defaultOptions,...e},{width:r,height:i,flipV:o}=t,a=he(t.widthSegments,1),n=he(t.heightSegments,1),c=(a+1)*(n+1),u=a*n*2,d=new Float32Array(c*3),h=new Float32Array(c*3),p=new Float32Array(c*2),f=c>65536?new Uint32Array(u*3):new Uint16Array(u*3),m=r*.5,g=i*.5,_=1/a,x=1/n,y=0,b=0,w=0;for(let T=0;T<=n;++T){let B=T*x;for(let C=0;C<=a;++C){let D=C*_;d[y++]=D*r-m,d[y++]=B*i-g,d[y++]=0,h[b++]=0,h[b++]=0,h[b++]=1,p[w++]=D,p[w++]=o?1-B:B}}let v=a+1,S=0;for(let T=0;T<n;++T){let B=(T+0)*v,C=(T+1)*v;for(let D=0;D<a;++D){let P=B+D,I=C+D;f[S++]=P,f[S++]=P+1,f[S++]=I,f[S++]=I,f[S++]=P+1,f[S++]=I+1}}super({...t,positions:d,normals:h,uvs:p,indices:f})}},l(Bt,"defaultOptions",{...Q.defaultOptions,width:1,height:1,widthSegments:1,heightSegments:1,flipV:!1}),l(Bt,"_spriteQuad",null),Bt);var ci,Ky=(ci=class extends Q{constructor(e={}){let t={...ci.defaultOptions,...e},{radius:r}=t,i=he(t.widthSegments,3),o=he(t.heightSegments,2),a=(i+1)*(o+1),n=(o-1)*i*2,c=new Float32Array(a*3),u=new Float32Array(a*3),d=new Float32Array(a*2),h=a<=65536?new Uint16Array(n*3):new Uint32Array(n*3),p=new Float64Array(o+1),f=new Float64Array(o+1);for(let w=0;w<=o;w++){let v=w/o*Math.PI;p[w]=Math.sin(v),f[w]=Math.cos(v)}let m=new Float64Array(i+1),g=new Float64Array(i+1);for(let w=0;w<=i;w++){let v=w/i*Math.PI*2;m[w]=Math.sin(v),g[w]=Math.cos(v)}let _=0,x=0;for(let w=0;w<=o;w++){let v=w/o,S=p[w],T=f[w];for(let B=0;B<=i;B++){let C=B/i,D=m[B],P=S*g[B],I=T,k=S*D;c[_]=P*r,c[_+1]=I*r,c[_+2]=k*r,u[_]=P,u[_+1]=I,u[_+2]=k,_+=3,d[x]=C,d[x+1]=v,x+=2}}let y=i+1,b=0;for(let w=0;w<o;w++)for(let v=0;v<i;v++){let S=w*y+v,T=S+1,B=S+y,C=B+1;w!==0&&(h[b]=S,h[b+1]=T,h[b+2]=B,b+=3),w!==o-1&&(h[b]=T,h[b+1]=C,h[b+2]=B,b+=3)}super({...t,positions:c,normals:u,uvs:d,indices:h})}},l(ci,"defaultOptions",{...Q.defaultOptions,radius:1,widthSegments:32,heightSegments:16}),ci);var li,Yy=(li=class extends Q{constructor(e={}){let t={...li.defaultOptions,...e},{radius:r,tube:i,arc:o,thetaStart:a,thetaLength:n}=t,c=he(t.radialSegments,3),u=he(t.tubularSegments,3),d=(c+1)*(u+1),h=c*u*6,p=new Float32Array(d*3),f=new Float32Array(d*3),m=new Float32Array(d*2),g=d>65536?new Uint32Array(h):new Uint16Array(h),_=new Float64Array(u+1),x=new Float64Array(u+1);for(let T=0;T<=u;T++){let B=T/u*o;_[T]=Math.cos(B),x[T]=Math.sin(B)}let y=0,b=0,w=0;for(let T=0;T<=c;T++){let B=a+T/c*n,C=Math.cos(B),D=Math.sin(B),P=T/c,I=r+i*C,k=i*D;for(let E=0;E<=u;E++){let L=_[E],G=x[E];p[y++]=I*L,p[y++]=k,p[y++]=I*G,f[b++]=C*L,f[b++]=D,f[b++]=C*G,m[w++]=E/u,m[w++]=P}}let v=u+1,S=0;for(let T=1;T<=c;T++)for(let B=1;B<=u;B++){let C=v*T+B-1,D=v*(T-1)+B-1,P=v*(T-1)+B,I=v*T+B;g[S++]=C,g[S++]=I,g[S++]=D,g[S++]=D,g[S++]=I,g[S++]=P}super({...t,positions:p,normals:f,uvs:m,indices:g})}},l(li,"defaultOptions",{...Q.defaultOptions,radius:1,tube:.4,radialSegments:12,tubularSegments:48,arc:Math.PI*2,thetaStart:0,thetaLength:Math.PI*2}),li);var ui,Xy=(ui=class extends Q{constructor(e={}){let t={...ui.defaultOptions,...e},{radius:r,tube:i,p:o,q:a}=t,n=he(t.tubularSegments,3),c=he(t.radialSegments,3),u=(c+1)*(n+1),d=c*n*6,h=new Float32Array(u*3),p=new Float32Array(u*3),f=new Float32Array(u*2),m=u>65536?new Uint32Array(d):new Uint16Array(d),g=new Float64Array(c+1),_=new Float64Array(c+1);for(let T=0;T<=c;T++){let B=T/c*Math.PI*2;g[T]=Math.cos(B),_[T]=Math.sin(B)}let x=a/o,y=0,b=0,w=0;for(let T=0;T<=n;T++){let B=T/n*o*Math.PI*2,C=Math.cos(B),D=Math.sin(B),P=Math.cos(x*B),I=Math.sin(x*B),k=(2+P)*.5,E=r*k*C,L=r*I*.5,G=r*k*D,V=r*.5*(-x*I*C-(2+P)*D),H=r*.5*x*P,Z=r*.5*(-x*I*D+(2+P)*C),Y=H*G-Z*L,$=Z*E-V*G,K=V*L-H*E,U=Math.sqrt(Y*Y+$*$+K*K),W=Y/U,J=$/U,ee=K/U,se=J*Z-ee*H,N=ee*V-W*Z,j=W*H-J*V,te=Math.sqrt(se*se+N*N+j*j),we=se/te,_e=N/te,Te=j/te,ze=T/n;for(let xe=0;xe<=c;xe++){let dt=g[xe],ht=_[xe],Wt=-dt*we+ht*W,on=-dt*_e+ht*J,an=-dt*Te+ht*ee;h[y++]=E+i*Wt,h[y++]=L+i*on,h[y++]=G+i*an,p[b++]=Wt,p[b++]=on,p[b++]=an,f[w++]=ze,f[w++]=xe/c}}let v=c+1,S=0;for(let T=1;T<=n;T++)for(let B=1;B<=c;B++){let C=v*(T-1)+(B-1),D=v*T+(B-1),P=v*T+B,I=v*(T-1)+B;m[S++]=C,m[S++]=D,m[S++]=I,m[S++]=D,m[S++]=P,m[S++]=I}super({...t,positions:h,normals:p,uvs:f,indices:m})}},l(ui,"defaultOptions",{...Q.defaultOptions,radius:1,tube:.4,tubularSegments:64,radialSegments:8,p:2,q:3}),ui);var Jy=A(R(),1),wS={float32:{View:Float32Array,scale:1,min:-1/0},snorm8:{View:Int8Array,scale:1/127,min:-1},unorm8:{View:Uint8Array,scale:1/255,min:-1/0},sint8:{View:Int8Array,scale:1,min:-1/0},uint8:{View:Uint8Array,scale:1,min:-1/0},snorm16:{View:Int16Array,scale:1/32767,min:-1},unorm16:{View:Uint16Array,scale:1/65535,min:-1/0},sint16:{View:Int16Array,scale:1,min:-1/0},uint16:{View:Uint16Array,scale:1,min:-1/0},sint32:{View:Int32Array,scale:1,min:-1/0},uint32:{View:Uint32Array,scale:1,min:-1/0}};function Qy(s,e,t,r){let i=s.getAttribute(e);if(!i)throw new Error(`[getAttributeData] The geometry has no ${e} attribute.`);let o=i.format,a=o&&wS[o.split("x",1)[0]],n=a&&(0,Jy.getAttributeInfoFromFormat)(o);if(!n||t>n.size)throw new Error(`[getAttributeData] Can't read ${e}, stored as ${o??"no format"}, as ${t} floats per vertex.`);let{View:c,scale:u,min:d}=a,h=i.buffer.data,p=new c(h.buffer,h.byteOffset,Math.floor(h.byteLength/c.BYTES_PER_ELEMENT)),f=(i.stride||n.stride)/c.BYTES_PER_ELEMENT,m=(i.offset??0)/c.BYTES_PER_ELEMENT,g=Math.floor(p.length/f),_=g*t;if(r&&r.length<_)throw new Error(`[getAttributeData] out holds ${r.length} floats, but ${e} needs ${_}.`);let x=r??new Float32Array(_);for(let y=0;y<g;y++){let b=y*f+m,w=y*t;for(let v=0;v<t;v++){let S=p[b+v]*u;x[w+v]=S<d?d:S}}return x}kr();var Bh=ns({name:"phongLighting",requires:[Fe],preLighting:{gpu:`
  var directLight = vec3<f32>(0.0);

  let albedoOverPI = albedo * INV_PI;
  let specScale = (shininess * 0.5 + 1.0) * INV_PI * 0.25 * specularStrength;
`,gl:`
  vec3 directLight = vec3(0.0);

  vec3 albedoOverPI = albedo * INV_PI;
  float specScale = (shininess * 0.5 + 1.0) * INV_PI * 0.25 * specularStrength;
`},perLight:{gpu:`
    let halfVector = normalize(viewDir + lightDir);
    let nDotH = max(dot(normal, halfVector), 0.0);
    let vDotH = max(dot(viewDir, halfVector), 0.0);

    let fc5 = exp2((-5.55473 * vDotH - 6.98316) * vDotH);
    let fresnel = specularColor + (vec3<f32>(1.0) - specularColor) * fc5;
    let specular = fresnel * (specScale * pow(nDotH, shininess));

    let irradiance = light.color * (nDotL * attenuation * shadow);
    directLight += (albedoOverPI + specular) * irradiance;
`,gl:`
    vec3 halfVector = normalize(viewDir + lightDir);
    float nDotH = max(dot(normal, halfVector), 0.0);
    float vDotH = max(dot(viewDir, halfVector), 0.0);

    float fc5 = exp2((-5.55473 * vDotH - 6.98316) * vDotH);
    vec3 fresnel = specularColor + (vec3(1.0) - specularColor) * fc5;
    vec3 specular = fresnel * (specScale * pow(nDotH, shininess));

    vec3 irradiance = light.color * (nDotL * attenuation * shadow);
    directLight += (albedoOverPI + specular) * irradiance;
`},postLighting:{gpu:`
  let ambient = global.uGlobalLightParams.xyz * albedoOverPI + sampleEnvironment(normal, 1.0) * albedo;
  finalColor = ambient + directLight + emissive;
`,gl:`
  vec3 ambient = uGlobalLightParams.xyz * albedoOverPI + sampleEnvironment(normal, 1.0) * albedo;
  finalColor = ambient + directLight + emissive;
`}});var ac={name:"phongMaterial",textures:["baseColor","normal"],bindings:{material:{baseColor:"vec4<f32>",specularColor:"vec3<f32>",shininess:"f32",specularStrength:"f32",alphaCutoff:"f32",normalScale:"f32"}},gpu:{fragment:{material:`
  var emissive: vec3<f32> = vec3<f32>(0.0);
  var specularStrength = material.specularStrength;

  var baseColor = material.baseColor;

  var baseTex = sampleBaseColor(input.vUV);
  let baseTexLinear = baseTex.rgb / max(baseTex.a, 0.001);
  baseTex = vec4<f32>(pow(baseTexLinear, vec3<f32>(2.2)), baseTex.a);
  baseColor *= baseTex;

  albedo *= baseColor.rgb;
  alpha *= baseColor.a;

  let viewDir = normalize(camera.uCameraPosition.xyz - input.vPosition);
  let specularColor = material.specularColor;
  let shininess = max(material.shininess, 1.0);
`}},gl:{fragment:{material:`
  vec3 emissive = vec3(0.0);
  float specularStrength = material.specularStrength;

  vec4 baseColor = material.baseColor;

  vec4 baseTex = sampleBaseColor(vUV);
  vec3 baseTexLinear = baseTex.rgb / max(baseTex.a, 0.001);
  baseTex.rgb = pow(baseTexLinear, vec3(2.2));
  baseColor *= baseTex;

  albedo *= baseColor.rgb;
  alpha *= baseColor.a;

  vec3 viewDir = normalize(uCameraPosition.xyz - vPosition);
  vec3 specularColor = material.specularColor;
  float shininess = max(material.shininess, 1.0);
`}}};var Ph={name:"phongSpecularTexture",textures:["specular"],gpu:{fragment:{material:`
  specularStrength *= sampleSpecular(input.vUV).r;
`}},gl:{fragment:{material:`
  specularStrength *= sampleSpecular(vUV).r;
`}}};Yt();ke();Ce();var Zy=A(R(),1);var e0=class extends Le{constructor(e={}){let{specularTexture:t,normalTexture:r,emissive:i}=e;super(e);l(this,"emissive");l(this,"_featureBits",[]);l(this,"_specularColorTint",1118481);l(this,"_descriptorByEnvKey",Object.create(null));let o={baseColor:e.baseColorTexture,normal:r??Ft,...e.textures};if(t&&(o.specular=t,this._featureBits.push(Ph)),i&&(o.emissive=i.texture,this._featureBits.push(So)),this._deriveLayoutFromBits([ac,Je,...this._featureBits,...this.extraBits],o),this.shininess=e.shininess??30,this.specularStrength=e.specularStrength??1,this.specularColor=e.specularColor??1118481,this.normalScale=e.normalScale??1,i){let a=this.emissive=new Co(this);a.color=i.color??16777215,a.strength=i.strength??1}}getPrimaryDescriptor(e){this._variantDirty&&(this._descriptorByEnvKey=Object.create(null),this._variantDirty=!1);let t=e._envBit,r=this._descriptorByEnvKey[t.name];if(r)return r;let i=[ac,t,Je];for(let o=0;o<this._featureBits.length;o++)i.push(this._featureBits[o]);for(let o=0;o<this.extraBits.length;o++)i.push(this.extraBits[o]);return i.push(Bh),this._alphaMode==="mask"&&i.push(Xe),r=new De({}),r.update({bitsGpu:i,bitsGl:i}),this._descriptorByEnvKey[t.name]=r,r}_toOptions(){let{emissive:e,textures:t}=this;return{...super._toOptions(),specularColor:this.specularColor,shininess:this.shininess,specularStrength:this.specularStrength,normalScale:this.normalScale,specularTexture:t.specular,normalTexture:t.normal,emissive:e&&yt(e)}}get shininess(){return this.data.shininess}set shininess(e){this.data.shininess=e}get specularStrength(){return this.data.specularStrength}set specularStrength(e){this.data.specularStrength=e}get normalScale(){return this.data.normalScale}set normalScale(e){this.data.normalScale=e}get specularColor(){return this._specularColorTint}set specularColor(e){let t=Zy.Color.shared.setValue(e);this._specularColorTint=t.toNumber();let r=this.data?.specularColor;r&&(Se(r,0,t),this.update())}destroy(e){this.destroyed||(super.destroy(e),this._descriptorByEnvKey=null,this._featureBits=null,this.emissive=void 0)}};var t0=A(R(),1);var Mh=class r0{constructor(e){l(this,"elements");l(this,"array",null);this.elements=e||new Float32Array([1,0,0,0,1,0,0,0,1])}static get shared(){return SS.identity()}static get IDENTITY(){return CS.identity()}set(e,t,r,i,o,a,n,c,u){let d=this.elements;return d[0]=e,d[1]=i,d[2]=n,d[3]=t,d[4]=o,d[5]=c,d[6]=r,d[7]=a,d[8]=u,this}identity(){return this.set(1,0,0,0,1,0,0,0,1)}isIdentity(){let e=this.elements;return e[0]===1&&e[1]===0&&e[2]===0&&e[3]===0&&e[4]===1&&e[5]===0&&e[6]===0&&e[7]===0&&e[8]===1}copyFrom(e){let t=this.elements,r=e.elements;return t[0]=r[0],t[1]=r[1],t[2]=r[2],t[3]=r[3],t[4]=r[4],t[5]=r[5],t[6]=r[6],t[7]=r[7],t[8]=r[8],this}copyTo(e){let t=e.elements,r=this.elements;return t[0]=r[0],t[1]=r[1],t[2]=r[2],t[3]=r[3],t[4]=r[4],t[5]=r[5],t[6]=r[6],t[7]=r[7],t[8]=r[8],e}equals(e){let t=this.elements,r=e.elements;return t[0]===r[0]&&t[1]===r[1]&&t[2]===r[2]&&t[3]===r[3]&&t[4]===r[4]&&t[5]===r[5]&&t[6]===r[6]&&t[7]===r[7]&&t[8]===r[8]}clone(){return new r0().copyFrom(this)}toString(){let e=this.elements;return`[@pixi/3d/math:Matrix3 [${e[0]}, ${e[3]}, ${e[6]} | ${e[1]}, ${e[4]}, ${e[7]} | ${e[2]}, ${e[5]}, ${e[8]}]]`}fromArray(e,t=0){let r=this.elements;return r[0]=e[t],r[1]=e[t+1],r[2]=e[t+2],r[3]=e[t+3],r[4]=e[t+4],r[5]=e[t+5],r[6]=e[t+6],r[7]=e[t+7],r[8]=e[t+8],this}toArray(e,t){this.array||(this.array=new Float32Array(9));let r=t||this.array,i=this.elements;return e?(r[0]=i[0],r[1]=i[3],r[2]=i[6],r[3]=i[1],r[4]=i[4],r[5]=i[7],r[6]=i[2],r[7]=i[5],r[8]=i[8]):(r[0]=i[0],r[1]=i[1],r[2]=i[2],r[3]=i[3],r[4]=i[4],r[5]=i[5],r[6]=i[6],r[7]=i[7],r[8]=i[8]),r}multiply(e,t=this){return og(this,e,t),t}premultiply(e,t=this){return og(e,this,t),t}multiplyMatrices(e,t,r=this){return og(e,t,r),r}multiplyScalar(e,t=this){let r=t.elements,i=this.elements;return r[0]=i[0]*e,r[3]=i[3]*e,r[6]=i[6]*e,r[1]=i[1]*e,r[4]=i[4]*e,r[7]=i[7]*e,r[2]=i[2]*e,r[5]=i[5]*e,r[8]=i[8]*e,t}append(e,t=this){return this.multiply(e,t)}prepend(e,t=this){return this.premultiply(e,t)}appendFrom(e,t,r=this){return this.multiplyMatrices(e,t,r)}determinant(){let e=this.elements,t=e[0],r=e[1],i=e[2],o=e[3],a=e[4],n=e[5],c=e[6],u=e[7],d=e[8];return t*a*d-t*n*u-r*o*d+r*n*c+i*o*u-i*a*c}transpose(e=this){let t=this.elements,r=e.elements,i=t[0],o=t[1],a=t[2],n=t[3],c=t[4],u=t[5],d=t[6],h=t[7],p=t[8];return r[0]=i,r[1]=n,r[2]=d,r[3]=o,r[4]=c,r[5]=h,r[6]=a,r[7]=u,r[8]=p,e}getInverse(e,t,r=this){let i=e.elements,o=r.elements,a=i[0],n=i[1],c=i[2],u=i[3],d=i[4],h=i[5],p=i[6],f=i[7],m=i[8],g=m*d-h*f,_=h*p-m*u,x=f*u-d*p,y=a*g+n*_+c*x;if(y===0){let w="Matrix3: .getInverse() can't invert matrix, determinant is 0";if(t===!0)throw new Error(w);return(0,t0.warn)(w),r.identity(),r}let b=1/y;return o[0]=g*b,o[1]=(c*f-m*n)*b,o[2]=(h*n-c*d)*b,o[3]=_*b,o[4]=(m*a-c*p)*b,o[5]=(c*u-h*a)*b,o[6]=x*b,o[7]=(n*p-f*a)*b,o[8]=(d*a-n*u)*b,r}translate(e,t,r=this){r!==this&&r.copyFrom(this);let i=r.elements;return i[0]+=e*i[2],i[3]+=e*i[5],i[6]+=e*i[8],i[1]+=t*i[2],i[4]+=t*i[5],i[7]+=t*i[8],r}scale(e,t,r=this){r!==this&&r.copyFrom(this);let i=r.elements;return i[0]*=e,i[3]*=e,i[6]*=e,i[1]*=t,i[4]*=t,i[7]*=t,r}rotate(e,t=this){t!==this&&t.copyFrom(this);let r=Math.cos(e),i=Math.sin(e),o=t.elements,a=o[0],n=o[3],c=o[6],u=o[1],d=o[4],h=o[7];return o[0]=r*a-i*u,o[3]=r*n-i*d,o[6]=r*c-i*h,o[1]=i*a+r*u,o[4]=i*n+r*d,o[7]=i*c+r*h,t}setUvTransform(e,t,r,i,o,a,n){let c=Math.cos(o),u=Math.sin(o);return this.set(r*c,r*u,-r*(c*a+u*n)+a+e,-i*u,i*c,-i*(-u*a+c*n)+n+t,0,0,1)}setFromMatrix4(e,t=this){let r=e.elements;return t.set(r[0],r[4],r[8],r[1],r[5],r[9],r[2],r[6],r[10]),t}getNormalMatrix(e,t=this){return t.setFromMatrix4(e).getInverse(t).transpose(),t}};function og(s,e,t){let r=s.elements,i=e.elements,o=t.elements,a=r[0],n=r[3],c=r[6],u=r[1],d=r[4],h=r[7],p=r[2],f=r[5],m=r[8],g=i[0],_=i[3],x=i[6],y=i[1],b=i[4],w=i[7],v=i[2],S=i[5],T=i[8];return o[0]=a*g+n*y+c*v,o[3]=a*_+n*b+c*S,o[6]=a*x+n*w+c*T,o[1]=u*g+d*y+h*v,o[4]=u*_+d*b+h*S,o[7]=u*x+d*w+h*T,o[2]=p*g+f*y+m*v,o[5]=p*_+f*b+m*S,o[8]=p*x+f*w+m*T,t}var SS=new Mh,CS=new Mh;var s0=class i0{constructor(e=1,t=0,r=0){l(this,"radius",0);l(this,"theta",0);l(this,"y",0);l(this,"type","cylindrical");this.radius=e,this.theta=t,this.y=r}set(e,t,r){return this.radius=e,this.theta=t,this.y=r,this}copyFrom(e){return this.radius=e.radius,this.theta=e.theta,this.y=e.y,this}copyTo(e){return e.radius=this.radius,e.theta=this.theta,e.y=this.y,e}clone(){return new i0().copyFrom(this)}equals(e){return e.radius===this.radius&&e.theta===this.theta&&e.y===this.y}setFromPoint3D(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,r){return this.radius=Math.sqrt(e*e+r*r),this.theta=Math.atan2(e,r),this.y=t,this}toString(){return`[@pixi/3d/math:Cylindrical radius=${this.radius} theta=${this.theta} y=${this.y}]`}};It();var nc=class o0{constructor(e=1,t=0,r=0){l(this,"radius",0);l(this,"phi",0);l(this,"theta",0);l(this,"type","spherical");this.radius=e,this.phi=t,this.theta=r}set(e,t,r){return this.radius=e,this.phi=t,this.theta=r,this}copyFrom(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}copyTo(e){return e.radius=this.radius,e.phi=this.phi,e.theta=this.theta,e}clone(){return new o0().copyFrom(this)}equals(e){return e.radius===this.radius&&e.phi===this.phi&&e.theta===this.theta}makeSafe(){return this.phi=re(this.phi,1e-6,Math.PI-1e-6),this}setFromPoint3D(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,r){return this.radius=Math.sqrt(e*e+t*t+r*r),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,r),this.phi=Math.acos(re(t/this.radius,-1,1))),this}toString(){return`[@pixi/3d/math:Spherical radius=${this.radius} phi=${this.phi} theta=${this.theta}]`}};function Ih(s){return DS(TS(s)())}function TS(s){let e=1779033703^s.length;for(let t=0;t<s.length;t++)e=Math.imul(e^s.charCodeAt(t),3432918353),e=e<<13|e>>>19;return()=>(e=Math.imul(e^e>>>16,2246822507),e=Math.imul(e^e>>>13,3266489909),(e^=e>>>16)>>>0)}function DS(s){let e=new Int32Array(1);return e[0]=s,()=>{let t=e[0]=e[0]+1831565813|0,r=Math.imul(t^t>>>15,t|1);return r^=r+Math.imul(r^r>>>7,r|61),((r^r>>>14)>>>0)/4294967296}}It();var ag=class a0{constructor(e=0,t=0,r=0,i=1){l(this,"x",0);l(this,"y",0);l(this,"z",0);l(this,"w",1);this.x=e,this.y=t,this.z=r,this.w=i}static get shared(){return cc.x=0,cc.y=0,cc.z=0,cc.w=1,cc}set(e=0,t=e,r=e,i=1){return this.x=e,this.y=t,this.z=r,this.w=i,this}copyFrom(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w,this}copyTo(e){return e.set(this.x,this.y,this.z,this.w),e}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}clone(){return new a0(this.x,this.y,this.z,this.w)}toString(){return`[@pixi/3d/math:Vector4 x=${this.x} y=${this.y} z=${this.z} w=${this.w}]`}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}add(e,t=this){return t.x=this.x+e.x,t.y=this.y+e.y,t.z=this.z+e.z,t.w=this.w+e.w,t}subtract(e,t=this){return t.x=this.x-e.x,t.y=this.y-e.y,t.z=this.z-e.z,t.w=this.w-e.w,t}multiply(e,t=this){return t.x=this.x*e.x,t.y=this.y*e.y,t.z=this.z*e.z,t.w=this.w*e.w,t}multiplyScalar(e,t=this){return t.x=this.x*e,t.y=this.y*e,t.z=this.z*e,t.w=this.w*e,t}divide(e,t=this){return t.x=this.x/e.x,t.y=this.y/e.y,t.z=this.z/e.z,t.w=this.w/e.w,t}divideScalar(e,t=this){return this.multiplyScalar(1/e,t)}addScaledVector(e,t,r=this){return r.x=this.x+e.x*t,r.y=this.y+e.y*t,r.z=this.z+e.z*t,r.w=this.w+e.w*t,r}negate(e=this){return e.x=-this.x,e.y=-this.y,e.z=-this.z,e.w=-this.w,e}min(e,t=this){return t.x=Math.min(this.x,e.x),t.y=Math.min(this.y,e.y),t.z=Math.min(this.z,e.z),t.w=Math.min(this.w,e.w),t}max(e,t=this){return t.x=Math.max(this.x,e.x),t.y=Math.max(this.y,e.y),t.z=Math.max(this.z,e.z),t.w=Math.max(this.w,e.w),t}clamp(e,t,r=this){return r.x=re(this.x,e.x,t.x),r.y=re(this.y,e.y,t.y),r.z=re(this.z,e.z,t.z),r.w=re(this.w,e.w,t.w),r}normalize(e=this){let t=1/(Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)||1);return e.x=this.x*t,e.y=this.y*t,e.z=this.z*t,e.w=this.w*t,e}setLength(e,t=this){let r=e/(Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)||1);return t.x=this.x*r,t.y=this.y*r,t.z=this.z*r,t.w=this.w*r,t}magnitude(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}magnitudeSquared(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,r=this.y-e.y,i=this.z-e.z,o=this.w-e.w;return t*t+r*r+i*i+o*o}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}angleTo(e){let t=Math.sqrt(this.magnitudeSquared()*(e.x*e.x+e.y*e.y+e.z*e.z+e.w*e.w));if(t===0)return Math.PI/2;let r=this.dot(e)/t;return Math.acos(re(r,-1,1))}applyMatrix4(e,t=this){let r=this.x,i=this.y,o=this.z,a=this.w,n=e.elements;return t.x=n[0]*r+n[4]*i+n[8]*o+n[12]*a,t.y=n[1]*r+n[5]*i+n[9]*o+n[13]*a,t.z=n[2]*r+n[6]*i+n[10]*o+n[14]*a,t.w=n[3]*r+n[7]*i+n[11]*o+n[15]*a,t}},cc=new ag;var kh={name:"effectFxh",attributes:{aPosition:"float32x2"},interStage:{vUv:"vec2<f32>"},bindings:{fxh:{uFxClip:"vec4<f32>",uFxTexel:"vec4<f32>",uFxInputClamp:"vec4<f32>",uFxInput2Clamp:"vec4<f32>"}},gpu:{header:`
fn linearDepth(d: f32) -> f32 {
  let n = fxh.uFxClip.x;
  let f = fxh.uFxClip.y;
  let z = d * 2.0 - 1.0;
  return 2.0 * n * f / (f + n - z * (f - n));
}
fn texel() -> vec2<f32> {
  return fxh.uFxTexel.xy;
}
fn viewTexel() -> vec2<f32> {
  return fxh.uFxTexel.xy * fxh.uFxTexel.w;
}
fn fxInputUv(uv: vec2<f32>, clampRect: vec4<f32>) -> vec2<f32> {
  return clamp(uv * (clampRect.xy + clampRect.zw), clampRect.xy, clampRect.zw);
}
`},gl:{header:`
float linearDepth(float d) {
  float n = uFxClip.x;
  float f = uFxClip.y;
  float z = d * 2.0 - 1.0;
  return 2.0 * n * f / (f + n - z * (f - n));
}
vec2 texel() {
  return uFxTexel.xy;
}
vec2 viewTexel() {
  return uFxTexel.xy * uFxTexel.w;
}
vec2 fxInputUv(vec2 uv, vec4 clampRect) {
  return clamp(uv * (clampRect.xy + clampRect.zw), clampRect.xy, clampRect.zw);
}
`}},Rh={name:"effectColorRead",bindings:{fx:{uTexture:"texture_2d<f32>",uTextureSampler:"sampler"}},gpu:{header:`
fn sampleColor(uv: vec2<f32>) -> vec4<f32> {
  return textureSampleLevel(uTexture, uTextureSampler, fxInputUv(uv, fxh.uFxInputClamp), 0.0);
}
fn sampleColorLod(uv: vec2<f32>, lod: f32) -> vec4<f32> {
  return textureSampleLevel(uTexture, uTextureSampler, fxInputUv(uv, fxh.uFxInputClamp), lod);
}
fn inputTexel() -> vec2<f32> {
  return 1.0 / (vec2<f32>(textureDimensions(uTexture, 0)) * (fxh.uFxInputClamp.xy + fxh.uFxInputClamp.zw));
}
`},gl:{header:`
vec4 sampleColor(vec2 uv) {
  return textureLod(uTexture, fxInputUv(uv, uFxInputClamp), 0.0);
}
vec4 sampleColorLod(vec2 uv, float lod) {
  return textureLod(uTexture, fxInputUv(uv, uFxInputClamp), lod);
}
vec2 inputTexel() {
  return 1.0 / (vec2(textureSize(uTexture, 0)) * (uFxInputClamp.xy + uFxInputClamp.zw));
}
`}},Ah={name:"effectColor2Read",bindings:{fx:{uTexture2:"texture_2d<f32>",uTexture2Sampler:"sampler"}},gpu:{header:`
fn sampleColor2(uv: vec2<f32>) -> vec4<f32> {
  return textureSampleLevel(uTexture2, uTexture2Sampler, fxInputUv(uv, fxh.uFxInput2Clamp), 0.0);
}
`},gl:{header:`
vec4 sampleColor2(vec2 uv) {
  return textureLod(uTexture2, fxInputUv(uv, uFxInput2Clamp), 0.0);
}
`}},Fh={name:"effectDepthRead",bindings:{fx:{uFxDepthTexture:"texture_depth_2d"}},gpu:{header:`
fn fxDepthContent() -> vec2<f32> {
  return round(camera.uViewportUVScale * vec2<f32>(textureDimensions(uFxDepthTexture, 0)));
}
fn depthTexel() -> vec2<f32> {
  return 1.0 / fxDepthContent();
}
fn sampleDepth(uv: vec2<f32>) -> f32 {
  let content = fxDepthContent();
  let coord = min(vec2<i32>(clamp(uv, vec2<f32>(0.0), vec2<f32>(1.0)) * content), vec2<i32>(content) - 1);
  return textureLoad(uFxDepthTexture, coord, 0);
}
fn viewPos(uv: vec2<f32>) -> vec3<f32> {
  let lz = linearDepth(sampleDepth(uv));
  let ndc = uv * 2.0 - 1.0;
  return vec3<f32>(ndc.x * lz / fxh.uFxClip.z, ndc.y * lz / fxh.uFxClip.w, -lz);
}
`}},Eh={name:"effectDepthRead",bindings:{fx:{uFxDepthTexture:"texture_2d<f32>"}},gl:{header:`
vec2 fxDepthContent() {
  return round(uViewportUVScale * vec2(textureSize(uFxDepthTexture, 0)));
}
vec2 depthTexel() {
  return 1.0 / fxDepthContent();
}
float sampleDepth(vec2 uv) {
  vec2 content = fxDepthContent();
  ivec2 coord = min(ivec2(clamp(uv, 0.0, 1.0) * content), ivec2(content) - 1);
  return texelFetch(uFxDepthTexture, coord, 0).r;
}
vec3 viewPos(vec2 uv) {
  float lz = linearDepth(sampleDepth(uv));
  vec2 ndc = uv * 2.0 - 1.0;
  return vec3(ndc.x * lz / uFxClip.z, ndc.y * lz / uFxClip.w, -lz);
}
`}},Lh={bindGroups:[{name:"global",ubo:!0},"camera","fx","fxh"],gpu:`
{{header}}

@vertex
fn mainVertex(input: VertexInput) -> VertexOutput {
  var output: VertexOutput;
  output.position = vec4<f32>(input.aPosition, 0.0, 1.0);
  let uv = input.aPosition * 0.5 + 0.5;
  output.vUv = vec2<f32>(uv.x, mix(uv.y, 1.0 - uv.y, fxh.uFxTexel.z));
  return output;
}

@fragment
fn mainFragment(input: FragmentInput) -> @location(0) vec4<f32> {
  let fxColor = effect(input.vUv);
  var finalColor = fxColor.rgb;
  {{fragmentEnd}}
  return vec4<f32>(finalColor, fxColor.a);
}
`,gl:{vertex:`#version 300 es

{{header}}

void main() {
  vec2 uv = aPosition * 0.5 + 0.5;
  vUv = vec2(uv.x, mix(uv.y, 1.0 - uv.y, uFxTexel.z));
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`,fragment:`#version 300 es

{{header}}

out vec4 fragColor;

void main() {
  vec4 fxColor = effect(vUv);
  vec3 finalColor = fxColor.rgb;
  {{end}}
  fragColor = vec4(finalColor, fxColor.a);
}
`}};le();ke();Ks();Nt();var it=A(R(),1);var Ea={gpu:"fn effect(uv: vec2<f32>) -> vec4<f32> { return sampleColor(uv); }",gl:"vec4 effect(vec2 uv) { return sampleColor(uv); }"},n0=new WeakMap,BS=0;function PS(s,e){let t=n0.get(s);if(t)return t;let r=Object.create(null);if(e)for(let i in e.uniformStructures)r[i]=e.uniformStructures[i].type;return t={name:`effectFragment:${BS++}`,bindings:{fx:r},gpu:{header:s.gpu},gl:{header:s.gl}},n0.set(s,t),t}function MS(s,e){let t={};s!==null&&Object.keys(s.uniformStructures).length>0&&(t.fx=s),e.color&&(t.uTexture=it.Texture.WHITE.source,t.uTextureSampler=new it.TextureStyle({scaleMode:"linear",addressMode:"clamp-to-edge"})),e.color2&&(t.uTexture2=it.Texture.WHITE.source,t.uTexture2Sampler=new it.TextureStyle({scaleMode:"linear",addressMode:"clamp-to-edge"})),e.depth&&(t.uFxDepthTexture=rs);let r=new it.BindGroup(t);return{group:r,color:e.color?{group:r,slot:"uTexture"}:null,color2:e.color2?{group:r,slot:"uTexture2"}:null,depth:e.depth?{group:r,slot:"uFxDepthTexture"}:null}}var c0=[0,0,1,1],pe=class extends Ge{constructor(e){super({renderer:e.renderer,name:e.label??"fullscreen",bit:q.NONE});l(this,"_fragment");l(this,"_uniforms");l(this,"_reads");l(this,"_writes");l(this,"_extraBits");l(this,"_isWebGL");l(this,"_state");l(this,"_fxBindGroup");l(this,"_fxhBindGroup");l(this,"_fxhUniforms");l(this,"_colorBinding");l(this,"_color2Binding");l(this,"_depthBinding");l(this,"_shader",null);l(this,"_destroyed",!1);this._fragment=e.fragment,this._uniforms=e.uniforms??null,this._reads=e.reads??{},this._writes=e.writes,this._extraBits=e.extraBits??[],this._isWebGL="gl"in e.renderer;let t=new it.State;t.depthTest=!1,t.depthMask=!1,t.culling=!1,t.blend=this._writes===null||e.blendMode!==void 0,this._writes!==null&&e.blendMode&&(t.blendMode=e.blendMode),this._state=t;let r=MS(this._uniforms,this._reads);this._fxBindGroup=r.group,this._colorBinding=r.color,this._color2Binding=r.color2,this._depthBinding=r.depth,this._fxhUniforms=new it.UniformGroup({uFxClip:{value:new Float32Array(4),type:"vec4<f32>"},uFxTexel:{value:new Float32Array(4),type:"vec4<f32>"},uFxInputClamp:{value:new Float32Array(c0),type:"vec4<f32>"},uFxInput2Clamp:{value:new Float32Array(c0),type:"vec4<f32>"}}),this._fxhBindGroup=new it.BindGroup({fxh:this._fxhUniforms})}setup(e){this._reads.color&&e.sample(this._reads.color,this._colorBinding),this._reads.color2&&e.sample(this._reads.color2,this._color2Binding),this._reads.depth&&e.sample(this._reads.depth,this._depthBinding),this._writes?e.writeColor(this._writes):(e.writeColor(e.defaultColor),e.writeDepth(e.defaultDepth))}render(e){this._shader||this._compile(),this._updateHeaderUniforms(e),this._shader.groups[0]=e.globalBindGroup,this._shader.groups[1]=de(e.view3d.camera).bindGroup,this._shader.groups[2]=this._fxBindGroup,this._shader.groups[3]=this._fxhBindGroup,this.pipe.renderGeometry(wt(),this._shader,this._state)}_updateHeaderUniforms(e){let t=e.view3d.camera,r=de(t).projection.elements,i=this._fxhUniforms.uniforms.uFxClip;i[0]=t.near,i[1]=t.far,i[2]=r[0],i[3]=this._isWebGL?r[5]:-r[5];let o=this._fxhUniforms.uniforms.uFxTexel;o[0]=1/e.activeViewport.width,o[1]=1/e.activeViewport.height;let a=e.renderer.renderTarget.isFrontFaceInverted();o[2]=(this._isWebGL?0:1)^(a!==e.defaultFrontFaceInverted?1:0),o[3]=e.activeViewport.width/e.viewport.width;let n=e.view3d._graph;this._reads.color&&n._inputClamp(this._reads.color,e,this._fxhUniforms.uniforms.uFxInputClamp),this._reads.color2&&n._inputClamp(this._reads.color2,e,this._fxhUniforms.uniforms.uFxInput2Clamp),this._fxhUniforms.update()}_compile(){let e=[kh];this._reads.color&&e.push(Rh),this._reads.color2&&e.push(Ah),this._reads.depth&&e.push(this._isWebGL?Eh:Fh),e.push(PS(this._fragment,this._uniforms),...this._extraBits),this._shader=this.pipe.renderer.material3d.compilePassShader(e,Lh)}destroy(){this._destroyed||(this._destroyed=!0,this._shader?.destroy(),this._shader=null,this._fxBindGroup.destroy(),this._fxhBindGroup.destroy())}};Zn();var zh=class extends pe{constructor(s){super({renderer:s.renderer,label:"output",fragment:Ea,reads:{color:s.source},writes:s.writes??null,extraBits:ia(s.toneMapping)})}};var xr=class{constructor(s={}){l(this,"enabled");l(this,"requiredOutputs");this.enabled=s.enabled??!0}destroy(){}};var l0=/\b(?:sampleDepth|viewPos|depthTexel)\s*\(/,Me=class extends xr{constructor(e={}){super(e);l(this,"stage");l(this,"inputMips",!1);l(this,"fragment");l(this,"uniforms",null);this.stage=e.stage??"beforeToneMapping"}writeLane(e,t,r,i){e.uniforms[t][r]=i,e.update()}build(e,t){let r=this.fragment;if(!r)throw new Error(`${this.constructor.name}: provide a \`fragment\` or override \`build()\`.`);let i=l0.test(r.gpu)||l0.test(r.gl);e.addPass(new pe({renderer:t.renderer,label:this.constructor.name,fragment:r,uniforms:this.uniforms,reads:{color:t.input,depth:i?e.sceneDepth:void 0},writes:t.output}))}};var La=class extends xr{constructor(e){super(e);l(this,"name");l(this,"_options");this.name=e.name,this._options=e}get stage(){return this._options.stage??(this._options.camera?.renderTexture?"beforeOpaque":"afterOpaque")}build(e,t){let r=this._options;e.addPass(new Ze({renderer:t.renderer,name:r.name,description:r.description,descriptor:r.descriptor,sort:r.sort??"key",camera:r.camera}))}};Wr();Rt();var u0=A(R(),1);var di=class extends ae{constructor(e){let{size:t,parent:r,cull:i,instanceData:o,...a}=(0,u0.definedProps)(e);super({label:"BatchedMesh3D",...a});l(this,"batch");this.batch=new Vo({size:t,renderData:this,instanceData:o}),this.batch.cull=i??"off",r?.addChild(this)}get items(){return this.batch.items}get cull(){return this.batch.cull}set cull(e){this.batch.cull=e}get size(){return this.batch.items.length}setMatrixAt(e,t){this.batch.setMatrixAt(e,t)}get matrices(){return this.batch.matrices}setInstanceDataAt(e,t,r,i,o,a){this.batch.setInstanceDataAt(e,t,r,i,o,a)}get instanceData(){return this.batch.instanceData}setGeometryAt(e,t){this.batch.setGeometryAt(e,t)}setMaterialAt(e,t){this.batch.setMaterialAt(e,t)}setVisibleAt(e,t){this.batch.setVisibleAt(e,t)}getVisibleAt(e){return this.batch.getVisibleAt(e)}setPassesAt(e,t){this.batch.setPassesAt(e,t)}invalidate(e){this.batch.invalidate(e)}unload(){if(this.destroyed)return;super.unload();let e=new Set,t=this.batch.items;for(let r=0;r<t.length;r++){let i=t[r].geometry;i&&(e.has(i)||(e.add(i),i.unload()),this.batch.invalidate(r))}this.batch.unload()}destroy(e){if(this.destroyed)return;super.destroy(e);let t=Ie(e,"geometry"),r=Ie(e,"material");if(t||r){let i=new Set,o=new Set;for(let a of this.batch.items)t&&a.geometry&&!i.has(a.geometry)&&(i.add(a.geometry),a.geometry.destroy(!0)),r&&a.material&&!o.has(a.material)&&(o.add(a.material),a.material.destroy(e))}this.batch.destroy()}};ye();Rt();Ru();var Bs=A(R(),1);var ot,Ps=(ot=class extends ae{constructor(t={}){let{mode:r,fov:i,zoom:o,near:a,far:n,orthographicSize:c,clippingPlane:u,renderTexture:d,...h}={...ot.defaultOptions,...(0,Bs.definedProps)(t)};super({label:"Camera3D",...h});l(this,"projection",new O);l(this,"view",new O);l(this,"viewProjection",new O);l(this,"frustum",new Wo);l(this,"cullFrustum",this.frustum);l(this,"mode");l(this,"fov",0);l(this,"zoom",0);l(this,"near",0);l(this,"far",0);l(this,"orthographicSize",0);l(this,"clippingPlane");l(this,"renderTexture");l(this,"_cameraData",null);l(this,"viewport",new Bs.Rectangle(0,0,1,1));l(this,"jitter",new Bs.Point);l(this,"_lookAtForwardIsPositiveZ",!1);this.mode=r,this.fov=i,this.zoom=o,this.near=a,this.far=n,this.orthographicSize=c,this.clippingPlane=u??null,this.renderTexture=d??null}usePerspective(t=ot.defaultOptions.fov,r=ot.defaultOptions.near,i=ot.defaultOptions.far){this.mode="perspective",this.fov=t,this.near=r,this.far=i}useOrthographic(t=ot.defaultOptions.orthographicSize,r=ot.defaultOptions.near,i=ot.defaultOptions.far){this.mode="orthographic",this.orthographicSize=t,this.near=r,this.far=i}resetHistory(){this._cameraData&&(this._cameraData._hasHistory=!1)}destroy(t){this.destroyed||(this._cameraData?.destroy(),this._cameraData=null,super.destroy(t))}computeProjection(t,r){if(this.mode==="perspective")r.makePerspective(2*Math.atan(this._tanHalfFovY()),t,this.near,this.far);else{let i=this.orthographicSize/this.zoom;r.makeOrthographic(-i,i,i/t,-i/t,this.near,this.far)}return r}_tanHalfFovY(){return Math.tan(this.fov*Bs.DEG_TO_RAD/2)/this.zoom}},l(ot,"defaultOptions",{mode:"perspective",fov:60,zoom:1,near:.1,far:1e3,orthographicSize:5,clippingPlane:null,renderTexture:null}),ot);Rt();Qe();var d0=A(R(),1);var at=class extends ae{constructor(e){let{color:t,intensity:r,castShadow:i,shadow:o,...a}=e;super(a);l(this,"intensity",0);l(this,"castShadow",!1);l(this,"shadow");l(this,"_lookAtForwardIsPositiveZ",!1);l(this,"_color");l(this,"_gpuShadowData",null);l(this,"_shadowDataIndex",-1);l(this,"_shadowRefreshRequested",!0);l(this,"_autoShadowBounds",null);l(this,"_autoShadowBoundsFrozen",!1);this._color=new d0.Color(t),this.intensity=r??1,this.castShadow=i??!1,this.shadow={bounds:void 0,cascades:void 0,update:1,maxDistance:void 0,lambda:.5,bias:void 0,normalBias:void 0},o&&(o.bounds!==void 0&&(this.shadow.bounds=o.bounds),o.cascades!==void 0&&(this.shadow.cascades=o.cascades),o.update!==void 0&&(this.shadow.update=o.update),o.maxDistance!==void 0&&(this.shadow.maxDistance=o.maxDistance),o.lambda!==void 0&&(this.shadow.lambda=o.lambda),o.bias!==void 0&&(this.shadow.bias=o.bias),o.normalBias!==void 0&&(this.shadow.normalBias=o.normalBias))}get color(){return this._color}set color(e){this._color.setValue(e)}get canCastShadow(){return this.castShadow}refreshShadows(){this._shadowRefreshRequested=!0}fitShadowBounds(){this._autoShadowBoundsFrozen=!1,this._shadowRefreshRequested=!0}_releaseShadowState(){this._gpuShadowData&&(Vu(this._gpuShadowData),this._gpuShadowData=null)}destroy(e){this.destroyed||(this._releaseShadowState(),this._shadowDataIndex=-1,this._shadowRefreshRequested=!1,this._autoShadowBounds=null,this._autoShadowBoundsFrozen=!1,super.destroy(e))}};var h0=A(R(),1);var hi,p0=(hi=class extends at{constructor(t={}){super({label:"AmbientLight",...hi.defaultOptions,...(0,h0.definedProps)(t)});l(this,"type","ambient")}get canCastShadow(){return!1}},l(hi,"defaultOptions",{color:16777215,intensity:.5}),hi);var f0=A(R(),1);var pi,za=(pi=class extends at{constructor(t={}){super({label:"DirectionalLight",...pi.defaultOptions,...(0,f0.definedProps)(t)});l(this,"type","directional")}},l(pi,"defaultOptions",{color:16777215,intensity:1,castShadow:!1}),pi);var Gh=A(R(),1);var fi,Oh=(fi=class extends at{constructor(t={}){let{range:r,radius:i,...o}={...fi.defaultOptions,...(0,Gh.definedProps)(t)};super({label:"PointLight",...o});l(this,"type","point");l(this,"range",0);l(this,"radius",.1);this.range=r,this.radius=i,this.castShadow&&(0,Gh.warn)("PointLight does not cast shadows; `castShadow` has no effect.")}get canCastShadow(){return!1}},l(fi,"defaultOptions",{color:16777215,intensity:1,range:0,radius:.1}),fi);var m0=A(R(),1);var mi,Vh=(mi=class extends at{constructor(t={}){let{range:r,radius:i,coneAngle:o,penumbra:a,...n}={...mi.defaultOptions,...(0,m0.definedProps)(t)};super({label:"SpotLight",...n});l(this,"type","spot");l(this,"range",0);l(this,"radius",.1);l(this,"coneAngle",0);l(this,"penumbra",0);this.range=r,this.radius=i,this.coneAngle=o,this.penumbra=a}},l(mi,"defaultOptions",{color:16777215,intensity:1,castShadow:!1,range:0,radius:.1,coneAngle:60,penumbra:0}),mi);ye();var b0=A(R(),1);var ng=new O,g0=0,gi,Nh=(gi=class{constructor(e){l(this,"nodeCount",0);l(this,"jointCount",0);l(this,"parent");l(this,"joints");l(this,"inverseBindMatrices");l(this,"localPosition");l(this,"localRotation");l(this,"localScale");l(this,"worldMatrix");l(this,"dirty",!0);l(this,"_bonePitIndex",-1);l(this,"_bonePitTick",-1);l(this,"_worldId",++g0);l(this,"_destroyed",!1);l(this,"_labelToIndex");l(this,"_bindShapeInverse");l(this,"_nodeWorldMatrix");l(this,"_containerBones",[]);e={...gi.defaultOptions,...(0,b0.definedProps)(e)};let{parent:t,joints:r,inverseBindMatrices:i,labels:o,bindShapeMatrix:a}=e;this.nodeCount=t.length,this.jointCount=r.length,this.parent=t,this.joints=r,this.inverseBindMatrices=i,this.localPosition=new Float32Array(this.nodeCount*3),this.localRotation=new Float32Array(this.nodeCount*4),this.localScale=new Float32Array(this.nodeCount*3),this._nodeWorldMatrix=new Float32Array(this.nodeCount*16),this.worldMatrix=new Float32Array(this.jointCount*12);for(let n=0;n<this.nodeCount;n++){this.localRotation[n*4+3]=1,this.localScale[n*3+0]=1,this.localScale[n*3+1]=1,this.localScale[n*3+2]=1;let c=n*16;this._nodeWorldMatrix[c+0]=1,this._nodeWorldMatrix[c+5]=1,this._nodeWorldMatrix[c+10]=1,this._nodeWorldMatrix[c+15]=1}if(o){this._labelToIndex=Object.create(null);for(let n=0;n<o.length;n++)this._labelToIndex[o[n]]=n}a&&(ng.fromArray(a).getInverse(ng,!0),this._bindShapeInverse=new Float32Array(ng.elements))}indexOf(e){let t=this._labelToIndex[e];if(t===void 0)throw new Error(`Unknown bone label: ${e}`);return t}setLocalTRS(e,t,r,i,o,a,n,c,u=1,d=1,h=1){let p=e*3;this.localPosition[p+0]=t,this.localPosition[p+1]=r,this.localPosition[p+2]=i;let f=e*4;this.localRotation[f+0]=o,this.localRotation[f+1]=a,this.localRotation[f+2]=n,this.localRotation[f+3]=c;let m=e*3;this.localScale[m+0]=u,this.localScale[m+1]=d,this.localScale[m+2]=h,this.dirty=!0}updateWorld(){if(this._containerBones.length!==0&&this._syncContainerBones(),!!this.dirty){for(let e=0;e<this.nodeCount;e++){let t=this.parent[e];this._writeTRSToMat4(e,this._nodeWorldMatrix),t>=0?O.multiplyAffine(this._nodeWorldMatrix,e*16,this._nodeWorldMatrix,t*16,this._nodeWorldMatrix,e*16):this._bindShapeInverse!==void 0&&O.multiplyAffine(this._nodeWorldMatrix,e*16,this._bindShapeInverse,0,this._nodeWorldMatrix,e*16)}for(let e=0;e<this.jointCount;e++){let t=this.joints[e];O.multiplyAffineTo3x4(this.worldMatrix,e*12,this._nodeWorldMatrix,t*16,this.inverseBindMatrices,e*16)}this._worldId=++g0,this.dirty=!1}}bindContainerBone(e,t){this._containerBones.push({boneIndex:e,src:t})}_syncContainerBones(){let e=this._containerBones;for(let t=0;t<e.length;t++){let{boneIndex:r,src:i}=e[t];i._localTransformDirty&&(i.updateLocalTransform(),i._localTransformDirty=!1);let o=i.localTransform.elements,a=i.quaternion,n=i.scale,c=r*3,u=r*4,d=this.localPosition,h=this.localRotation,p=this.localScale;(d[c]!==o[12]||d[c+1]!==o[13]||d[c+2]!==o[14]||h[u]!==Math.fround(a.x)||h[u+1]!==Math.fround(a.y)||h[u+2]!==Math.fround(a.z)||h[u+3]!==Math.fround(a.w)||p[c]!==Math.fround(n.x)||p[c+1]!==Math.fround(n.y)||p[c+2]!==Math.fround(n.z))&&(d[c]=o[12],d[c+1]=o[13],d[c+2]=o[14],h[u]=a.x,h[u+1]=a.y,h[u+2]=a.z,h[u+3]=a.w,p[c]=n.x,p[c+1]=n.y,p[c+2]=n.z,this.dirty=!0)}}destroy(){this._destroyed||(this._destroyed=!0,this._containerBones.length=0,this._bonePitIndex=-1,this._bonePitTick=-1)}_writeTRSToMat4(e,t){let r=e*3,i=e*4,o=e*3,a=e*16,n=this.localPosition[r+0],c=this.localPosition[r+1],u=this.localPosition[r+2],d=this.localRotation[i+0],h=this.localRotation[i+1],p=this.localRotation[i+2],f=this.localRotation[i+3],m=this.localScale[o+0],g=this.localScale[o+1],_=this.localScale[o+2],x=d+d,y=h+h,b=p+p,w=d*x,v=d*y,S=d*b,T=h*y,B=h*b,C=p*b,D=f*x,P=f*y,I=f*b;t[a+0]=(1-(T+C))*m,t[a+1]=(v+I)*m,t[a+2]=(S-P)*m,t[a+3]=0,t[a+4]=(v-I)*g,t[a+5]=(1-(w+C))*g,t[a+6]=(B+D)*g,t[a+7]=0,t[a+8]=(S+P)*_,t[a+9]=(B-D)*_,t[a+10]=(1-(w+T))*_,t[a+11]=0,t[a+12]=n,t[a+13]=c,t[a+14]=u,t[a+15]=1}},l(gi,"defaultOptions",{}),gi);fe();ye();Kt();Rt();var w0=A(R(),1);var IS=new O,_0=new z,x0=new ne,y0=new z;function S0(s,e){if(s instanceof $e)e.add(s.material);else if(s instanceof di){let r=s.batch.items;for(let i=0;i<r.length;i++)r[i].material&&e.add(r[i].material)}let t=s.children;for(let r=0;r<t.length;r++){let i=t[r];i instanceof lc||S0(i,e)}}function v0(s,e){if(typeof e=="function"){let r=new Map;return s.map(i=>{let o=r.get(i);return o||r.set(i,o=e(i)),o})}if(Array.isArray(e))return s.map((r,i)=>e[i]??r);let t=e;return s.map(r=>r.label!==void 0&&t[r.label]||r)}var Ms,lc=(Ms=class extends ae{constructor(t){t instanceof xo&&(t={source:t});let{source:r,scene:i,castShadow:o,receiveShadow:a,autoUpdate:n,autoPlay:c,hitVolume:u,width:d,height:h,depth:p,parent:f,materials:m,...g}={...Ms.defaultOptions,...(0,w0.definedProps)(t)};super({label:"Model3D",...g});l(this,"source");l(this,"player");l(this,"skeletons",[]);l(this,"cameras",[]);l(this,"_builtMeshes",[]);l(this,"_materials");this.source=r,m&&(this._materials=v0(r.materials,m));let _=r._descriptor,x=this.skeletons,y={nodeMap:{},detachedSkinnedNodes:new Map,castShadow:o,receiveShadow:a},{nodeMap:b,detachedSkinnedNodes:w}=y;if(_.skins&&_.skins.forEach(v=>{let S=new Nh({parent:v.skeletonParent,joints:v.skeletonJoints,inverseBindMatrices:v.inverseBindMatrices,labels:v.skeletonLabels,bindShapeMatrix:v.bindShapeMatrix});if(x.push(S),!!v.skeletonNodes)for(let T=0;T<v.skeletonNodes.length;T++){let B=v.skeletonNodes[T],C=_.nodes?.[B];if(C){let D=C.position,P=C.rotation,I=C.scale;S.setLocalTRS(T,D?.[0]??0,D?.[1]??0,D?.[2]??0,P?.[0]??0,P?.[1]??0,P?.[2]??0,P?.[3]??1,I?.[0]??1,I?.[1]??1,I?.[2]??1)}b[B]={skeleton:S,boneIndex:T}}}),_.scenes&&_.scenes.length>0){let v=_.scenes[_.defaultScene??0];i&&(v=r.scene[i]||v),v.children&&v.children.forEach(S=>{let T=this._createNode(S,y);T.length&&this.addChild(...T)})}else if(_.nodes&&_.nodes.length>0){let v=this._createNode(0,y);v.length&&this.addChild(...v)}for(let[v,S]of w){let T=b[S];(T instanceof ae?T:this).addChild(b[v])}if(_.skins)for(let v=0;v<_.skins.length;v++){let S=x[v],T=_.skins[v].skeletonNodes;if(T)for(let B=0;B<T.length;B++){let C=T[B];if(w.has(C))continue;let D=b[C];D instanceof ae&&S.bindContainerBone(B,D)}}Object.keys(r.animations).length&&(this.player=new _l({target:this,animations:r.animations,nodeMap:b,autoUpdate:n,autoPlay:c})),u!==void 0&&(this.hitVolume=u),d!==void 0&&(this.width=d),h!==void 0&&(this.height=h),p!==void 0&&(this.depth=p),f?.addChild(this)}_createMesh(t,r){let i=this.source.geometries[t.geometry];if(!i)return new ae;let o=t.materials||[],a=t.skin!==void 0?this.skeletons[t.skin]:void 0,n=i[0]?.morphTargetCount??0,c;n>0&&(c=new Float32Array(n),t.weights&&t.weights.length===n&&c.set(t.weights));let u=(h,p)=>{let f=o[p],m=new $e({geometry:h,material:this.materials[f],skeleton:a,castShadow:r.castShadow,receiveShadow:r.receiveShadow,weights:c});return this._builtMeshes.push({mesh:m,index:f}),m};if(i.length===1)return u(i[0],0);let d=new ae;return i.forEach((h,p)=>d.addChild(u(h,p))),c&&(d.weights=c),d}_createLight(t){let r=this.source._descriptor.lights?.[t.light];if(!r)return new ae;let{type:i,color:o,intensity:a,range:n,coneAngle:c,penumbra:u}=r;return i===0?new za({color:o,intensity:a}):i===1?new Oh({color:o,intensity:a,range:n}):i===2?new Vh({color:o,intensity:a,range:n,coneAngle:c,penumbra:u}):new ae}_createCamera(t){let r=this.source._descriptor.cameras?.[t.camera];if(!r)return new ae;let{mode:i,fov:o,near:a,far:n,orthographicSize:c}=r,u=new Ps({mode:i===1?"orthographic":"perspective",fov:o,near:a,far:n,orthographicSize:c});return this.cameras.push(u),u}_createNode(t,r){let i=this.source._descriptor,o=i.nodes?.[t];if(!o)return[];let a=o.children?.flatMap(d=>this._createNode(d,r))??[];if(o.isJoint)return a;let n;o.geometry!==void 0?n=this._createMesh(o,r):o.light!==void 0?n=this._createLight(o):o.camera!==void 0?n=this._createCamera(o):n=new ae;let c=o.skin!==void 0?i.skins?.[o.skin]:void 0,u=c!==void 0&&o.geometry!==void 0;return u?c.bindShapeMatrix&&(IS.fromArray(c.bindShapeMatrix).decompose(_0,x0,y0),n.position.copyFrom(_0),n.quaternion.copyFrom(x0),n.scale.copyFrom(y0)):(o.position&&n.position.fromArray(o.position),o.scale&&n.scale.fromArray(o.scale),o.rotation&&n.quaternion.fromArray(o.rotation)),o.label&&(n.label=o.label),o.visible===!1&&(n.visible=!1),a.length&&n.addChild(...a),r.nodeMap[t]=n,u?(r.detachedSkinnedNodes.set(t,c.parentNode??-1),[]):[n]}get materials(){return this._materials??this.source.materials}set materials(t){this._materials=t&&v0(this.source.materials,t);let r=this.materials;for(let{mesh:i,index:o}of this._builtMeshes){let a=i.parent;for(;a&&a!==this;)a=a.parent;a&&(i.material=r[o])}}static from(t,r){return new Ms({...r,source:t})}unload(){super.unload();let t=new Set;S0(this,t);for(let r of t)r.unload()}destroy(t){if(!this.destroyed){this.player?.destroy(),this.player=void 0;for(let r of this.skeletons)r.destroy();this.skeletons=null,this.cameras=null,this._builtMeshes=null,this._materials=void 0,super.destroy(t)}}},l(Ms,"defaultOptions",{castShadow:!0,receiveShadow:!0,autoUpdate:!0,autoPlay:!1}),Ms);var Uh={name:"particleAlphaOverLife",attributes:{aAlphaEnd:"float32"},gpu:{vertex:{beforeTransform:`
  particleColor.a = mix(particleColor.a, input.aAlphaEnd, particleProgress);
`}},gl:{vertex:{beforeTransform:`
  particleColor.a = mix(particleColor.a, aAlphaEnd, particleProgress);
`}}};function T0(s,e){let t=e?"vec3<f32>":"vec3",r=e?"camera.uViewMatrix":"uViewMatrix",i=e?"let":"vec3",o=`${r}[0][0], ${r}[1][0], ${r}[2][0]`;return s==="horizontal"?`
  ${i} billboardRight = ${t}(1.0, 0.0, 0.0);
  ${i} billboardUp    = ${t}(0.0, 0.0, 1.0);
`:s==="cylindrical"?`
  ${i} camRight = ${t}(${o});
  ${i} billboardRight = ${e?`${t}(camRight.x, 0.0, camRight.z)`:"vec3(camRight.x, 0.0, camRight.z)"} / max(${e?"length(vec2<f32>(camRight.x, camRight.z))":"length(camRight.xz)"}, 1e-5);
  ${i} billboardUp = ${t}(0.0, 1.0, 0.0);
`:`
  ${i} billboardRight = ${t}(${o});
  ${i} billboardUp    = ${t}(${r}[0][1], ${r}[1][1], ${r}[2][1]);
`}function kS(s){return T0(s,!0)}function RS(s){return T0(s,!1)}var C0=Object.create(null);function Ga(s){let{billboard:e,frames:t,localSpace:r}=s,i=`particle:${e}:${r?"local":"world"}${t?":frames":""}`,o=C0[i];if(o)return o;let a=r?"worldPosition.xyz":"position.xyz",n=a,c={name:i,attributes:{aParticleSizeRot:"float32x2",aParticleColor:"unorm8x4",...t?{aParticleUVFrame:"unorm16x4"}:null},interStage:{vParticleColor:"vec4<f32>"},gpu:{vertex:{beforeTransform:`
  let particleCorner = vec2<f32>(uv.x - 0.5, 0.5 - uv.y);
${t?`  uv = input.aParticleUVFrame.xy + uv * input.aParticleUVFrame.zw;
`:""}
  var particleSize = input.aParticleSizeRot.x;
  var particleRotation = input.aParticleSizeRot.y;
  var particleColor = input.aParticleColor;
`,afterTransform:`${kS(e)}
  let particleCos = cos(particleRotation);
  let particleSin = sin(particleRotation);
  let particleSpun = vec2<f32>(
    particleCorner.x * particleCos - particleCorner.y * particleSin,
    particleCorner.x * particleSin + particleCorner.y * particleCos
  ) * particleSize;

  worldPosition = vec4<f32>(
    ${a} + billboardRight * particleSpun.x + billboardUp * particleSpun.y,
    1.0
  );
  clipPosition = camera.uViewProjectionMatrix * worldPosition;
`,end:"output.vParticleColor = vec4<f32>(decodeColor(particleColor.rgb), particleColor.a);"},fragment:{material:`
  albedo *= input.vParticleColor.rgb;
  alpha *= input.vParticleColor.a;
`}},gl:{vertex:{beforeTransform:`
  vec2 particleCorner = vec2(uv.x - 0.5, 0.5 - uv.y);
${t?`  uv = aParticleUVFrame.xy + uv * aParticleUVFrame.zw;
`:""}
  float particleSize = aParticleSizeRot.x;
  float particleRotation = aParticleSizeRot.y;
  vec4 particleColor = aParticleColor;
`,afterTransform:`${RS(e)}
  float particleCos = cos(particleRotation);
  float particleSin = sin(particleRotation);
  vec2 particleSpun = vec2(
    particleCorner.x * particleCos - particleCorner.y * particleSin,
    particleCorner.x * particleSin + particleCorner.y * particleCos
  ) * particleSize;

  worldPosition = vec4(
    ${n} + billboardRight * particleSpun.x + billboardUp * particleSpun.y,
    1.0
  );
  gl_Position = uProjectionMatrix * uViewMatrix * worldPosition;
`,end:"vParticleColor = vec4(decodeColor(particleColor.rgb), particleColor.a);"},fragment:{material:`
  albedo *= vParticleColor.rgb;
  alpha *= vParticleColor.a;
`}}};return C0[i]=c,c}var $h={name:"particleColorOverLife",attributes:{aColorEnd:"unorm8x4"},gpu:{vertex:{beforeTransform:`
  particleColor = vec4<f32>(mix(particleColor.rgb, input.aColorEnd.rgb, particleProgress), particleColor.a);
`}},gl:{vertex:{beforeTransform:`
  particleColor.rgb = mix(particleColor.rgb, aColorEnd.rgb, particleProgress);
`}}};var D0={uFlipbookGrid:"vec3<f32>"},B0=`
    let cols = material.uFlipbookGrid.x;
    let rows = material.uFlipbookGrid.y;
    let col = frame % cols;
    let row = floor(frame / cols);
    let window = vec4<f32>(col / cols, row / rows, 1.0 / cols, 1.0 / rows);
    uv = window.xy + uv * window.zw;`,P0=`
    float cols = material.uFlipbookGrid.x;
    float rows = material.uFlipbookGrid.y;
    float col = mod(frame, cols);
    float row = floor(frame / cols);
    vec4 window = vec4(col / cols, row / rows, 1.0 / cols, 1.0 / rows);
    uv = window.xy + uv * window.zw;`,jh={name:"particleFlipbookOverLife",bindings:{material:D0},gpu:{vertex:{beforeTransform:`
  {
    let count = material.uFlipbookGrid.z;
    let frame = min(floor(particleProgress * count), count - 1.0);
${B0}
  }
`}},gl:{vertex:{beforeTransform:`
  {
    float count = material.uFlipbookGrid.z;
    float frame = min(floor(particleProgress * count), count - 1.0);
${P0}
  }
`}}},qh={name:"particleFlipbookRate",bindings:{material:{...D0,uFrameRate:"f32"}},gpu:{vertex:{beforeTransform:`
  {
    let count = material.uFlipbookGrid.z;
    let frame = floor(particleAge * material.uFrameRate) % count;
${B0}
  }
`}},gl:{vertex:{beforeTransform:`
  {
    float count = material.uFlipbookGrid.z;
    float frame = mod(floor(particleAge * material.uFrameRate), count);
${P0}
  }
`}}};var Hh={name:"particleLifetime",attributes:{aBirth:"float32",aLife:"float32"},bindings:{material:{uParticleTime:"f32"}},gpu:{vertex:{beforeTransform:`
  let particleAge = material.uParticleTime - input.aBirth;
  let particleProgress = clamp(particleAge / max(input.aLife, 1e-6), 0.0, 1.0);
`,afterTransform:`
  if (particleAge < 0.0 || particleAge > input.aLife) {
    clipPosition = vec4<f32>(0.0, 0.0, 2.0, 1.0);
  }
`}},gl:{vertex:{beforeTransform:`
  float particleAge = material.uParticleTime - aBirth;
  float particleProgress = clamp(particleAge / max(aLife, 1e-6), 0.0, 1.0);
`,afterTransform:`
  if (particleAge < 0.0 || particleAge > aLife) {
    gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
  }
`}}};var Wh={name:"particleMotion",attributes:{aVel:"float32x3"},bindings:{material:{uGravity:"vec3<f32>",uDrag:"f32"}},gpu:{vertex:{beforeTransform:`
  {
    let k = material.uDrag;
    let t = particleAge;
    var a = t;
    var b = t * t * 0.5;

    if (k > 1e-4) {
      a = (1.0 - exp(-k * t)) / k;
      b = (t - a) / k;
    }

    position = vec4<f32>(position.xyz + input.aVel * a + material.uGravity * b, 1.0);
  }
`}},gl:{vertex:{beforeTransform:`
  {
    float k = material.uDrag;
    float t = particleAge;
    float a = t;
    float b = t * t * 0.5;

    if (k > 1e-4) {
      a = (1.0 - exp(-k * t)) / k;
      b = (t - a) / k;
    }

    position = vec4(position.xyz + aVel * a + material.uGravity * b, 1.0);
  }
`}}};var Kh={name:"particleSizeOverLife",attributes:{aSizeEnd:"float32"},gpu:{vertex:{beforeTransform:`
  particleSize = mix(particleSize, input.aSizeEnd, particleProgress);
`}},gl:{vertex:{beforeTransform:`
  particleSize = mix(particleSize, aSizeEnd, particleProgress);
`}}};var Yh={name:"particleSpin",attributes:{aSpin:"float32"},gpu:{vertex:{beforeTransform:`
  particleRotation += input.aSpin * particleAge;
`}},gl:{vertex:{beforeTransform:`
  particleRotation += aSpin * particleAge;
`}}};Yt();Ce();var Xh=class extends Le{constructor(e={}){let t=e.billboard??"spherical",r=e.useFrames??!1,i=e.localSpace??!1;super({label:e.label,baseColorTexture:e.texture,alphaMode:e.alphaMode??"blend",alphaCutoff:e.alphaCutoff,extraBits:e.extraBits,doubleSided:!0,fog:e.fog??(e.blendMode??"normal")==="normal"});l(this,"colorSpace","display");l(this,"lit",!1);l(this,"_bits");l(this,"_billboard");l(this,"_useFrames");l(this,"_localSpace");if(r&&e.texture!==void 0){let{frame:o,source:a}=e.texture;if(o.x!==0||o.y!==0||o.width!==a.width||o.height!==a.height)throw new Error("[ParticleMaterial] useFrames needs the whole sheet as its texture, not one frame of it.")}this._billboard=t,this._useFrames=r,this._localSpace=i,this._descriptor=new De({}),this._bits=[Ws,Je,Ga({billboard:t,frames:r,localSpace:i}),...this.extraBits],this._deriveLayoutFromBits(this._bits,{baseColor:e.texture,...e.textures}),this._alphaMode==="blend"&&(this.state.blendMode=e.blendMode??"normal")}getPrimaryDescriptor(e){if(!this._variantDirty)return this._descriptor;let t=this._bits.slice();return this._alphaMode==="mask"&&t.push(Xe),this._descriptor.update({bitsGpu:t,bitsGl:t}),this._variantDirty=!1,this._descriptor}_toOptions(){let{label:e,alphaMode:t,alphaCutoff:r,fog:i,textures:o}=super._toOptions();return{label:e,texture:this.textures.baseColor,billboard:this._billboard,useFrames:this._useFrames,localSpace:this._localSpace,blendMode:this.state.blendMode,alphaMode:t,alphaCutoff:r,fog:i,textures:o}}};function bi(s,e){let t=s>>16&255,r=s>>8&255,i=s&255,o=e<=0?0:e>=1?255:e*255+.5|0;return(t|r<<8|i<<16|o<<24)>>>0}var M0=A(R(),1),AS=new Uint16Array(0);function Qh(s){if(s.length<=1)return AS;let e=s[0].source;for(let o=1;o<s.length;o++)if(s[o].source!==e)throw new Error("[ParticleContainer3D] Flipbook frames must all come from one texture source \u2014 a particle system draws in a single call and can only bind one texture. Pack the frames into a sprite sheet.");let t=new Uint16Array(s.length*4),r=e.width,i=e.height;for(let o=0;o<s.length;o++){let a=s[o];a.rotate&&(0,M0.warn)(`[ParticleContainer3D] Frame ${o} is rotated in its sprite sheet; particles sample axis-aligned frames only. Re-pack the sheet with rotation disabled.`);let n=a.frame,c=o*4;t[c]=Jh(n.x/r),t[c+1]=Jh(n.y/i),t[c+2]=Jh(n.width/r),t[c+3]=Jh(n.height/i)}return t}function Jh(s){return Math.round(Math.min(Math.max(s,0),1)*65535)}function Pt(s){return s<=0?0:s>=1?255:s*255+.5|0}function Mt(s){return s<=0?0:s>=1?65535:s*65535+.5|0}var yr=A(R(),1),k0=4,R0=6,uc=16384;function FS(s){return new yr.Buffer({data:A0(s),usage:yr.BufferUsage.VERTEX|yr.BufferUsage.COPY_DST,label:"particle-corners",shrinkToFit:!1})}function A0(s){let e=new Uint8Array(s*4);for(let t=0;t<s;t+=4){let r=t*4;e[r+1]=255,e[r+4]=255,e[r+5]=255,e[r+8]=255}return e}function I0(s){let e=s<=16384?new Uint16Array(s*6):new Uint32Array(s*6);return(0,yr.createIndicesForQuads)(s,e)}var ES=256,Zh=null,ep=null;function cg(s){let e=s>uc,t=e?ep:Zh;if(t===null||t.corners.destroyed||t.indices.destroyed){let r=e?s:Math.min(Math.max(s,ES),uc);return t={corners:FS(r*4),indices:new yr.Buffer({data:I0(r),usage:yr.BufferUsage.INDEX|yr.BufferUsage.COPY_DST,label:"particle-indices",shrinkToFit:!1}),capacity:r,users:0},e?ep=t:Zh=t,t}if(t.capacity<s){let r=Math.max(s,t.capacity*2);e||(r=Math.min(r,uc)),t.corners.data=A0(r*4),t.indices.data=I0(r),t.capacity=r}return t}function tp(s){let e=cg(s);return e.users++,e}function rp(s){--s.users>0||(s.corners.destroy(),s.indices.destroy(),Zh===s?Zh=null:ep===s&&(ep=null))}var z0=A(R(),1),LS=12,F0=new Set(["aUV","aPosition"]),E0=16;function L0(s,e,t){let r=t/4;if(s==="aParticleColor")return{format:e,offset:t,index:r,components:4,kind:"color"};switch(e){case"float32":return{format:e,offset:t,index:r,components:1,kind:"float"};case"float32x2":return{format:e,offset:t,index:r,components:2,kind:"float"};case"float32x3":return{format:e,offset:t,index:r,components:3,kind:"float"};case"float32x4":return{format:e,offset:t,index:r,components:4,kind:"float"};case"unorm8x4":return{format:e,offset:t,index:r,components:4,kind:"unorm8"};case"unorm16x4":return{format:e,offset:t,index:r,components:4,kind:"unorm16"};default:return{format:e,offset:t,index:r,components:4,kind:"unsupported"}}}function vr(s,e,t){if(!(t===1?typeof e=="number":typeof e=="object"&&e!==null&&typeof e.x=="number"&&typeof e.y=="number"&&(t<3||typeof e.z=="number")&&(t<4||typeof e.w=="number"))){let r=t===1?"a number":`{ ${["x","y","z","w"].slice(0,t).join(", ")} }`;throw new Error(`[ParticleContainer3D] '${s}' takes ${r}, got ${JSON.stringify(e)}`)}}function sp(s){let e=Object.create(null),t=LS;e.aPosition=L0("aPosition","float32x3",0);let r=F0.size;for(let[i,o]of Object.entries(s))F0.has(i)||(t=Math.ceil(t/4)*4,e[i]=L0(i,o,t),t+=(0,z0.getAttributeInfoFromFormat)(o).stride,r++);if(r>E0)throw new Error(`[ParticleContainer3D] the composed bits need ${r} vertex attributes and the GPU guarantees ${E0}. Pack some into fewer, wider formats.`);return{attributes:e,vertexStride:Math.ceil(t/4)*4}}or();sc();var nt=A(R(),1);var _i,dc=(_i=class extends $e{constructor(t={}){let{capacity:r,billboard:i,blendMode:o,space:a,texture:n,extraBits:c,alphaMode:u,alphaCutoff:d,parent:h,...p}={..._i.defaultOptions,...(0,nt.definedProps)(t)};if(r===void 0||!Number.isInteger(r)||r<1)throw new Error(`[ParticleContainer3D] capacity must be a whole number of at least 1, got ${r}`);let f=n===void 0?[nt.Texture.WHITE]:Array.isArray(n)?n.slice():[n];if(f.length===0)throw new Error("[ParticleContainer3D] texture: [] names no frames");let m=Qh(f),g=f.length>1,_=g?new nt.Texture({source:f[0].source}):null,x=Ga({billboard:i,frames:g,localSpace:a==="local"}),y=sp(vs([x,...c??[]])),{vertexStride:b}=y,w=b/4,v=r*4,S=new ArrayBuffer(v*b),T=new Float32Array(S),B=new nt.Buffer({data:T,usage:nt.BufferUsage.VERTEX|nt.BufferUsage.COPY_DST,label:"particle-vertices",shrinkToFit:!1}),C={};for(let[k,E]of Object.entries(y.attributes))C[k]={buffer:B,format:E.format,stride:b,offset:E.offset};let D=tp(r);C.aUV={buffer:D.corners,format:"unorm8x2",stride:4,offset:0};let P=new Q({attributes:C,indices:D.indices,indexCount:r*6,topology:"triangle-list",dynamic:!0}),I=new Xh({texture:_??f[0],billboard:i,useFrames:g,localSpace:a==="local",blendMode:o,alphaMode:u,alphaCutoff:d,extraBits:c});super({label:"ParticleContainer3D",...p,geometry:P,material:I,castShadow:!1,receiveShadow:!1});l(this,"capacity",0);l(this,"space");l(this,"data");l(this,"textures");l(this,"_packedFrames");l(this,"_sheet");l(this,"_vertexBuffer");l(this,"_quads");l(this,"_floatStride",0);l(this,"_sizeRotIndex",0);l(this,"_colorIndex",0);l(this,"_uvFrameIndex",0);l(this,"_attributes");l(this,"_bytesPerParticle",0);l(this,"_particleMaterial");l(this,"_dirtyLo",0);l(this,"_dirtyHi",-1);l(this,"_written",-1);this.capacity=r,this.space=a,this.textures=f,this._packedFrames=m,this._sheet=_,this._particleMaterial=I,this._vertexBuffer=B,this._quads=D,this._floatStride=w,this._sizeRotIndex=y.attributes.aParticleSizeRot.index,this._colorIndex=y.attributes.aParticleColor.index,this._uvFrameIndex=g?y.attributes.aParticleUVFrame.index:-1,this._attributes=y.attributes,this._bytesPerParticle=4*b,this._dirtyLo=r,this.data={f32:T,u32:new Uint32Array(S),u16:new Uint16Array(S),floatStride:w,vertexStride:b,offsets:Object.fromEntries(Object.entries(y.attributes).map(([k,E])=>[k,E.offset]))},h?.addChild(this)}get uniforms(){return this._particleMaterial.data}get billboardMode(){return"none"}set billboardMode(t){t!=="none"&&ue("pixijs-3d-particle-billboard-mode",`[ParticleContainer3D] billboardMode '${t}' is ignored \u2014 a particle container orients each quad itself. Pass the \`billboard\` option to the constructor instead.`)}get blendMode(){return this._particleMaterial.state.blendMode}set blendMode(t){let r=this._particleMaterial;r.alphaMode!=="blend"||r.state.blendMode===t||(r.state.blendMode=t,this.invalidate())}setParticleAt(t,r,i,o,a,n=0,c=16777215,u=1,d=0){this.writePacked(t,r,i,o,a,n,bi(c,u),d)}writePacked(t,r,i,o,a,n,c,u=0){this._checkIndex(t);let d=this._floatStride,h=this._sizeRotIndex,p=this._colorIndex,{f32:f,u32:m}=this.data,g=t*4*d;for(let _=0;_<4;_++)f[g]=r,f[g+1]=i,f[g+2]=o,f[g+h]=a,f[g+h+1]=n,m[g+p]=c,g+=d;this._uvFrameIndex>=0&&this._writeFrame(t,u),t<this._dirtyLo&&(this._dirtyLo=t),t>this._dirtyHi&&(this._dirtyHi=t),t>this._written&&(this._written=t)}_writeFrame(t,r){let i=this._floatStride,o=this._uvFrameIndex,a=this.data.u16,n=this.textures.length,c=(Math.floor(r)%n+n)%n*4,u=this._packedFrames,d=u[c],h=u[c+1],p=u[c+2],f=u[c+3],m=t*4*i;for(let g=0;g<4;g++){let _=(m+o)*2;a[_]=d,a[_+1]=h,a[_+2]=p,a[_+3]=f,m+=i}}setParticle(t,r){this._checkIndex(t);let i=r,o=this._attributes,a=this._floatStride,{f32:n,u32:c,u16:u}=this.data,d=t*4*a;for(let h in i){let p=o[h];if(p===void 0)throw new Error(`[ParticleContainer3D] no attribute '${h}'. The composed bits declare: ${Object.keys(o).join(", ")}`);let f=i[h];if(f===void 0)continue;let m=d+p.index;switch(p.kind){case"float":{let g=p.components;if(vr(h,f,g),g===1)for(let _=0;_<4;_++,m+=a)n[m]=f;else for(let _=0;_<4;_++,m+=a)n[m]=f.x,n[m+1]=f.y,g>2&&(n[m+2]=f.z),g>3&&(n[m+3]=f.w);break}case"color":{let g=bi(nt.Color.shared.setValue(f).toNumber(),nt.Color.shared.alpha);for(let _=0;_<4;_++,m+=a)c[m]=g;break}case"unorm8":{vr(h,f,4);let g=(Pt(f.x)|Pt(f.y)<<8|Pt(f.z)<<16|Pt(f.w)<<24)>>>0;for(let _=0;_<4;_++,m+=a)c[m]=g;break}case"unorm16":{vr(h,f,4);let g=m*2;for(let _=0;_<4;_++,g+=a*2)u[g]=Mt(f.x),u[g+1]=Mt(f.y),u[g+2]=Mt(f.z),u[g+3]=Mt(f.w);break}default:throw new Error(`[ParticleContainer3D] setParticle has no packer for '${h}'. Write it through data.offsets.`)}}t<this._dirtyLo&&(this._dirtyLo=t),t>this._dirtyHi&&(this._dirtyHi=t),t>this._written&&(this._written=t)}markDirty(t,r){let i=this.capacity-1;t>r&&(t=0,r=i),t<0&&(t=0),r>i&&(r=i),t<this._dirtyLo&&(this._dirtyLo=t),r>this._dirtyHi&&(this._dirtyHi=r),r>this._written&&(this._written=r)}upload(){let t=this._dirtyLo,r=this._dirtyHi;r<t||(this._vertexBuffer.update((r-t+1)*this._bytesPerParticle,t*this._bytesPerParticle),this._dirtyLo=this.capacity,this._dirtyHi=-1)}clear(){this._written<0||(this.data.f32.fill(0,0,(this._written+1)*4*this._floatStride),this.markDirty(0,this._written),this._written=-1)}_checkIndex(t){if(!(t>=0&&t<this.capacity))throw new Error(`[ParticleContainer3D] particle ${t} is outside the pool of ${this.capacity}`)}destroy(t){if(this.destroyed)return;let r=this.geometry,i=this.material;super.destroy(t),r.destroy(!1),rp(this._quads),this._vertexBuffer.destroy(),i.destroy(t),this._sheet?.destroy(!1)}_destroyGeometry(){}},l(_i,"defaultOptions",{capacity:1e3,billboard:"spherical",blendMode:"normal",space:"world",alphaMode:"blend",alphaCutoff:.5}),_i);Wr();or();var jt=A(R(),1);function G0(){ue("pixijs-3d-sprite3d-size-unloaded","[@pixi/3d] A Sprite3D was sized in world units while its texture had no dimensions (still loading?). The write was dropped \u2014 size the sprite after the texture resolves, or set `scale` directly.")}var Or,O0=(Or=class extends $e{constructor(t={}){t instanceof jt.Texture&&(t={texture:t});let r=(0,jt.definedProps)(t),{material:i,texture:o,tint:a,alpha:n,alphaMode:c,alphaCutoff:u,pixelSize:d,anchor:h,width:p,height:f,parent:m,castShadow:g,receiveShadow:_,billboardMode:x,...y}={...Or.defaultOptions,...r};if(i&&i._slotByName.baseColor===void 0)throw new Error("[Sprite3D] The supplied material has no `baseColor` texture slot, so the sprite has no image to size itself from. Use a material built from a baseColor-bearing bit (FlatMaterial, Material3D, PhongMaterial, ...).");super({label:"Sprite3D",...y,geometry:Dh.spriteQuad,material:i??new vo({baseColorTexture:o??jt.Texture.WHITE,baseColor:a,alpha:n,alphaMode:c,alphaCutoff:u,doubleSided:!0}),castShadow:g,receiveShadow:_,billboardMode:x});l(this,"_texture");l(this,"_pixelSize",0);l(this,"_anchor");l(this,"_ownsMaterial");l(this,"_onTextureUpdate",()=>{this.material._deriveUvFrame(),this._onUpdate()});this._ownsMaterial=i===void 0,this._pixelSize=d,this._texture=this.material.textures.baseColor??jt.Texture.WHITE,this._texture.dynamic&&this._texture.on("update",this._onTextureUpdate),i&&(o&&(this.texture=o),r.tint!==void 0&&(this.tint=r.tint),r.alpha!==void 0&&(this.alpha=r.alpha),r.alphaMode!==void 0&&(this.alphaMode=r.alphaMode),r.alphaCutoff!==void 0&&(this.alphaCutoff=r.alphaCutoff)),this._anchor=new jt.ObservablePoint({_onUpdate:()=>this._onUpdate()},.5,.5);let b=h??this._texture.defaultAnchor;b!==void 0&&(this.anchor=b),(p!==void 0||f!==void 0)&&this._fitSize(p,f),m?.addChild(this)}static from(t,r=!1){return t instanceof jt.Texture?new Or(t):new Or(jt.Texture.from(t,r)??jt.Texture.EMPTY)}_fitSize(t,r){let{width:i,height:o}=this._texture.orig;if(i===0||o===0){G0();return}this.width=t??r*i/o,this.height=r??t*o/i}get texture(){return this._texture}set texture(t){this._texture!==t&&(this._texture.dynamic&&this._texture.off("update",this._onTextureUpdate),this._texture=t,t.dynamic&&t.on("update",this._onTextureUpdate),this.material.textures.baseColor=t,this._onUpdate())}get anchor(){return this._anchor}set anchor(t){typeof t=="number"?this._anchor.set(t):this._anchor.copyFrom(t)}get pixelSize(){return this._pixelSize}set pixelSize(t){this._pixelSize!==t&&(this._pixelSize=t,this._onUpdate())}get tint(){return this.material.baseColor}set tint(t){this.material.baseColor=t}get alpha(){return this.material.alpha}set alpha(t){this.material.alpha=t}get alphaMode(){return this.material.alphaMode}set alphaMode(t){this.material.alphaMode!==t&&(this.material.alphaMode=t)}get alphaCutoff(){return this.material.alphaCutoff}set alphaCutoff(t){this.material.alphaCutoff=t}get width(){return Math.abs(this.scale.x)*this._texture.orig.width*this._pixelSize}set width(t){let r=this._scaleForWorldSize(t,this._texture.orig.width,this.scale.x);r!==null&&(this.scale.x=r)}get height(){return Math.abs(this.scale.y)*this._texture.orig.height*this._pixelSize}set height(t){let r=this._scaleForWorldSize(t,this._texture.orig.height,this.scale.y);r!==null&&(this.scale.y=r)}getSize(t={width:0,height:0,depth:0}){return t.width=this.width,t.height=this.height,t.depth=0,t}setSize(t,r,i){typeof t=="object"?(r=t.height??t.width,t=t.width):r??(r=t),this.width=t,this.height=r}_scaleForWorldSize(t,r,i){return r===0?(G0(),null):t/(r*this._pixelSize)*(Math.sign(i)||1)}updateLocalTransform(){let t=this.quaternion;if(this.rotationDirty){this.rotationDirty=!1;let D=this.rotation._x,P=this.rotation._y,I=this.rotation._z,k=Math.cos(D/2),E=Math.cos(P/2),L=Math.cos(I/2),G=Math.sin(D/2),V=Math.sin(P/2),H=Math.sin(I/2);t._x=G*E*L+k*V*H,t._y=k*V*L-G*E*H,t._z=k*E*H+G*V*L,t._w=k*E*L-G*V*H}let r=t._x,i=t._y,o=t._z,a=t._w,n=r+r,c=i+i,u=o+o,d=r*n,h=r*c,p=r*u,f=i*c,m=i*u,g=o*u,_=a*n,x=a*c,y=a*u,b=this.localTransform.elements,w=this._pixelSize,v=this.scale._x*(this._texture.orig.width*w),S=this.scale._y*(this._texture.orig.height*w),T=this.scale._z;b[0]=(1-(f+g))*v,b[1]=(h+y)*v,b[2]=(p-x)*v,b[4]=(h-y)*S,b[5]=(1-(d+g))*S,b[6]=(m+_)*S,b[8]=(p+x)*T,b[9]=(m-_)*T,b[10]=(1-(d+f))*T;let B=.5-this._anchor._x,C=this._anchor._y-.5;b[12]=this.position._x+B*b[0]+C*b[4],b[13]=this.position._y+B*b[1]+C*b[5],b[14]=this.position._z+B*b[2]+C*b[6],this._origin!==null&&this._addOriginOffset()}_getOriginOffset(t){let r=this._origin,i=r._x,o=r._y,a=r._z,n=i*this.scale._x,c=o*this.scale._y,u=a*this.scale._z,d=this.quaternion,h=d._x,p=d._y,f=d._z,m=d._w,g=h+h,_=p+p,x=f+f,y=h*g,b=h*_,w=h*x,v=p*_,S=p*x,T=f*x,B=m*g,C=m*_,D=m*x;return t.x=i-((1-(v+T))*n+(b-D)*c+(w+C)*u),t.y=o-((b+D)*n+(1-(y+T))*c+(S-B)*u),t.z=a-((w-C)*n+(S+B)*c+(1-(y+v))*u),t}destroy(t){if(this.destroyed)return;let r=this._texture,i=this.material,o=!i.destroyed;r.dynamic&&r.off("update",this._onTextureUpdate),super.destroy(t),o&&i.destroyed||(this._ownsMaterial&&o?i.destroy(t):Ie(t,"texture")&&r.destroy(Ie(t,"textureSource"))),this._texture=null}_destroyGeometry(){}},l(Or,"defaultOptions",{billboardMode:"spherical",tint:16777215,alpha:1,alphaMode:"blend",alphaCutoff:.5,pixelSize:.01,castShadow:!1,receiveShadow:!0}),Or);ro();zn();function ip(s,e){let t=e.passes?.filter(C=>C.enabled)??[],r=t.filter(C=>C.stage==="beforeOpaque"),i=t.filter(C=>C.stage==="afterOpaque"),o=t.filter(C=>C.stage==="afterTransparent"),a=t.filter(C=>C.stage==="beforeToneMapping"),n=t.filter(C=>C.stage==="afterToneMapping");zS(s,a,n);let c=a.length>0,u=e.toneMapping,d=c&&u!=="custom"?u:void 0,h=Yc(e.passes??[],e.sceneOutputs),p=a.length+n.length,f=(e.composite??!1)||p>0||h.length>0,m=d||f&&p===0?["outputPass"]:[],g=[...a,...m,...n],_=g[0],x=_ instanceof Me&&_.inputMips,y=s.view.antialias&&h.every(C=>ph(s,C.format)),b=new sd({globalTextureBindings:e.globalTextureBindings,defaultColor:C=>C.defaultTarget.colorTexture,defaultDepth:C=>C.defaultTarget.depthStencilTexture,sceneColor:f?{antialias:y,autoGenerateMipmaps:x,format:c?"rgba16float":void 0,label:"sceneColor"}:void 0,sceneDepth:f?{antialias:y,label:"sceneDepth"}:void 0,sceneOutputs:h}),w=b.createColor({autoGenerateMipmaps:!0,label:"opaqueColorCopy"}),v=b.createDepth({label:"opaqueDepthCopy"}),S={renderer:s,opaqueColor:w,opaqueDepth:v},T=GS(b,s);for(let C of r)C.build(b,S);b.addPass(new bd({renderer:s,attachedOutputs:h})),b.addPass(new dd({renderer:s,attachedOutputs:h})),b.addPass(new _d({renderer:s,attachedOutputs:h}));for(let C of i)C.build(b,S);b.addPass(new md({renderer:s,opaqueDepthHandle:v})),b.addPass(new gd({renderer:s,opaqueColorHandle:w})),b.addPass(new Td({renderer:s,opaqueColorHandle:w,attachedOutputs:h})),b.addPass(new fd({renderer:s,opaqueColorHandle:w,opaqueDepthHandle:v})),b.addPass(new Dd({renderer:s,attachedOutputs:h}));for(let C of o)C.build(b,S);let B=b.sceneColor;for(let C=0;C<g.length;C++){let D=g[C],P=g[C+1],I=P===void 0?null:b.createColor({autoGenerateMipmaps:P!=="outputPass"&&P.inputMips,format:d&&C>=a.length?"rgba8unorm":void 0,label:"effectChain"});D==="outputPass"?b.addPass(new zh({renderer:s,source:B,toneMapping:d,writes:I})):D.build(b,{...S,input:B,output:I}),I&&(B=I)}return b.compile(),{graph:b,handles:{opaqueColor:w,opaqueDepth:v,shadowMap:T}}}function zS(s,e,t){for(let r of[...e,...t])if(!(r instanceof Me))throw new Error(`${r.constructor.name}: the '${r.stage}' stage is reserved for PostEffect subclasses (extend PostEffect, or use a scene stage).`);e.length>0&&Ro(s,`View3D, for the float scene that ${e[0].constructor.name} reads`)}function GS(s,e){let t,r=s.importDepth(()=>t.renderTarget.depthStencilTexture);return t=e.renderPipes.view3d.createShadowPass({shadowMapHandle:r}),s.addPass(t),r}Ne();Jt();var OS=new oe,VS=new ve;function hc(s,e,t){let{center:r,radius:i}=VS.setFromBox(e.getLocalBounds(OS)),o=i>0?i:1,a=s._tanHalfFovY(),n=Math.atan(a),c=Math.atan(a*t),u=o/Math.sin(Math.min(c,n));s.near=u/100,s.far=u*100,s.position.set(r.x,r.y,r.z+u)}lg();np();var cp=class{constructor(){l(this,"items",[]);l(this,"count",0);l(this,"_freeList",new Uint32Array(1024));l(this,"_freeCount",0);l(this,"_uidToIndex",new Map)}add(s){let e;this._freeCount>0?e=this._freeList[--this._freeCount]:e=this.count++,this.items[e]=s,this._uidToIndex.set(s.uid,e)}remove(s){let e=this._uidToIndex.get(s.uid);if(e!==void 0){if(this.items[e]=null,this._uidToIndex.delete(s.uid),this._freeCount>=this._freeList.length){let t=new Uint32Array(this._freeList.length*2);t.set(this._freeList),this._freeList=t}this._freeList[this._freeCount++]=e}}getIndex(s){return this._uidToIndex.get(s.uid)??-1}};fe();ye();Wr();Rt();le();mn();or();Zn();var We=A(R(),1);var WS={linear:Vd,exponential:Od,exp2:Gd},KS=-1,U0=new We.Matrix,Va=new We.Point,Na=new O,Vr=new O,wr=new z,YS=new Ut,Is,lp=(Is=class extends We.ViewContainer{constructor(t={}){super({});l(this,"allowChildren",!1);l(this,"renderPipeId","view3d");l(this,"batched",!1);l(this,"root");l(this,"events");l(this,"_camera");l(this,"_anchor",new We.ObservablePoint({_onUpdate:()=>this.onViewUpdate()}));l(this,"_width",0);l(this,"_height",0);l(this,"autoResize");l(this,"_frameOnResize",!1);l(this,"_userOnRender",null);l(this,"_onRender",t=>{this.autoResize&&this._resize(t.screen.width,t.screen.height),this._userOnRender?.(t)});l(this,"lights",[]);l(this,"shadowQuality");l(this,"_shadowFilter","pcf");l(this,"exposure",1);l(this,"_background",null);l(this,"_toneMapping","none");l(this,"_toneMappingBit",Zs.none);l(this,"_fog",null);l(this,"_fogBit",null);l(this,"_environment",null);l(this,"_envBit",tc);l(this,"_meshSlots",new cp);l(this,"meshes",new Qt("_allMeshIndex"));l(this,"_skinnedMeshes",new Qt("_skinnedMeshIndex"));l(this,"_morphedMeshes",new Qt("_morphedMeshIndex"));l(this,"_sceneBatch",new Vo({items:this._meshSlots.items}));l(this,"_meshBatches",[this._sceneBatch]);l(this,"_meshBatchesDirtyId",0);l(this,"passByBit",Object.create(null));l(this,"_dirtyHookBits",0);l(this,"_graph");l(this,"_passesInitialized",!1);l(this,"_graphGlobalData",null);l(this,"_buildGraph");l(this,"_composite");l(this,"_compositeRequested",!1);l(this,"_passes",[]);l(this,"_passesEnabledKey",0);l(this,"_lightDataList",new Wu);l(this,"_shadowDataList",new dh);l(this,"_hasShadows",!1);l(this,"_bonePit",new Su);l(this,"_lastBonePitBufferVersion",0);l(this,"_lastAtlasBufferVersion",0);l(this,"_childrenToUpdate",Object.create(null));l(this,"_renderablesToUpdate",{list:[],index:0});l(this,"_updateTick",0);l(this,"resolution");let{root:r,camera:i,width:o,height:a,anchor:n,shadowQuality:c,shadowFilter:u,environment:d,background:h,toneMapping:p,exposure:f,fog:m,cull:g,composite:_,resolution:x,graph:y,passes:b,parent:w,autoResize:v,...S}={...Is.defaultOptions,...(0,We.definedProps)(t)};this.events=new vh(this),this.shadowQuality=c,this._shadowFilter=u,this.environment=d??null,this.background=h??null,this._toneMapping=p,this.exposure=f,this._composite=_??!1,this.resolution=x??"inherit",this._buildGraph=y,b&&(this._passes=b.slice()),m&&(this.fog=m),this.anchor=n,this._width=o,this._height=a,this.autoResize=v,this.root=r??new ae,this._attach(this.root),this._sceneBatch.cull=g??"gpu",this.camera=i??new Ps,Object.assign(this,S),w?.addChild(this)}get onRender(){return this._userOnRender}set onRender(t){this._userOnRender=t??null}static from(t,r={}){let{scene:i,castShadow:o,receiveShadow:a,autoUpdate:n,autoPlay:c,materials:u,light:d,...h}=r,p=new lc({source:t,scene:i,castShadow:o,receiveShadow:a,autoUpdate:n,autoPlay:c,materials:u}),f=h.camera??p.cameras[0],m=new Is({...h,root:p,camera:f});return f||(m.autoResize?m._frameOnResize=!0:hc(m.camera,p,m.width/m.height)),d!==!1&&!m.lights.length&&m.camera.addChild(new za),m}get camera(){return this._camera}set camera(t){if(this._camera!==t&&(this._camera=t,t._view3d!==this)){if(t.parent!==null)throw new Error("Camera3D is parented under a Container3D that isn't in this View3D's scene graph. Add the camera (or its ancestor) to view3d.root first.");this.root.addChild(t)}}get anchor(){return this._anchor}set anchor(t){typeof t=="number"?this._anchor.set(t):this._anchor.copyFrom(t)}get width(){return this._width}set width(t){this.setSize(t,this._height)}get height(){return this._height}set height(t){this.setSize(this._width,t)}setSize(t,r){this.autoResize=!1,typeof t=="object"&&(r=t.height??t.width,t=t.width),this._resize(t,r??t)}_resize(t,r){t===this._width&&r===this._height||(this._width=t,this._height=r,this.onViewUpdate(),this._frameOnResize&&(this._frameOnResize=!1,hc(this._camera,this.root,t/r)))}getSize(t){return t||(t={}),t.width=this._width,t.height=this._height,t}worldToScreen(t,r,i=!1){let o=this._camera;if(o.getGlobalTransform(Vr,i),Vr.getInverse(Vr),wr.copyFrom(t).applyAffineMatrix4(Vr),o.mode==="perspective"&&wr.z>=0)return null;let a=this._width,n=this._height,{x:c,y:u,width:d,height:h}=o.viewport,p=d*a,f=h*n;return!(p>0)||!(f>0)?(ue("View3D.worldToScreen:degenerate","View3D.worldToScreen: view size or camera viewport has zero area."),null):(o.computeProjection(p/f,Na),wr.applyMatrix4(Na),Va.x=(c-this._anchor.x)*a+(wr.x*.5+.5)*p,Va.y=(u-this._anchor.y)*n+(.5-wr.y*.5)*f,this.getGlobalTransform(U0,i).apply(Va,r))}screenToRay(t,r=new Ut,i=!1){let o=this._camera,a=this._width,n=this._height,{x:c,y:u,width:d,height:h}=o.viewport,p=d*a,f=h*n;if(!(p>0)||!(f>0))return ue("View3D.screenToRay:degenerate","View3D.screenToRay: view size or camera viewport has zero area."),r.origin.set(0),r.direction.set(0),r;this.getGlobalTransform(U0,i).applyInverse(t,Va);let m=(Va.x-(c-this._anchor.x)*a)/p*2-1,g=1-(Va.y-(u-this._anchor.y)*n)/f*2;return o.computeProjection(p/f,Na),Na.getInverse(Na),wr.set(m,g,KS).applyMatrix4(Na),o.getGlobalTransform(Vr,i),o.mode==="perspective"?(Vr.extractPosition(r.origin),wr.applyAffineMatrix4(Vr),r.direction.copyFrom(wr).subtract(r.origin).normalize()):(wr.z=0,wr.applyAffineMatrix4(Vr,r.origin),r.direction.set(0,0,-1).transformDirection(Vr)),r}screenToWorld(t,r,i,o=!1){let a=this.screenToRay(t,YS,o);return typeof r=="number"?a.at(r,i):a.intersectPlane(r,i)}get toneMapping(){return this._toneMapping}set toneMapping(t){if(this._toneMapping!==t){if(this._toneMapping=t,this._passesInitialized&&this._graph.sceneIsLinear){this._teardownGraph();return}this._toneMappingBit=Zs[t],this._invalidateMaterialShaders()}}get cull(){return this._sceneBatch.cull}set cull(t){this._sceneBatch.cull=t}get shadowFilter(){return this._shadowFilter}set shadowFilter(t){this._shadowFilter!==t&&(this._shadowFilter=t,this._invalidateMaterialShaders())}get fog(){return this._fog}set fog(t){if(this._fog===t)return;this._fog=t;let r=t?WS[t.type??"linear"]:null;r!==this._fogBit&&(this._fogBit=r,this._invalidateMaterialShaders())}get passes(){return this._passes}set passes(t){this._passes=t?t.slice():[],this._passesInitialized&&this._teardownGraph()}_computePassesKey(){let t=0;for(let r=0;r<this._passes.length;r++)this._passes[r].enabled&&(t|=1<<(r&31));return t}_teardownGraph(){this._graph.unload();for(let t=0;t<this.lights.length;t++)this.lights[t].refreshShadows();this._graph.destroy(),this._passesInitialized=!1,this._graphGlobalData=null,this._invalidateMaterialShaders()}get environment(){return this._environment}set environment(t){if(this._environment===t)return;this._environment=t;let r=t===null?tc:t instanceof We.CubeTexture?Ed:Ld;r!==this._envBit&&(this._envBit=r,this._invalidateMaterialShaders())}get background(){return this._background}set background(t){this._background=t===null||t instanceof We.CubeTexture||typeof t=="object"&&"skyColor"in t?t:We.Color.shared.setValue(t).toNumber()}_syncShadowSampling(){if(this._hasShadows)return;let t=this.lights,r=0;for(let i=0;i<t.length;i++){let o=t[i];if(!(!o._worldVisible||o.type==="ambient")){if(r>=32)return;if(r++,!!o.canCastShadow){this._hasShadows=!0,this._invalidateMaterialShaders();return}}}}_invalidateMaterialShaders(){let t=this.meshes.items;for(let r=0;r<t.length;r++)t[r]._markBatchDirty();for(let r=1;r<this._meshBatches.length;r++){let i=this._meshBatches[r],o=i.items;for(let a=0;a<o.length;a++)o[a]._batchDirty=!0;if(i._dirtyIndices){for(let a=0;a<o.length;a++)i._dirtyIndices[a]=a;i._dirtyCount=o.length}}}_onRenderableUpdate(t){let r=this._renderablesToUpdate;r.list[r.index++]=t}updateBounds(){let t=this._bounds,r=this._width,i=this._height,{x:o,y:a}=this._anchor;t.minX=-o*r,t.maxX=t.minX+r,t.minY=-a*i,t.maxY=t.minY+i}_attach(t,r=Ds(t)){t._updateTick=-1,t._view3d=this,t===this.root?t._relativeSceneDepth=0:t._relativeSceneDepth=t.parent._relativeSceneDepth+1,t.didChange=!0,this._onChildUpdate(t);let i=t._eventMode,o=i==="none"||!t._interactiveChildren||r===0?0:i==="static"||i==="dynamic"?2:r,a=t.children;for(let n=0;n<a.length;n++)this._attach(a[n],o);t instanceof di?(this._meshBatches.push(t.batch),this._meshBatchesDirtyId++):t instanceof $e?(this._meshSlots.add(t),this.meshes.add(t),t.skeleton&&this._skinnedMeshes.add(t),t._morph&&this._morphedMeshes.add(t),t.geometry._meshes.add(t),t.material._meshes.add(t),t._markBatchDirty()):t instanceof at&&this.lights.push(t),r!==0&&(t._isPickCandidate()||r===2&&i!=="none"&&t._hasPickVolume())&&this.events._addInteractive(t),t._hitVolumeInput!==null&&this.events._clipVolumeCount++}_detach(t){let r=t.children;for(let i=0;i<r.length;i++)this._detach(r[i]);if(t instanceof di){let i=this._meshBatches.indexOf(t.batch);i>0&&(this._meshBatches.splice(i,1),this._meshBatchesDirtyId++)}else if(t instanceof $e){let i=this._meshSlots.getIndex(t);this._sceneBatch.setPassesAt(i,0),this._meshSlots.remove(t),this.meshes.remove(t),this._sceneBatch.storeBuffer.remove(t),t.geometry._meshes.remove(t),t.material._meshes.remove(t),t.didRenderableUpdate=!1,t._lastWorldVisible=1,t._lastBonePitIndex=-1,t.skeleton&&this._skinnedMeshes.remove(t),t._morph&&(this._morphedMeshes.remove(t),t._morph._store?.freeSlot(t._morph))}else if(t instanceof at){let i=this.lights.indexOf(t);i>-1&&this.lights.splice(i,1),t._releaseShadowState()}t._pickIndex!==-1?this.events._removeInteractive(t):this.events._clearPickState(t),t._hitVolumeInput!==null&&this.events._clipVolumeCount--,t._view3d=null}_onChildUpdate(t){let r=this._childrenToUpdate[t._relativeSceneDepth];r||(r=this._childrenToUpdate[t._relativeSceneDepth]={index:0,list:[]}),r.list[r.index++]=t}_invalidateDrawCaches(){for(let t=0;t<this._meshBatches.length;t++)this._meshBatches[t].invalidateDrawCaches()}_invalidateBundleCaches(){for(let t=0;t<this._meshBatches.length;t++)this._meshBatches[t].invalidateBundleCaches()}_releasePooledTextures(){this._passesInitialized&&(this._graph._releaseTransients(),this._invalidateBundleCaches())}addChild(...t){throw new Error("View3D.addChild() is not available. Use view.root.addChild() instead.")}removeChild(...t){throw new Error("View3D.removeChild() is not available. Use view.root.removeChild() instead.")}removeChildren(t,r){throw new Error("View3D.removeChildren() is not available. Use view.root.removeChildren() instead.")}removeChildAt(t){throw new Error("View3D.removeChildAt() is not available. Use view.root.removeChildAt() instead.")}getChildAt(t){throw new Error("View3D.getChildAt() is not available. Use view.root.getChildAt() instead.")}setChildIndex(t,r){throw new Error("View3D.setChildIndex() is not available. Use view.root.setChildIndex() instead.")}getChildIndex(t){throw new Error("View3D.getChildIndex() is not available. Use view.root.getChildIndex() instead.")}addChildAt(t,r){throw new Error("View3D.addChildAt() is not available. Use view.root.addChildAt() instead.")}swapChildren(t,r){throw new Error("View3D.swapChildren() is not available. Use view.root.swapChildren() instead.")}reparentChild(...t){throw new Error("View3D.reparentChild() is not available. Use view.root.reparentChild() instead.")}reparentChildAt(t,r){throw new Error("View3D.reparentChildAt() is not available. Use view.root.reparentChildAt() instead.")}_ensureInitialized(t,r,i){let o=this.resolution==="inherit"?i:this.resolution,a=this._composite||o!==i;if(this._passesInitialized){let n=this._passes.length>0&&this._passesEnabledKey!==this._computePassesKey(),c=a!==this._compositeRequested&&!(a&&this._graph.sceneColor!==this._graph.defaultColor);(n||c)&&this._teardownGraph()}if(this._passesInitialized){if(this._graphGlobalData!==r)throw new Error("View3D: a view renders with one renderer; its render graph was built for another")}else{this._graphGlobalData=r;let n={composite:a,passes:this._passes,toneMapping:this._toneMapping,globalTextureBindings:r.globalTextureBindings};this._graph=this._buildGraph?this._buildGraph(t,n):ip(t,n).graph,this._graph.compile(),this._toneMappingBit=this._graph.sceneIsLinear?null:Zs[this._toneMapping],this._passesEnabledKey=this._computePassesKey(),this._compositeRequested=a;for(let c in this.passByBit)delete this.passByBit[c];this._dirtyHookBits=0;for(let c of this._graph.passes){let u=c;if(u.bit===q.NONE)continue;let d=this.passByBit[u.bit];if(u.camera){if(d)continue}else if(d&&!d.camera)throw new Error(`Render pass "${u.name}" is used twice in this view; give the second one a camera.`);this.passByBit[u.bit]=u,this._dirtyHookBits|=u.bit}for(let c of this._graph.passes){let u=c;if(!(u.bit===q.NONE||!u.descriptor)&&this.passByBit[u.bit]!==u)throw new Error(`Render pass "${u.name}" has a descriptor, but another pass owns that name. Put the descriptor there, or give this pass its own name.`)}this._passesInitialized=!0}this._graph.resolution=this._graph.sceneColor===this._graph.defaultColor?i:o}unload(){if(!this.destroyed){for(let t=0;t<this._meshBatches.length;t++)this._meshBatches[t].unload();for(let t=0;t<this.lights.length;t++){let r=this.lights[t];r._gpuShadowData&&(r._releaseShadowState(),r.refreshShadows())}this._bonePit.unload(),this._passesInitialized&&this._teardownGraph(),super.unload()}}destroy(t){if(this.destroyed)return;this.unload();let r=this.root;r instanceof $e&&!r.destroyed&&(r.geometry._meshes.remove(r),r.material._meshes.remove(r),r.didRenderableUpdate=!1),Ie(t,"children")?this.root.destroy(t):(this.root.removeChildren(0,this.root.children.length),this.root._view3d=null),this._passesInitialized&&this._graph&&this._graph.destroy(),this._bonePit.destroy();let i=this._morphedMeshes.items;for(let o=0;o<i.length;o++){let a=i[o]._morph;a._store?.freeSlot(a)}this._sceneBatch.destroy(),this._meshSlots.items.length=0,this._meshSlots.count=0,this.meshes=null,this._skinnedMeshes=null,this._morphedMeshes=null,this._childrenToUpdate=null,this._renderablesToUpdate=null,this.events.destroy(),this.passByBit=null,this._dirtyHookBits=0,super.destroy(t),this.lights=null,this._meshBatches=null}},l(Is,"defaultOptions",{width:256,height:256,anchor:0,shadowQuality:"medium",shadowFilter:"pcf",toneMapping:"none",exposure:1,autoResize:!1}),Is);up();var pc=A(R(),1);function dp(){pc.uniformParsers.push({type:"mat4x4<f32>",test:s=>s.value.elements?.length===16,uniform:`
        gl.uniformMatrix4fv(ud[name].location, false, uv[name].elements);
        `,ubo:`
        var v = uv[name].elements;
        for(var i=0;i<16;i++)
        {
            data[offset + i] = v[i];
        }
    `}),pc.uniformParsers.push({type:"mat3x3<f32>",test:s=>s.value.elements?.length===9,uniform:`
        gl.uniformMatrix3fv(ud[name].location, false, uv[name].elements);
        `,ubo:`
        var v = uv[name].elements;
        data[offset] = v[0];
        data[offset + 1] = v[1];
        data[offset + 2] = v[2];
        data[offset + 4] = v[3];
        data[offset + 5] = v[4];
        data[offset + 6] = v[5];
        data[offset + 8] = v[6];
        data[offset + 9] = v[7];
        data[offset + 10] = v[8];
    `}),pc.uniformParsers.push({type:"vec3<f32>",test:s=>s.type==="vec3<f32>"&&s.size===1&&s.value.x!==void 0,uniform:`
        cv = ud[name].value;
        v = uv[name];

        if(cv[0] !== v.x || cv[1] !== v.y || cv[2] !== v.z)
        {
            cv[0] = v.x;
            cv[1] = v.y;
            cv[2] = v.z;
            gl.uniform3f(ud[name].location, v.x, v.y, v.z);
        }
        `,ubo:`
        v = uv[name];
        data[offset] = v.x;
        data[offset + 1] = v.y;
        data[offset + 2] = v.z;
    `}),pc.uniformParsers.push({type:"vec3<f32>",test:s=>s.type==="vec3<f32>"&&s.value.r!==void 0&&s.value.g!==void 0&&s.value.b!==void 0,uniform:`
        cv = ud[name].value;
        v = uv[name];

        if(cv[0] !== v.r || cv[1] !== v.g || cv[2] !== v.b)
        {
            cv[0] = v.r;
            cv[1] = v.g;
            cv[2] = v.b;
            gl.uniform3f(ud[name].location, v.r, v.g, v.b);
        }
        `,ubo:`
        v = uv[name];
        data[offset] = v.r;
        data[offset + 1] = v.g;
        data[offset + 2] = v.b;
    `})}var $0=A(R(),1);$0.extensions.add(Xl,Yl,yl,ru);Rt();var ug=A(R(),1);ug.extensions.mixin(ae,wh);ug.extensions.mixin(lp,Sh);var vc=A(R(),1),gT=[{extension:{type:vc.ExtensionType.WebGLLoader,name:"pixijs-3d"},load:()=>Promise.resolve().then(()=>(jg(),lv))},{extension:{type:vc.ExtensionType.WebGPULoader,name:"pixijs-3d"},load:()=>Promise.resolve().then(()=>(Iv(),Mv))}];dp();vc.extensions.add(...gT);It();fe();Kt();var $r=A(R(),1);var df=new z,kv=new ne,Rv=new ne,bT=new z(0,1,0),_T=new z(1,0,0),Ti,Av=(Ti=class extends $r.EventEmitter{constructor(t){super();l(this,"view");l(this,"enabled");l(this,"pointerLock");l(this,"preventContextMenu");l(this,"moveSpeed",0);l(this,"lookSpeed",0);l(this,"maxPitch",0);l(this,"move",new z);l(this,"_yaw",0);l(this,"_pitch",0);l(this,"_orientation",new ne);l(this,"_autoUpdate",!1);l(this,"_keyboard",!1);l(this,"_keys",new Set);l(this,"_lockTarget",null);l(this,"_locked",!1);l(this,"_dragPointer",null);l(this,"_lastX",0);l(this,"_lastY",0);l(this,"_onTick",t=>{this.update(t)});l(this,"_onPointerDown",t=>{if(this.enabled){if(this.pointerLock&&!this._locked&&t.pointerType==="mouse"){let r=t.nativeEvent.target;r instanceof Element&&(this._lockTarget=r,r.requestPointerLock());return}this._dragPointer===null&&(this._dragPointer=t.pointerId,this._lastX=t.global.x,this._lastY=t.global.y)}});l(this,"_onPointerMove",t=>{if(!this.enabled)return;if(this._locked){this._look(t.movement.x,t.movement.y);return}if(t.pointerId!==this._dragPointer)return;let r=t.global.x,i=t.global.y;this._look(r-this._lastX,i-this._lastY),this._lastX=r,this._lastY=i});l(this,"_onPointerUp",t=>{t.pointerId===this._dragPointer&&(this._dragPointer=null)});l(this,"_onContextMenu",t=>{this.enabled&&this.preventContextMenu&&t.preventDefault()});l(this,"_onLockChange",()=>{let t=this._lockTarget!==null&&document.pointerLockElement===this._lockTarget;t!==this._locked&&(this._locked=t,t?(this._dragPointer=null,this.emit("lock")):(this._keys.clear(),this.emit("unlock")))});l(this,"_onKeyDown",t=>{this._keys.add(t.code)});l(this,"_onKeyUp",t=>{this._keys.delete(t.code)});l(this,"_onBlur",()=>{this._keys.clear()});let r={...Ti.defaultOptions,...(0,$r.definedProps)(t)};this.view=t.view,this.enabled=r.enabled,this.pointerLock=r.pointerLock,this.preventContextMenu=r.preventContextMenu,this.moveSpeed=r.moveSpeed,this.lookSpeed=r.lookSpeed,this.maxPitch=r.maxPitch,this._yaw=r.yaw,this._pitch=re(r.pitch,-this.maxPitch,this.maxPitch),r.position&&this.camera.position.copyFrom(r.position);let i=this.view;i.on("pointerdown",this._onPointerDown),i.on("globalpointermove",this._onPointerMove),i.on("pointerup",this._onPointerUp),i.on("pointerupoutside",this._onPointerUp),i.on("pointercancel",this._onPointerUp),i.on("contextmenu",this._onContextMenu),document.addEventListener("pointerlockchange",this._onLockChange),this.keyboard=r.keyboard,this.autoUpdate=r.autoUpdate,this._applyOrientation()}get camera(){return this.view.camera}get yaw(){return this._yaw}set yaw(t){this._yaw=t,this._applyOrientation()}get pitch(){return this._pitch}set pitch(t){this._pitch=re(t,-this.maxPitch,this.maxPitch),this._applyOrientation()}get locked(){return this._locked}get keyboard(){return this._keyboard}set keyboard(t){t!==this._keyboard&&(this._keyboard=t,t?(window.addEventListener("keydown",this._onKeyDown),window.addEventListener("keyup",this._onKeyUp),window.addEventListener("blur",this._onBlur)):(window.removeEventListener("keydown",this._onKeyDown),window.removeEventListener("keyup",this._onKeyUp),window.removeEventListener("blur",this._onBlur),this._keys.clear()))}get autoUpdate(){return this._autoUpdate}set autoUpdate(t){t!==this._autoUpdate&&(this._autoUpdate=t,t?$r.Ticker.shared.add(this._onTick,void 0,$r.UPDATE_PRIORITY.HIGH):$r.Ticker.shared.remove(this._onTick))}destroy(){this.autoUpdate=!1,this.keyboard=!1;let t=this.view;t.off("pointerdown",this._onPointerDown),t.off("globalpointermove",this._onPointerMove),t.off("pointerup",this._onPointerUp),t.off("pointerupoutside",this._onPointerUp),t.off("pointercancel",this._onPointerUp),t.off("contextmenu",this._onContextMenu),document.removeEventListener("pointerlockchange",this._onLockChange),this._locked&&document.exitPointerLock(),this._lockTarget=null,this._dragPointer=null,this.removeAllListeners()}update(t){if(!this.enabled)return!1;let r=this._keys,i=this.move.x,o=this.move.y,a=this.move.z;if((r.has("KeyW")||r.has("ArrowUp"))&&(a+=1),(r.has("KeyS")||r.has("ArrowDown"))&&(a-=1),(r.has("KeyD")||r.has("ArrowRight"))&&(i+=1),(r.has("KeyA")||r.has("ArrowLeft"))&&(i-=1),r.has("Space")&&(o+=1),(r.has("ShiftLeft")||r.has("ShiftRight"))&&(o-=1),i===0&&o===0&&a===0)return!1;let n=this.moveSpeed*(t?t.deltaMS/1e3:1/60),c=this.camera.position;return df.set(i,0,-a).applyQuaternion(this._orientation),c.set(c.x+df.x*n,c.y+(df.y+o)*n,c.z+df.z*n),this.emit("change"),!0}_look(t,r){t===0&&r===0||(this._yaw-=t*this.lookSpeed,this._pitch=re(this._pitch-r*this.lookSpeed,-this.maxPitch,this.maxPitch),this._applyOrientation())}_applyOrientation(){kv.setFromAxisAngle(bT,this._yaw),Rv.setFromAxisAngle(_T,this._pitch),this._orientation.copyFrom(kv).multiply(Rv).normalize(),this.camera.quaternion.copyFrom(this._orientation),this.emit("change")}},l(Ti,"defaultOptions",{yaw:0,pitch:0,enabled:!0,autoUpdate:!0,pointerLock:!1,preventContextMenu:!0,keyboard:!0,moveSpeed:5,lookSpeed:.002,maxPitch:Math.PI*.49}),Ti);It();fe();Kt();qo();var qr=A(R(),1);var hf=1e-6,Di=2*Math.PI,xT=Math.cos(70*(Math.PI/180)),Fv=new z(0,1,0),be=new z,pf=new hr,wc=new Ut,Sb=new z,Sc=new z,ff=new z,jr,Ev=(jr=class extends qr.EventEmitter{constructor(t){super();l(this,"view");l(this,"enabled");l(this,"target",new z);l(this,"minDistance",0);l(this,"maxDistance",0);l(this,"minZoom",0);l(this,"maxZoom",0);l(this,"minPolarAngle",0);l(this,"maxPolarAngle",0);l(this,"minAzimuthAngle",0);l(this,"maxAzimuthAngle",0);l(this,"enableDamping");l(this,"dampingFactor",0);l(this,"enableZoom");l(this,"zoomSpeed",0);l(this,"enableRotate");l(this,"rotateSpeed",0);l(this,"enablePan");l(this,"panSpeed",0);l(this,"screenSpacePanning");l(this,"zoomToCursor");l(this,"autoRotate");l(this,"autoRotateSpeed",0);l(this,"mouseButtons");l(this,"touches");l(this,"preventContextMenu");l(this,"_up",new z(0,1,0));l(this,"_quat",new ne);l(this,"_quatInverse",new ne);l(this,"_autoUpdate",!1);l(this,"_gesture","none");l(this,"_savedTarget",new z);l(this,"_savedPosition",new z);l(this,"_savedZoom",1);l(this,"_lastPosition",new z);l(this,"_lastQuaternion",new ne);l(this,"_lastTarget",new z);l(this,"_emittingChange",!1);l(this,"_spherical",new nc);l(this,"_sphericalDelta",new nc);l(this,"_scale",1);l(this,"_panOffset",new z);l(this,"_rotateStart",new Pe);l(this,"_rotateEnd",new Pe);l(this,"_rotateDelta",new Pe);l(this,"_panStart",new Pe);l(this,"_panEnd",new Pe);l(this,"_panDelta",new Pe);l(this,"_pinchStart",0);l(this,"_pinchCenter",new Pe);l(this,"_zoomStartY",0);l(this,"_zoomDirection",new z);l(this,"_zoomCursorGlobal",new Pe);l(this,"_performCursorZoom",!1);l(this,"_pointers",[]);l(this,"_pointerPositions",new Map);l(this,"_local",new Pe);l(this,"_onTick",t=>{this.update(t)});l(this,"_onPointerDown",t=>{if(!this.enabled||this._pointers.includes(t.pointerId))return;this._pointers.push(t.pointerId);let r=this._toLocal(t);t.pointerType==="touch"?this._startTouch(t.pointerId,r):this._startMouse(t,r)});l(this,"_onPointerMove",t=>{if(!this.enabled||!this._pointers.includes(t.pointerId))return;let r=this._toLocal(t);t.pointerType==="touch"?this._moveTouch(t.pointerId,r):this._moveMouse(r)});l(this,"_onPointerUp",t=>{let r=this._pointers.indexOf(t.pointerId);if(r!==-1){if(this._pointers.splice(r,1),this._pointerPositions.delete(t.pointerId),this._pointers.length===0)this._gesture="none",this.emit("end");else if(this._pointers.length===1){let i=this._pointers[0];this._startTouch(i,this._pointerPositions.get(i))}}});l(this,"_onWheel",t=>{if(!this.enabled||!this.enableZoom||this._gesture!=="none")return;let r=t.deltaY;t.deltaMode===1?r*=16:t.deltaMode===2&&(r*=100),t.ctrlKey&&(r*=10),this.emit("start"),this._setZoomCursor(t.global),r<0?this._scale*=this._zoomScale(r):r>0&&(this._scale/=this._zoomScale(r)),this.update(),this.emit("end")});l(this,"_onContextMenu",t=>{this.enabled&&this.preventContextMenu&&t.preventDefault()});let r={...jr.defaultOptions,...(0,qr.definedProps)(t)};this.view=t.view,this.enabled=r.enabled,this.minDistance=r.minDistance,this.maxDistance=r.maxDistance,this.minZoom=r.minZoom,this.maxZoom=r.maxZoom,this.minPolarAngle=r.minPolarAngle,this.maxPolarAngle=r.maxPolarAngle,this.minAzimuthAngle=r.minAzimuthAngle,this.maxAzimuthAngle=r.maxAzimuthAngle,this.enableDamping=r.enableDamping,this.dampingFactor=r.dampingFactor,this.enableZoom=r.enableZoom,this.zoomSpeed=r.zoomSpeed,this.enableRotate=r.enableRotate,this.rotateSpeed=r.rotateSpeed,this.enablePan=r.enablePan,this.panSpeed=r.panSpeed,this.screenSpacePanning=r.screenSpacePanning,this.zoomToCursor=r.zoomToCursor,this.autoRotate=r.autoRotate,this.autoRotateSpeed=r.autoRotateSpeed,this.mouseButtons={...jr.defaultOptions.mouseButtons,...t.mouseButtons},this.touches={...jr.defaultOptions.touches,...t.touches},this.preventContextMenu=r.preventContextMenu,r.target&&this.target.copyFrom(r.target),this.up=r.up??Fv,this.saveState();let i=this.view;i.on("pointerdown",this._onPointerDown),i.on("globalpointermove",this._onPointerMove),i.on("pointerup",this._onPointerUp),i.on("pointerupoutside",this._onPointerUp),i.on("pointercancel",this._onPointerUp),i.on("wheel",this._onWheel),i.on("contextmenu",this._onContextMenu),this.autoUpdate=r.autoUpdate,this.update()}get camera(){return this.view.camera}get up(){return this._up}set up(t){this._up.copyFrom(t).normalize(),this._quat.setFromUnitVectors(this._up,Fv),this._quatInverse.copyFrom(this._quat).inverse()}get autoUpdate(){return this._autoUpdate}set autoUpdate(t){t!==this._autoUpdate&&(this._autoUpdate=t,t?qr.Ticker.shared.add(this._onTick,void 0,qr.UPDATE_PRIORITY.HIGH):qr.Ticker.shared.remove(this._onTick))}get polarAngle(){return this._spherical.phi}get azimuthAngle(){return this._spherical.theta}get distance(){return be.copyFrom(this.camera.position).distanceTo(this.target)}destroy(){this.autoUpdate=!1;let t=this.view;t.off("pointerdown",this._onPointerDown),t.off("globalpointermove",this._onPointerMove),t.off("pointerup",this._onPointerUp),t.off("pointerupoutside",this._onPointerUp),t.off("pointercancel",this._onPointerUp),t.off("wheel",this._onWheel),t.off("contextmenu",this._onContextMenu),this._pointers=null,this._pointerPositions=null,this._gesture="none",this.removeAllListeners()}saveState(){this._savedTarget.copyFrom(this.target),this._savedPosition.copyFrom(this.camera.position),this._savedZoom=this.camera.zoom}reset(){this.target.copyFrom(this._savedTarget),this.camera.position.copyFrom(this._savedPosition),this.camera.zoom=this._savedZoom,this._emitChange(),this.update(),this._gesture="none"}rotate(t,r){this._sphericalDelta.theta-=t,this._sphericalDelta.phi-=r,this.update()}pan(t,r){this._pan(t,r),this.update()}zoom(t){this._scale/=t,this.update()}update(t){let r=this.camera;if(be.copyFrom(r.position).subtract(this.target),be.applyQuaternion(this._quat),this._spherical.setFromPoint3D(be),this.autoRotate&&this._gesture==="none"){let n=t?t.deltaTime:1;this._sphericalDelta.theta-=Di/3600*this.autoRotateSpeed*n}this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let i=this.minAzimuthAngle,o=this.maxAzimuthAngle;isFinite(i)&&isFinite(o)&&(i<-Math.PI?i+=Di:i>Math.PI&&(i-=Di),o<-Math.PI?o+=Di:o>Math.PI&&(o-=Di),i<=o?this._spherical.theta=re(this._spherical.theta,i,o):this._spherical.theta=this._spherical.theta>(i+o)/2?Math.max(i,this._spherical.theta):Math.min(o,this._spherical.theta)),this._spherical.phi=re(this._spherical.phi,this.minPolarAngle,this.maxPolarAngle),this._spherical.makeSafe(),this.enableDamping?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset);let a=!1;if(this.zoomToCursor&&this._performCursorZoom||r.mode==="orthographic")this._spherical.radius=this._clampDistance(this._spherical.radius);else{let n=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),a=n!==this._spherical.radius}if(be.setFromSpherical(this._spherical),be.applyQuaternion(this._quatInverse),r.position.set(this.target.x+be.x,this.target.y+be.y,this.target.z+be.z),r.lookAt(this.target),this.enableDamping?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let n;if(r.mode==="perspective"){let c=be.magnitude();n=this._clampDistance(c*this._scale);let u=c-n;r.position.set(r.position.x+this._zoomDirection.x*u,r.position.y+this._zoomDirection.y*u,r.position.z+this._zoomDirection.z*u),r.lookAt(this.target),a=!!u}else{let c=r.zoom;Sc.copyFrom(this.view.screenToRay(this._zoomCursorGlobal,wc).origin),r.zoom=re(r.zoom/this._scale,this.minZoom,this.maxZoom),a=c!==r.zoom,this.view.screenToRay(this._zoomCursorGlobal,wc),r.position.add(Sc).subtract(wc.origin),n=be.magnitude()}if(Sb.copyFrom(r.position),this.screenSpacePanning)this.target.set(0,0,-1).transformDirection(r.worldTransform).multiplyScalar(n).add(Sb);else if(Sc.copyFrom(Sb),ff.set(0,0,-1).transformDirection(r.worldTransform),Math.abs(this._up.dot(ff))<xT)r.lookAt(this.target);else{pf.setFromNormalAndCoplanarPoint(this._up,this.target);let c=ff.dot(pf.normal);if(Math.abs(c)>hf){let u=-(Sc.dot(pf.normal)+pf.constant)/c;u>=0&&this.target.copyFrom(Sc).addScaledVector(ff,u)}}}else if(r.mode==="orthographic"){let n=r.zoom;r.zoom=re(r.zoom/this._scale,this.minZoom,this.maxZoom),a=n!==r.zoom}return this._scale=1,this._performCursorZoom=!1,a||this._lastPosition.distanceToSquared(r.position)>hf||8*(1-this._lastQuaternion.dot(r.quaternion))>hf||this._lastTarget.distanceToSquared(this.target)>hf?(this._lastPosition.copyFrom(r.position),this._lastQuaternion.copyFrom(r.quaternion),this._lastTarget.copyFrom(this.target),this._emitChange(),!0):!1}_emitChange(){if(!this._emittingChange){this._emittingChange=!0;try{this.emit("change")}finally{this._emittingChange=!1}}}_viewportHeight(){return this.view.height*this.camera.viewport.height}_viewportWidth(){return this.view.width*this.camera.viewport.width}_zoomScale(t){return Math.pow(.95,this.zoomSpeed*Math.abs(t*.01))}_rotateBy(t,r){let i=this._viewportHeight();this._sphericalDelta.theta-=Di*t/i,this._sphericalDelta.phi-=Di*r/i}_panLeft(t,r){be.setFromMatrixColumn(r,0),be.multiplyScalar(-t),this._panOffset.add(be)}_panUp(t,r){this.screenSpacePanning?be.setFromMatrixColumn(r,1):(be.setFromMatrixColumn(r,0),this._up.cross(be,be)),be.multiplyScalar(t),this._panOffset.add(be)}_pan(t,r){let i=this.camera,o=this._viewportHeight();if(i.mode==="perspective"){be.copyFrom(i.position).subtract(this.target);let a=be.magnitude()*i._tanHalfFovY();this._panLeft(2*t*a/o,i.worldTransform),this._panUp(2*r*a/o,i.worldTransform)}else{let a=this._viewportWidth(),n=2*i.orthographicSize/i.zoom;this._panLeft(t*n/a,i.worldTransform),this._panUp(r*n*(o/a)/o,i.worldTransform)}}_clampDistance(t){return re(t,this.minDistance,this.maxDistance)}_setZoomCursor(t){this.zoomToCursor&&(this._performCursorZoom=!0,this._zoomCursorGlobal.copyFrom(t),this.view.screenToRay(t,wc),this._zoomDirection.copyFrom(wc.direction))}_toLocal(t){return this.view.toLocal(t.global,void 0,this._local,!0),this._local}_trackPointer(t,r){let i=this._pointerPositions.get(t);i===void 0&&(i=new Pe,this._pointerPositions.set(t,i)),i.copyFrom(r)}_otherPointer(t){let r=t===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions.get(r)}_touchCenter(t,r,i){if(this._pointers.length===1)return i.copyFrom(r);let o=this._otherPointer(t);return i.set(.5*(r.x+o.x),.5*(r.y+o.y))}_touchSpread(t,r){let i=this._otherPointer(t),o=r.x-i.x,a=r.y-i.y;return Math.sqrt(o*o+a*a)}_startMouse(t,r){let i;switch(t.button){case 0:i=this.mouseButtons.left;break;case 1:i=this.mouseButtons.middle;break;case 2:i=this.mouseButtons.right;break;default:i="none"}let o=t.ctrlKey||t.metaKey||t.shiftKey;switch(o&&i==="rotate"?i="pan":o&&i==="pan"&&(i="rotate"),i){case"rotate":if(!this.enableRotate)return;this._rotateStart.copyFrom(r),this._gesture="rotate";break;case"zoom":if(!this.enableZoom)return;this._setZoomCursor(t.global),this._zoomStartY=r.y,this._gesture="zoom";break;case"pan":if(!this.enablePan)return;this._panStart.copyFrom(r),this._gesture="pan";break;default:this._gesture="none";return}this.emit("start")}_moveMouse(t){switch(this._gesture){case"rotate":if(!this.enableRotate)return;this._rotateEnd.copyFrom(t),this._rotateDelta.copyFrom(this._rotateEnd).subtract(this._rotateStart).multiplyScalar(this.rotateSpeed),this._rotateBy(this._rotateDelta.x,this._rotateDelta.y),this._rotateStart.copyFrom(this._rotateEnd);break;case"zoom":{if(!this.enableZoom)return;let r=t.y-this._zoomStartY;r>0?this._scale/=this._zoomScale(r):r<0&&(this._scale*=this._zoomScale(r)),this._zoomStartY=t.y;break}case"pan":if(!this.enablePan)return;this._panEnd.copyFrom(t),this._panDelta.copyFrom(this._panEnd).subtract(this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copyFrom(this._panEnd);break;default:return}this.update()}_startTouch(t,r){this._trackPointer(t,r);let i=this._pointers.length;switch(i===1?this.touches.one:i===2?this.touches.two:"none"){case"rotate":if(!this.enableRotate)return;this._touchCenter(t,r,this._rotateStart),this._gesture="touch-rotate";break;case"pan":if(!this.enablePan)return;this._touchCenter(t,r,this._panStart),this._gesture="touch-pan";break;case"zoom-pan":if(!this.enableZoom&&!this.enablePan)return;this.enableZoom&&(this._pinchStart=this._touchSpread(t,r)),this.enablePan&&this._touchCenter(t,r,this._panStart),this._gesture="touch-zoom-pan";break;case"zoom-rotate":if(!this.enableZoom&&!this.enableRotate)return;this.enableZoom&&(this._pinchStart=this._touchSpread(t,r)),this.enableRotate&&this._touchCenter(t,r,this._rotateStart),this._gesture="touch-zoom-rotate";break;default:this._gesture="none";return}this.emit("start")}_moveTouch(t,r){switch(this._trackPointer(t,r),this._gesture){case"touch-rotate":if(!this.enableRotate)return;this._touchRotate(t,r);break;case"touch-pan":if(!this.enablePan)return;this._touchPan(t,r);break;case"touch-zoom-pan":if(!this.enableZoom&&!this.enablePan)return;this.enableZoom&&this._touchPinch(t,r),this.enablePan&&this._touchPan(t,r);break;case"touch-zoom-rotate":if(!this.enableZoom&&!this.enableRotate)return;this.enableZoom&&this._touchPinch(t,r),this.enableRotate&&this._touchRotate(t,r);break;default:this._gesture="none";return}this.update()}_touchRotate(t,r){this._touchCenter(t,r,this._rotateEnd),this._rotateDelta.copyFrom(this._rotateEnd).subtract(this._rotateStart).multiplyScalar(this.rotateSpeed),this._rotateBy(this._rotateDelta.x,this._rotateDelta.y),this._rotateStart.copyFrom(this._rotateEnd)}_touchPan(t,r){this._touchCenter(t,r,this._panEnd),this._panDelta.copyFrom(this._panEnd).subtract(this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copyFrom(this._panEnd)}_touchPinch(t,r){let i=this._touchSpread(t,r);this._scale/=Math.pow(i/this._pinchStart,this.zoomSpeed),this._pinchStart=i;let o=this._touchCenter(t,r,this._pinchCenter);this._setZoomCursor(this.view.toGlobal(o,o,!0))}},l(jr,"defaultOptions",{enabled:!0,autoUpdate:!0,minDistance:0,maxDistance:1/0,minZoom:0,maxZoom:1/0,minPolarAngle:0,maxPolarAngle:Math.PI,minAzimuthAngle:-1/0,maxAzimuthAngle:1/0,enableDamping:!1,dampingFactor:.05,enableZoom:!0,zoomSpeed:1,enableRotate:!0,rotateSpeed:1,enablePan:!0,panSpeed:1,screenSpacePanning:!0,zoomToCursor:!1,autoRotate:!1,autoRotateSpeed:2,mouseButtons:{left:"rotate",middle:"zoom",right:"pan"},touches:{one:"rotate",two:"zoom-pan"},preventContextMenu:!0}),jr);var Fs=A(R(),1);var Bi,Lv=(Bi=class extends Fs.Mesh{constructor(e){let{texture:t,size:r,...i}={...Bi.defaultOptions,...(0,Fs.definedProps)(e)},o=new Fs.Geometry({attributes:{aPosition:[0,0,r,0,r,r,0,r],aUV:[0,0,1,0,1,1,0,1]},indexBuffer:[0,1,2,0,2,3]}),a=Fs.Shader.from({gl:{vertex:`#version 300 es
        in vec2 aPosition;
        in vec2 aUV;
        uniform mat3 uProjectionMatrix;
        uniform mat3 uWorldTransformMatrix;
        uniform mat3 uTransformMatrix;
        out vec2 vUV;
        void main() {
            mat3 mvp = uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix;
            gl_Position = vec4((mvp * vec3(aPosition, 1.0)).xy, 0.0, 1.0);
            vUV = aUV;
        }
        `,fragment:`#version 300 es
        precision highp float;
        in vec2 vUV;
        uniform highp sampler2DArray uTexture;
        out vec4 fragColor;
        void main() {
            vec2 uv = vUV * 2.0;
            
            float layer = 0.0;

            if (vUV.x > 0.5) {
                uv.x -= 1.0;
                layer += 1.0;
            }

            if (vUV.y > 0.5) {
                uv.y -= 1.0;
                layer += 2.0;
            }

            float depth = texture(uTexture, vec3(uv, layer)).r;
            fragColor = vec4(vec3(depth), 1.0);
        }
        `},gpu:{vertex:{entryPoint:"mainVertex",source:`
                        struct GlobalUniforms {
                            uProjectionMatrix : mat3x3<f32>,
                            uWorldTransformMatrix : mat3x3<f32>,
                            uWorldColorAlpha : vec4<f32>,
                            uResolution : vec2<f32>,
                        }

                        struct LocalUniforms {
                            uTransformMatrix : mat3x3<f32>,
                            uColor : vec4<f32>,
                            uRound : f32,
                        }

                        @group(0) @binding(0) var<uniform> globalUniforms : GlobalUniforms;
                        @group(1) @binding(0) var<uniform> localUniforms : LocalUniforms;

                        struct VertexInput {
                            @location(0) aPosition : vec2<f32>,
                            @location(1) aUV : vec2<f32>,
                        };

                        struct VertexOutput {
                            @builtin(position) position : vec4<f32>,
                            @location(0) vUV : vec2<f32>,
                        };

                        @vertex
                        fn mainVertex(input : VertexInput) -> VertexOutput {
                            var output : VertexOutput;
                            let mvp = globalUniforms.uProjectionMatrix * globalUniforms.uWorldTransformMatrix * localUniforms.uTransformMatrix;
                            output.position = vec4<f32>((mvp * vec3<f32>(input.aPosition, 1.0)).xy, 0.0, 1.0);
                            output.vUV = input.aUV;
                            return output;
                        }
                    `},fragment:{entryPoint:"mainFragment",source:`
                        @group(2) @binding(0) var uTexture : texture_depth_2d_array;
                        @group(2) @binding(1) var uSampler : sampler;

                        @fragment
                        fn mainFragment(@location(0) vUV : vec2<f32>) -> @location(0) vec4<f32> {
                            var uv = vUV * 2.0;
                            var layer = 0;

                            if (vUV.x > 0.5) {
                                uv.x -= 1.0;
                                layer += 1;
                            }

                            if (vUV.y > 0.5) {
                                uv.y -= 1.0;
                                layer += 2;
                            }

                            let depth = textureSample(uTexture, uSampler, uv, layer);
                            return vec4<f32>(vec3<f32>(depth), 1.0);
                        }
                    `}},resources:{uTexture:t.source,uSampler:t.source.style}});super({...i,texture:t,geometry:o,shader:a});let n=this.shader?.gpuProgram;n&&(n.gpuLayout[2][1].sampler.type="non-filtering"),this.shader.resources.uTexture=t.source,this.shader.resources.uSampler=t.source.style}unload(){if(this.destroyed)return;super.unload();let{geometry:e}=this;for(let t of e.buffers)t.unload();e.unload()}destroy(e){if(this.destroyed)return;let{geometry:t,shader:r}=this;super.destroy(e),t.destroy(!0),r?.destroy()}},l(Bi,"defaultOptions",{size:256}),Bi);var mf=A(R(),1);var yT=64,vT=2e4,zv=-Math.PI/5,Gv=Math.PI/7,Cb={r:105,g:151,b:181},Tb={x:-.33,y:.58,z:.74},Pi,gf=(Pi=class{constructor(e={}){l(this,"_size",0);l(this,"_cache",new Map);let{size:t}={...Pi.defaultOptions,...(0,mf.definedProps)(e)};this._size=Math.max(1,Math.floor(t))}getThumbnail(e){let t=this._cache.get(e.uid);if(t)return t;let r=this._generate(e);return this._cache.set(e.uid,r),r}getThumbnailById(e){return this._cache.get(e)}prune(e){for(let t of this._cache.keys())e.has(t)||this._cache.delete(t)}clear(){this._cache.clear()}_generate(e){if(e.dynamic)return ut(e.uid,"dynamic");if(e.topology!=="triangle-list")return ut(e.uid,"unsupported-topology");let t=e.attributes.aPosition;if(!t)return ut(e.uid,"missing-positions");if(t.format!=="float32x3")return ut(e.uid,"unsupported-position-format");let r=t.buffer.data;if(!ArrayBuffer.isView(r))return ut(e.uid,"invalid-positions");let i=e.indexBuffer?.data;if(!i)return ut(e.uid,"missing-indices");if(!(i instanceof Uint16Array)&&!(i instanceof Uint32Array))return ut(e.uid,"unsupported-index-buffer");let o=Math.floor(i.length/3);if(e.vertexCount===0||o===0)return ut(e.uid,"empty");if(o>vT)return ut(e.uid,"too-many-triangles");let a=wT(r,e.vertexCount,t.stride,t.offset);if(!a)return ut(e.uid,"invalid-positions");let n=ST(a);if(!n)return ut(e.uid,"invalid-positions");let c=CT(n.positions,i,n.scale,this._size);if(c.length===0)return ut(e.uid,"empty");c.sort((h,p)=>h.depth-p.depth);let u=mf.DOMAdapter.get().createCanvas(this._size,this._size),d=u.getContext("2d");if(!d)return ut(e.uid,"empty");for(let h=0;h<c.length;h++){let p=c[h];d.beginPath(),d.moveTo(p.ax,p.ay),d.lineTo(p.bx,p.by),d.lineTo(p.cx,p.cy),d.closePath(),d.fillStyle=TT(p.brightness),d.fill()}return{status:"ready",geometryId:e.uid,canvas:u}}},l(Pi,"defaultOptions",{size:64}),Pi);function ut(s,e){return{status:"unsupported",geometryId:s,reason:e}}function wT(s,e,t,r){let i=t??12,o=r??0,a=o+(e-1)*i+12;if(i<12||o<0||a>s.byteLength)return null;let n=new DataView(s.buffer,s.byteOffset,s.byteLength),c=new Float32Array(e*3);for(let u=0;u<e;u++){let d=o+u*i,h=u*3,p=n.getFloat32(d,!0),f=n.getFloat32(d+4,!0),m=n.getFloat32(d+8,!0);if(!Number.isFinite(p)||!Number.isFinite(f)||!Number.isFinite(m))return null;c[h]=p,c[h+1]=f,c[h+2]=m}return c}function ST(s){let e=1/0,t=1/0,r=1/0,i=-1/0,o=-1/0,a=-1/0;for(let S=0;S<s.length;S+=3)e=Math.min(e,s[S]),t=Math.min(t,s[S+1]),r=Math.min(r,s[S+2]),i=Math.max(i,s[S]),o=Math.max(o,s[S+1]),a=Math.max(a,s[S+2]);if(!Number.isFinite(e)||i===e&&o===t&&a===r)return null;let n=(e+i)*.5,c=(t+o)*.5,u=(r+a)*.5,d=Math.sin(zv),h=Math.cos(zv),p=Math.sin(Gv),f=Math.cos(Gv),m=new Float32Array(s.length),g=1/0,_=1/0,x=-1/0,y=-1/0;for(let S=0;S<s.length;S+=3){let T=s[S]-n,B=s[S+1]-c,C=s[S+2]-u,D=T*h-C*d,P=T*d+C*h,I=B*f-P*p,k=B*p+P*f;m[S]=D,m[S+1]=I,m[S+2]=k,g=Math.min(g,D),_=Math.min(_,I),x=Math.max(x,D),y=Math.max(y,I)}let b=Math.max(x-g,y-_);if(!Number.isFinite(b)||b<=0)return null;let w=(g+x)*.5,v=(_+y)*.5;for(let S=0;S<m.length;S+=3)m[S]-=w,m[S+1]-=v;return{positions:m,scale:54/b}}function CT(s,e,t,r){let i=t*(r/yT),o=r*.5,a=[];for(let n=0;n+2<e.length;n+=3){let c=e[n]*3,u=e[n+1]*3,d=e[n+2]*3;if(c+2>=s.length||u+2>=s.length||d+2>=s.length)continue;let h=s[u]-s[c],p=s[u+1]-s[c+1],f=s[u+2]-s[c+2],m=s[d]-s[c],g=s[d+1]-s[c+1],_=s[d+2]-s[c+2],x=p*_-f*g,y=f*m-h*_,b=h*g-p*m,w=Math.hypot(x,y,b);if(w===0||b<=0)continue;let v=Math.max(0,(x*Tb.x+y*Tb.y+b*Tb.z)/w);a.push({ax:o+s[c]*i,ay:o-s[c+1]*i,bx:o+s[u]*i,by:o-s[u+1]*i,cx:o+s[d]*i,cy:o-s[d+1]*i,depth:(s[c+2]+s[u+2]+s[d+2])/3,brightness:.45+v*.55})}return a}function TT(s){return`rgb(${Math.round(Cb.r*s)}, ${Math.round(Cb.g*s)}, ${Math.round(Cb.b*s)})`}var Ov=A(R(),1);var Vv=2,Es,bf=(Es=class{constructor(e={}){l(this,"_maxFrames",0);l(this,"_frames",[]);l(this,"_active",!1);l(this,"_startedAt",0);l(this,"_stoppedAt",0);l(this,"_stopReason",null);let t=Es.defaultOptions.maxFrames,{maxFrames:r}={...Es.defaultOptions,...(0,Ov.definedProps)(e)};this._maxFrames=Math.max(1,Math.floor(Number.isFinite(r)?r:t))}get active(){return this._active}get frames(){return this._frames}get maxFrames(){return this._maxFrames}start(e=performance.now()){this._frames.length=0,this._active=!0,this._startedAt=e,this._stoppedAt=e,this._stopReason=null}record(e,t=performance.now()){if(!this._active)return"inactive";let r=DT(e);return this._frames.push({index:this._frames.length,elapsedMs:Math.max(0,t-this._startedAt),drawRebuiltBatchPassCount:r.drawRebuilt,dynamicDrawBatchPassCount:r.dynamicDraw,bundleRecordedBatchPassCount:r.bundleRecorded,bundleInvalidatedBatchPassCount:r.bundleInvalidated,firstCaptureBatchPassCount:r.firstCapture,snapshot:e}),this._stoppedAt=t,this._frames.length<this._maxFrames?"recorded":(this.stop(t,"frame-limit"),"frame-limit")}stop(e=performance.now(),t="manual"){this._active&&(this._active=!1,this._stoppedAt=e,this._stopReason=t)}toJSON(){return{version:2,frameCount:this._frames.length,durationMs:Math.max(0,this._stoppedAt-this._startedAt),stopReason:this._stopReason,frames:this._frames.slice()}}},l(Es,"defaultOptions",{maxFrames:3600}),Es);function DT(s){let e=0,t=0,r=0,i=0,o=0;for(let a of s.batches)for(let n of a.passes)n.drawBuild.status==="rebuilt"?r++:n.drawBuild.status==="dynamic"?i++:n.drawBuild.status==="first-capture"&&o++,n.bundle.status==="recorded"?t++:n.bundle.status==="invalidated"&&e++;return{bundleInvalidated:e,bundleRecorded:t,drawRebuilt:r,dynamicDraw:i,firstCapture:o}}le();Js();Qe();ec();var qv=A(R(),1);var Hv=4;function Mb(s){let e=s,t=new Map;for(let a=0;a<e._activePasses.length;a++)t.set(e._activePasses[a],a);let r=Object.create(null),i=Object.create(null);for(let a=0;a<e._acquireAt.length;a++){let n=e._acquireAt[a];for(let c=0;c<n.length;c++)r[n[c]]=a}for(let a=0;a<e._releaseAt.length;a++){let n=e._releaseAt[a];for(let c=0;c<n.length;c++)i[n[c]]=a}let o=new Map;for(let a=0;a<e._passes.length;a++)o.set(e._passes[a],a);return{passes:e._passes.map(a=>{let n=t.get(a)??null;return{name:a.pass.name,description:a.pass.description??null,sceneWorkload:BT(a.pass),active:n!==null,passIdx:n,isAnchored:a.isAnchored,finishedColors:a.finishedColors.map(c=>c._id),dependsOn:a.dependsOn.map(c=>o.get(c)),accesses:a.record.accesses.map(c=>({mode:c.mode,handleId:c.handle._id,handleKind:c.handle._kind,slot:c.binding?.slot,globalGroup:c.binding?c.binding.group===s.globalTextureBindings.opaqueColor.group:void 0,effectiveLoadOp:c.mode==="write_attachment"&&n!==null?e._effectiveLoadOp(c,n):null})),acquires:n!==null?e._acquireAt[n].slice():[],releases:n!==null?e._releaseAt[n].slice():[]}}),resources:e._resources.map((a,n)=>({id:n,kind:a.kind,type:a.type,isDefaultColor:n===s.defaultColor._id,isDefaultDepth:n===s.defaultDepth._id,firstUse:r[n]??null,lastUse:i[n]??null}))}}function BT(s){return Wv(s)?"forward":s.bit===q.SHADOW?"shadow":null}function PT(s,e,t,r){let i=Mb(s._graph),o=new Set(i.passes.filter(g=>g.active&&g.sceneWorkload!==null).map(g=>g.name)),a=new Map,n=new Map,c=new Map,u=new Map,d=new Map,h=[],p=new Map,f=s._graph.passes;for(let g=0;g<f.length;g++){let _=f[g];_.bit!==void 0&&o.has(_.name)&&p.set(_.bit,_)}for(let g=0;g<s._meshBatches.length;g++){let _=s._meshBatches[g],x=new Set,y=new Set,b=new Set,w=new Set,v=[],S=0,T=0,B=0,C=0;for(let[D,P]of p){let I=_.drawLists[D];if(!I||I.view.count===0)continue;let k=MT(_,P,I,e,s);v.push(k.snapshot),d.set(k.state.key,k.state),S+=k.snapshot.renderableCount,T+=k.snapshot.drawCallCount,B+=k.snapshot.sourceInstanceCount,C=Pb(C,k.snapshot.drawnInstanceCount);for(let E=0;E<k.state.meshIds.length;E++){let L=I.view.items[I.view.renderableIndices[E]];FT(L,a,n,c,u,r),x.add(L.uid),y.add(L.geometry.uid),b.add(L.material.uid);for(let G=0;G<L.material._textures.length;G++)w.add(_f(L.material._textures[G]))}}h.push({id:_.uid,label:g===0?"scene":_.renderData.label||`batch ${g}`,slotCount:_.items.length,meshCount:x.size,submittedMeshCount:S,geometryCount:y.size,materialCount:b.size,textureCount:w.size,drawCallCount:T,sourceInstanceCount:B,drawnInstanceCount:C,passes:v})}let m=h.reduce((g,_)=>(g.meshCount+=_.meshCount,g.submittedMeshCount+=_.submittedMeshCount,g.drawCallCount+=_.drawCallCount,g.sourceInstanceCount+=_.sourceInstanceCount,g.drawnInstanceCount=Pb(g.drawnInstanceCount,_.drawnInstanceCount),g),{batchCount:h.length,meshCount:0,submittedMeshCount:0,geometryCount:0,materialCount:0,textureCount:0,drawCallCount:0,sourceInstanceCount:0,drawnInstanceCount:0});return m.geometryCount=n.size,m.materialCount=c.size,m.textureCount=u.size,{snapshot:{version:4,captureId:t,graph:i,summary:m,batches:h,meshes:[...a.values()],geometries:[...n.values()],materials:[...c.values()],textures:[...u.values()]},states:d}}function MT(s,e,t,r,i){let o=e.bit,a=`${s.uid}:${o}`,n=new Map;for(let E=0;E<t.view.count;E++){let L=t.view.items[t.view.renderableIndices[E]];n.set(L.uid,LT(L,L._passCache[o]))}let c=RT(t),u=c.flatMap(E=>E?[E.uid]:[]),d=t.commandList.bodyCount,h=d<t.commandList.count?t.drawData.drawCalls[d*5+4]:c.length,p=c.slice(h).flatMap(E=>E?[E.uid]:[]),f=IT(e,s),m=f?f.indirectDrawData.drawCalls:t.drawData.drawCalls,g=e.pipe.renderer.type===qv.RendererType.WEBGPU,_=Wv(e),x=null,y=null,b=null;g&&o===q.SHADOW?(x=Nv(i.lights,s,t,!0),y=Nv(i.lights,s,t,!1),b=kT(i.lights,s)):g&&_&&mr(_)&&!(f?.direct&&s.cull!=="off")&&(x=f?.lastBundleDirtyId??-1,y=x,f?.direct&&(b=f.lastBundleCountsDirtyId));let w=x!==null,v={key:a,commandListDirtyId:t.commandList.dirtyId,rangesDirtyId:t.rangesDirtyId,bufferVersion:s.storeBuffer.bufferVersion,alwaysRebuild:OT(_),usesBundle:w,bundleDirtyId:w?t.gpuData.bundleDirtyId:null,lastBundleDirtyId:x,lastBundleCountsDirtyId:b,scheduledBundleDirtyId:y,pendingBundleCause:null,meshIds:u,tailMeshIds:p,meshes:n},S=r.get(a),T=zT(S,v),B=GT(S,v,T),C=Er(s.cull,g&&_?.sort!=="distance"&&!f?.direct),D=null;C==="gpu"&&_?D=Uv(t,s,c,i.camera.cullFrustum.planesData):C==="off"&&g&&(D=Uv(t,s,c,null));let P=AT(t,c,m,D,C==="gpu"),I=0,k=0;for(let E=0;E<P.length;E++)I+=P[E].sourceInstanceCount,k=Pb(k,P[E].drawnInstanceCount);return{snapshot:{name:e.name,bit:o,renderableCount:t.view.count,drawCallCount:P.length,sourceInstanceCount:I,drawnInstanceCount:k,drawBuild:T,bundle:B,draws:P},state:v}}function IT(s,e){return s.cullResults?.get(e)}function Nv(s,e,t,r){let i=t.commandList.dirtyId,o=null;for(let a=0;a<s.length;a++){let n=s[a],c=n._gpuShadowData;if(!c?.cullResults||!Lr(n))continue;let u=je(n);for(let d=0;d<u;d++){let h=c.cullResults.get(e,d);if(!h||h.direct&&e.cull!=="off"||!r&&!c.cascades?.[d]?.needsRender&&Qs(n.shadow.update,d)===0)continue;let p=h.lastCommandListDirtyId===i?h.lastBundleDirtyId:-1;(o===null||p<o)&&(o=p)}}return o}function kT(s,e){if(e.cull!=="off")return null;let t=null;for(let r=0;r<s.length;r++){let i=s[r],o=i._gpuShadowData;if(!o?.cullResults)continue;let a=je(i);for(let n=0;n<a;n++){let c=o.cullResults.get(e,n);c?.direct&&(t=(t??0)+c.lastBundleCountsDirtyId)}}return t}function RT(s){let e=s.view,t=new Map;for(let o=0;o<e.count;o++){let a=e.items[e.renderableIndices[o]];t.set(a._storeIndex,a)}let r=s.records,i=[];for(let o=0;o<e.count;o++)i.push(t.get(r[o])??null);return i}function AT(s,e,t,r,i){let o=[],a=s.commandList.commands,n=s.commandList.count;for(let c=0;c<n;c++){let u=c*5,d=t[u+4],h=c+1<n?t[(c+1)*5+4]:s.view.count,p=Math.max(0,h-d),f=e.slice(d,d+p).flatMap(S=>S?[S]:[]),m=Bb(f.map(S=>S.geometry.uid)),g=Bb(f.map(S=>S.material.uid)),_=Bb(f.flatMap(S=>S.material._textures.map(T=>_f(T)))),x=t[u],y=r?r[c]:i?null:t[u+1],b="exact";i&&(b=r?"cpu-mirror":"gpu-readback-required");let w=String(a[c].topology),v=NT(x,w);o.push({index:c,sourceMeshIds:f.map(S=>S.uid),geometryIds:m,materialIds:g,textureIds:_,renderGeometryId:VT(a[c].geometry),topology:w,batchKey:a[c].batchKey,form:a[c].merged?"merged":a[c].batchBindGroup?"direct":"no-material",indexCount:x,firstIndex:t[u+2],baseVertex:t[u+3],firstInstance:d,sourceInstanceCount:p,drawnInstanceCount:y,drawnInstanceCountStatus:b,sourceTriangleCount:v===null?null:v*p,drawnTriangleCount:v===null||y===null?null:v*y})}return o}function Uv(s,e,t,r){let i=s.commandList.count,o=new Uint32Array(i),a=s.drawData.drawCalls,n=s.gpuData.instanceBuffer.data,c=e.storeBuffer.u32Data,u=e.storeBuffer.stride,d=r&&rt(r,e.storeBuffer.data);for(let h=0;h<i;h++){let p=a[h*5+4],f=h+1<i?a[(h+1)*5+4]:s.view.count,m=0;for(let g=p;g<f;g++){if(c[n[g]*u+19]===0)continue;if(!d){m++;continue}let _=t[g];if(!_)continue;let x=_.boundingSphere,y=x.radius,b=!0;if(y>=0){let w=x.center;for(let v=0;v<24;v+=4)if(d[v]*w.x+d[v+1]*w.y+d[v+2]*w.z+d[v+3]<-y){b=!1;break}}b&&m++}o[h]=m}return o}function FT(s,e,t,r,i,o){if(e.has(s.uid)||e.set(s.uid,{id:s.uid,label:Kv(s),type:Db(s),geometryId:s.geometry.uid,materialId:s.material.uid,visible:s._worldVisible!==0}),t.has(s.geometry.uid)||(o?.(s.geometry),t.set(s.geometry.uid,{id:s.geometry.uid,type:Db(s.geometry),vertexCount:s.geometry.vertexCount,indexCount:s.geometry.indexBuffer?.data.length??0,topology:String(s.geometry.topology),dynamic:s.geometry.dynamic})),!r.has(s.material.uid)){let a=new Map;for(let n in s.material._slotByName)a.set(s.material._slotByName[n],n);r.set(s.material.uid,{id:s.material.uid,type:Db(s.material),textures:s.material._textures.map((n,c)=>(ET(n,i),{slot:c,name:a.get(c)??null,textureId:_f(n)}))})}}function ET(s,e){let t=_f(s);if(e.has(t))return;let r=s.source;e.set(t,{id:t,sourceId:r.uid,label:Kv(s)??r.label??null,width:r.width??0,height:r.height??0,format:r.format??null,mipLevelCount:r.mipLevelCount??1})}function LT(s,e){return{geometryId:s.geometry.uid,materialId:s.material.uid,textureSourceIds:s.material._textures.map(t=>t.source.uid),shader:e.shader,batchKey:e.batchKey}}function $v(s,e,t){let r=new Set(e.meshIds),i=new Set(t.meshIds),o=t.meshIds.filter(n=>!r.has(n)),a=e.meshIds.filter(n=>!i.has(n));o.length>0&&s.push({code:"mesh-added",meshIds:o}),a.length>0&&s.push({code:"mesh-removed",meshIds:a})}function zT(s,e){if(e.alwaysRebuild)return{status:"dynamic",commandListDirtyId:e.commandListDirtyId,causes:[]};if(!s)return{status:"first-capture",commandListDirtyId:e.commandListDirtyId,causes:[{code:"first-capture"}]};if(s.commandListDirtyId===e.commandListDirtyId){if(s.rangesDirtyId===e.rangesDirtyId)return{status:"reused",commandListDirtyId:e.commandListDirtyId,causes:[]};let c=[];return $v(c,s,e),e.tailMeshIds.length>0&&c.push({code:"tail",meshIds:e.tailMeshIds}),{status:"repacked",commandListDirtyId:e.commandListDirtyId,causes:c}}let t=[];s.bufferVersion!==e.bufferVersion&&t.push({code:"batch-buffer-grew",previous:s.bufferVersion,current:e.bufferVersion}),$v(t,s,e);let r=[],i=[],o=[],a=[],n=[];for(let[c,u]of e.meshes){let d=s.meshes.get(c);d&&(d.geometryId!==u.geometryId&&r.push(c),d.materialId!==u.materialId&&i.push(c),jv(d.textureSourceIds,u.textureSourceIds)||o.push(c),d.shader!==u.shader&&a.push(c),d.batchKey!==u.batchKey&&n.push(c))}return r.length>0&&t.push({code:"geometry-changed",meshIds:r}),i.length>0&&t.push({code:"material-changed",meshIds:i}),o.length>0&&t.push({code:"texture-changed",meshIds:o}),a.length>0&&t.push({code:"shader-changed",meshIds:a}),n.length>0&&t.push({code:"pipeline-changed",meshIds:n}),t.length===0&&!jv(s.meshIds,e.meshIds)&&t.push({code:"order-changed"}),t.length===0&&t.push({code:"unknown"}),{status:"rebuilt",commandListDirtyId:e.commandListDirtyId,causes:t}}function GT(s,e,t){if(!e.usesBundle)return{status:"not-used",bundleDirtyId:null,lastBundleDirtyId:null,causes:[]};let r={bundleDirtyId:e.bundleDirtyId,lastBundleDirtyId:e.lastBundleDirtyId};if(!s?.usesBundle)return{...r,status:"first-capture",causes:[{code:"first-capture"}]};let i=t.status==="rebuilt"?"draws-rebuilt":s.pendingBundleCause??"bundle-only-change";e.bundleDirtyId!==e.lastBundleDirtyId&&(e.pendingBundleCause=i);let o=e.scheduledBundleDirtyId;return o===null?{...r,status:"reused",causes:[]}:e.bundleDirtyId!==o?{...r,status:"invalidated",causes:[{code:i}]}:t.status==="rebuilt"||s.scheduledBundleDirtyId!==null&&o!==s.scheduledBundleDirtyId||e.lastBundleDirtyId>s.lastBundleDirtyId?{...r,status:"recorded",causes:[{code:i}]}:e.lastBundleCountsDirtyId!==null&&e.lastBundleCountsDirtyId!==s.lastBundleCountsDirtyId?{...r,status:"recorded",causes:[{code:"counts-changed"}]}:{...r,status:"reused",causes:[]}}function Wv(s){return s._forward}function OT(s){return s!==void 0&&s.sort==="key"&&!mr(s)}function _f(s){return s.uid??s.source.uid}function VT(s){return s?s.uid??null:null}function Kv(s){let e=s.label;return typeof e=="string"&&e.length>0?e:null}function Db(s){return s.constructor?.name||"Object"}function NT(s,e){return e==="triangle-list"?Math.floor(s/3):e==="triangle-strip"?Math.max(0,s-2):null}function Bb(s){return[...new Set(s)]}function jv(s,e){if(s.length!==e.length)return!1;for(let t=0;t<s.length;t++)if(s[t]!==e[t])return!1;return!0}function Pb(s,e){return s===null||e===null?null:s+e}var xf=class{constructor(s){l(this,"_getView");l(this,"_previous",new Map);l(this,"_captureId",0);let{view:e}=s;this._getView=typeof e=="function"?e:()=>e}capture(s){let e=this._getView();if(!e?._graph)return null;let t=PT(e,this._previous,++this._captureId,s);return this._previous=t.states,t.snapshot}reset(){this._previous.clear(),this._captureId=0}};var Jv=A(R(),1);var UT={active:"active",dynamic:"draws dynamic","first-capture":"baseline","no-draws":"no draws",rebuilt:"draws rebuilt",repacked:"draws repacked",reused:"draws reused",skipped:"skipped"},$T={"first-capture":"bundle baseline",invalidated:"bundle pending","not-used":"no bundle",recorded:"bundle recorded",reused:"bundle reused"},jT={"bundle-only-change":"Draw data was reused; bundle-only GPU state changed.","counts-changed":"A visibility change moved the instance counts baked into the direct draws.","draws-rebuilt":"The draw rebuild required a fresh bundle recording.","first-capture":"Baseline captured; prior bundle activity is unknown."},qT=`
.p3d-debug__toolbar{display:flex;align-items:center;gap:5px;margin-bottom:8px}
.p3d-debug__title{color:#9fd9ff;font-weight:700;flex:1;white-space:nowrap}
.p3d-debug__button{font:inherit;color:#dceeff;background:#263747;border:1px solid #46647d;border-radius:4px;padding:2px 7px;cursor:pointer}
.p3d-debug__button:hover{background:#30485c}.p3d-debug__button--active{color:#17191d;background:#9fd9ff;border-color:#9fd9ff}.p3d-debug__button--active:disabled{opacity:1;cursor:default}
.p3d-debug__button--recording{color:#fff;background:#8e2d3b;border-color:#e45d70}.p3d-debug__button--recording:hover{background:#a63849}
.p3d-debug__button:disabled{opacity:.35;cursor:default}
.p3d-debug__tabs{display:flex;gap:4px;flex:0 0 auto;margin-bottom:8px}.p3d-debug__tab{min-width:100px;text-align:center}
.p3d-debug__summary{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;margin-bottom:8px}
.p3d-debug__metric{background:rgba(255,255,255,.055);border-radius:4px;padding:5px 6px;min-width:0}
.p3d-debug__metric-value{display:block;color:#fff;font-size:12px;font-weight:700;overflow:hidden;text-overflow:ellipsis}
.p3d-debug__metric-label{display:block;color:#8796a3;font-size:8px;text-transform:uppercase;letter-spacing:.05em}
.p3d-debug__row{display:flex;align-items:center;gap:6px}.p3d-debug__row--spread{justify-content:space-between}
.p3d-debug__pass-name{font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.p3d-debug__status{font-size:8px;font-weight:700;text-transform:uppercase;padding:1px 4px;border-radius:3px;white-space:nowrap}
.p3d-debug__status-group{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:3px}
.p3d-debug__status--rebuilt{color:#251a05;background:#ffbf5b}.p3d-debug__status--repacked{color:#0d2514;background:#b5e48c}.p3d-debug__status--reused{color:#0d2514;background:#7ad27a}
.p3d-debug__status--dynamic{color:#c9bfd9;background:#3a3344}.p3d-debug__status--first-capture{color:#102434;background:#9fd9ff}.p3d-debug__status--active{color:#0d2514;background:#7ad27a}.p3d-debug__status--no-draws{color:#aaa;background:#444}.p3d-debug__status--skipped{color:#788691;background:#2b3035}
.p3d-debug__status--bundle-recorded{color:#21142f;background:#c79aff}.p3d-debug__status--bundle-reused{color:#a9b3bd;background:#343b43}.p3d-debug__status--bundle-invalidated{color:#30131e;background:#ff91b5}.p3d-debug__status--bundle-first-capture{color:#102434;background:#9fd9ff}.p3d-debug__status--bundle-not-used{color:#788691;background:#2b3035}
.p3d-debug__subtle{color:#8796a3;font-size:9px}
.p3d-debug__access{font-size:9px;margin-top:1px}
.p3d-debug__timeline{flex:0 0 auto;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.08);border-radius:5px;padding:6px 8px;margin-bottom:8px}
.p3d-debug__timeline-head{display:flex;align-items:center;gap:6px}.p3d-debug__timeline-label{flex:1;text-align:center;color:#dceeff}
.p3d-debug__timeline-range{display:block;width:100%;margin:5px 0 2px;accent-color:#9fd9ff;cursor:ew-resize}
.p3d-debug__timeline-range:disabled{cursor:default;opacity:.7}.p3d-debug__timeline-markers{position:relative;height:4px;background:#303943;border-radius:2px;margin:0 2px}
.p3d-debug__timeline-marker{position:absolute;top:0;width:2px;height:4px;background:#ffbf5b}.p3d-debug__timeline-marker--bundle{background:#c79aff}.p3d-debug__timeline-marker--first{background:#9fd9ff}
.p3d-debug__recording-dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#e45d70;box-shadow:0 0 7px #e45d70;margin-right:5px}
.p3d-debug__workspace{display:grid;grid-template-columns:210px minmax(390px,1.2fr) minmax(330px,1fr);gap:8px;flex:1;min-height:0}
.p3d-debug__panel{background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.08);border-radius:5px;overflow:auto;min-height:0}
.p3d-debug__panel-title{position:sticky;top:0;z-index:1;background:#181a20;color:#9fd9ff;font-weight:700;padding:7px 8px;border-bottom:1px solid rgba(255,255,255,.09)}
.p3d-debug__pass-button{display:block;width:100%;font:inherit;text-align:left;color:#ddd;background:transparent;border:0;border-bottom:1px solid rgba(255,255,255,.055);padding:7px 8px;cursor:pointer}
.p3d-debug__pass-button:hover{background:rgba(255,255,255,.06)}.p3d-debug__pass-button--selected{background:rgba(80,160,220,.18);box-shadow:inset 2px 0 #9fd9ff}
.p3d-debug__pass-button--inactive{opacity:.4}.p3d-debug__pass-stats{display:block;color:#8796a3;font-size:9px;margin-top:2px}
.p3d-debug__pass-description{display:block;color:#aebbc6;font-size:9px;line-height:1.3;margin-top:4px}.p3d-debug__pass-button .p3d-debug__pass-description{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.p3d-debug__batch-head,.p3d-debug__batch-row{display:grid;grid-template-columns:minmax(76px,1.4fr) 76px 76px 48px 44px 40px 40px 40px 58px;gap:4px;align-items:center;padding:6px 8px}
.p3d-debug__batch-head{position:sticky;top:32px;z-index:1;color:#8796a3;background:#181a20;font-size:8px;text-transform:uppercase;border-bottom:1px solid rgba(255,255,255,.09)}
.p3d-debug__batch-row{color:#ddd;border:0;border-bottom:1px solid rgba(255,255,255,.055);background:transparent;font:inherit;text-align:left;width:100%;cursor:pointer}
.p3d-debug__batch-row:hover{background:rgba(255,255,255,.055)}.p3d-debug__batch-row--selected{background:rgba(80,160,220,.15)}
.p3d-debug__cell-number{text-align:right;color:#dfefff}.p3d-debug__section{padding:8px;border-bottom:1px solid rgba(255,255,255,.08)}
.p3d-debug__section-title{color:#9fd9ff;font-weight:700;margin-bottom:5px}.p3d-debug__facts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
.p3d-debug__cause{padding:4px 6px;margin:3px 0;border-left:2px solid #ffbf5b;background:rgba(255,191,91,.08);color:#f2d49c}
.p3d-debug__cause--bundle{border-left-color:#c79aff;background:rgba(199,154,255,.08);color:#dcc7f7}
.p3d-debug__draw-row{display:grid;grid-template-columns:28px 78px 82px 45px 45px 1fr;gap:4px;align-items:center;width:100%;font:inherit;color:#ddd;background:transparent;border:0;border-bottom:1px solid rgba(255,255,255,.055);padding:5px 2px;cursor:pointer;text-align:left}
.p3d-debug__draw-row:hover{background:rgba(255,255,255,.055)}.p3d-debug__draw-row--selected{background:rgba(80,160,220,.15)}
.p3d-debug__count-source{color:#8796a3}.p3d-debug__count-arrow{color:#66737f;padding:0 3px}.p3d-debug__count-drawn{color:#dfefff}
.p3d-debug__draw-details{padding:8px 8px 10px 12px;background:rgba(80,160,220,.055);border-left:2px solid #6fb5e3;border-bottom:1px solid rgba(255,255,255,.08)}
.p3d-debug__geometry-cell{display:flex;align-items:center;gap:3px;min-height:24px}.p3d-debug__geometry-mini{display:flex;align-items:center;justify-content:center;width:24px;height:24px;flex:0 0 24px;background:#141820;border:1px solid rgba(255,255,255,.08);border-radius:3px;overflow:hidden}.p3d-debug__geometry-mini canvas{display:block;width:24px;height:24px}.p3d-debug__geometry-more{color:#8796a3;font-size:9px}
.p3d-debug__resource{padding:4px 0;border-bottom:1px solid rgba(255,255,255,.045)}.p3d-debug__resource:last-child{border-bottom:0}
.p3d-debug__geometry-card{display:flex;align-items:center;gap:8px;min-height:58px}.p3d-debug__geometry-thumbnail{display:flex;align-items:center;justify-content:center;width:56px;height:56px;flex:0 0 56px;background:#141820;border:1px solid rgba(255,255,255,.08);border-radius:4px;overflow:hidden}
.p3d-debug__geometry-thumbnail canvas{display:block;width:56px;height:56px}.p3d-debug__geometry-placeholder{color:#697783;font-size:9px;text-align:center;padding:4px}.p3d-debug__geometry-details{min-width:0}
.p3d-debug__resource-title{color:#e7f3ff}.p3d-debug__empty{color:#8796a3;padding:10px}.p3d-debug__copy-status{color:#7ad27a;font-size:9px}
.p3d-debug__idle{display:flex;flex-direction:column;gap:6px}.p3d-debug__idle .p3d-debug__toolbar{margin-bottom:0}
.p3d-debug__graph-view{display:flex;flex-direction:column;flex:1;min-height:0}.p3d-debug__graph-layout{display:grid;grid-template-columns:minmax(420px,1.35fr) minmax(360px,1fr);gap:8px;flex:1;min-height:0}
.p3d-debug__graph-pass{padding:8px;border-bottom:1px solid rgba(255,255,255,.065)}.p3d-debug__graph-pass:last-child{border-bottom:0}.p3d-debug__graph-pass--skipped{opacity:.45}
.p3d-debug__graph-pass-index{color:#66737f;min-width:24px}.p3d-debug__graph-kind{color:#8796a3;font-size:8px;text-transform:uppercase;letter-spacing:.05em}
.p3d-debug__graph-links{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}.p3d-debug__graph-link{color:#b9c7d2;background:rgba(255,255,255,.055);border-radius:3px;padding:2px 5px;font-size:9px}.p3d-debug__graph-link--skipped{color:#788691;text-decoration:line-through}.p3d-debug__graph-anchor{color:#ffcc66;background:rgba(255,204,102,.1);border-radius:3px;padding:1px 4px;font-size:8px;text-transform:uppercase}
.p3d-debug__graph-events{color:#8796a3;font-size:9px;margin-top:4px}.p3d-debug__resource-head,.p3d-debug__resource-row{display:grid;grid-template-columns:minmax(100px,1fr) 62px 58px minmax(120px,1.4fr);gap:6px;align-items:center;padding:6px 8px}
.p3d-debug__resource-head{position:sticky;top:32px;z-index:1;color:#8796a3;background:#181a20;font-size:8px;text-transform:uppercase;border-bottom:1px solid rgba(255,255,255,.09)}.p3d-debug__resource-row{border-bottom:1px solid rgba(255,255,255,.055)}
.p3d-debug__lifetime{position:relative;height:8px;background:#2d343d;border-radius:4px;overflow:hidden}.p3d-debug__lifetime-bar{position:absolute;top:0;height:100%;min-width:2px;background:#6fb5e3;border-radius:4px}.p3d-debug__lifetime-external{color:#8796a3;font-size:9px}
`,Mi,Qv=(Mi=class{constructor(e){l(this,"_getView");l(this,"_container");l(this,"_style",document.createElement("style"));l(this,"_debugger");l(this,"_geometryThumbnails",new gf);l(this,"_captureGeometry",e=>{this._geometryThumbnails.getThumbnail(e)});l(this,"_recording");l(this,"_snapshot",null);l(this,"_collapsed",!1);l(this,"_reviewView","workload");l(this,"_selectedPass",null);l(this,"_selectedBatch",null);l(this,"_selectedDraw",null);l(this,"_selectedFrame",null);l(this,"_copyStatus","");l(this,"_autoUpdate",!1);l(this,"_renderer",null);l(this,"_hooked",!1);l(this,"_destroyed",!1);l(this,"_postrenderListener",{postrender:e=>{e.target===this._renderer.view.renderTarget&&this.refresh()}});let{view:t,parent:r,maxRecordedFrames:i,autoUpdate:o,renderer:a}={...Mi.defaultOptions,...(0,Jv.definedProps)(e)};this._getView=typeof t=="function"?t:()=>t,this._debugger=new xf({view:this._getView}),this._recording=new bf({maxFrames:i}),this._container=document.createElement("div"),this._style.textContent=qT,this._applyContainerStyle(),(r??document.body).appendChild(this._container),this._renderIdle(!!this._getView()?._graph),this._autoUpdate=o,this.renderer=a??null}get autoUpdate(){return this._autoUpdate}set autoUpdate(e){this._autoUpdate=e,this._syncHook()}get renderer(){return this._renderer}set renderer(e){this._destroyed||e===this._renderer||(this._renderer?.runners.postrender.remove(this._postrenderListener),this._hooked=!1,this._renderer=e,this._syncHook())}refresh(){if(!this._recording.active){this._snapshot||this._renderIdle(!!this._getView()?._graph);return}if(!(!this._getView()||!this._captureRecordingFrame())){if(this._recording.active){let e=this._container.querySelector(".p3d-debug__button--recording");e&&(e.textContent=`Stop \xB7 ${ge(this._recording.frames.length)}`);return}this._renderCurrent()}}destroy(){this._destroyed||(this._destroyed=!0,this._syncHook(),this._renderer=null,this._debugger.reset(),this._geometryThumbnails=null,this._container.remove())}_syncHook(){let e=!!this._renderer&&this._autoUpdate&&!this._destroyed;e!==this._hooked&&(this._hooked=e,e?this._renderer.runners.postrender.add(this._postrenderListener):this._renderer?.runners.postrender.remove(this._postrenderListener))}_applyContainerStyle(){let e=this._container.style;e.position="fixed",e.top="8px",e.right="8px",e.boxSizing="border-box",e.overflow="hidden",e.background="rgba(20, 20, 25, 0.96)",e.color="#e6e6e6",e.font="11px / 1.4 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",e.padding="8px 10px",e.border="1px solid rgba(255,255,255,0.12)",e.borderRadius="6px",e.zIndex="9999",e.userSelect="text",e.boxShadow="0 8px 32px rgba(0,0,0,.35)",this._applyModeStyle(!1)}_applyModeStyle(e){let t=this._container.style;e?(t.display="flex",t.flexDirection="column",t.left="12px",t.right="12px",t.bottom="12px",t.width="auto",t.minWidth="0",t.maxWidth="none",t.maxHeight="none",t.overflowY="hidden"):(t.display="block",t.flexDirection="",t.left="auto",t.bottom="auto",t.width="230px",t.minWidth="0",t.maxWidth="calc(100vw - 16px)",t.maxHeight="calc(100vh - 16px)",t.overflowY="auto")}_renderIdle(e){let t=e?"idle":"not-ready";if(this._container.dataset.debugState===t)return;let{shell:r,toolbar:i}=this._beginShell(t);i.appendChild(F("div","p3d-debug__title","RenderGraph Debugger"));let o=this._button("Record",()=>this._startRecording());o.disabled=!e,i.appendChild(o),r.appendChild(F("div","p3d-debug__subtle",e?"Ready. No render data is captured until recording starts.":"RenderGraph \u2014 not yet initialised"))}_renderCurrent(){if(this._recording.active){this._renderRecording();return}if(!this._snapshot){this._renderIdle(!!this._getView()?._graph);return}if(this._collapsed){this._renderCollapsed();return}this._applyModeStyle(!0),this._clear(),this._container.dataset.debugState="snapshot",this._container.appendChild(this._renderToolbar(this._snapshot)),this._container.appendChild(this._renderReviewTabs());let e=this._reviewView==="render-graph"?this._graphMetrics(this._snapshot.graph):void 0;this._recording.frames.length>0&&this._container.appendChild(this._renderTimeline(e)),this._reviewView==="workload"?(this._container.appendChild(this._renderSummary(this._snapshot)),this._container.appendChild(this._renderWorkspace(this._snapshot))):this._container.appendChild(this._renderGraphView(this._snapshot,e))}_renderCollapsed(){let{toolbar:e}=this._beginShell("collapsed");this._container.style.width="auto",e.appendChild(this._button("Open Debugger",()=>{this._collapsed=!1}))}_renderRecording(){let{shell:e,toolbar:t}=this._beginShell("recording"),r=F("div","p3d-debug__title");r.appendChild(F("span","p3d-debug__recording-dot")),r.appendChild(document.createTextNode("Recording")),t.appendChild(r);let i=this._button(`Stop \xB7 ${ge(this._recording.frames.length)}`,()=>this._stopRecording());i.classList.add("p3d-debug__button--recording"),t.appendChild(i),e.appendChild(F("div","p3d-debug__subtle","Capturing every frame. Stop to review the recording."))}_beginShell(e){this._applyModeStyle(!1),this._clear(),this._container.dataset.debugState=e;let t=F("div","p3d-debug__idle"),r=F("div","p3d-debug__toolbar");return t.appendChild(r),this._container.appendChild(t),{shell:t,toolbar:r}}_clear(){this._container.replaceChildren(this._style)}_renderToolbar(e){let t=F("div","p3d-debug__toolbar");return t.appendChild(F("div","p3d-debug__title",`${this._reviewView==="workload"?"Workload":"Render Graph"} \xB7 Capture ${e.captureId}`)),this._copyStatus&&t.appendChild(F("span","p3d-debug__copy-status",this._copyStatus)),this._recording.frames.length>0&&t.appendChild(this._button("Copy Recording",()=>this._copyJSON(this._recording.toJSON(),"Recording copied"))),t.appendChild(this._button("Copy Frame",()=>this._copyJSON(e,"Frame copied"))),t.appendChild(this._button("Record",()=>this._startRecording())),t.appendChild(this._button("Hide",()=>{this._collapsed=!0})),t}_renderReviewTabs(){let e=F("div","p3d-debug__tabs");e.setAttribute("role","tablist");for(let[t,r]of[["workload","Workload"],["render-graph","Render Graph"]]){let i=this._button(r,()=>{this._reviewView=t,this._copyStatus="",t==="workload"&&this._normalizeSelection()});i.classList.add("p3d-debug__tab"),i.setAttribute("role","tab"),i.setAttribute("aria-selected",String(this._reviewView===t)),this._reviewView===t&&(i.classList.add("p3d-debug__button--active"),i.disabled=!0),e.appendChild(i)}return e}_renderSummary(e){let t=F("div","p3d-debug__summary");return t.appendChild(this._metric("Batches",e.summary.batchCount)),t.appendChild(this._metric("Draws",e.summary.drawCallCount)),t.appendChild(this._metric("Meshes",e.summary.meshCount)),t.appendChild(this._metric("Instances",e.summary.drawnInstanceCount??`${ge(e.summary.sourceInstanceCount)} src`)),t.appendChild(this._metric("Triangles",this._snapshotTriangles(e))),t}_renderTimeline(e){let t=this._recording.frames,r=t.length-1,i=this._selectedFrame??r,o=t[i],a=F("div","p3d-debug__timeline"),n=F("div","p3d-debug__timeline-head"),c=this._reviewView==="workload",u=c?this._findWorkChangeFrame(i,-1):i-1,d=-1;c?d=this._findWorkChangeFrame(i,1):i<r&&(d=i+1);let h=this._button(c?"\u2039 Change":"\u2039 Frame",()=>this._selectRecordedFrame(u)),p=this._button(c?"Change \u203A":"Frame \u203A",()=>this._selectRecordedFrame(d));h.disabled=u<0,p.disabled=d<0,n.appendChild(h);let f=F("div","p3d-debug__timeline-label"),m=i===0?`Baseline \xB7 Frame 1/${t.length}`:`Frame ${i+1}/${t.length}`,g=c?this._workloadFrameDetail(o):`${e.activePasses.length}/${o.snapshot.graph.passes.length} active \xB7 ${o.snapshot.graph.resources.length} resources`;f.appendChild(document.createTextNode(`${m} \xB7 ${HT(o.elapsedMs)} \xB7 ${g}`)),n.appendChild(f),n.appendChild(p),a.appendChild(n);let _=F("input","p3d-debug__timeline-range");if(_.type="range",_.min="0",_.max=String(r),_.step="1",_.value=String(i),_.disabled=t.length<2,_.setAttribute("aria-label","Recorded frame"),_.onchange=()=>{this._selectRecordedFrame(Number(_.value)),this._renderCurrent()},_.onwheel=x=>{if(t.length<2)return;x.preventDefault(),x.stopPropagation();let y=x.deltaY>0||x.deltaX>0?1:-1;this._selectRecordedFrame(Math.max(0,Math.min(r,i+y))),this._renderCurrent()},a.appendChild(_),c){let x=F("div","p3d-debug__timeline-markers"),y=Math.max(1,r);for(let b=0;b<t.length;b++){let w=t[b],v=w.drawRebuiltBatchPassCount>0,S=w.bundleRecordedBatchPassCount>0||w.bundleInvalidatedBatchPassCount>0;if(!v&&!S&&w.firstCaptureBatchPassCount===0)continue;let T=F("span",`p3d-debug__timeline-marker${v?"":S?" p3d-debug__timeline-marker--bundle":" p3d-debug__timeline-marker--first"}`);T.style.left=`${b/y*100}%`;let B=[];v&&B.push(Sr(w.drawRebuiltBatchPassCount,"draw rebuild")),w.bundleRecordedBatchPassCount>0&&B.push(Sr(w.bundleRecordedBatchPassCount,"bundle recording")),w.bundleInvalidatedBatchPassCount>0&&B.push(Sr(w.bundleInvalidatedBatchPassCount,"pending bundle")),T.title=`Frame ${b+1}: ${B.length>0?B.join(" \xB7 "):"first capture"}`,x.appendChild(T)}a.appendChild(x)}return a}_renderGraphView(e,t){let r=F("div","p3d-debug__graph-view");r.appendChild(this._renderGraphSummary(e.graph,t));let i=F("div","p3d-debug__graph-layout");return i.appendChild(this._renderGraphPasses(e.graph)),i.appendChild(this._renderGraphResources(e.graph,t.activePasses)),r.appendChild(i),r}_renderGraphSummary(e,t){let r=F("div","p3d-debug__summary");return r.appendChild(this._metric("Active passes",t.activePasses.length)),r.appendChild(this._metric("Skipped passes",t.skippedPasses)),r.appendChild(this._metric("Resources",e.resources.length)),r.appendChild(this._metric("Transient",t.transientResources)),r.appendChild(this._metric("Imported",t.importedResources)),r}_graphMetrics(e){let t=e.passes.filter(i=>i.active),r=e.resources.filter(i=>i.kind==="transient").length;return{activePasses:t,importedResources:e.resources.length-r,skippedPasses:e.passes.length-t.length,transientResources:r}}_renderGraphPasses(e){let t=F("div","p3d-debug__panel");t.appendChild(F("div","p3d-debug__panel-title","Declared Passes & Dependencies"));for(let r=0;r<e.passes.length;r++){let i=e.passes[r],o=F("div",`p3d-debug__graph-pass${i.active?"":" p3d-debug__graph-pass--skipped"}`),a=F("div","p3d-debug__row p3d-debug__row--spread"),n=F("div","p3d-debug__row"),c=F("span","p3d-debug__graph-pass-index",`D${r}`);c.title="Declaration order",n.appendChild(c);let u=F("span","p3d-debug__graph-pass-index",`E${i.passIdx??"\u2014"}`);u.title="Active execution order",n.appendChild(u),n.appendChild(F("span","p3d-debug__pass-name",i.name)),n.appendChild(F("span","p3d-debug__graph-kind",i.sceneWorkload===null?"graph operation":`${i.sceneWorkload} scene`)),i.isAnchored&&n.appendChild(F("span","p3d-debug__graph-anchor","anchored output")),i.finishedColors.length>0&&n.appendChild(F("span","p3d-debug__graph-anchor","finishes a colour")),a.appendChild(n),a.appendChild(this._status(i.active?"active":"skipped")),o.appendChild(a),i.description&&o.appendChild(F("div","p3d-debug__pass-description",i.description));let d=F("div","p3d-debug__graph-links");if(i.dependsOn.length===0)d.appendChild(F("span","p3d-debug__graph-link","no dependencies"));else for(let h=0;h<i.dependsOn.length;h++){let p=e.passes[i.dependsOn[h]],f=p?.active?"active":"skipped";d.appendChild(F("span",`p3d-debug__graph-link${f==="skipped"?" p3d-debug__graph-link--skipped":""}`,`\u2190 ${p?.name??"?"} \xB7 ${f}`))}o.appendChild(d);for(let h=0;h<i.accesses.length;h++)o.appendChild(this._renderAccessLine(e,i.accesses[h]));for(let[h,p]of[["Acquire",i.acquires],["Release",i.releases]])p.length>0&&o.appendChild(F("div","p3d-debug__graph-events",`${h}: ${p.map(f=>this._resourceName(e,f)).join(", ")}`));t.appendChild(o)}return t}_renderGraphResources(e,t){let r=F("div","p3d-debug__panel");r.appendChild(F("div","p3d-debug__panel-title","Resource Lifetimes"));let i=F("div","p3d-debug__resource-head");for(let a of["Resource","Kind","Type","Lifetime"])i.appendChild(F("span","",a));r.appendChild(i);let o=Math.max(1,t.length);for(let a=0;a<e.resources.length;a++){let n=e.resources[a],c=F("div","p3d-debug__resource-row");if(c.appendChild(F("span","p3d-debug__resource-title",this._resourceName(e,n.id))),c.appendChild(F("span","p3d-debug__subtle",n.kind)),c.appendChild(F("span","p3d-debug__subtle",n.type)),n.firstUse===null||n.lastUse===null)c.appendChild(F("span","p3d-debug__lifetime-external",n.kind==="imported"?"external":"unused this frame"));else{let u=F("span","p3d-debug__lifetime");u.title=`${t[n.firstUse]?.name??`active pass ${n.firstUse}`} \u2192 ${t[n.lastUse]?.name??`active pass ${n.lastUse}`}`;let d=F("span","p3d-debug__lifetime-bar");d.style.left=`${n.firstUse/o*100}%`,d.style.width=`${(n.lastUse-n.firstUse+1)/o*100}%`,u.appendChild(d),c.appendChild(u)}r.appendChild(c)}return r}_renderWorkspace(e){let t=F("div","p3d-debug__workspace");return t.appendChild(this._renderPassList(e)),t.appendChild(this._renderBatchTable(e)),t.appendChild(this._renderInspector(e)),t}_renderPassList(e){let t=F("div","p3d-debug__panel");t.appendChild(F("div","p3d-debug__panel-title","Scene Passes"));let r=this._workloadPasses(e);if(r.length===0)return t.appendChild(F("div","p3d-debug__empty","No forward or shadow scene passes in this frame.")),t;for(let i=0;i<r.length;i++){let o=r[i],a=this._passMetrics(e,o.name),n=F("button",`p3d-debug__pass-button${o.name===this._selectedPass?" p3d-debug__pass-button--selected":""}${o.active?"":" p3d-debug__pass-button--inactive"}`);n.type="button",n.appendChild(F("span","p3d-debug__row p3d-debug__row--spread"));let c=n.firstElementChild;c.appendChild(F("span","p3d-debug__pass-name",o.name));let u=F("span","p3d-debug__status-group");if(u.appendChild(this._drawBuildStatus(this._workloadStatus(o,a))),a.bundle!=="empty"&&a.bundle!=="not-used"&&u.appendChild(this._bundleStatus(a.bundle)),c.appendChild(u),o.description){let d=F("span","p3d-debug__pass-description",o.description);d.title=o.description,n.appendChild(d)}n.appendChild(F("span","p3d-debug__pass-stats",`${Sr(a.batches,"batch","batches")} \xB7 ${Sr(a.draws,"draw")} \xB7 ${ge(a.triangles)} tris`)),n.onpointerdown=d=>{d.button===0&&(this._selectedPass=o.name,this._selectedBatch=null,this._selectedDraw=null,this._normalizeSelection(),this._renderCurrent())},t.appendChild(n)}return t}_renderBatchTable(e){let t=F("div","p3d-debug__panel"),r=e.graph.passes.find(a=>a.name===this._selectedPass);t.appendChild(F("div","p3d-debug__panel-title",r?`${r.name} batches`:"Batches"));let i=this._selectedPass?this._batchPasses(e,this._selectedPass):[];if(i.length===0)return t.appendChild(F("div","p3d-debug__empty","No retained mesh batches for this pass.")),t;let o=F("div","p3d-debug__batch-head");for(let a of["Batch","Draw cache","Bundle","Mesh","Draw","Geo","Mat","Tex","Tris"])o.appendChild(F("span",a==="Batch"||a==="Draw cache"||a==="Bundle"?"":"p3d-debug__cell-number",a));t.appendChild(o);for(let a=0;a<i.length;a++){let n=i[a],c=F("button",`p3d-debug__batch-row${n.batch.id===this._selectedBatch?" p3d-debug__batch-row--selected":""}`);c.type="button",c.appendChild(F("span","",n.batch.label)),c.appendChild(this._drawBuildStatus(n.pass.drawBuild.status)),c.appendChild(n.pass.bundle.status==="not-used"?F("span","p3d-debug__subtle","\u2014"):this._bundleStatus(n.pass.bundle.status)),c.appendChild(F("span","p3d-debug__cell-number",ge(n.pass.renderableCount))),c.appendChild(F("span","p3d-debug__cell-number",ge(n.pass.drawCallCount)));let u=this._passResourceCounts(n.pass);c.appendChild(F("span","p3d-debug__cell-number",ge(u.geometries))),c.appendChild(F("span","p3d-debug__cell-number",ge(u.materials))),c.appendChild(F("span","p3d-debug__cell-number",ge(u.textures))),c.appendChild(F("span","p3d-debug__cell-number",ge(this._passTriangles(n.pass)))),c.onpointerdown=d=>{d.button===0&&(this._selectedBatch=n.batch.id,this._selectedDraw=null,this._renderCurrent())},t.appendChild(c)}return t}_renderInspector(e){let t=F("div","p3d-debug__panel");t.appendChild(F("div","p3d-debug__panel-title","Inspector"));let r=this._selectedPass?this._batchPasses(e,this._selectedPass).find(i=>i.batch.id===this._selectedBatch):void 0;if(!r){let i=e.graph.passes.find(o=>o.name===this._selectedPass)?.active?"No scene draws were submitted for this pass.":"Pass skipped this frame.";return t.appendChild(F("div","p3d-debug__empty",this._selectedPass?i:"Select a draw pass.")),t}return t.appendChild(this._renderBatchSummary(e,r)),t.appendChild(this._renderDrawBuildCauses(r.pass.drawBuild)),t.appendChild(this._renderBundleDetails(r.pass.bundle)),t.appendChild(this._renderDrawList(e,r.pass)),t}_renderBatchSummary(e,t){let r=F("div","p3d-debug__section"),i=F("div","p3d-debug__row p3d-debug__row--spread");i.appendChild(F("div","p3d-debug__section-title",`${t.batch.label} \xB7 ${t.pass.name}`));let o=F("div","p3d-debug__status-group");o.appendChild(this._drawBuildStatus(t.pass.drawBuild.status)),t.pass.bundle.status!=="not-used"&&o.appendChild(this._bundleStatus(t.pass.bundle.status)),i.appendChild(o),r.appendChild(i);let a=e.graph.passes.find(u=>u.name===t.pass.name);a?.description&&r.appendChild(F("div","p3d-debug__pass-description",a.description));let n=F("div","p3d-debug__facts"),c=this._passResourceCounts(t.pass);return n.appendChild(this._metric("Meshes",t.pass.renderableCount)),n.appendChild(this._metric("Draws",t.pass.drawCallCount)),n.appendChild(this._metric("Instances",t.pass.drawnInstanceCount??`${ge(t.pass.sourceInstanceCount)} src`)),n.appendChild(this._metric("Geometries",c.geometries)),n.appendChild(this._metric("Materials",c.materials)),n.appendChild(this._metric("Textures",c.textures)),r.appendChild(n),r}_renderDrawBuildCauses(e){let t=F("div","p3d-debug__section");if(t.appendChild(F("div","p3d-debug__section-title","Draw rebuild causes")),e.status==="dynamic")return t.appendChild(F("div","p3d-debug__subtle","Regenerated every frame by pass policy.")),t;if(e.status==="repacked"&&t.appendChild(F("div","p3d-debug__subtle","Kept the built commands; only their instance ranges moved.")),e.causes.length===0)return e.status!=="repacked"&&t.appendChild(F("div","p3d-debug__subtle","Draw command list reused without rebuilding.")),t;for(let r=0;r<e.causes.length;r++){let i=e.causes[r],o=yf(i.code);i.meshIds?.length&&(o+=` \xB7 meshes ${WT(i.meshIds)}`),i.previous!==void 0&&i.current!==void 0&&(o+=` \xB7 ${i.previous} \u2192 ${i.current}`),t.appendChild(F("div","p3d-debug__cause",o))}return t}_renderBundleDetails(e){let t=F("div","p3d-debug__section");if(t.appendChild(F("div","p3d-debug__section-title","WebGPU bundle")),e.status==="not-used")return t.appendChild(F("div","p3d-debug__subtle","No WebGPU render bundle is used by this pass.")),t;if(e.status==="first-capture")return t.appendChild(F("div","p3d-debug__subtle","Baseline captured; prior bundle activity is unknown.")),t;if(e.status==="reused")return t.appendChild(F("div","p3d-debug__subtle","Recorded bundle reused without re-encoding.")),t;let r=jT[e.causes[0].code];return e.status==="invalidated"&&(r+=" The bundle was still pending when this snapshot was captured."),t.appendChild(F("div","p3d-debug__cause p3d-debug__cause--bundle",r)),t}_renderDrawList(e,t){let r=F("div","p3d-debug__section");if(r.appendChild(F("div","p3d-debug__section-title",`Draw calls \xB7 ${t.draws.length}`)),t.draws.length===0)return r.appendChild(F("div","p3d-debug__subtle","No retained draw commands.")),r;let i=F("div","p3d-debug__draw-row p3d-debug__subtle");for(let o of["#","Inst","Tris","Mat","Tex","Geometry"]){let a=F("span","",o);o==="Inst"&&(a.title="Source instances \u2192 drawn instances when culling changes the count"),o==="Tris"&&(a.title="Source triangles \u2192 drawn triangles when culling changes the count"),i.appendChild(a)}r.appendChild(i);for(let o=0;o<t.draws.length;o++){let a=t.draws[o],n=a.index===this._selectedDraw,c=F("button",`p3d-debug__draw-row${n?" p3d-debug__draw-row--selected":""}`);c.type="button",c.setAttribute("aria-expanded",String(n)),c.appendChild(F("span","",`${n?"\u25BE":"\u25B8"} ${a.index}`));let u=F("span");a.drawnInstanceCount===null?u.textContent=`${ge(a.sourceInstanceCount)}*`:a.drawnInstanceCount!==a.sourceInstanceCount?(u.title="Source instances \u2192 drawn instances",u.appendChild(F("span","p3d-debug__count-source",ge(a.sourceInstanceCount))),u.appendChild(F("span","p3d-debug__count-arrow","\u2192")),u.appendChild(F("span","p3d-debug__count-drawn",ge(a.drawnInstanceCount)))):u.textContent=ge(a.drawnInstanceCount),c.appendChild(u);let d=F("span");a.sourceTriangleCount!==null&&a.drawnTriangleCount!==null&&a.drawnTriangleCount!==a.sourceTriangleCount?(d.title="Source triangles \u2192 drawn triangles",d.appendChild(F("span","p3d-debug__count-source",ge(a.sourceTriangleCount))),d.appendChild(F("span","p3d-debug__count-arrow","\u2192")),d.appendChild(F("span","p3d-debug__count-drawn",ge(a.drawnTriangleCount)))):d.textContent=ge(a.drawnTriangleCount??a.sourceTriangleCount??0),c.appendChild(d),c.appendChild(F("span","",String(a.materialIds.length))),c.appendChild(F("span","",String(a.textureIds.length)));let h=a.geometryIds.map(m=>e.geometries.find(g=>g.id===m)).filter(Yv),p=F("span","p3d-debug__geometry-cell"),f=h.slice(0,3);for(let m=0;m<f.length;m++)p.appendChild(this._renderGeometryThumbnail(f[m],!0));h.length>f.length&&p.appendChild(F("span","p3d-debug__geometry-more",`+${h.length-f.length}`)),c.appendChild(p),c.onpointerdown=m=>{if(m.button!==0)return;let g=c.closest(".p3d-debug__panel")?.scrollTop??0;this._selectedDraw=n?null:a.index,this._renderCurrent();let _=this._container.querySelectorAll(".p3d-debug__panel")[2];_&&(_.scrollTop=g)},r.appendChild(c),n&&r.appendChild(this._renderDrawInspector(e,a))}return t.draws.some(o=>o.drawnInstanceCount===null)&&r.appendChild(F("div","p3d-debug__subtle","* GPU-cull survivor count requires readback.")),t.draws.some(o=>o.drawnInstanceCountStatus==="cpu-mirror")&&r.appendChild(F("div","p3d-debug__subtle","GPU-cull survivor counts mirrored on CPU.")),r}_renderDrawInspector(e,t){let r=F("div","p3d-debug__draw-details");r.appendChild(F("div","p3d-debug__subtle",`${t.form} \xB7 pipeline ${Math.floor(t.batchKey/2**32)} \xB7 geometry ${t.batchKey%2**32}`)),r.appendChild(F("div","p3d-debug__subtle",`${t.topology} \xB7 ${t.indexCount} indices \xB7 first ${t.firstIndex} \xB7 base vertex ${t.baseVertex}`));let i=t.sourceMeshIds.slice(0,50),o=i.map(a=>e.meshes.find(n=>n.id===a)).filter(Yv);if(o.length>0){r.appendChild(F("div","p3d-debug__resource-title",`Meshes \xB7 ${t.sourceMeshIds.length}`));for(let a of o)r.appendChild(F("div","p3d-debug__resource",`${a.label??a.type} #${a.id}`));t.sourceMeshIds.length>i.length&&r.appendChild(F("div","p3d-debug__subtle",`\u2026and ${t.sourceMeshIds.length-i.length} more meshes`))}for(let a of t.materialIds){let n=e.materials.find(u=>u.id===a);if(!n)continue;let c=F("div","p3d-debug__resource");c.appendChild(F("div","p3d-debug__resource-title",`${n.type} #${n.id}`));for(let u of n.textures){let d=e.textures.find(h=>h.id===u.textureId);c.appendChild(F("div","p3d-debug__subtle",`${u.name??`slot ${u.slot}`} \u2192 ${d?.label??`texture ${u.textureId}`}${d?` \xB7 ${d.width}\xD7${d.height} ${d.format??""} \xB7 ${d.mipLevelCount} mips`:""}`))}r.appendChild(c)}for(let a of t.geometryIds){let n=e.geometries.find(c=>c.id===a);n&&r.appendChild(this._renderGeometryCard(n))}return r}_renderGeometryCard(e){let t=F("div","p3d-debug__resource p3d-debug__geometry-card");t.appendChild(this._renderGeometryThumbnail(e,!1));let r=F("div","p3d-debug__geometry-details");return r.appendChild(F("div","p3d-debug__resource-title",`${e.type} #${e.id}`)),r.appendChild(F("div","p3d-debug__subtle",`${ge(e.vertexCount)} vertices \xB7 ${ge(e.indexCount)} indices`)),r.appendChild(F("div","p3d-debug__subtle",`${yf(e.topology)}${e.dynamic?" \xB7 dynamic":""}`)),t.appendChild(r),t}_renderGeometryThumbnail(e,t){let r=F("div",t?"p3d-debug__geometry-mini":"p3d-debug__geometry-thumbnail");r.title=e.type;let i=this._geometryThumbnails.getThumbnailById(e.id);if(i)if(i.status==="ready"){let o=KT(i.canvas);o.setAttribute("role","img"),o.setAttribute("aria-label",`${e.type} thumbnail`),r.appendChild(o)}else{let o=F("div","p3d-debug__geometry-placeholder",t?"\u2014":"No preview");o.title=yf(i.reason),r.appendChild(o)}else r.appendChild(F("div","p3d-debug__geometry-placeholder",t?"\u2014":"Unavailable"));return r}_resourceName(e,t){let r=e.resources[t];return r?r.isDefaultColor?"defaultColor":r.isDefaultDepth?"defaultDepth":`${r.kind==="transient"?"T":"I"}${r.id}:${r.type}`:`resource ${t}`}_renderAccessLine(e,t){let r=this._resourceName(e,t.handleId),i="\u25C7",o=`${r} [read]`,a="#9adfd5";t.mode==="write_attachment"?(i="\u2192",o=`${r} [${t.effectiveLoadOp??"?"}]`,a=t.effectiveLoadOp==="clear"?"#ff9eb4":"#9ed1ff"):t.mode==="read_attachment"?(i="\u21BA",o=`${r} (depthRead)`,a="#c9b0ff"):t.mode==="produce"?(i="\u2295",o=`${r} [produce]`,a="#ffcc66"):t.mode==="sample"&&(i="\u2299",o=`${r} as ${t.slot}${t.globalGroup===!1?" (own group)":""}`,a="#b0e6b0");let n=F("div","p3d-debug__access",`${i} ${o}`);return n.style.color=a,n}_metric(e,t){let r=F("div","p3d-debug__metric");return r.appendChild(F("span","p3d-debug__metric-value",typeof t=="number"?ge(t):t)),r.appendChild(F("span","p3d-debug__metric-label",e)),r}_status(e){return F("span",`p3d-debug__status p3d-debug__status--${e}`,yf(e))}_drawBuildStatus(e){return F("span",`p3d-debug__status p3d-debug__status--${e}`,UT[e])}_bundleStatus(e){return F("span",`p3d-debug__status p3d-debug__status--bundle-${e}`,$T[e])}_button(e,t){let r=F("button","p3d-debug__button",e);return r.type="button",r.onpointerdown=i=>{i.preventDefault(),i.stopPropagation(),i.button===0&&(t(),this._renderCurrent())},r}_startRecording(){if(!this._getView()?._graph)return;this._debugger.reset();let e=[],t=this._debugger.capture(r=>e.push(r));if(t){this._recording.start(),this._snapshot=t,this._selectedFrame=null,this._copyStatus="",this._geometryThumbnails.clear();for(let r=0;r<e.length;r++)this._captureGeometry(e[r]);this._recordSnapshot(t)}}_captureRecordingFrame(){let e=this._debugger.capture(this._captureGeometry);return e?(this._snapshot=e,this._recordSnapshot(e),e):null}_stopRecording(){this._recording.stop(),this._finishRecording()}_recordSnapshot(e){this._recording.record(e)==="frame-limit"&&this._finishRecording(`Stopped at ${ge(this._recording.maxFrames)} frame limit`)}_finishRecording(e=""){this._copyStatus="",this._reviewView==="workload"?this._selectLatestWorkChangeFrame():this._selectRecordedFrame(this._recording.frames.length-1),this._copyStatus=e}_selectLatestWorkChangeFrame(){let e=this._recording.frames;if(e.length===0)return;let t=this._findWorkChangeFrame(e.length,-1),r=t<0?e.length-1:t;this._selectRecordedFrame(r)}_selectRecordedFrame(e){let t=this._recording.frames[e];t&&(this._selectedFrame=e,this._snapshot=t.snapshot,this._copyStatus="",this._reviewView==="workload"&&this._normalizeSelection())}_findWorkChangeFrame(e,t){let r=this._recording.frames;for(let i=e+t;i>=0&&i<r.length;i+=t){let o=r[i];if(o.drawRebuiltBatchPassCount>0||o.bundleRecordedBatchPassCount>0||o.bundleInvalidatedBatchPassCount>0)return i}return-1}_workloadFrameDetail(e){let t=[Sr(e.drawRebuiltBatchPassCount,"draw rebuild"),Sr(e.bundleRecordedBatchPassCount,"bundle recording")];return e.bundleInvalidatedBatchPassCount>0&&t.push(Sr(e.bundleInvalidatedBatchPassCount,"pending bundle")),t.push(Sr(e.dynamicDrawBatchPassCount,"dynamic pass","dynamic passes")),t.push(Sr(e.snapshot.summary.drawCallCount,"draw")),t.join(" \xB7 ")}_copyJSON(e,t){let r=JSON.stringify(e,null,2);if(!navigator.clipboard){this._copyStatus=Xv(r)?t:"Copy failed";return}navigator.clipboard.writeText(r).then(()=>{this._copyStatus=t,this._renderCurrent()},()=>{this._copyStatus=Xv(r)?t:"Copy failed",this._renderCurrent()})}_normalizeSelection(){let e=this._snapshot;if(!e)return;let t=this._workloadPasses(e);if((!this._selectedPass||!t.some(i=>i.name===this._selectedPass))&&(this._selectedPass=t.find(i=>i.active)?.name??t[0]?.name??null),!this._selectedPass)return;let r=this._batchPasses(e,this._selectedPass);r.some(i=>i.batch.id===this._selectedBatch)||(this._selectedBatch=r[0]?.batch.id??null),r.find(i=>i.batch.id===this._selectedBatch)?.pass.draws.some(i=>i.index===this._selectedDraw)||(this._selectedDraw=null)}_batchPasses(e,t){let r=[];for(let i=0;i<e.batches.length;i++){let o=e.batches[i].passes.find(a=>a.name===t);o&&r.push({batch:e.batches[i],pass:o})}return r}_workloadPasses(e){return e.graph.passes.filter(t=>t.sceneWorkload!==null)}_workloadStatus(e,t){return e.active?t.drawBuild==="empty"?"no-draws":t.drawBuild:"skipped"}_passMetrics(e,t){let r=this._batchPasses(e,t),i=0,o=0,a=new Set,n=new Set;for(let d=0;d<r.length;d++){let h=r[d].pass;i+=h.drawCallCount,o+=this._passTriangles(h),a.add(h.drawBuild.status),n.add(h.bundle.status)}let c="empty";a.has("rebuilt")?c="rebuilt":a.has("dynamic")?c="dynamic":a.has("first-capture")?c="first-capture":a.has("repacked")?c="repacked":a.has("reused")&&(c="reused");let u="empty";return n.has("invalidated")?u="invalidated":n.has("recorded")?u="recorded":n.has("first-capture")?u="first-capture":n.has("reused")?u="reused":n.has("not-used")&&(u="not-used"),{batches:r.length,draws:i,triangles:o,drawBuild:c,bundle:u}}_snapshotTriangles(e){let t=0;for(let r of e.batches)for(let i of r.passes)t+=this._passTriangles(i);return t}_passTriangles(e){let t=0;for(let r of e.draws)t+=r.drawnTriangleCount??r.sourceTriangleCount??0;return t}_passResourceCounts(e){let t=new Set,r=new Set,i=new Set;for(let o of e.draws){for(let a of o.geometryIds)t.add(a);for(let a of o.materialIds)r.add(a);for(let a of o.textureIds)i.add(a)}return{geometries:t.size,materials:r.size,textures:i.size}}},l(Mi,"defaultOptions",{autoUpdate:!0}),Mi);function F(s,e="",t){let r=document.createElement(s);return e&&(r.className=e),t!==void 0&&(r.textContent=t),r}function ge(s){return s>=1e6?`${(s/1e6).toFixed(s>=1e7?0:1)}m`:s>=1e3?`${(s/1e3).toFixed(s>=1e5?0:1)}k`:s.toLocaleString()}function HT(s){return s<1e3?`${Math.round(s)}ms`:`${(s/1e3).toFixed(s<1e4?1:0)}s`}function Sr(s,e,t=`${e}s`){return`${ge(s)} ${s===1?e:t}`}function yf(s){return s.replaceAll("-"," ")}function Yv(s){return s!==void 0}function WT(s){let e=s.slice(0,20).join(", ");return s.length>20?`${e}, \u2026 +${s.length-20}`:e}function Xv(s){let e=document.createElement("textarea");e.value=s,e.readOnly=!0,e.style.position="fixed",e.style.opacity="0",e.style.pointerEvents="none",document.body.appendChild(e),e.select(),e.setSelectionRange(0,s.length);try{return document.execCommand("copy")}catch{return!1}finally{e.remove()}}function KT(s){let e=document.createElement("canvas");return e.width=s.width,e.height=s.height,e.getContext("2d")?.drawImage(s,0,0),e}var vf={name:"velocity",outputs:{velocity:"vec2<f32>"},interStage:{vCurrentClip:"vec3<f32>",vPreviousClip:"vec3<f32>"},gpu:{vertex:{end:`
  output.vCurrentClip = clipPosition.xyw;
  output.vPreviousClip = (camera.uPreviousViewProjectionMatrix * worldPosition).xyw;`},fragment:{end:`
  {
    let currentNdc = input.vCurrentClip.xy / input.vCurrentClip.z;
    let previousNdc = input.vPreviousClip.xy / input.vPreviousClip.z;
    outputs.velocity = clamp((currentNdc - previousNdc) * vec2<f32>(0.5, -0.5), vec2<f32>(-1.0), vec2<f32>(1.0));
  }`}},gl:{vertex:{end:`
  vCurrentClip = gl_Position.xyw;
  vPreviousClip = (uPreviousViewProjectionMatrix * worldPosition).xyw;`},fragment:{end:`
  {
    vec2 currentNdc = vCurrentClip.xy / vCurrentClip.z;
    vec2 previousNdc = vPreviousClip.xy / vPreviousClip.z;
    outputs.velocity = clamp((currentNdc - previousNdc) * 0.5, -1.0, 1.0);
  }`}}};var Ls={name:"velocity",format:"rg16float",bits:{opaque:vf}};var wf=A(R(),1);var YT={gpu:`
fn effect(uv: vec2<f32>) -> vec4<f32> {
  let velocity = sampleColor(uv).xy;
  let up = sign(fxh.uFxClip.w);
  let pixels = vec2<f32>(velocity.x, velocity.y * up) / texel();
  let speed = length(pixels);
  let direction = select(pixels, vec2<f32>(1.0, 0.0), speed <= 1e-6);
  let hue = atan2(direction.y, direction.x) * 0.15915494;
  let rgb = clamp(abs(fract(hue + vec3<f32>(0.0, 2.0 / 3.0, 1.0 / 3.0)) * 6.0 - 3.0) - 1.0, vec3<f32>(0.0), vec3<f32>(1.0));
  return vec4<f32>(rgb * min(speed * fx.uVelocityScale, 1.0), 1.0);
}
`,gl:`
vec4 effect(vec2 uv) {
  vec2 velocity = sampleColor(uv).xy;
  float up = sign(uFxClip.w);
  vec2 pixels = vec2(velocity.x, velocity.y * up) / texel();
  float speed = length(pixels);
  vec2 direction = mix(pixels, vec2(1.0, 0.0), step(speed, 1e-6));
  float hue = atan(direction.y, direction.x) * 0.15915494;
  vec3 rgb = clamp(abs(fract(hue + vec3(0.0, 2.0 / 3.0, 1.0 / 3.0)) * 6.0 - 3.0) - 1.0, 0.0, 1.0);
  return vec4(rgb * min(speed * uVelocityScale, 1.0), 1.0);
}
`},Ii,Zv=(Ii=class extends Me{constructor(t={}){let{scale:r,...i}={...Ii.defaultOptions,...(0,wf.definedProps)(t)};super(i);l(this,"requiredOutputs",[Ls]);l(this,"uniforms",new wf.UniformGroup({uVelocityScale:{value:0,type:"f32"}}));this.scale=r}get scale(){return this.uniforms.uniforms.uVelocityScale}set scale(t){this.uniforms.uniforms.uVelocityScale=t,this.uniforms.update()}build(t,r){t.addPass(new pe({renderer:r.renderer,label:"VelocityViewer",fragment:YT,uniforms:this.uniforms,reads:{color:t.getSceneOutput(Ls)},writes:r.output}))}},l(Ii,"defaultOptions",{stage:"afterToneMapping",scale:.25}),Ii);var ew={name:"dissolve",interStage:{vDissolvePos:"vec3<f32>"},bindings:{material:{dissolveEdgeColor:"vec3<f32>",dissolve:"f32",dissolveHoleSize:"f32"}},gpu:{header:`
const DISSOLVE_HOLE_SIZE: f32 = 0.25;
const DISSOLVE_EDGE: f32 = 0.05;

fn dissolveHash(cell: vec3<f32>) -> f32 {
  var p = fract(cell * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}

fn dissolveNoise(p: vec3<f32>) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  let x00 = mix(dissolveHash(i), dissolveHash(i + vec3<f32>(1.0, 0.0, 0.0)), u.x);
  let x10 = mix(dissolveHash(i + vec3<f32>(0.0, 1.0, 0.0)), dissolveHash(i + vec3<f32>(1.0, 1.0, 0.0)), u.x);
  let x01 = mix(dissolveHash(i + vec3<f32>(0.0, 0.0, 1.0)), dissolveHash(i + vec3<f32>(1.0, 0.0, 1.0)), u.x);
  let x11 = mix(dissolveHash(i + vec3<f32>(0.0, 1.0, 1.0)), dissolveHash(i + vec3<f32>(1.0, 1.0, 1.0)), u.x);
  return mix(mix(x00, x10, u.y), mix(x01, x11, u.y), u.z);
}
`,vertex:{end:"output.vDissolvePos = vec3<f32>(input.aPosition.xyz);"},fragment:{material:`
  let dissolveHoleSize = select(DISSOLVE_HOLE_SIZE, material.dissolveHoleSize, material.dissolveHoleSize > 0.0);
  let dissolveN = dissolveNoise(input.vDissolvePos / dissolveHoleSize);
  if (dissolveN < material.dissolve) {
    discard;
  }
  let dissolveGlow = material.dissolveEdgeColor
    * (1.0 - smoothstep(0.0, DISSOLVE_EDGE, dissolveN - material.dissolve))
    * step(0.001, material.dissolve);
`,end:`
  let dissolveEdgeOut = inputTint(
    vec4<f32>(dissolveGlow, 1.0),
    vec4<f32>(pow(dissolveGlow, vec3<f32>(1.0 / 2.2)), 1.0)
  ).rgb;
  finalColor += dissolveEdgeOut * inputExposure(global.uExposure, global.uDisplayExposure);
`}},gl:{vertex:{end:"vDissolvePos = vec3(aPosition.xyz);"},fragment:{header:`
#define DISSOLVE_HOLE_SIZE 0.25
#define DISSOLVE_EDGE 0.05

float dissolveHash(vec3 cell) {
  vec3 p = fract(cell * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}

float dissolveNoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float x00 = mix(dissolveHash(i), dissolveHash(i + vec3(1.0, 0.0, 0.0)), u.x);
  float x10 = mix(dissolveHash(i + vec3(0.0, 1.0, 0.0)), dissolveHash(i + vec3(1.0, 1.0, 0.0)), u.x);
  float x01 = mix(dissolveHash(i + vec3(0.0, 0.0, 1.0)), dissolveHash(i + vec3(1.0, 0.0, 1.0)), u.x);
  float x11 = mix(dissolveHash(i + vec3(0.0, 1.0, 1.0)), dissolveHash(i + vec3(1.0, 1.0, 1.0)), u.x);
  return mix(mix(x00, x10, u.y), mix(x01, x11, u.y), u.z);
}
`,material:`
  float dissolveHoleSize = material.dissolveHoleSize > 0.0 ? material.dissolveHoleSize : DISSOLVE_HOLE_SIZE;
  float dissolveN = dissolveNoise(vDissolvePos / dissolveHoleSize);
  if (dissolveN < material.dissolve) discard;
  vec3 dissolveGlow = material.dissolveEdgeColor
    * (1.0 - smoothstep(0.0, DISSOLVE_EDGE, dissolveN - material.dissolve))
    * step(0.001, material.dissolve);
`,end:`
  vec3 dissolveEdgeOut = inputTint(
    vec4(dissolveGlow, 1.0),
    vec4(pow(dissolveGlow, vec3(1.0 / 2.2)), 1.0)
  ).rgb;
  finalColor += dissolveEdgeOut * inputExposure(uExposure, uDisplayExposure);
`}}};var tw={name:"gloss",gpu:{header:`
const GLOSS_F0: f32 = 0.08;
const GLOSS_ROUGHNESS: f32 = 0.06;
const GLOSS_INTENSITY: f32 = 0.7;
`,fragment:{lobePostLighting:`
  let glossNdotV = max(dot(normal, viewDir), 0.0);
  let glossFresnel = GLOSS_F0 + (1.0 - GLOSS_F0) * pow(1.0 - glossNdotV, 5.0);
  let glossRefl = sampleEnvironment(reflect(-viewDir, normal), GLOSS_ROUGHNESS);
  finalColor += glossRefl * (glossFresnel * GLOSS_INTENSITY);
`}},gl:{fragment:{header:`
#define GLOSS_F0 0.08
#define GLOSS_ROUGHNESS 0.06
#define GLOSS_INTENSITY 0.7
`,lobePostLighting:`
  float glossNdotV = max(dot(normal, viewDir), 0.0);
  float glossFresnel = GLOSS_F0 + (1.0 - GLOSS_F0) * pow(1.0 - glossNdotV, 5.0);
  vec3 glossRefl = sampleEnvironment(reflect(-viewDir, normal), GLOSS_ROUGHNESS);
  finalColor += glossRefl * (glossFresnel * GLOSS_INTENSITY);
`}}};var Cc={name:"portal",textures:["portal"],bindings:{material:{baseColor:"vec4<f32>",displayBaseColor:"vec4<f32>"}},gpu:{header:`
fn portalScreenUV(worldPos: vec3<f32>) -> vec2<f32> {
  let clip = camera.uViewProjectionMatrix * vec4<f32>(worldPos, 1.0);
  let ndc = clip.xy / clip.w;
  return vec2<f32>(ndc.x * 0.5 + 0.5, 1.0 - (ndc.y * 0.5 + 0.5));
}
`,fragment:{material:`
  let portalFeed = samplePortal(portalScreenUV(input.vPosition));
  let portalTint = inputTint(material.baseColor, material.displayBaseColor);

  albedo *= decodeFrame(portalFeed.rgb) * portalTint.rgb;
  alpha *= portalTint.a;
`}},gl:{header:`
vec2 portalScreenUV(vec3 worldPos) {
  vec4 clip = uViewProjectionMatrix * vec4(worldPos, 1.0);
  vec2 ndc = clip.xy / clip.w;
  return vec2(ndc.x * 0.5 + 0.5, 1.0 - (ndc.y * 0.5 + 0.5));
}
`,fragment:{material:`
  vec4 portalFeed = samplePortal(portalScreenUV(vPosition));
  vec4 portalTint = inputTint(material.baseColor, material.displayBaseColor);

  albedo *= decodeFrame(portalFeed.rgb) * portalTint.rgb;
  alpha *= portalTint.a;
`}}};Ce();var rw=class extends Le{constructor(e={}){super({...e,descriptor:{bitsGpu:[Cc],bitsGl:[Cc]},textures:{portal:e.texture,...e.textures}});l(this,"_skipsToneCurve",!0);l(this,"colorSpace","display");l(this,"lit",!1)}_toOptions(){return{...super._toOptions(),texture:this.textures.portal}}};var Tc={name:"toonMaterial",textures:["baseColor"],bindings:{material:{baseColor:"vec4<f32>",bands:"f32",specularSize:"f32",rimPower:"f32",rimIntensity:"f32",alphaCutoff:"f32"}},gpu:{fragment:{material:`
  var baseColor = material.baseColor;

  if (HAS_UVS == 1) {
    var baseTex = sampleBaseColor(input.vUV);
    baseTex = vec4<f32>(baseTex.rgb / max(baseTex.a, 0.001), baseTex.a);
    baseColor *= baseTex;
  }

  albedo *= baseColor.rgb;
  alpha *= baseColor.a;

  var viewDir = normalize(camera.uCameraPosition.xyz - input.vPosition);
  let bands = max(material.bands, 1.0);
  let specularSize = material.specularSize;
  let rimPower = material.rimPower;
  let rimIntensity = material.rimIntensity;
`}},gl:{fragment:{material:`
  vec4 baseColor = material.baseColor;

  if (HAS_UVS == 1) {
    vec4 baseTex = sampleBaseColor(vUV);
    baseTex.rgb /= max(baseTex.a, 0.001);
    baseColor *= baseTex;
  }

  albedo *= baseColor.rgb;
  alpha *= baseColor.a;

  vec3 viewDir = normalize(uCameraPosition.xyz - vPosition);
  float bands = max(material.bands, 1.0);
  float specularSize = material.specularSize;
  float rimPower = material.rimPower;
  float rimIntensity = material.rimIntensity;
`}}},Dc=ns({name:"toonLighting",preLighting:{gpu:`
  var diffuseLight = vec3<f32>(0.0);
  var specLight = vec3<f32>(0.0);

  let ambientColor = global.uGlobalLightParams.xyz;
  diffuseLight += ambientColor * 0.4;
`,gl:`
  vec3 diffuseLight = vec3(0.0);
  vec3 specLight = vec3(0.0);

  diffuseLight += uGlobalLightParams.xyz * 0.4;
`},perLight:{gpu:`
    let litAmount = nDotL * attenuation * shadow;

    let quantized = floor(litAmount * bands + 0.5) / bands;
    diffuseLight += light.color * quantized;

    let halfVector = normalize(viewDir + lightDir);
    let nDotH = max(dot(normal, halfVector), 0.0);
    let specStep = smoothstep(1.0 - specularSize - 0.02, 1.0 - specularSize, nDotH);
    specLight += light.color * specStep * shadow * step(0.01, litAmount);
`,gl:`
    float litAmount = nDotL * attenuation * shadow;

    float quantized = floor(litAmount * bands + 0.5) / bands;
    diffuseLight += light.color * quantized;

    vec3 halfVector = normalize(viewDir + lightDir);
    float nDotH = max(dot(normal, halfVector), 0.0);
    float specStep = smoothstep(1.0 - specularSize - 0.02, 1.0 - specularSize, nDotH);
    specLight += light.color * specStep * shadow * step(0.01, litAmount);
`},postLighting:{gpu:`
  let nDotV = max(dot(normal, viewDir), 0.0);
  let rimFactor = pow(1.0 - nDotV, rimPower) * rimIntensity;

  finalColor = albedo * diffuseLight + specLight * 0.5 + vec3<f32>(rimFactor);
`,gl:`
  float nDotV = max(dot(normal, viewDir), 0.0);
  float rimFactor = pow(1.0 - nDotV, rimPower) * rimIntensity;

  finalColor = albedo * diffuseLight + specLight * 0.5 + vec3(rimFactor);
`}});Ce();var sw=A(R(),1);var ki,iw=(ki=class extends Le{constructor(e={}){let{bands:t,specularSize:r,rimPower:i,rimIntensity:o,outline:a,...n}={...ki.defaultOptions,...(0,sw.definedProps)(e)},c=[Tc,Dc],u=[Tc,Dc];n.alphaMode==="mask"&&(c.push(Xe),u.push(Xe)),super({...n,descriptor:{bitsGpu:c,bitsGl:u},passes:{outline:a,...n.passes}}),this.data.bands=t,this.data.specularSize=r,this.data.rimPower=i,this.data.rimIntensity=o}_toOptions(){let e=super._toOptions(),{outline:t,...r}=e.passes??{},{bands:i,specularSize:o,rimPower:a,rimIntensity:n}=this.data;return{...e,passes:r,outline:!!t,bands:i,specularSize:o,rimPower:a,rimIntensity:n}}},l(ki,"defaultOptions",{bands:3,specularSize:.15,rimPower:3,rimIntensity:.4,outline:!0}),ki);var ow=A(R(),1);var Ri,aw=(Ri=class{constructor(e={}){l(this,"width",0);l(this,"height",0);l(this,"depth",0);let{width:t,height:r,depth:i}={...Ri.defaultOptions,...(0,ow.definedProps)(e)};this.width=t,this.height=r,this.depth=i}sample(e,t,r){t.set((e()-.5)*this.width,(e()-.5)*this.height,(e()-.5)*this.depth),r.set(0,1,0)}},l(Ri,"defaultOptions",{width:1,height:1,depth:1}),Ri);var Sf=A(R(),1);var Ai,nw=(Ai=class{constructor(e={}){l(this,"angle",0);l(this,"radius",0);let{angle:t,radius:r}={...Ai.defaultOptions,...(0,Sf.definedProps)(e)};this.angle=t,this.radius=r}sample(e,t,r){let i=e()*Math.PI*2,o=this.radius*Math.sqrt(e());t.set(Math.cos(i)*o,0,Math.sin(i)*o);let a=1-e()*(1-Math.cos(this.angle*Sf.DEG_TO_RAD)),n=Math.sqrt(Math.max(0,1-a*a)),c=e()*Math.PI*2;r.set(Math.cos(c)*n,a,Math.sin(c)*n)}},l(Ai,"defaultOptions",{angle:25,radius:0}),Ai);var Cf=class{sample(s,e,t){e.set(0,0,0),t.set(0,1,0)}};var cw=A(R(),1);var Fi,lw=(Fi=class{constructor(e={}){l(this,"radius",0);l(this,"shell");let{radius:t,shell:r}={...Fi.defaultOptions,...(0,cw.definedProps)(e)};this.radius=t,this.shell=r}sample(e,t,r){XT(e,r);let i=this.shell?this.radius:this.radius*Math.cbrt(e());t.set(r.x*i,r.y*i,r.z*i)}},l(Fi,"defaultOptions",{radius:1,shell:!1}),Fi);function XT(s,e){let t=s()*2-1,r=Math.sqrt(Math.max(0,1-t*t)),i=s()*Math.PI*2;e.set(Math.cos(i)*r,t,Math.sin(i)*r)}function Ht(s,e,t,r){t===void 0?(s[e]=r,s[e+1]=r):typeof t=="number"?(s[e]=t,s[e+1]=t):(s[e]=t[0],s[e+1]=t[1])}function Bc(s,e,t){let r=s[e],i=s[e+1];return r===i?r:r+(i-r)*t()}var uw=A(R(),1);function Tf(s){let e=[Hh,Wh];s.spin!==void 0&&e.push(Yh),s.sizeEnd!==void 0&&e.push(Kh),s.alphaEnd!==void 0&&e.push(Uh),s.colorEnd!==void 0&&e.push($h);let t=Array.isArray(s.texture)?s.texture:null;if(!t||t.length<=1||s.frameMode==="random")return{bits:e,texture:s.texture,grid:null,ownsTexture:!1};e.push(s.frameMode==="animate"?qh:jh);let r=t[0].source;for(let a=1;a<t.length;a++)if(t[a].source!==r)throw new Error(`[ParticleSystem3D] frameMode '${s.frameMode}' needs every frame on one sheet; frame ${a} is on another source.`);let i=Math.max(1,Math.round(r.width/t[0].width)),o=Math.max(1,Math.round(r.height/t[0].height));return{bits:e,texture:new uw.Texture({source:r}),grid:[i,o,t.length],ownsTexture:!0}}var dw=0,hw=1,pw=2,fw=3;function Za(s){return s===void 0?0:typeof s=="function"?3:Array.isArray(s)?2:1}var mw=0,gw=1,bw=2,_w=3,xw=4,yw=5,vw=0,ww=1,Sw=2,JT=3,Cw=4,Tw=5,Pc={x:0,y:0,z:0};function Df(s){let e=/x(\d)$/.exec(s);return e?Number(e[1]):1}function Bf(s){return s.startsWith("float32")?0:s==="unorm8x4"?2:s==="unorm16x4"?JT:-1}function Pf(s,e,t,r){let{floatStride:i,world:o,randomFrames:a}=r,n=[],c=u=>{n.push(u)};c("const rng = ctx.rng, spreads = ctx.spreads, shape = ctx.shape, pos = ctx.pos, dir = ctx.dir, origin3 = ctx.origin3;"),c("const wt = ctx.worldTransform, pf = ctx.packedFrames, f32 = ctx.f32, u32 = ctx.u32, u16 = ctx.u16;"),c("const capacity = ctx.capacity, frameCount = ctx.frameCount, packed = ctx.packed;"),c("const packedColor = plan.packedColor;");for(let u=0;u<s.length;u++){let d=e[u];(d===1||d===3)&&c(`const raw${u} = plan.raw[${u}];`),d===2&&c(`const lo${u} = plan.lo[${u}], hi${u} = plan.hi[${u}];`),s[u].store===5&&c(`const pk${u} = packed[${u}];`)}(t===1||t===3)&&c("const posRaw = plan.positionRaw;"),t===2&&c("const posLo = plan.positionLo, posHi = plan.positionHi;"),c("let index = first;"),c("for (let n = 0; n < count; n++) {"),c(`  const o0 = index * ${QT*i}, o1 = o0 + ${i}, o2 = o1 + ${i}, o3 = o2 + ${i};`),c("  shape.sample(rng, pos, dir);"),t===0?o&&c("  pos.applyMatrix4(wt);"):t===1?c("  pos.set(posRaw.x + pos.x, posRaw.y + pos.y, posRaw.z + pos.z);"):t===2?(c("  origin3.set(posLo.x + (posHi.x - posLo.x) * rng(), posLo.y + (posHi.y - posLo.y) * rng(), posLo.z + (posHi.z - posLo.z) * rng());"),c("  pos.set(origin3.x + pos.x, origin3.y + pos.y, origin3.z + pos.z);")):c("  { const q = posRaw(rng, n); pos.set(q.x + pos.x, q.y + pos.y, q.z + pos.z); }"),o&&c("  dir.transformDirection(wt);"),c(zs("f32",0,"pos.x")+zs("f32",1,"pos.y")+zs("f32",2,"pos.z"));for(let u=0;u<s.length;u++){let d=s[u],h=e[u],p=d.index+d.offset;if(d.store===4){c(`  { const h0 = (o0 + ${p}) * 2, h1 = (o1 + ${p}) * 2, h2 = (o2 + ${p}) * 2, h3 = (o3 + ${p}) * 2;`),c(a?"    const w = (Math.floor(rng() * frameCount) % frameCount) * 4;":"    const w = 0;");for(let g=0;g<4;g++)c(`    u16[h0 + ${g}] = pf[w + ${g}]; u16[h1 + ${g}] = pf[w + ${g}]; u16[h2 + ${g}] = pf[w + ${g}]; u16[h3 + ${g}] = pf[w + ${g}];`);c("  }");continue}if(d.store===5){c(zs("u32",p,`pk${u}`));continue}if(d.components===1){let g=ZT(u,h,d);d.store===1?(c(`  { const v = ${g}; const a8 = v <= 0 ? 0 : v >= 1 ? 255 : (v * 255 + 0.5) | 0;`),c(`    const c = ((packedColor & 0xffffff) | (a8 << 24)) >>> 0;${zs("u32",p,"c")} }`)):c(`  { const v = ${g};${zs("f32",p,"v")} }`);continue}let f=d.components,m=["x","y","z","w"].slice(0,f);if(c("  {"),h===0?d.source===3?(c(`    const mn = spreads[${Dw}], mx = spreads[${Dw+1}];`),c("    const speed = mn === mx ? mn : mn + (mx - mn) * rng();"),c("    const x = dir.x * speed, y = dir.y * speed, z = dir.z * speed;")):c(`    const ${m.map(g=>`${g} = 0`).join(", ")};`):c(h===1?`    const ${m.map(g=>`${g} = raw${u}.${g}`).join(", ")};`:h===2?`    const ${m.map(g=>`${g} = lo${u}.${g} + (hi${u}.${g} - lo${u}.${g}) * rng()`).join(", ")};`:`    const q = raw${u}(rng, n); const ${m.map(g=>`${g} = q.${g}`).join(", ")};`),d.store===0)for(let g=0;g<f;g++)c("  "+zs("f32",p+g,m[g]));else if(d.store===2){for(let g of m)c(`    const ${g}8 = ${g} <= 0 ? 0 : ${g} >= 1 ? 255 : (${g} * 255 + 0.5) | 0;`);c("    const c = (x8 | (y8 << 8) | (z8 << 16) | (w8 << 24)) >>> 0;"),c("  "+zs("u32",p,"c"))}else{c(`    const h0 = (o0 + ${p}) * 2, h1 = (o1 + ${p}) * 2, h2 = (o2 + ${p}) * 2, h3 = (o3 + ${p}) * 2;`);for(let g=0;g<4;g++){let _=m[g];c(`    { const s = ${_} <= 0 ? 0 : ${_} >= 1 ? 65535 : (${_} * 65535 + 0.5) | 0; u16[h0 + ${g}] = s; u16[h1 + ${g}] = s; u16[h2 + ${g}] = s; u16[h3 + ${g}] = s; }`)}}c("  }")}return c("  index = index + 1 === capacity ? 0 : index + 1;"),c("}"),c("return index;"),new Function("ctx","plan","clock","first","count",n.join(`
`))}var QT=4,Dw=2;function zs(s,e,t){return` ${s}[o0 + ${e}] = ${t}; ${s}[o1 + ${e}] = ${t}; ${s}[o2 + ${e}] = ${t}; ${s}[o3 + ${e}] = ${t};`}function ZT(s,e,t){return e===1?`raw${s}`:e===2?`lo${s} + (hi${s} - lo${s}) * rng()`:e!==0?`raw${s}(rng, n)`:t.source===1?`(spreads[${t.spread}] === spreads[${t.spread+1}] ? spreads[${t.spread}] : spreads[${t.spread}] + (spreads[${t.spread+1}] - spreads[${t.spread}]) * rng())`:t.source===2?"clock":"0"}var Bw=4;function Gs(s,e,t){return s+(e-s)*t}var eD=2;function Mf(s,e,t,r){let{floatStride:i,world:o,randomFrames:a}=r,n=s.length,c=new Int32Array(n*5),u=Int32Array.from(e),d=s.map(()=>({x:0,y:0,z:0,w:0})),h=new Uint32Array(i),p=new Float32Array(h.buffer),f=new Uint16Array(h.buffer);for(let m=0;m<n;m++){let g=s[m];c.set([g.index+g.offset,g.components,g.source,g.store,g.spread],m*5)}return(m,g,_,x,y)=>{let{rng:b,spreads:w,shape:v,pos:S,dir:T,origin3:B,worldTransform:C,packedFrames:D,frameCount:P,packed:I,capacity:k}=m,E=m.u32,L=g.raw,G=g.lo,V=g.hi,H=g.packedColor,Z=x;for(let Y=0;Y<y;Y++){if(v.sample(b,S,T),t!==0){let $;if(t===1)$=g.positionRaw;else if(t===2){let K=g.positionLo,U=g.positionHi;$=B.set(Gs(K.x,U.x,b()),Gs(K.y,U.y,b()),Gs(K.z,U.z,b()))}else $=g.positionRaw(b,Y);S.set($.x+S.x,$.y+S.y,$.z+S.z)}else o&&S.applyMatrix4(C);o&&T.transformDirection(C),p[0]=S.x,p[1]=S.y,p[2]=S.z;for(let $=0,K=0;$<n;$++,K+=5){let U=u[$],W=c[K],J=c[K+1],ee=c[K+2],se=c[K+3];if(se===4){let j=(a?Math.floor(b()*P):0)%P*4,te=W*2;f[te]=D[j],f[te+1]=D[j+1],f[te+2]=D[j+2],f[te+3]=D[j+3];continue}if(se===5){h[W]=I[$];continue}if(J===1){let j;if(U===0?j=ee===1?Bc(w,c[K+4],b):ee===2?_:0:U===1?j=L[$]:U===2?j=Gs(G[$],V[$],b()):j=L[$](b,Y),se===1){let te=j<=0?0:j>=1?255:j*255+.5|0;h[W]=(H&16777215|te<<24)>>>0}else p[W]=j;continue}let N=d[$];if(U===0)if(ee===3){let j=Bc(w,eD,b);N.x=T.x*j,N.y=T.y*j,N.z=T.z*j}else N.x=N.y=N.z=N.w=0;else if(U===1){let j=L[$];N.x=j.x,N.y=j.y,N.z=j.z,N.w=j.w}else if(U===2){let j=G[$],te=V[$];N.x=Gs(j.x,te.x,b()),N.y=Gs(j.y,te.y,b()),J>2&&(N.z=Gs(j.z,te.z,b())),J>3&&(N.w=Gs(j.w,te.w,b()))}else{let j=L[$](b,Y);N.x=j.x,N.y=j.y,N.z=j.z,N.w=j.w}if(se===0)p[W]=N.x,p[W+1]=N.y,J>2&&(p[W+2]=N.z),J>3&&(p[W+3]=N.w);else if(se===2)h[W]=(Pt(N.x)|Pt(N.y)<<8|Pt(N.z)<<16|Pt(N.w)<<24)>>>0;else{let j=W*2;f[j]=Mt(N.x),f[j+1]=Mt(N.y),f[j+2]=Mt(N.z),f[j+3]=Mt(N.w)}}for(let $=0,K=Z*Bw*i;$<Bw;$++,K+=i)for(let U=0;U<i;U++)E[K+U]=h[U];Z=Z+1===k?0:Z+1}return Z}}var Mw=A(R(),1),tD=(0,Mw.unsafeEvalSupported)(),Pw=new Map;function If(s,e){let t=`${e.floatStride}${e.world?"w":"l"}${e.randomFrames?"r":"f"}`;for(let r of s)t+=`|${r.index+r.offset}.${r.components}.${r.source}.${r.store}.${r.spread}`;return t}function kf(s,e,t,r,i){let o=`${s}|${t.join("")}${r}`,a=Pw.get(o);return a===void 0&&(a=(tD?Pf:Mf)(e,t,r,i),Pw.set(o,a)),a}fe();ye();Nc();sc();var Hr=A(R(),1);var Ke={life:0,speed:2,size:4,sizeEnd:6,alpha:8,alphaEnd:10,startRotation:12,spin:14},rD=16,sD=1/10,iD=new z,oD=new z,aD=new z,Iw=new O,Ei,kw=(Ei=class extends dc{constructor(t={}){let r={...Ei.defaultOptions,...(0,Hr.definedProps)(t)},i=Tf(r),{emitRate:o,bursts:a,shape:n,life:c,speed:u,size:d,startRotation:h,spin:p,alpha:f,color:m,sizeEnd:g,alphaEnd:_,colorEnd:x,gravity:y,drag:b,frameMode:w,frameRate:v,createRandom:S,autoUpdate:T,autoPlay:B,onUpdate:C,extraBits:D,parent:P,...I}=r;super({label:"ParticleSystem3D",...I,texture:i.texture,extraBits:[...i.bits,...D??[]]});l(this,"shape");l(this,"onUpdate",null);l(this,"_bursts");l(this,"_burstNext");l(this,"_createRandom");l(this,"_gravity",null);l(this,"_drag",null);l(this,"_frameMode");l(this,"_frameRate",0);l(this,"_hasShaderFlipbook");l(this,"_gridSheet");l(this,"_colorStart",0);l(this,"_spawnAttributes");l(this,"_plan");l(this,"_spawnContext");l(this,"_spawnShape");l(this,"_spawnSignature");l(this,"_spawns",new Map);l(this,"_spawnTransform",new O);l(this,"_cursor",0);l(this,"_emitRate",0);l(this,"_playing");l(this,"_accumulator",0);l(this,"_time",0);l(this,"_clock",0);l(this,"_autoUpdate",!1);l(this,"_onTick",t=>{this.update(t)});this.shape=n,this._bursts=[...a??[]],this._gridSheet=i.ownsTexture?i.texture:null,this._burstNext=new Float64Array(this._bursts.length),this._createRandom=S,this.onUpdate=C??null,this._emitRate=o,this._playing=B,this._frameMode=w,this._frameRate=v,this._hasShaderFlipbook=i.grid!==null,this._colorStart=Rf(m);let k=new Float32Array(rD);Ht(k,Ke.life,c,1),Ht(k,Ke.speed,u,0),Ht(k,Ke.size,d,1),Ht(k,Ke.sizeEnd,g,1),Ht(k,Ke.alpha,f,1),Ht(k,Ke.alphaEnd,_,1),Ht(k,Ke.startRotation,h,0),Ht(k,Ke.spin,p,0);let E=nD(this.data.offsets,{sizeEnd:g,alphaEnd:_,spin:p,colorEnd:x,extraBits:D});this._spawnAttributes=E,this._plan={kind:E.map(()=>0),raw:E.map(()=>{}),lo:E.map(()=>{}),hi:E.map(()=>{}),position:0,positionRaw:void 0,positionLo:Pc,positionHi:Pc,packedColor:this._colorStart};let L=this.textures.length;this._spawnShape={floatStride:this.data.floatStride,world:this.space==="world",randomFrames:L>1&&this._frameMode==="random"},this._spawnSignature=If(E,this._spawnShape),this._spawnContext={rng:Math.random,spreads:k,shape:this.shape,pos:iD,dir:oD,origin3:aD,worldTransform:this._spawnTransform,packedFrames:this._packedFrames,frameCount:L,packed:Uint32Array.from(E,G=>G.packed),capacity:this.capacity,f32:this.data.f32,u32:this.data.u32,u16:this.data.u16},this._seek(0),this.gravity=y??null,this.drag=b??null,i.grid&&(this.uniforms.uFlipbookGrid=i.grid,this._frameMode==="animate"&&(this.uniforms.uFrameRate=this._frameRate)),this.autoUpdate=T,P?.addChild(this)}get time(){return this._clock}set time(t){this._clock=t,this.uniforms.uParticleTime=t}get emitRate(){return this._emitRate}set emitRate(t){this._emitRate=t}get playing(){return this._playing}get gravity(){return this._gravity}set gravity(t){t===null?this._gravity=null:typeof t=="number"?this._gravity=(this._gravity??new z).set(0,-t,0):this._gravity=(this._gravity??new z).set(t.x,t.y,t.z);let r=this._gravity;this.uniforms.uGravity=r?[r.x,r.y,r.z]:[0,0,0]}get drag(){return this._drag}set drag(t){this._drag=t,this.uniforms.uDrag=t??0}get frameRate(){return this._frameRate}set frameRate(t){this._frameRate=t,this._hasShaderFlipbook&&this._frameMode==="animate"&&(this.uniforms.uFrameRate=t)}get autoUpdate(){return this._autoUpdate}set autoUpdate(t){t!==this._autoUpdate&&(this._autoUpdate=t,t?Hr.Ticker.shared.add(this._onTick,void 0,Hr.UPDATE_PRIORITY.LOW+1):Hr.Ticker.shared.remove(this._onTick))}play(){this._playing=!0}stop(){this._playing=!1}gotoAndPlay(t){this._seek(t),this.play()}gotoAndStop(t){this._seek(t),this.stop()}spawn(t,r){let i=this._plan,o=r;o!==void 0&&this._checkOverrides(o);let a=this._spawnAttributes,n=this._spawnContext.packed,c=-1;for(let u=0;u<a.length;u++){let d=a[u].key,h=d===""?void 0:o?.[d];h!==void 0&&a[u].source===4&&(n[u]=Rf(h),c=u,h=void 0);let p=Za(h);i.raw[u]=h,i.kind[u]=p,i.lo[u]=p===2?h[0]:void 0,i.hi[u]=p===2?h[1]:void 0}if(i.positionRaw=o?.position,i.position=Za(i.positionRaw),i.position===2){let u=i.positionRaw;i.positionLo=u[0],i.positionHi=u[1]}i.packedColor=o?.color===void 0?this._colorStart:Rf(o.color),this._spawnBatch(Math.min(t,this.capacity)),c>=0&&(n[c]=a[c].packed)}setParticle(t,r){super.setParticle(t,r)}update(t){let r=t?Math.min(t.deltaMS/1e3,sD):.016666666666666666;if(r>0){if(this._clock+=r,this.uniforms.uParticleTime=this._clock,this._playing){this._time+=r,this._emitBursts(),this._accumulator+=this._emitRate*r;let i=this._accumulator|0;i>0&&(this._accumulator-=i,i>this.capacity&&(i=this.capacity),this._resetPlan(),this._spawnBatch(i))}this.onUpdate?.(r,this),this.upload()}}clear(){this._cursor=0,this._accumulator=0,super.clear()}destroy(t){this.destroyed||(this.autoUpdate=!1,this.onUpdate=null,this._createRandom=null,super.destroy(t),this._gridSheet?.destroy(!1))}_seek(t){if(!Number.isFinite(t))throw new RangeError(`[ParticleSystem3D] time must be a finite number of seconds, got ${t}`);this._time=t,this._accumulator=0,this._spawnContext.rng=this._createRandom();for(let r=0;r<this._bursts.length;r++){let{time:i,repeatEvery:o}=this._bursts[r],a=i;t>i&&(a=o!==void 0&&o>0?i+Math.ceil((t-i)/o)*o:1/0),this._burstNext[r]=a}}_emitBursts(){let t=this._bursts;for(let r=0;r<t.length;r++){let i=t[r],o=this._burstNext[r],a=i.repeatEvery!==void 0&&i.repeatEvery>0?i.repeatEvery:0,n=Math.ceil(this.capacity/Math.max(1,i.count)),c=0;for(;this._time>=o;){if(this.spawn(i.count),a===0){o=1/0;break}o+=a,++c>=n&&this._time>=o&&(o+=(Math.floor((this._time-o)/a)+1)*a)}this._burstNext[r]=o}}_resetPlan(){let t=this._plan;t.kind.fill(0),t.raw.fill(void 0),t.lo.fill(void 0),t.hi.fill(void 0),t.position=0,t.positionRaw=void 0,t.packedColor=this._colorStart}_spawnBatch(t){let r=this._plan,i=r.kind.join("")+r.position,o=this._spawns.get(i);o===void 0&&(o=kf(this._spawnSignature,this._spawnAttributes,r.kind,r.position,this._spawnShape),this._spawns.set(i,o));let a=this._spawnContext;a.shape=this.shape,this._spawnShape.world&&this._refreshSpawnTransform();let n=this._cursor,c=this.capacity,u=n+t-1;this._cursor=o(a,r,this._clock,n,t),u<c?this.markDirty(n,u):(this.markDirty(n,c-1),this.markDirty(0,u-c))}_checkOverrides(t){let r=this._spawnAttributes;for(let i in t){let o=t[i];if(i==="color"||o===void 0)continue;let a=i==="position"?3:0;if(a===0){for(let c=0;c<r.length;c++)if(r[c].key===i){a=r[c].components;break}if(a===0)throw new Error(`[ParticleSystem3D] spawn(): nothing takes '${i}'.`);if(i==="colorEnd")continue}let n=Za(o);if(n===1)vr(i,o,a);else if(n===2){let c=o;vr(i,c[0],a),vr(i,c[1],a)}}}_refreshSpawnTransform(){Dr(this,Iw.identity()),this._localTransformDirty&&(this.updateLocalTransform(),this._localTransformDirty=!1),Iw.multiply(this.localTransform,this._spawnTransform)}},l(Ei,"defaultOptions",{...dc.defaultOptions,shape:new Cf,emitRate:10,autoPlay:!0,autoUpdate:!0,life:1,speed:0,size:1,alpha:1,startRotation:0,color:16777215,frameMode:"random",frameRate:12,createRandom:()=>Ih(Math.random().toString(36))}),Ei);function Rf(s){return bi(typeof s=="number"?s:Hr.Color.shared.setValue(s).toNumber(),1)}function nD(s,e){let{sizeEnd:t,alphaEnd:r,spin:i,colorEnd:o,extraBits:a}=e,n=h=>s[h]/4,c=new Set(["aPosition","aUV"]),u=(h,p,f,m,g,_,x,y=0)=>(c.add(p),{key:h,index:n(p),offset:f,components:m,source:g,spread:_,packed:y,store:x}),d=[u("velocity","aVel",0,3,3,0,0),u("life","aLife",0,1,1,Ke.life,0),u("size","aParticleSizeRot",0,1,1,Ke.size,0),u("alpha","aParticleColor",0,1,1,Ke.alpha,1),u("startRotation","aParticleSizeRot",1,1,1,Ke.startRotation,0)];s.aParticleUVFrame!==void 0&&d.push(u("","aParticleUVFrame",0,4,5,0,4)),d.push(u("","aBirth",0,1,2,0,0)),t!==void 0&&d.push(u("sizeEnd","aSizeEnd",0,1,1,Ke.sizeEnd,0)),r!==void 0&&d.push(u("alphaEnd","aAlphaEnd",0,1,1,Ke.alphaEnd,0)),i!==void 0&&d.push(u("spin","aSpin",0,1,1,Ke.spin,0)),o!==void 0&&d.push(u("colorEnd","aColorEnd",0,4,4,0,5,Rf(o)));for(let[h,p]of Object.entries(vs([...a??[]]))){if(c.has(h)||s[h]===void 0)continue;let f=Bf(p);if(f<0)throw new Error(`[ParticleSystem3D] cannot spawn into '${h}': no packer for the format '${p}'.`);d.push(u(h,h,0,Df(p),0,0,f))}return d}zn();var en=A(R(),1);var cD={gpu:`
fn effect(uv: vec2<f32>) -> vec4<f32> {
  let t = inputTexel();
  let c = 0.25 * (sampleColor(uv + vec2<f32>(-t.x, -t.y)) + sampleColor(uv + vec2<f32>(t.x, -t.y))
    + sampleColor(uv + vec2<f32>(-t.x, t.y)) + sampleColor(uv + vec2<f32>(t.x, t.y)));
  let threshold = fx.uBloom.x;
  let knee = fx.uBloom.y;
  let brightness = max(c.r, max(c.g, c.b));
  var soft = clamp(brightness - threshold + knee, 0.0, 2.0 * knee);
  soft = soft * soft / (4.0 * knee + 0.00001);
  let contribution = max(soft, brightness - threshold) / max(brightness, 0.00001);
  return vec4<f32>(c.rgb * contribution, 1.0);
}
`,gl:`
vec4 effect(vec2 uv) {
  vec2 t = inputTexel();
  vec4 c = 0.25 * (sampleColor(uv + vec2(-t.x, -t.y)) + sampleColor(uv + vec2(t.x, -t.y))
    + sampleColor(uv + vec2(-t.x, t.y)) + sampleColor(uv + vec2(t.x, t.y)));
  float threshold = uBloom.x;
  float knee = uBloom.y;
  float brightness = max(c.r, max(c.g, c.b));
  float soft = clamp(brightness - threshold + knee, 0.0, 2.0 * knee);
  soft = soft * soft / (4.0 * knee + 0.00001);
  float contribution = max(soft, brightness - threshold) / max(brightness, 0.00001);
  return vec4(c.rgb * contribution, 1.0);
}
`},lD={gpu:`
fn effect(uv: vec2<f32>) -> vec4<f32> {
  let t = inputTexel();
  let a = sampleColor(uv + vec2<f32>(-2.0, 2.0) * t).rgb;
  let b = sampleColor(uv + vec2<f32>(0.0, 2.0) * t).rgb;
  let c = sampleColor(uv + vec2<f32>(2.0, 2.0) * t).rgb;
  let d = sampleColor(uv + vec2<f32>(-2.0, 0.0) * t).rgb;
  let e = sampleColor(uv).rgb;
  let f = sampleColor(uv + vec2<f32>(2.0, 0.0) * t).rgb;
  let g = sampleColor(uv + vec2<f32>(-2.0, -2.0) * t).rgb;
  let h = sampleColor(uv + vec2<f32>(0.0, -2.0) * t).rgb;
  let i = sampleColor(uv + vec2<f32>(2.0, -2.0) * t).rgb;
  let j = sampleColor(uv + vec2<f32>(-1.0, 1.0) * t).rgb;
  let k = sampleColor(uv + vec2<f32>(1.0, 1.0) * t).rgb;
  let l = sampleColor(uv + vec2<f32>(-1.0, -1.0) * t).rgb;
  let m = sampleColor(uv + vec2<f32>(1.0, -1.0) * t).rgb;
  let color = e * 0.125 + (a + c + g + i) * 0.03125 + (b + d + f + h) * 0.0625 + (j + k + l + m) * 0.125;
  return vec4<f32>(color, 1.0);
}
`,gl:`
vec4 effect(vec2 uv) {
  vec2 t = inputTexel();
  vec3 a = sampleColor(uv + vec2(-2.0, 2.0) * t).rgb;
  vec3 b = sampleColor(uv + vec2(0.0, 2.0) * t).rgb;
  vec3 c = sampleColor(uv + vec2(2.0, 2.0) * t).rgb;
  vec3 d = sampleColor(uv + vec2(-2.0, 0.0) * t).rgb;
  vec3 e = sampleColor(uv).rgb;
  vec3 f = sampleColor(uv + vec2(2.0, 0.0) * t).rgb;
  vec3 g = sampleColor(uv + vec2(-2.0, -2.0) * t).rgb;
  vec3 h = sampleColor(uv + vec2(0.0, -2.0) * t).rgb;
  vec3 i = sampleColor(uv + vec2(2.0, -2.0) * t).rgb;
  vec3 j = sampleColor(uv + vec2(-1.0, 1.0) * t).rgb;
  vec3 k = sampleColor(uv + vec2(1.0, 1.0) * t).rgb;
  vec3 l = sampleColor(uv + vec2(-1.0, -1.0) * t).rgb;
  vec3 m = sampleColor(uv + vec2(1.0, -1.0) * t).rgb;
  vec3 color = e * 0.125 + (a + c + g + i) * 0.03125 + (b + d + f + h) * 0.0625 + (j + k + l + m) * 0.125;
  return vec4(color, 1.0);
}
`},uD={gpu:`
fn effect(uv: vec2<f32>) -> vec4<f32> {
  let o = 0.5 * inputTexel();
  let tent = 0.25 * (sampleColor(uv + vec2<f32>(-o.x, -o.y)) + sampleColor(uv + vec2<f32>(o.x, -o.y))
    + sampleColor(uv + vec2<f32>(-o.x, o.y)) + sampleColor(uv + vec2<f32>(o.x, o.y)));
  let radius = fx.uBloomUp.x;
  return vec4<f32>(tent.rgb * radius, radius);
}
`,gl:`
vec4 effect(vec2 uv) {
  vec2 o = 0.5 * inputTexel();
  vec4 tent = 0.25 * (sampleColor(uv + vec2(-o.x, -o.y)) + sampleColor(uv + vec2(o.x, -o.y))
    + sampleColor(uv + vec2(-o.x, o.y)) + sampleColor(uv + vec2(o.x, o.y)));
  float radius = uBloomUp.x;
  return vec4(tent.rgb * radius, radius);
}
`},dD={gpu:`
fn effect(uv: vec2<f32>) -> vec4<f32> {
  let base = sampleColor(uv);
  return vec4<f32>(base.rgb + sampleColor2(uv).rgb * fx.uBloomCombine.x, base.a);
}
`,gl:`
vec4 effect(vec2 uv) {
  vec4 base = sampleColor(uv);
  return vec4(base.rgb + sampleColor2(uv).rgb * uBloomCombine.x, base.a);
}
`},Li,Rw=(Li=class extends Me{constructor(t={}){let{threshold:r,intensity:i,radius:o,levels:a,resolution:n,...c}={...Li.defaultOptions,...(0,en.definedProps)(t)};super(c);l(this,"levels",0);l(this,"resolution",0);l(this,"_brightUniforms",new en.UniformGroup({uBloom:{value:new Float32Array(4),type:"vec4<f32>"}}));l(this,"_upUniforms",new en.UniformGroup({uBloomUp:{value:new Float32Array(4),type:"vec4<f32>"}}));l(this,"_combineUniforms",new en.UniformGroup({uBloomCombine:{value:new Float32Array(4),type:"vec4<f32>"}}));this.levels=Math.max(1,Math.round(a)),this.resolution=n,this.threshold=r,this.intensity=i,this.radius=o}build(t,r){let i=t.sceneIsLinear?Ao(r.renderer):void 0,o=[];for(let a=0;a<this.levels;a++)o.push(t.createColor({resolution:this.resolution/2**a,format:i,label:`bloomLevel${a}`}));t.addPass(new pe({renderer:r.renderer,label:"bloom:bright",fragment:cD,uniforms:this._brightUniforms,reads:{color:r.input},writes:o[0]}));for(let a=1;a<this.levels;a++)t.addPass(new pe({renderer:r.renderer,label:`bloom:down${a}`,fragment:lD,reads:{color:o[a-1]},writes:o[a]}));for(let a=this.levels-2;a>=0;a--)t.addPass(new pe({renderer:r.renderer,label:`bloom:up${a}`,fragment:uD,uniforms:this._upUniforms,reads:{color:o[a+1]},writes:o[a],blendMode:"normal"}));t.addPass(new pe({renderer:r.renderer,label:"bloom:combine",fragment:dD,uniforms:this._combineUniforms,reads:{color:r.input,color2:o[0]},writes:r.output}))}get threshold(){return this._brightUniforms.uniforms.uBloom[0]}set threshold(t){this.writeLane(this._brightUniforms,"uBloom",0,t),this.writeLane(this._brightUniforms,"uBloom",1,t*.5)}get intensity(){return this._combineUniforms.uniforms.uBloomCombine[0]}set intensity(t){this.writeLane(this._combineUniforms,"uBloomCombine",0,t)}get radius(){return this._upUniforms.uniforms.uBloomUp[0]}set radius(t){this.writeLane(this._upUniforms,"uBloomUp",0,t)}},l(Li,"defaultOptions",{threshold:1,intensity:1,radius:.6,levels:5,resolution:.5}),Li);var Af=A(R(),1);var hD={gpu:`
fn fxaaLuma(color: vec4<f32>) -> f32 {
  return dot(color.rgb, vec3<f32>(0.299, 0.587, 0.114));
}
fn effect(uv: vec2<f32>) -> vec4<f32> {
  let px = inputTexel();
  let halfTexel = px * 0.5;
  let colorNw = sampleColor(uv + vec2<f32>(-halfTexel.x, -halfTexel.y));
  let colorSw = sampleColor(uv + vec2<f32>(-halfTexel.x, halfTexel.y));
  let colorNe = sampleColor(uv + vec2<f32>(halfTexel.x, -halfTexel.y));
  let colorSe = sampleColor(uv + vec2<f32>(halfTexel.x, halfTexel.y));
  let center = sampleColor(uv);
  let lumaNw = fxaaLuma(colorNw);
  let lumaSw = fxaaLuma(colorSw);
  let lumaNe = fxaaLuma(colorNe) + 1.0 / 384.0;
  let lumaSe = fxaaLuma(colorSe);
  let lumaM = fxaaLuma(center);

  let lumaMax = max(max(lumaNe, lumaSe), max(lumaNw, lumaSw));
  let lumaMin = min(min(lumaNe, lumaSe), min(lumaNw, lumaSw));
  let lumaRange = max(lumaMax, lumaM) - min(lumaMin, lumaM);
  let alphaMax = max(max(colorNe.a, colorSe.a), max(colorNw.a, colorSw.a));
  let alphaMin = min(min(colorNe.a, colorSe.a), min(colorNw.a, colorSw.a));
  let alphaRange = max(alphaMax, center.a) - min(alphaMin, center.a);
  if (max(lumaRange, alphaRange) < max(fx.uFxaa.y, lumaMax * fx.uFxaa.x)) {
    return center;
  }

  let byAlpha = alphaRange > lumaRange;
  let dirSwMinusNe = select(lumaSw - lumaNe, colorSw.a - colorNe.a - 1.0 / 384.0, byAlpha);
  let dirSeMinusNw = select(lumaSe - lumaNw, colorSe.a - colorNw.a, byAlpha);
  let dir1 = normalize(vec2<f32>(dirSwMinusNe + dirSeMinusNw, dirSwMinusNe - dirSeMinusNw));
  let colorN1 = sampleColor(uv - dir1 * halfTexel);
  let colorP1 = sampleColor(uv + dir1 * halfTexel);

  let dirAbsMinTimesC = max(min(abs(dir1.x), abs(dir1.y)) * fx.uFxaa.z, 1e-6);
  let dir2 = clamp(dir1 / dirAbsMinTimesC, vec2<f32>(-2.0), vec2<f32>(2.0));
  let colorN2 = sampleColor(uv - dir2 * px * 2.0);
  let colorP2 = sampleColor(uv + dir2 * px * 2.0);

  let colorA = colorN1 + colorP1;
  let colorB = (colorN2 + colorP2) * 0.25 + colorA * 0.25;
  let edgeB = select(fxaaLuma(colorB), colorB.a, byAlpha);
  let edgeMin = select(lumaMin, alphaMin, byAlpha);
  let edgeMax = select(lumaMax, alphaMax, byAlpha);
  return select(colorB, colorA * 0.5, edgeB < edgeMin || edgeB > edgeMax);
}
`,gl:`
float fxaaLuma(vec4 color) {
  return dot(color.rgb, vec3(0.299, 0.587, 0.114));
}
vec4 effect(vec2 uv) {
  vec2 px = inputTexel();
  vec2 halfTexel = px * 0.5;
  vec4 colorNw = sampleColor(uv + vec2(-halfTexel.x, -halfTexel.y));
  vec4 colorSw = sampleColor(uv + vec2(-halfTexel.x, halfTexel.y));
  vec4 colorNe = sampleColor(uv + vec2(halfTexel.x, -halfTexel.y));
  vec4 colorSe = sampleColor(uv + vec2(halfTexel.x, halfTexel.y));
  vec4 center = sampleColor(uv);
  float lumaNw = fxaaLuma(colorNw);
  float lumaSw = fxaaLuma(colorSw);
  float lumaNe = fxaaLuma(colorNe) + 1.0 / 384.0;
  float lumaSe = fxaaLuma(colorSe);
  float lumaM = fxaaLuma(center);

  float lumaMax = max(max(lumaNe, lumaSe), max(lumaNw, lumaSw));
  float lumaMin = min(min(lumaNe, lumaSe), min(lumaNw, lumaSw));
  float lumaRange = max(lumaMax, lumaM) - min(lumaMin, lumaM);
  float alphaMax = max(max(colorNe.a, colorSe.a), max(colorNw.a, colorSw.a));
  float alphaMin = min(min(colorNe.a, colorSe.a), min(colorNw.a, colorSw.a));
  float alphaRange = max(alphaMax, center.a) - min(alphaMin, center.a);
  if (max(lumaRange, alphaRange) < max(uFxaa.y, lumaMax * uFxaa.x)) {
    return center;
  }

  bool byAlpha = alphaRange > lumaRange;
  float dirSwMinusNe = byAlpha ? colorSw.a - colorNe.a - 1.0 / 384.0 : lumaSw - lumaNe;
  float dirSeMinusNw = byAlpha ? colorSe.a - colorNw.a : lumaSe - lumaNw;
  vec2 dir1 = normalize(vec2(dirSwMinusNe + dirSeMinusNw, dirSwMinusNe - dirSeMinusNw));
  vec4 colorN1 = sampleColor(uv - dir1 * halfTexel);
  vec4 colorP1 = sampleColor(uv + dir1 * halfTexel);

  float dirAbsMinTimesC = max(min(abs(dir1.x), abs(dir1.y)) * uFxaa.z, 1e-6);
  vec2 dir2 = clamp(dir1 / dirAbsMinTimesC, -2.0, 2.0);
  vec4 colorN2 = sampleColor(uv - dir2 * px * 2.0);
  vec4 colorP2 = sampleColor(uv + dir2 * px * 2.0);

  vec4 colorA = colorN1 + colorP1;
  vec4 colorB = (colorN2 + colorP2) * 0.25 + colorA * 0.25;
  float edgeB = byAlpha ? colorB.a : fxaaLuma(colorB);
  float edgeMin = byAlpha ? alphaMin : lumaMin;
  float edgeMax = byAlpha ? alphaMax : lumaMax;
  return (edgeB < edgeMin || edgeB > edgeMax) ? colorA * 0.5 : colorB;
}
`},zi,Aw=(zi=class extends Me{constructor(t={}){let{edgeThreshold:r,edgeThresholdMin:i,edgeSharpness:o,...a}={...zi.defaultOptions,...(0,Af.definedProps)(t)};super(a);l(this,"uniforms",new Af.UniformGroup({uFxaa:{value:new Float32Array(4),type:"vec4<f32>"}}));l(this,"fragment",hD);this.edgeThreshold=r,this.edgeThresholdMin=i,this.edgeSharpness=o}get edgeThreshold(){return this.uniforms.uniforms.uFxaa[0]}set edgeThreshold(t){this.writeLane(this.uniforms,"uFxaa",0,t)}get edgeThresholdMin(){return this.uniforms.uniforms.uFxaa[1]}set edgeThresholdMin(t){this.writeLane(this.uniforms,"uFxaa",1,t)}get edgeSharpness(){return this.uniforms.uniforms.uFxaa[2]}set edgeSharpness(t){this.writeLane(this.uniforms,"uFxaa",2,t)}},l(zi,"defaultOptions",{stage:"afterToneMapping",edgeThreshold:.125,edgeThresholdMin:.05,edgeSharpness:8}),zi);var Ff=A(R(),1);var pD={gpu:`
fn effect(uv: vec2<f32>) -> vec4<f32> {
  var velocity = sampleColor2(uv).xy * fx.uBlur.x;
  let pixels = length(velocity / viewTexel());
  if (pixels < 0.5) { return sampleColor(uv); }
  velocity = velocity * min(1.0, fx.uBlur.z / pixels);

  let fc = uv / texel();
  let offset = fract(52.9829189 * fract(dot(fc, vec2<f32>(0.06711056, 0.00583715))));
  let count = i32(fx.uBlur.y);
  var sum = vec4<f32>(0.0);
  for (var i = 0; i < count; i = i + 1) {
    let t = (f32(i) + offset) / fx.uBlur.y - 0.5;
    sum += sampleColor(uv - velocity * t);
  }
  return sum / fx.uBlur.y;
}
`,gl:`
vec4 effect(vec2 uv) {
  vec2 velocity = sampleColor2(uv).xy * uBlur.x;
  float pixels = length(velocity / viewTexel());
  if (pixels < 0.5) { return sampleColor(uv); }
  velocity *= min(1.0, uBlur.z / pixels);

  vec2 fc = uv / texel();
  float offset = fract(52.9829189 * fract(dot(fc, vec2(0.06711056, 0.00583715))));
  vec4 sum = vec4(0.0);
  for (int i = 0; i < int(uBlur.y); i++) {
    float t = (float(i) + offset) / uBlur.y - 0.5;
    sum += sampleColor(uv - velocity * t);
  }
  return sum / uBlur.y;
}
`},Gi,Fw=(Gi=class extends Me{constructor(t={}){let{intensity:r,samples:i,maxLength:o,...a}={...Gi.defaultOptions,...(0,Ff.definedProps)(t)};super(a);l(this,"requiredOutputs",[Ls]);l(this,"uniforms",new Ff.UniformGroup({uBlur:{value:new Float32Array(4),type:"vec4<f32>"}}));this.intensity=r,this.samples=i,this.maxLength=o}build(t,r){t.addPass(new pe({renderer:r.renderer,label:"MotionBlurEffect",fragment:pD,uniforms:this.uniforms,reads:{color:r.input,color2:t.getSceneOutput(Ls)},writes:r.output}))}get intensity(){return this.uniforms.uniforms.uBlur[0]}set intensity(t){this.writeLane(this.uniforms,"uBlur",0,t)}get samples(){return this.uniforms.uniforms.uBlur[1]}set samples(t){this.writeLane(this.uniforms,"uBlur",1,Math.max(1,Math.round(t)))}get maxLength(){return this.uniforms.uniforms.uBlur[2]}set maxLength(t){this.writeLane(this.uniforms,"uBlur",2,t)}},l(Gi,"defaultOptions",{intensity:.5,samples:12,maxLength:48}),Gi);var Mc={name:"normalOutput",outputs:{normal:"vec4<f32>"},gpu:{fragment:{end:`
  outputs.normal = vec4<f32>(normalize((camera.uViewMatrix * vec4<f32>(normal, 0.0)).xyz) * 0.5 + 0.5, 1.0);`}},gl:{fragment:{end:`
  outputs.normal = vec4(normalize((uViewMatrix * vec4(normal, 0.0)).xyz) * 0.5 + 0.5, 1.0);`}}};var tn={name:"normal",format:"rgba8unorm",bits:{opaque:Mc,transmission:Mc}};var Ic=A(R(),1);var fD={gpu:`
  let dt = max(t, depthTexel());
  let pl = viewPos(uv - vec2<f32>(dt.x, 0.0));
  let pr = viewPos(uv + vec2<f32>(dt.x, 0.0));
  let pd = viewPos(uv - vec2<f32>(0.0, dt.y));
  let pu = viewPos(uv + vec2<f32>(0.0, dt.y));
  let ddx = select(pr - P, P - pl, abs(pl.z - P.z) < abs(pr.z - P.z));
  let ddy = select(pu - P, P - pd, abs(pd.z - P.z) < abs(pu.z - P.z));
  var N = normalize(cross(ddx, ddy));`,gl:`
  vec2 dt = max(t, depthTexel());
  vec3 pl = viewPos(uv - vec2(dt.x, 0.0));
  vec3 pr = viewPos(uv + vec2(dt.x, 0.0));
  vec3 pd = viewPos(uv - vec2(0.0, dt.y));
  vec3 pu = viewPos(uv + vec2(0.0, dt.y));
  vec3 ddx = abs(pl.z - P.z) < abs(pr.z - P.z) ? (P - pl) : (pr - P);
  vec3 ddy = abs(pd.z - P.z) < abs(pu.z - P.z) ? (P - pd) : (pu - P);
  vec3 N = normalize(cross(ddx, ddy));`},mD={gpu:`
  var N = normalize(sampleColor(uv).xyz * 2.0 - 1.0);`,gl:`
  vec3 N = normalize(sampleColor(uv).xyz * 2.0 - 1.0);`};function Ew(s){return{gpu:`
fn packDepth(ao: f32, z: f32) -> vec4<f32> {
  let v = clamp(log(z / fxh.uFxClip.x) / log(fxh.uFxClip.y / fxh.uFxClip.x), 0.0, 1.0) * 255.0;
  return vec4<f32>(ao, floor(v) / 255.0, fract(v), 1.0);
}
fn effect(uv: vec2<f32>) -> vec4<f32> {
  let d = sampleDepth(uv);
  if (d >= 1.0) { return vec4<f32>(1.0, 1.0, 0.0, 1.0); }

  let P = viewPos(uv);
  let fade = select(1.0, 1.0 - smoothstep(fx.uRange.z, fx.uRange.w, -P.z), fx.uRange.w > 0.0);
  if (fade <= 0.0) { return packDepth(1.0, -P.z); }
  let t = texel();
${s.gpu}
  if (dot(N, -P) < 0.0) { N = -N; }

  let fc = uv / t;
  let ign = fract(52.9829189 * fract(dot(fc, vec2<f32>(0.06711056, 0.00583715))));
  let rc = cos(ign * 6.2831853);
  let rs = sin(ign * 6.2831853);

  var up = vec3<f32>(0.0, 1.0, 0.0);
  if (abs(N.y) > 0.95) { up = vec3<f32>(1.0, 0.0, 0.0); }
  let tangent = normalize(cross(up, N));
  let bitangent = cross(N, tangent);

  let radius = fx.uParams.x;
  let bias = fx.uParams.y;
  let count = i32(fx.uRange.y);
  var occ = 0.0;
  for (var i = 0; i < count; i = i + 1) {
    let fi = f32(i);
    let ang = fi * 2.3999632;
    let r = sqrt((fi + 0.5) / fx.uRange.y);
    let cx = cos(ang) * r;
    let cy = sin(ang) * r;
    let dir = tangent * (cx * rc - cy * rs) + bitangent * (cx * rs + cy * rc) + N * sqrt(max(1.0 - r * r, 0.0));
    let samplePos = P + dir * (radius * (0.2 + 0.8 * fi / fx.uRange.y));

    let sUv = vec2<f32>(samplePos.x * fxh.uFxClip.z, samplePos.y * fxh.uFxClip.w) / (-samplePos.z) * 0.5 + 0.5;
    let sceneZ = -linearDepth(sampleDepth(sUv));
    let rangeCheck = 1.0 - smoothstep(0.0, fx.uRange.x, abs(P.z - sceneZ));
    occ += select(0.0, rangeCheck, sceneZ >= samplePos.z + bias);
  }
  occ = occ / fx.uRange.y;

  let ao = clamp(1.0 - occ * fx.uParams.z * fade, 0.0, 1.0);
  return packDepth(pow(ao, fx.uParams.w), -P.z);
}
`,gl:`
vec4 packDepth(float ao, float z) {
  float v = clamp(log(z / uFxClip.x) / log(uFxClip.y / uFxClip.x), 0.0, 1.0) * 255.0;
  return vec4(ao, floor(v) / 255.0, fract(v), 1.0);
}
vec4 effect(vec2 uv) {
  float d = sampleDepth(uv);
  if (d >= 1.0) { return vec4(1.0, 1.0, 0.0, 1.0); }

  vec3 P = viewPos(uv);
  float fade = uRange.w > 0.0 ? 1.0 - smoothstep(uRange.z, uRange.w, -P.z) : 1.0;
  if (fade <= 0.0) { return packDepth(1.0, -P.z); }
  vec2 t = texel();
${s.gl}
  if (dot(N, -P) < 0.0) { N = -N; }

  vec2 fc = uv / t;
  float ign = fract(52.9829189 * fract(dot(fc, vec2(0.06711056, 0.00583715))));
  float rc = cos(ign * 6.2831853);
  float rs = sin(ign * 6.2831853);

  vec3 up = abs(N.y) > 0.95 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
  vec3 tangent = normalize(cross(up, N));
  vec3 bitangent = cross(N, tangent);

  float radius = uParams.x;
  float bias = uParams.y;
  float occ = 0.0;
  for (int i = 0; i < int(uRange.y); i++) {
    float fi = float(i);
    float ang = fi * 2.3999632;
    float r = sqrt((fi + 0.5) / uRange.y);
    float cx = cos(ang) * r;
    float cy = sin(ang) * r;
    vec3 dir = tangent * (cx * rc - cy * rs) + bitangent * (cx * rs + cy * rc) + N * sqrt(max(1.0 - r * r, 0.0));
    vec3 samplePos = P + dir * (radius * (0.2 + 0.8 * fi / uRange.y));

    vec2 sUv = vec2(samplePos.x * uFxClip.z, samplePos.y * uFxClip.w) / (-samplePos.z) * 0.5 + 0.5;
    float sceneZ = -linearDepth(sampleDepth(sUv));
    float rangeCheck = 1.0 - smoothstep(0.0, uRange.x, abs(P.z - sceneZ));
    occ += sceneZ >= samplePos.z + bias ? rangeCheck : 0.0;
  }
  occ /= uRange.y;

  float ao = clamp(1.0 - occ * uParams.z * fade, 0.0, 1.0);
  return packDepth(pow(ao, uParams.w), -P.z);
}
`}}var gD=Ew(fD),bD=Ew(mD);function Lw(s){let e=s==="x"?"1.0, 0.0":"0.0, 1.0";return{gpu:`
fn effect(uv: vec2<f32>) -> vec4<f32> {
  let c = sampleColor(uv);
  let zc = c.g + c.b / 255.0;
  let sharpness = 10.0 * log(fxh.uFxClip.y / fxh.uFxClip.x);
  let stride = vec2<f32>(${e}) * texel() * fx.uBlur.x;
  var sum = c.r;
  var weight = 1.0;
  for (var i = -2; i <= 2; i = i + 1) {
    if (i == 0) { continue; }
    let s = sampleColor(uv + stride * f32(i));
    let w = max(1.0 - abs(s.g + s.b / 255.0 - zc) * sharpness, 0.0);
    sum += s.r * w;
    weight += w;
  }
  return vec4<f32>(sum / weight, c.g, c.b, 1.0);
}
`,gl:`
vec4 effect(vec2 uv) {
  vec4 c = sampleColor(uv);
  float zc = c.g + c.b / 255.0;
  float sharpness = 10.0 * log(uFxClip.y / uFxClip.x);
  vec2 stride = vec2(${e}) * texel() * uBlur.x;
  float sum = c.r;
  float weight = 1.0;
  for (int i = -2; i <= 2; i++) {
    if (i == 0) { continue; }
    vec4 s = sampleColor(uv + stride * float(i));
    float w = max(1.0 - abs(s.g + s.b / 255.0 - zc) * sharpness, 0.0);
    sum += s.r * w;
    weight += w;
  }
  return vec4(sum / weight, c.g, c.b, 1.0);
}
`}}var _D=Lw("x"),xD=Lw("y"),yD={gpu:`
fn effect(uv: vec2<f32>) -> vec4<f32> {
  let base = sampleColor(uv);
  return vec4<f32>(base.rgb * sampleColor2(uv).r, base.a);
}
`,gl:`
vec4 effect(vec2 uv) {
  vec4 base = sampleColor(uv);
  return vec4(base.rgb * sampleColor2(uv).r, base.a);
}
`},Oi,zw=(Oi=class extends Me{constructor(t={}){let{radius:r,maxDistance:i,intensity:o,bias:a,power:n,samples:c,blurStep:u,fadeDistance:d,resolution:h,sceneNormals:p,...f}={...Oi.defaultOptions,...(0,Ic.definedProps)(t)};super(f);l(this,"requiredOutputs");l(this,"_computeUniforms",new Ic.UniformGroup({uParams:{value:new Float32Array(4),type:"vec4<f32>"},uRange:{value:new Float32Array(4),type:"vec4<f32>"}}));l(this,"_blurUniforms",new Ic.UniformGroup({uBlur:{value:new Float32Array(4),type:"vec4<f32>"}}));l(this,"_resolution");this._resolution=h,this.requiredOutputs=p?[tn]:void 0,this.radius=r,this.maxDistance=i??r*.65,this.intensity=o,this.bias=a,this.power=n,this.samples=c,this.blurStep=u,this.fadeDistance=d}build(t,r){let i=t.hasSceneOutput(tn),o=t.createColor({resolution:this._resolution,format:"rgba8unorm",label:"ssaoAO"});t.addPass(new pe({renderer:r.renderer,label:"ssao:compute",fragment:i?bD:gD,uniforms:this._computeUniforms,reads:{depth:t.sceneDepth,color:i?t.getSceneOutput(tn):void 0},writes:o}));let a=t.createColor({resolution:this._resolution,format:"rgba8unorm",label:"ssaoBlurX"});t.addPass(new pe({renderer:r.renderer,label:"ssao:blurX",fragment:_D,uniforms:this._blurUniforms,reads:{color:o},writes:a}));let n=t.createColor({resolution:this._resolution,format:"rgba8unorm",label:"ssaoBlur"});t.addPass(new pe({renderer:r.renderer,label:"ssao:blurY",fragment:xD,uniforms:this._blurUniforms,reads:{color:a},writes:n})),t.addPass(new pe({renderer:r.renderer,label:"ssao:merge",fragment:yD,reads:{color:r.input,color2:n},writes:r.output}))}get radius(){return this._computeUniforms.uniforms.uParams[0]}set radius(t){this.writeLane(this._computeUniforms,"uParams",0,t)}get bias(){return this._computeUniforms.uniforms.uParams[1]}set bias(t){this.writeLane(this._computeUniforms,"uParams",1,t)}get intensity(){return this._computeUniforms.uniforms.uParams[2]}set intensity(t){this.writeLane(this._computeUniforms,"uParams",2,t)}get power(){return this._computeUniforms.uniforms.uParams[3]}set power(t){this.writeLane(this._computeUniforms,"uParams",3,t)}get maxDistance(){return this._computeUniforms.uniforms.uRange[0]}set maxDistance(t){this.writeLane(this._computeUniforms,"uRange",0,t)}get samples(){return this._computeUniforms.uniforms.uRange[1]}set samples(t){this.writeLane(this._computeUniforms,"uRange",1,t)}get blurStep(){return this._blurUniforms.uniforms.uBlur[0]}set blurStep(t){this.writeLane(this._blurUniforms,"uBlur",0,t)}get fadeDistance(){let t=this._computeUniforms.uniforms.uRange;return t[3]>0?[t[2],t[3]]:null}set fadeDistance(t){this.writeLane(this._computeUniforms,"uRange",2,t?.[0]??0),this.writeLane(this._computeUniforms,"uRange",3,t?.[1]??0)}},l(Oi,"defaultOptions",{radius:.35,intensity:.9,bias:.025,power:1.5,samples:16,blurStep:1.5,fadeDistance:null,resolution:"inherit",sceneNormals:!1}),Oi);var Ef=A(R(),1);var vD={gpu:`
const TS_TAPS: i32 = 16;
const TS_GOLDEN: f32 = 2.3999632;

fn debugView(uv: vec2<f32>) -> vec4<f32> {
  let base = sampleColor(uv).rgb;
  let lz = linearDepth(sampleDepth(uv));
  let s = lz - fx.uFocus.x;
  let ad = abs(s);
  let blur = smoothstep(fx.uFocus.y, fx.uFocus.z, ad);
  let gray = dot(base, vec3<f32>(0.299, 0.587, 0.114));
  var blurCol = vec3<f32>(0.3, 0.55, 1.0);
  if (s < 0.0) { blurCol = vec3<f32>(1.0, 0.45, 0.2); }
  let zone = mix(vec3<f32>(0.25, 1.0, 0.45), blurCol, blur);
  var col = mix(vec3<f32>(gray) * 0.4, zone, 0.55);
  let th = fx.uFocus.z * 0.02 + 0.02;
  col = mix(col, vec3<f32>(1.0), (1.0 - smoothstep(0.0, th, ad)) * 0.9);
  return vec4<f32>(col, 1.0);
}

fn effect(uv: vec2<f32>) -> vec4<f32> {
  if (fx.uTilt.x > 0.5) { return debugView(uv); }
  let centerLz = linearDepth(sampleDepth(uv));
  let blur = smoothstep(fx.uFocus.y, fx.uFocus.z, abs(centerLz - fx.uFocus.x));
  let radiusPx = blur * fx.uFocus.w;
  if (radiusPx < 0.5) { return sampleColor(uv); }
  let viewStep = viewTexel();
  let lod = max(0.0, log2(radiusPx * viewStep.x / inputTexel().x / sqrt(f32(TS_TAPS))));
  var sum = sampleColorLod(uv, lod);
  var wsum = 1.0;
  for (var i = 0; i < TS_TAPS; i = i + 1) {
    let t = (f32(i) + 0.5) / f32(TS_TAPS);
    let a = f32(i) * TS_GOLDEN;
    let distPx = sqrt(t) * radiusPx;
    let tapUv = uv + vec2<f32>(cos(a), sin(a)) * distPx * viewStep;
    let tapLz = linearDepth(sampleDepth(tapUv));
    let tapRadius = smoothstep(fx.uFocus.y, fx.uFocus.z, abs(tapLz - fx.uFocus.x)) * fx.uFocus.w;
    let w = select(clamp(tapRadius / max(distPx, 0.5), 0.0, 1.0), 1.0, tapLz >= centerLz);
    sum = sum + sampleColorLod(tapUv, lod) * w;
    wsum = wsum + w;
  }
  return sum / wsum;
}
`,gl:`
const int TS_TAPS = 16;
const float TS_GOLDEN = 2.3999632;

vec4 debugView(vec2 uv) {
  vec3 base = sampleColor(uv).rgb;
  float lz = linearDepth(sampleDepth(uv));
  float s = lz - uFocus.x;
  float ad = abs(s);
  float blur = smoothstep(uFocus.y, uFocus.z, ad);
  float gray = dot(base, vec3(0.299, 0.587, 0.114));
  vec3 blurCol = s < 0.0 ? vec3(1.0, 0.45, 0.2) : vec3(0.3, 0.55, 1.0);
  vec3 zone = mix(vec3(0.25, 1.0, 0.45), blurCol, blur);
  vec3 col = mix(vec3(gray) * 0.4, zone, 0.55);
  float th = uFocus.z * 0.02 + 0.02;
  col = mix(col, vec3(1.0), (1.0 - smoothstep(0.0, th, ad)) * 0.9);
  return vec4(col, 1.0);
}

vec4 effect(vec2 uv) {
  if (uTilt.x > 0.5) { return debugView(uv); }
  float centerLz = linearDepth(sampleDepth(uv));
  float blur = smoothstep(uFocus.y, uFocus.z, abs(centerLz - uFocus.x));
  float radiusPx = blur * uFocus.w;
  if (radiusPx < 0.5) { return sampleColor(uv); }
  vec2 viewStep = viewTexel();
  float lod = max(0.0, log2(radiusPx * viewStep.x / inputTexel().x / sqrt(float(TS_TAPS))));
  vec4 sum = sampleColorLod(uv, lod);
  float wsum = 1.0;
  for (int i = 0; i < TS_TAPS; i++) {
    float t = (float(i) + 0.5) / float(TS_TAPS);
    float a = float(i) * TS_GOLDEN;
    float distPx = sqrt(t) * radiusPx;
    vec2 tapUv = uv + vec2(cos(a), sin(a)) * distPx * viewStep;
    float tapLz = linearDepth(sampleDepth(tapUv));
    float tapRadius = smoothstep(uFocus.y, uFocus.z, abs(tapLz - uFocus.x)) * uFocus.w;
    float w = tapLz >= centerLz ? 1.0 : clamp(tapRadius / max(distPx, 0.5), 0.0, 1.0);
    sum += sampleColorLod(tapUv, lod) * w;
    wsum += w;
  }
  return sum / wsum;
}
`},Vi,Gw=(Vi=class extends Me{constructor(t={}){let{focalDepth:r,focalNear:i,focalFar:o,maxBlur:a,debug:n,...c}={...Vi.defaultOptions,...(0,Ef.definedProps)(t)};super(c);l(this,"inputMips",!0);l(this,"_uniforms",new Ef.UniformGroup({uFocus:{value:new Float32Array(4),type:"vec4<f32>"},uTilt:{value:new Float32Array(4),type:"vec4<f32>"}}));this.focalDepth=r,this.focalNear=i,this.focalFar=o,this.maxBlur=a,this.debug=n}build(t,r){t.addPass(new pe({renderer:r.renderer,label:"tiltShift",fragment:vD,uniforms:this._uniforms,reads:{color:r.input,depth:t.sceneDepth},writes:r.output}))}get focalDepth(){return this._uniforms.uniforms.uFocus[0]}set focalDepth(t){this.writeLane(this._uniforms,"uFocus",0,t)}get focalNear(){return this._uniforms.uniforms.uFocus[1]}set focalNear(t){this.writeLane(this._uniforms,"uFocus",1,t)}get focalFar(){return this._uniforms.uniforms.uFocus[2]}set focalFar(t){this.writeLane(this._uniforms,"uFocus",2,t)}get maxBlur(){return this._uniforms.uniforms.uFocus[3]}set maxBlur(t){this.writeLane(this._uniforms,"uFocus",3,t)}get debug(){return this._uniforms.uniforms.uTilt[0]>.5}set debug(t){this.writeLane(this._uniforms,"uTilt",0,t?1:0)}},l(Vi,"defaultOptions",{focalDepth:35,focalNear:3,focalFar:14,maxBlur:12,debug:!1}),Vi);var rn=A(R(),1);var Ni,Ow=(Ni=class extends Me{constructor(t={}){let{tint:r,...i}={...Ni.defaultOptions,...(0,rn.definedProps)(t)};super(i);l(this,"uniforms",new rn.UniformGroup({uTint:{value:new Float32Array([1,1,1,1]),type:"vec4<f32>"}}));l(this,"fragment",{gpu:`
fn effect(uv: vec2<f32>) -> vec4<f32> {
  return sampleColor(uv) * fx.uTint;
}
`,gl:`
vec4 effect(vec2 uv) {
  return sampleColor(uv) * uTint;
}
`});l(this,"_tint",0);this.tint=r}get tint(){return this._tint}set tint(t){let r=rn.Color.shared.setValue(t);this._tint=r.toNumber();let i=this.uniforms.uniforms.uTint;i[0]=r.red,i[1]=r.green,i[2]=r.blue,this.uniforms.update()}},l(Ni,"defaultOptions",{stage:"afterToneMapping",tint:16777215}),Ni);rc();var Nw=A(R(),1),wD={bindGroups:[{name:"global",ubo:!0},"camera"],gpu:`
{{header}}
{{vertexHeader}}

@vertex
fn mainVertex(
  input: VertexInput,
  @builtin(instance_index) ii: u32,
  @builtin(vertex_index) vid: u32
) -> VertexOutput {
  var output: VertexOutput;

  var position: vec4<f32>;
  var normal = input.aNormal;
  var tangent = vec3<f32>(0.0);

  let renderable = uRenderableStorage[uRenderableInstanceStorage[ii].id];
  let batchWorldMatrix = uRenderableStorage[0].transform;
  var modelMatrix = batchWorldMatrix * renderable.transform;

  {{vertexInput}}

  position = vec4<f32>(position.xyz + normalize(normal) * SOLID_EXTRUDE, 1.0);

  let worldPosition = modelMatrix * position;
  output.position = camera.uViewProjectionMatrix * worldPosition;

  {{vertexEnd}}

  return output;
}

@fragment
fn mainFragment(input: FragmentInput) -> @location(0) vec4<f32> {
  return vec4<f32>(SOLID_R, SOLID_G, SOLID_B, 1.0);
}
`,gl:{vertex:`#version 300 es

{{header}}

void main() {
  mat4 modelMatrix;
  vec4 position;
  vec3 normal = aNormal;
  vec3 tangent = vec3(0.0);

  {{input}}

  position.xyz += normalize(normal) * SOLID_EXTRUDE;

  vec4 worldPosition = modelMatrix * position;
  gl_Position = uViewProjectionMatrix * worldPosition;

  {{end}}
}`,fragment:`#version 300 es
out vec4 fragColor;

{{header}}

void main() {
  fragColor = vec4(SOLID_R, SOLID_G, SOLID_B, 1.0);
}`}},Vw={name:"solidMesh",attributes:{aNormal:"float32x3"},overrideDefs:{SOLID_EXTRUDE:{type:"f32",default:0},SOLID_R:{type:"f32",default:0},SOLID_G:{type:"f32",default:0},SOLID_B:{type:"f32",default:0}}};function sn(s={}){let e=Nw.Color.shared.setValue(s.color??0);return{bitsGpu:[Vw],bitsGl:[da,Vw],template:wD,overrides:{SOLID_EXTRUDE:s.extrude??0,SOLID_R:e.red,SOLID_G:e.green,SOLID_B:e.blue}}}var Lf=A(R(),1);var Ui,Uw=(Ui=class extends La{constructor(e={}){let{width:t,color:r,...i}={...Ui.defaultOptions,...(0,Lf.definedProps)(e)},o=new Lf.State;o.depthTest=!0,o.culling=!0,o.clockwiseFrontFace=!0,o.blend=!1,super({...i,name:"outline",descriptor:{shaderDescriptor:sn({color:r,extrude:t}),state:o}})}},l(Ui,"defaultOptions",{width:.03,color:0,stage:"afterOpaque",description:"Draws expanded back faces around opted-in meshes as an ink outline."}),Ui);fe();ye();qo();var SD=new O().set(-1,0,0,0,0,1,0,0,0,0,-1,0,0,0,0,1),$w=new O,jw=new O,qw=new O,Hw=new O,Ww=new z,Kw=new z;function zf(s,e,t,r=new O){return $w.getInverse(s),jw.multiplyMatrices($w,t),qw.multiplyMatrices(SD,jw),r.multiplyMatrices(e,qw)}function Gf(s,e,t=new hr,r=.001){return Ww.setFromMatrixColumn(s,2).normalize(),s.extractPosition(Kw),t.setFromNormalAndCoplanarPoint(Ww,Kw),Hw.getInverse(e),t.applyMatrix4(Hw),t.constant-=r,t}var kc=class extends Ze{constructor(e){super(e);l(this,"_shouldDraw");this._shouldDraw=e.shouldDraw}condition(e){return this._shouldDraw(e)&&super.condition(e)}};qo();var Yw=class extends xr{constructor(e){super(e);l(this,"stage","beforeOpaque");l(this,"camera");l(this,"entry");l(this,"exit");l(this,"texture");l(this,"_clipPlane",new hr);l(this,"_decidedFor",null);l(this,"_drawThisFrame",!1);this.entry=e.entry,this.exit=e.exit,this.texture=e.texture,this.camera=new Ps({renderTexture:e.texture}),this.camera.clippingPlane=this._clipPlane,e.entry.addChild(this.camera)}build(e,t){let{renderer:r}=t,i=this.camera,o=a=>this._shouldDraw(a);e.addPass(new kc({renderer:r,name:"opaque",sort:"key",camera:i,shouldDraw:o})),e.addPass(new kc({renderer:r,name:"transparent",sort:"distance",camera:i,shouldDraw:o}))}_shouldDraw(e){if(this._decidedFor===e)return this._drawThisFrame;this._decidedFor=e;let t=this.entry,r=e.view3d.camera,i=t.worldTransform.elements,o=r.worldTransform.elements,a=i[8]*(o[12]-i[12])+i[9]*(o[13]-i[13])+i[10]*(o[14]-i[14])>0;return this._drawThisFrame=t.worldVisible!==0&&a&&r.frustum.intersectsSphere(t.boundingSphere),this._drawThisFrame&&this._poseCamera(e),this._drawThisFrame}_poseCamera(e){let t=e.view3d.camera,r=this.camera;r.mode=t.mode,r.fov=t.fov,r.zoom=t.zoom,r.near=t.near,r.far=t.far,r.orthographicSize=t.orthographicSize,zf(this.entry.worldTransform,this.exit.worldTransform,t.worldTransform,r.worldTransform),Gf(this.exit.worldTransform,r.worldTransform,this._clipPlane)}destroy(){this.camera.destroy()}};var Of=A(R(),1);var $i,Xw=($i=class extends La{constructor(e={}){let{color:t,...r}={...$i.defaultOptions,...(0,Of.definedProps)(e)},i=new Of.State;i.depthTest=!1,i.culling=!1,i.blend=!1,super({...r,name:"wireframe",descriptor:{shaderDescriptor:sn({color:t}),state:i,topology:"line-list"}})}},l($i,"defaultOptions",{color:65280,stage:"afterTransparent",description:"Draws opted-in geometry as lines for wireframe inspection."}),$i);var Vf=A(R(),1);var CD=new Vf.Rectangle,Jw=class extends xr{constructor(e){super(e);l(this,"stage","afterTransparent");l(this,"requiredOutputs");l(this,"texture");l(this,"output");let{output:t}=e;if(t.format.includes("int"))throw new Error(`ExtractPass: '${t.name}' is ${t.format}, and the copy samples it as floats. Copy an integer output in a pass of your own, with a fragment that loads it.`);this.output=t,this.requiredOutputs=[t],this.texture=Vf.RenderTexture.create({width:1,height:1,format:t.format,label:`extract:${t.name}`,dynamic:!0})}build(e,t){e.addPass(new pe({renderer:t.renderer,label:`extract:${this.output.name}`,fragment:Ea,reads:{color:e.getSceneOutput(this.output)},writes:e.importColor(r=>this._fit(e,r))}))}destroy(){this.texture.destroy(!0)}_fit(e,t){let{width:r,height:i}=e.sceneViewport(t,CD),o=e.resolution,a=this.texture.source;return(a.pixelWidth!==r||a.pixelHeight!==i||a.resolution!==o)&&(a.resize(r/o,i/o,o),this.texture.update()),this.texture}};var Nf=class{constructor(e,t){l(this,"pixi3D",e);l(this,"options",t);l(this,"mirroredMaterials",new Map);l(this,"originalMaterials",new Map)}update(e){let t=!1;for(let r=e.parent;r;r=r.parent)t=t!==this.reversesWinding(r);this.updateNode(e,t)}reversesWinding(e){let{x:t,y:r,z:i}=e.scale;return(+(t<0)+ +(r<0)+ +(i<0))%2===1}updateNode(e,t){let r=t!==this.reversesWinding(e);if(e instanceof this.pixi3D.Mesh3D&&e.material!==this.pixi3D.BaseMaterial3D.EMPTY){let i=this.originalMaterials.get(e.material)??e.material,o=r?this.getMirroredMaterial(i):i;e.material!==o&&(e.material=o)}for(let i of e.children)this.updateNode(i,r)}getMirroredMaterial(e){let t=this.mirroredMaterials.get(e);if(t)return t;let r=this.pixi3D.stateFor3D();r.clockwiseFrontFace=!this.options.shadowFrontFaceClockwise;let i=e.clone({passes:{shadow:{state:r}}});return i.disablePass("shadow"),i.state.clockwiseFrontFace=!e.state.clockwiseFrontFace,this.mirroredMaterials.set(e,i),this.originalMaterials.set(i,e),i}destroy(){for(let e of this.mirroredMaterials.values())e.destroy();this.mirroredMaterials.clear(),this.originalMaterials.clear()}};var Qw=async(s,e,t)=>{let r=await fetch(s,{credentials:e});if(!r.ok)throw new Error(`Unable to load ${t} (HTTP ${r.status}).`);return r.arrayBuffer()},Zw=async(s,e,t,r)=>{let o=e.byteLength>=12&&new DataView(e).getUint32(0,!0)===1179937895?s.glbToGltf(e):null,a=o?o.json:JSON.parse(new TextDecoder().decode(e)),n=await Promise.all((a.buffers??[]).map(async(c,u)=>{let d=c.uri?await r(new URL(c.uri,t).href,u):o?.buffers[u];if(d){if(d.byteLength<c.byteLength)throw new Error(`3D model buffer ${u}: expected at least ${c.byteLength} bytes, received ${d.byteLength}.`);return d}if(c.extensions?.EXT_meshopt_compression?.fallback||c.extensions?.KHR_meshopt_compression?.fallback)return new ArrayBuffer(0);throw new Error(`3D model buffer ${u} has no URI or embedded data.`)}));return await s.normalizeMeshopt(a,n),{json:a,buffers:n}};var TD=(s,e)=>{let t=s.data,r=t.constructor;return new e({data:new r(t),usage:s.descriptor.usage,label:s.descriptor.label,shrinkToFit:s.shrinkToFit})},DD=(s,e,t)=>{let r=new Map,i=c=>{let u=r.get(c);return u||(u=TD(c,e),r.set(c,u)),u},o={};for(let[c,u]of Object.entries(s.attributes))o[c]={...u,buffer:i(u.buffer)};let a=s.indexBuffer?i(s.indexBuffer):void 0,n=s._morphTargets?s._morphTargets.map(c=>({positions:new Float32Array(c.positions),...c.normals?{normals:new Float32Array(c.normals)}:{}})):void 0;return new t({attributes:o,indices:a,indexCount:s.indexCount,topology:s.topology,bounds3D:s.bounds3D.clone(),morphTargets:n,dynamic:!0})},e3=(s,e)=>{if(s===e||s.dynamic)return;let t=s._geometryAtlasAllocation!==null;s.dynamic=!0,t&&s.unload(),s._geometryDataStore&&s._geometryDataIndex>=0&&s._geometryDataStore.set(s)},Ib=(s,e)=>{let t=s?._descriptor?.nodes,r=s?.geometries;if(!t||!r)return s;let i=new Set,o=new Set;for(let n of t)n.geometry!==void 0&&(n.skin!==void 0?i.add(n.geometry):o.add(n.geometry));if(i.size===0)return s;let a=new Map;for(let n of i){let c=r[n];if(!c)continue;if(!o.has(n)){for(let h of c){let p=e?.Geometry3D??h.constructor;e3(h,p?.EMPTY)}continue}let u=c.map(h=>{let p=e?.Geometry3D??h.constructor;if(h===p.EMPTY||h.dynamic)return h;let f=h.indexBuffer??Object.values(h.attributes)[0]?.buffer,m=e?.Buffer??f?.constructor;return m?DD(h,m,p):(e3(h,p.EMPTY),h)}),d=r.length;r.push(u),a.set(n,d)}if(a.size>0)for(let n of t){if(n.skin===void 0||n.geometry===void 0)continue;let c=a.get(n.geometry);c!==void 0&&(n.geometry=c)}return s},t3=async(s,e,t,r,i)=>{let o=t.images?.map(d=>d.uri?{...d,uri:new URL(d.uri,i).href}:d),a=t.textures?.map(d=>({...d})),n=new Map;a?.forEach((d,h)=>{let p=n.get(d.sampler);p?p.push(h):n.set(d.sampler,[h])});let c=[],u=new Map;try{if(a){let h=async m=>{let g=new s.Loader;g.parsers.push(...s.Assets.loader.parsers);let _=m.map(b=>a[b]),x=await e.loadImages({...t,images:o,textures:_},"",r,g);u.set(g,x.urls);let y=c.length;for(let b of _){let w=b.source;if(w===void 0||!x.textures[w])throw new Error("Missing image for glTF texture.");c[y+w]=x.textures[w],b.source=y+w}},f=(await Promise.all(Array.from(n.values(),m=>h(m).catch(g=>({error:g}))))).find(m=>m!==void 0);if(f)throw f.error}let d=await e.parseGltf({...t,images:o,textures:a},r,c);Ib(d,{Buffer:s.Buffer,Geometry3D:e.Geometry3D});for(let h of u.keys())h.reset();return d}catch(d){throw await Promise.all(Array.from(u,([h,p])=>h.unload(p).catch(()=>{}))),d}};var r3=.99,s3={name:"gdjsPlane2DDecodePremul",gpu:{header:`
fn decodePlane2DPremultiplied(premulRgb: vec3<f32>, outAlpha: f32) -> vec3<f32> {
  if (outAlpha > 0.001) {
    let coverRgb = min(premulRgb, vec3<f32>(outAlpha));
    let additiveRgb = max(premulRgb - vec3<f32>(outAlpha), vec3<f32>(0.0));
    return decodeColor(coverRgb / outAlpha) * outAlpha + decodeColor(additiveRgb);
  }
  return decodeColor(premulRgb);
}
`},gl:{header:`
vec3 decodePlane2DPremultiplied(vec3 premulRgb, float outAlpha) {
  if (outAlpha > 0.001) {
    vec3 coverRgb = min(premulRgb, vec3(outAlpha));
    vec3 additiveRgb = max(premulRgb - vec3(outAlpha), vec3(0.0));
    return decodeColor(coverRgb / outAlpha) * outAlpha + decodeColor(additiveRgb);
  }
  return decodeColor(premulRgb);
}
`}},BD={name:"gdjsPlane2DOpaque",requires:[s3],textures:["baseColor"],bindings:{material:{alphaCutoff:"f32"}},gpu:{fragment:{material:`
  let baseTex = sampleBaseColor(input.vUV);
  let outAlpha = clamp(baseTex.a, 0.0, 1.0);
  if (outAlpha < material.alphaCutoff) {
    discard;
  }
  albedo = decodePlane2DPremultiplied(max(baseTex.rgb, vec3<f32>(0.0)), outAlpha);
  alpha = 1.0;
`,end:`
  finalColor = albedo;
`}},gl:{fragment:{material:`
  vec4 baseTex = sampleBaseColor(vUV);
  float outAlpha = clamp(baseTex.a, 0.0, 1.0);
  if (outAlpha < material.alphaCutoff) {
    discard;
  }
  albedo = decodePlane2DPremultiplied(max(baseTex.rgb, vec3(0.0)), outAlpha);
  alpha = 1.0;
`,end:`
  finalColor = albedo;
`}}},PD={bindGroups:[{name:"global",ubo:!0},"camera","batch"],gpu:`
{{header}}
{{textureGetters}}
{{vertexHeader}}

@vertex
fn mainVertex(input: VertexInput,
  @builtin(instance_index) ii: u32,
  @builtin(vertex_index) vid: u32
) -> VertexOutput {
  var output: VertexOutput;

  var position: vec4<f32>;
  var normal = vec3<f32>(0.0, 0.0, 1.0);
  var tangent = vec3<f32>(0.0);
  var uv = vec2<f32>(0.0);

  let inst = uRenderableInstanceStorage[ii];
  let renderable = uRenderableStorage[inst.id];
  let vMaterialIndex = renderable.materialIndex;
  {{vertexStoreAccess}}

  let batchWorldMatrix = uRenderableStorage[0].transform;
  var modelMatrix = batchWorldMatrix * renderable.transform;

  {{vertexInput}}

  {{vertexBeforeTransform}}

  var worldPosition = modelMatrix * position;
  let modelMatrix3 = mat3x3<f32>(modelMatrix[0].xyz, modelMatrix[1].xyz, modelMatrix[2].xyz);

  let normalScale = 1.0 / vec3<f32>(
    dot(modelMatrix3[0], modelMatrix3[0]),
    dot(modelMatrix3[1], modelMatrix3[1]),
    dot(modelMatrix3[2], modelMatrix3[2])
  );
  var worldNormal = modelMatrix3 * (normal * normalScale);
  var clipPosition = camera.uViewProjectionMatrix * worldPosition;

  {{vertexAfterTransform}}

  {{vertexEnd}}

  output.position       = clipPosition;
  output.vPosition      = worldPosition.xyz;
  output.vNormal        = worldNormal;
  output.vUV            = uv;
  output.vMaterialIndex = renderable.materialIndex;

  return output;
}

@fragment
fn mainFragment(input: FragmentInput) -> FragmentOutput {
  {{fragmentDeclareOutputs}}
  var normal = normalize(input.vNormal);
  var albedo: vec3<f32> = vec3<f32>(1.0);
  var finalColor: vec3<f32>;
  var alpha: f32 = 1.0;

  let vMaterialIndex = input.vMaterialIndex;
  {{fragmentStoreAccess}}

  {{fragmentMaterial}}

  finalColor = albedo;

  {{fragmentLighting}}

  finalColor *= inputExposure(global.uExposure, global.uDisplayExposure);

  {{fragmentEnd}}

  outputs.color = vec4<f32>(finalColor, alpha);

  {{fragmentWriteOutputs}}
}
`,gl:{vertex:`#version 300 es

{{header}}
{{textureGetters}}

void main() {
  mat4 modelMatrix;

  vec4 position;
  vec3 normal = vec3(0.0, 0.0, 1.0);
  vec3 tangent = vec3(0.0);
  vec2 uv = vec2(0.0);

  {{input}}

  {{storeAccess}}

  {{beforeTransform}}

  vec4 worldPosition = modelMatrix * position;
  mat3 modelMatrix3 = mat3(modelMatrix);

  vec3 normalScale = 1.0 / vec3(
    dot(modelMatrix3[0], modelMatrix3[0]),
    dot(modelMatrix3[1], modelMatrix3[1]),
    dot(modelMatrix3[2], modelMatrix3[2])
  );
  vec3 worldNormal = modelMatrix3 * (normal * normalScale);
  gl_Position = uViewProjectionMatrix * worldPosition;

  {{afterTransform}}

  {{end}}

  vPosition = worldPosition.xyz;
  vNormal   = worldNormal;
  vUV       = uv;
}`,fragment:`#version 300 es

{{header}}

{{textureGetters}}

void main() {
  {{declareOutputs}}
  vec3 normal = normalize(vNormal);
  vec3 albedo = vec3(1.0);
  vec3 finalColor;
  float alpha = 1.0;

  {{storeAccess}}

  {{material}}

  finalColor = albedo;

  {{lighting}}

  finalColor *= inputExposure(uExposure, uDisplayExposure);

  {{end}}

  outputs.color = vec4(finalColor, alpha);

  {{writeOutputs}}
}`}},MD={name:"gdjsPlane2DBlend",requires:[s3],textures:["baseColor"],bindings:{material:{alphaCutoff:"f32"}},gpu:{fragment:{material:`
  let baseTex = sampleBaseColor(input.vUV);
  let outAlpha = clamp(baseTex.a, 0.0, 1.0);
  let premulRgb = max(baseTex.rgb, vec3<f32>(0.0));
  let maxRgb = max(premulRgb.r, max(premulRgb.g, premulRgb.b));
  if (outAlpha >= material.alphaCutoff || (outAlpha <= 0.0001 && maxRgb <= 0.0001)) {
    discard;
  }
  albedo = decodePlane2DPremultiplied(premulRgb, outAlpha);
  alpha = outAlpha;
`,end:`
  finalColor = albedo;
`}},gl:{fragment:{material:`
  vec4 baseTex = sampleBaseColor(vUV);
  float outAlpha = clamp(baseTex.a, 0.0, 1.0);
  vec3 premulRgb = max(baseTex.rgb, vec3(0.0));
  float maxRgb = max(premulRgb.r, max(premulRgb.g, premulRgb.b));
  if (outAlpha >= material.alphaCutoff || (outAlpha <= 0.0001 && maxRgb <= 0.0001)) {
    discard;
  }
  albedo = decodePlane2DPremultiplied(premulRgb, outAlpha);
  alpha = outAlpha;
`,end:`
  finalColor = albedo;
`}}};function i3(s){return s.colorSpace="display",s.lit=!1,s._skipsToneCurve=!0,s.state.clockwiseFrontFace=!0,s}function o3(s,e={}){let t=[BD,s.uvTransformBit],r=new s.BaseMaterial3D({baseColorTexture:e.baseColorTexture,alphaMode:"mask",alphaCutoff:e.alphaCutoff??.99,fog:!1,doubleSided:!0,descriptor:{bitsGpu:t,bitsGl:t}});return i3(r)}function a3(s,e={}){let t=[MD,s.uvTransformBit],r=new s.BaseMaterial3D({baseColorTexture:e.baseColorTexture,alphaMode:"blend",alphaCutoff:e.alphaCutoff??.99,fog:!1,doubleSided:!0,descriptor:{bitsGpu:t,bitsGl:t,template:PD}});return i3(r)}jg();return f3(ID);})();
if (typeof globalThis !== "undefined") { globalThis.PIXI3D = PIXI3D; }
