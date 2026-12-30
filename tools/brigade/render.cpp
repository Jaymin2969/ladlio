// Offline orthographic renderer for KesarBell. X right, Y down, Z toward diner.
// Camera-space ray/ellipsoid intersections give limbs and props real depth.
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdlib>
using namespace std;
constexpr int S=2,W=768,H=336;
constexpr float tau=6.2831853f;
struct V {
 float x,y,z;
 V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
 V operator*(float s)const{return {x*s,y*s,z*s};}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 V unit()const{return *this*(1/sqrtf(max(.00001f,dot(*this))));}
};
V mix(V a,V b,float t){return a+(b-a)*t;}
float ease(float a,float b,float x){
 float u=clamp((x-a)/(b-a),0.f,1.f);return u*u*(3-2*u);
}
struct Axes{
 V u={1,0,0},v={0,1,0},w={0,0,1};
 V operator*(V a)const{return u*a.x+v*a.y+w*a.z;}
 Axes operator*(Axes b)const{return {*this*b.u,*this*b.v,*this*b.w};}
};
Axes roll(float a){float c=cosf(a),s=sinf(a);return {{c,s,0},{-s,c,0},{0,0,1}};}
Axes yaw(float a){float c=cosf(a),s=sinf(a);return {{c,0,-s},{0,1,0},{s,0,c}};}
Axes pitch(float a){float c=cosf(a),s=sinf(a);return {{1,0,0},{0,c,s},{0,-s,c}};}
V rgb(int c){return {float(c>>16),float((c>>8)&255),float(c&255)};}
struct Pixel{float z; V color;};
Pixel pix[H*S][W*S];
unsigned char base[H][W][3],image[H][W][3];
const V key=V{-.63,-.73,.54}.unit(),halfway=(key+V{0,0,1}).unit();
void oval(V p,V r,int color,Axes m={},float gloss=0){
 const V c=rgb(color);
 V u=m.u*r.x,v=m.v*r.y,w=m.w*r.z;
 V x={u.x,v.x,w.x},y={u.y,v.y,w.y};
 float dx=sqrtf(x.dot(x)),dy=sqrtf(y.dot(y));
 V U=m.u*(1/r.x),B=m.v*(1/r.y),C=m.w*(1/r.z);
 V a={U.x,B.x,C.x},b={U.y,B.y,C.y},d={U.z,B.z,C.z};
 float inverse=1/d.dot(d);
 int x0=max(0,int((p.x-dx)*S)),x1=min(W*S,int((p.x+dx)*S+1));
 for(int j=max(0,int((p.y-dy)*S));j<min(H*S,int((p.y+dy)*S+1));j++){
  V row=b*((j+.5f)/S-p.y);
  for(int i=x0;i<x1;i++){
   V l=row+a*((i+.5f)/S-p.x);
   float center=-l.dot(d)*inverse;
   float det=center*center+(1-l.dot(l))*inverse;
   if(det<=0)continue;
   auto &q=pix[j][i];
   float t=center+sqrtf(det);
   if(p.z+t<=q.z)continue;
   V n0=l+d*t,n=(U*n0.x+B*n0.y+C*n0.z).unit();
   float lit=.43f+.59f*max(0.f,n.dot(key))-.12f*n.y;
   float edge=powf(max(0.f,.78f*n.x-.49f*n.y-.12f*n.z),3);
   float shine=powf(max(0.f,n.dot(halfway)),gloss>.35?46:19)*(.06f+gloss);
   V light={c.x*(lit+.09f),c.y*lit,c.z*(lit-.04f)};
   if(gloss>.65f)light=light*(.82f+.24f*cosf(n.y*8)+.13f*cosf(n.x*7));
   q={p.z+t,light+V{246,174,92}*edge+V{245,228,202}*shine};
  }
 }
}
void ball(V p,float r,int c,float g=0){oval(p,{r,r,r},c,{},g);}
void bone(V a,V b,float r,int c,float gloss=0){
 V l=b-a,u=l.unit(),v=u.cross(fabs(u.z)<.95f?V{0,0,1}:V{1,0,0}).unit();
 oval((a+b)*.5,{sqrtf(l.dot(l))*.5f+r*.62f,r,r},c,{u,v,u.cross(v)},gloss);
}
constexpr int skin=0xe6955a,blush=0xe5824c,hair=0x33180f,coal=0x221719,
 coat=0xfff4e1,scarf=0xe1410e,gold=0xe9a143,ivory=0xffe8af,steel=0xe8e2d9;
void face(V pos,Axes rot,float t,float serve){
 auto pt=[&](V p){return pos+rot*p;};
 auto shape=[&](V p,V r,int color,float a=0,float g=0){oval(pt(p),r,color,rot*roll(a),g);};
 shape({0,1,0},{47,47,42},skin);
 shape({0,15,4},{48,36,40},skin);
 shape({0,1,-12},{50,45,39},hair);
 shape({0,30,39},{14,6+serve*2,4},0x511809);
 shape({0,28,42},{12,3,2},coat);
 shape({0,34,41},{7,2,2},0xed7e70);
 float blink=1;
 for(float at:{.42f,2.29f,3.85f,5.53f})blink=min(blink,ease(0,.09f,abs(t-at)));
 for(int s:{-1,1}){
  float x=s;
  shape({46*x,8,0},{9,12,8},skin);
  shape({48*x,9,5},{5,7,3},blush);
  shape({43*x,-8,8},{5,19,11},hair,x*.17f);
  shape({28*x,15,25},{16,14,12},skin);
  shape({17*x,-2,38},{10,1+11*blink,3+2*blink},blink>.12?coat:hair);
  if(blink>.15){
   V p={16*x-2+serve*2,1-3*serve,42};
   shape(p,{6,7*blink,3},0x69311b);
   shape(p+V{0,0,2},{4,5*blink,2},0x150e0d);
   ball(pt(p+V{-1,-2,4}),1.45f,0xffffff);
  }
  shape({18*x,-16-serve*4+1.7f*sinf(t*5+x),37},{13,4.6f,4},hair,.16f*x);
  // Curled moustache
  for(int i=0;i<=16;i++){
   float j=i/16.f;
   ball(pt({x*(5+28*j),20+5*sinf(3.8f*j)-4*j,47-15*j*j}),8.8f-7.4f*j*j,hair);
  }
 }
 shape({0,11,46},{15,12,14},blush,0,.1);
 // Pleated toque, broad folded band and gathered top
 shape({0,-34,-1},{49,21,44},coat);
 for(int i=0;i<30;i++){
  float a=i*tau/30;
  shape({45*sinf(a),-41,40*cosf(a)},{5.3f,13,5.3f},0xf5e7d1);
 }
 shape({0,-29,0},{50,8,46},coat);
 for(int i=-2;i<=2;i++)shape({22.f*i,-56.f+2*i*i,0},{21,22,43.f-4*i*i},coat,.14f*i);
 shape({1,-65,-3},{34,18,37},coat);
}
void body(V center,Axes rot,float t){
 auto P=[&](V p){return center+rot*p;};
 for(int s:{-1,1}){
  float x=31*s;
  V foot={596+x,294,0},hip=P({x*.7f,28,0}),knee=mix(hip,foot,.5)+V{-5,0,6};
  bone(hip,knee,17,0x3d3330);bone(knee,foot,15,0x332928);
  oval(foot+V{-6,0,12},{26,11,20},coal,yaw(-.42),.22);
  oval(foot+V{-6,7,12},{27,5,21},0x201511);
 }
 oval(center,{49,62,40},coat,rot);
 oval(P({0,29,0}),{50,24,42},coat,rot);
 oval(P({0,29,17}),{51,25,29},0xffe4be,rot);
 oval(P({0,6,34}),{41,11,11},0xaa2411,rot);
 for(float s:{-1.f,1.f})for(int i=0;i<3;i++)ball(P({15*s,-29.f+i*12,34.f+i*2}),3.2,coal);
 oval(P({0,-47,1}),{36,17,34},scarf,rot);
 for(float s:{-1.f,1.f})bone(P({0,-41,35}),P({s*9,-12,44}),5.6,scarf);
 ball(P({0,-39,37}),9,0xe85a10);
}
void arm(V shoulder,V hand,float side,float open){
 V mid=(hand+shoulder)*.5f;
 float d=sqrtf((hand-shoulder).dot(hand-shoulder));
 V bend=V{side*.58f,.86f,-.4f};
 V along=(hand-shoulder).unit();
 V elbow=mid+(bend-along*along.dot(bend)).unit()*sqrtf(max(72.f,68*68-d*d*.25f));
 bone(shoulder,elbow,19,coat);
 ball(elbow,16,0xf4e5cc);
 V cuff=mix(elbow,hand,.56);
 bone(elbow,cuff,16,coat);
 bone(cuff,hand,12,skin);
 bone(cuff,mix(cuff,elbow,.24),17,coat);

 oval(hand,{16,14-4*open,13},skin);
 for(int i=0;i<4;i++){
  V finger=hand+V{side*(i-1.5f)*5.8f,3,10};
  V tip=mix(finger+V{0,7,1},hand+V{side*(24-i*1.4f),-5.f+i,9-i*6.f},open);
  bone(mix(finger,hand+V{side*6,1,9-i*6.f},open),tip,3.65,skin);
  ball(tip,3.4,skin);
 }
 bone(hand+V{-side*11,-5,7},hand+V{-side*2,-10-4*open,12},5.3,skin);
}
void rod(V a,V b,float r,int c,float g=0){
 float length=sqrtf((b-a).dot(b-a));
 int steps=1+int(length/r*5);
 for(int i=0;i<=steps;i++)ball(mix(a,b,float(i)/steps),r,c,g);
}
// Plate rides on the chef's palm. Model each serving in a local frame.
void tray(V wrist,int dish,float reach){
 float scale=.7f+reach*.35f;
 V center=wrist+V{-10,-14,16};
 auto food=[&](float x,float y,float z,float w,float h,float d,int color,float angle=0,float g=.1){
  oval(center+V{x,y,z}*scale,V{w,h,d}*scale,color,roll(angle),g);
 };
 food(0,1,0,84,15,42,0x94532c);
 food(0,-3,0,86,14,43,gold,0,.46);
 food(0,-6,0,80,13,42,coat);
 if(dish==17)return;
 if(dish==7){
  food(0,-12,0,68,57,43,0xb79b77,0,.78);
  food(0,-12,40,72,10,9,gold);
  food(0,-70,0,9,7,8,gold);
 }else if(dish==5){
  food(31,-36,1,19,19,7,coat);
  food(32,-36,6,12,12,5,0x65351d);
  food(0,-36,4,35,31,32,coat);
  food(0,-54,6,36,13,34,coat);
  food(0,-55,22,31,9,24,0xb85f20);
  food(0,-54,36,27,6,10,0xf5ad5b);
 }else if(dish==4){
  for(int i=0;i<3;i++)food(i*4-5,-16-i*9,i*4,67-i*3,12,30,0xe9a552,i*.04);
  for(int i=0;i<30;i++)food(51*sinf(i*3.6),-39+7*cosf(i*5),37,3,1.7,2,i%3?0x8b4617:0x65832a,i);
 }else if(dish==1){
  for(float y:{-30.f,-17.f}){
   food(0,y,12,78,2,3,0xbc7730,-.07);
   for(int i=-2;i<=2;i++){
    food(i*24,y-3,18,8,13,6,0x688626);
    food(i*24-9,y-i*2,29,13,12,12,0xde6415);
    food(i*24-10,y-5-i*2,40,9,5,3,0xffb134);
    food(i*24-12,y-7-i*2,43,3,2,1,0x5e3110);
   }
  }
 }else{
  food(0,-23,1,62,23,42,0xb66122,0,.6);
  food(0,-33,9,65,18,45,0xffc35d);
  food(0,-34,18,60,15,40,dish==2?0xf5b744:dish==3?0x7c3213:0xce430e);
  if(dish==2){
   for(int i=0;i<118;i++)food(49*sinf(i*9),-45+11*cosf(i*2.3),62,5,1.8,2,i%3?0xffde7e:0xffab26,i);
   food(5,-59,68,31,14,15,0x9a4212,-.32);
   food(39,-71,70,11,5,6,ivory,-.32);
  }else if(dish==3){
   for(int i=0;i<25;i++)food(46*cosf(i*.25),-34+9*sinf(i*.25),62,7,1.6,2,ivory);
   food(0,-39,64,12,6,7,0xffc834,-.21);
  }else{
   for(int i=-1;i<=1;i++){
    food(i*27,-42+i*4,55,15,12,11,dish?0xffb735:0xb5440b);
    food(i*27-2,-47+i*4,66,12,6,4,dish?ivory:0xf38b28,.2*i);
   }
  }
  for(int i=0;i<6;i++)food(9*cosf(i),-57+4*sinf(i),87,8,4,3,0x569321,i);
 }
}

bool layer=false;
void cook(int dish,float t){
 const bool story=layer?dish!=17:dish>=8;
 float time=t*tau/6,beat=sinf(time*3),sway=cosf(time*3);
 float bow=ease(3.2,3.6,t)*ease(4.2,3.6,t);
 float serve=story?0:ease(2.75,4.1,t)*ease(5.95,5.25,t);
 float present=story?0:ease(2.95,4.24,t)*ease(5.96,5.03,t);
 float bend=(1-serve)*(.79f+.19f*beat)+bow*.35f;
 V center={596-23*bend,207+4*beat+6*bow,0};
 Axes torso=roll(-.19*bend)*yaw(-.38*bend);
 body(center,torso,t);
 V neck=center+torso*V{0,-94,0};
 face(neck,torso*yaw(-.13f*bend+.09f*sway)*pitch(-.18f*bend+.09f*beat-.17f*bow)*roll(.08f*sway),t,serve);
 V shoulder=center+torso*V{-38,-30,0},other=center+torso*V{38,-30,0};
 V offer=mix(center+V{94,42,69},center+V{8,26+4*beat,135},present);
 offer.x+=18*sinf(present*tau*.5f);
 offer.y+=13*sinf(present*tau*.5f);
 if(story)offer=center+V{56,8,50};
 arm(other,offer,1,story?0:1);
 if(!story)tray(offer,dish,present);
 V target={322+54*beat,148+18*sway,100};
 V hand={450+24*beat,102+14*sway,64};
 if(layer&&dish==17){
  arm(shoulder,mix(V{452,156+18*beat,85},V{505,185+6*beat,92},serve),-1,1);
  fprintf(stderr,"%.2f %.2f %.4f\n",offer.x-10,offer.y-14,.7f+.35f*present);
  return;
 }
 if(dish>=11){
  // Prep shots use the same plate and lighting as their matching service shot.
  if(dish==16){
   // Grind spices in a small brass mortar on the worktop.
   V base={412,255,94};
   oval(base+V{0,30,0},{40,10,29},gold,{},.65);
   oval(base,{52,37,42},0xbc6927,{},.5);
   oval(base+V{0,-20,12},{57,19,45},gold,{},.7);
   oval(base+V{0,-21,20},{49,13,38},0x492317);
   for(int i=0;i<17;i++)oval(base+V{35*sinf(i*2),-19+5*cosf(i),55},{6,3,3},i%2?0x8d9634:0xb16c32,roll(i));
   V tip=base+V{18*beat,-28-33*powf(.5f+.5f*sway,2),41};
   hand=tip+V{58+10*sway,-98,0};
   rod(tip,hand+V{11,-20,0},10,0xa45621,.3);
   ball(tip,17,gold,.6);
  }else if(dish==12){
   // Turn a skewer. Char flecks and alternating peppers rotate around its axis.
   hand={467+10*sway,141+13*beat,80};
   rod(hand+V{26,0,0},hand+V{-230,0,0},3,0xc8bbb2,.7);
   rod(hand+V{22,0,0},hand+V{-39,0,0},8,hair);
   for(int i=0;i<4;i++){
    V p=hand+V{-69-43.f*i,0,0};
    Axes a=pitch(time*2+.35f*i);
    oval(p,{19,23,21},0xe96516,a,.22);
    oval(p+V{-20,0,0},{6,21,16},i%2?0x688026:0xc63d17,a,.32);
    for(int k=0;k<9;k++){
     float angle=k*tau/9;
     oval(p+a*V{8*sinf(k),21*cosf(angle),19*sinf(angle)},{4,3,3},k%2?0x733218:0xffb745,a);
    }
   }
  }else if(dish==15){
   // Dust the naan with garlic and herbs from a tilted wooden spoon.
   hand={453+21*beat,93+14*sway,92};
   V scoop=hand+V{-119,-17,0};
   rod(hand+V{24,3,0},scoop,6,0x944320);
   oval(scoop,{36,12,20},0xb45d21,roll(-.35f+.25f*beat));
   for(int i=0;i<34;i++){
    float q=fmodf(t*1.5f+i*.381f,1),h=t-q/1.5f;
    V p={334+21*sinf(h*tau/2)-52*q+18*sinf(i),70+14*cosf(h*tau/2)+105*q*q,110};
    oval(p,{4,2,3},i%3?0xffdc8f:0x568a32,roll(q*8+i));
   }
  }else{
   // Draw a ladle through the sauce or lift a spoonful of rice.
   float lift=powf(.5f+.5f*sway,2);
   target={306+46*beat,155-74*lift,96};
   V dir=V{1,-.45f+.3f*lift,-.12f}.unit();
   hand=target+dir*152;
   rod(target,hand+dir*22,5,gold,.55);
   oval(target,{42,17,27},0xad5c23,roll(-.15),.6);
   oval(target+V{0,-7,13},{39,11,23},dish==13?0xffc157:dish==14?0x673018:0xcc4c0b,roll(-.15),.4);
   if(dish==13||dish==14){
    for(int i=0;i<52;i++){
     V p=target+V{31*sinf(i*5),-13-8*cosf(i*3.8),35};
     oval(p,{5,2.3,3},dish==13?(i%3?0xffedb4:0xffa02e):(i%3?0x492013:0x8d4d23),roll(i),.28);
    }
   }
   if(dish!=13&&lift>.09){
    V lip=target+V{-32,1,20};
    rod(lip,lip+V{-3,74*lift,0},3.8f*lift+.5f,dish==14?0x673018:0xcf510e,.35);
   }
  }
  arm(shoulder,hand,-1,0);
  return;
 }
 if(dish==8){ // Cutting board
  float chop=powf(.5+.5*cosf(6*time),2);
  hand={491-12*beat,77+56*chop,62};
  for(int i=0;i<116;i++){
   float q=i/115.f;
   bone(hand+V{-53,-5+31*q,0},hand+V{-172+11*q,-15+40*q+8*chop,0},3,i>107?0xfef7df:0xb4ad9d);
  }
  rod(hand+V{25,0,0},hand+V{-54,0,0},7,hair);
 }else if(dish==2||dish==10){
  hand={429+39*beat,63+26*sway,78};
  for(int i=0;i<26;i++){
   float u=fmodf(t*1.9f+i*.381f,1);
   float h=t-u/1.9f;
   if(dish==2&&(h>2.78||h<0))continue;
   V p={429+39*sinf(h*tau/2)-(117+37*sinf(i*43))*u,71+26*cosf(h*tau/2)+100*u*u,72};
   if(p.y>133||p.y<20)continue;
   oval(p,{6,2.6,4},dish==10?0x558b20:0xaf5310,roll(u*10+i));
  }
 }else if(dish==5){
  hand={458+18*beat,91+11*sway,76};
  V cup=mix(hand,V{487,181-17*present,74},serve)+V{-47,-10,0};
  float pour=ease(0,.55,t)*ease(2.8,2.23,t);
  oval(cup,{49,34,27},0xc77938,roll(-.3f-pour*.64f),.77);
  oval(cup+V{14,-23,25},{26,12,20},gold,roll(.35),.7);
  ball(cup+V{22,-38,0},7,coal);
  V spout=cup+V{-82,-27-14*(1-pour),0};
  rod(cup+V{-22,11,0},spout,10,gold,.59);
  if(pour>0){
   V prev=spout;
   for(int i=1;i<=22;i++){
    float q=i/22.f;
    V p={spout.x-63*q,spout.y+q*q*(94-spout.y),spout.z};
    rod(prev,p,4*pour+.2,0xe99c54);prev=p;
   }
  }
 }else if(dish==7){
  // A lidded dish is intentionally anonymous for an unknown recipe.
  hand={449+16*beat,117+28*sway,79};
  oval(mix(hand,V{487,181-17*present,74},serve)+V{-12,2,-11},{24,21,13},0xefe2c3,roll(time*3));
 }else{
  if(dish==1||dish==4)target={342+52*beat,159+21*sway,90};
  if(dish==9)target={253+75*beat,168+21*sway,98};
  if(dish==3||dish==0){
   target={332+30*beat,67+16*sway,101};
   hand.y=115+10*beat;
  }
  if(dish==6)target.y-=17;
 }
 V serveHand={487,181-17*present,74};
 hand=mix(hand,serveHand,serve);
 if(dish!=2&&dish!=5&&dish!=7&&dish!=8&&dish!=10){
  target=mix(target,V{365,166,130},serve);
  V direction=(target-hand).unit();
  // Fixed utensil length. The wrist and elbow follow its tip.
  float length=dish==9?195:(dish==1||dish==4)?129:139;
  hand=target-direction*length;
  bool brush=dish==1||dish==4,cream=dish==0||dish==3;
  rod(hand-direction*27,target,5.4,brush||dish==9?0xab5829:gold,.29);
  if(brush){
   V ferrule=target-direction*24;
   rod(ferrule,target-direction*9,10,0xf8b85f,.6);
   for(int i=-8;i<=8;i++){
    V delta={i*.94f,i*1.26f,5};
    bone(target-direction*10+delta,target+direction*19+delta*1.35,2.3,i%3?0xe49424:0xb1511a);
   }
  }else if(cream){
   oval(target,{28,19,19},0xbe6624,roll(.48),.7);
   oval(target+V{-9,-7,9},{25,9,15},ivory,roll(-.42));
   float jet=ease(0,.34,t)*ease(2.74,2.34,t);
   if(jet>0){
    V lip=target+V{-30,1,9};
    V prev=lip;
    for(int i=1;i<=12;i++){
     float q=i/12.f;V p=lip+V{-26*q,(158-lip.y)*q*q,2};
     rod(prev,p,jet*4+.4,ivory);prev=p;
    }
   }
  }else{
   oval(target,{36,13,21},dish==9?0x733516:0xb07542,roll(-.23),.42);
   oval(target+V{0,-5,8},{32,9,18},0xb4470a,roll(-.23));
  }
 }

 arm(shoulder,hand,-1,(dish==7||dish==2)?serve:0);
}
void render(int dish,float t){
 for(auto &row:pix)for(auto &q:row)q.z=-999;
 cook(dish,t);
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
  if(x<125&&y>=154){for(int k=0;k<3;k++)image[y][x][k]=base[y][x][k];continue;}
  float a=(x-589)/87.f,b=(y-299)/12.f;
  float shadow=1-.8f*expf(-a*a-b*b);
  auto raw=base[y][x]; V bg=V{float(raw[0]),float(raw[1]),float(raw[2])}*shadow;
  if(x<490&&y<154&&dish!=7&&dish!=8){
   float f=y/154.f;
   float wave=sinf(x*.047f+.7f*sinf(y*.051f+t*tau/3)+2*cosf(y*.026f+t*tau/2));
   float u=(x-236.f)/160.f;
   bg=mix(bg,{255,231,201},.17f*powf(max(0.f,wave),3)*expf(-u*u)*f*(1-f)*4);
  }
  V value={};int hits=0;
  for(int j=y*S;j<(y+1)*S;j++)for(int i=x*S;i<(x+1)*S;i++){
   Pixel p=pix[j][i];
   if(p.z<-990){if(!layer)value=value+bg;continue;}
   hits++;
   float occlusion=0;
   for(int radius:{6,24}){
    for(int k=0;k<8;k++){
     constexpr float dx[]={1,.707,0,-.707,-1,-.707,0,.707},dy[]={0,.707,1,.707,0,-.707,-1,-.707};
     int X=i+int(dx[k]*radius),Y=j+int(dy[k]*radius);
     if(X<0||Y<0||X>=W*S||Y>=H*S)continue;
     float gap=pix[Y][X].z-p.z;
     if(gap>radius*.4f&&gap<95)occlusion+=.037f;
    }
   }
   value=value+p.color*(1-occlusion);
  }
  int channel=0;
  for(float f:{value.x,value.y,value.z})image[y][x][channel++]=clamp(f/(layer?max(1,hits):S*S),0.f,255.f);
  if(layer&&x>=160){fwrite(image[y][x],1,3,stdout);putchar(255*hits/(S*S));}
 }
 if(!layer)fwrite(image,1,sizeof image,stdout);
}
int main(int argc,char **argv){
 if(argc==4){
  layer=true;
  int dish=atoi(argv[1]);
  for(int i=0;i<atoi(argv[2]);i++)render(dish,atof(argv[3])+i/16.f);
  return 0;
 }
 if(argc<3||fread(base,1,sizeof base,stdin)!=sizeof base)return 1;
 int dish=atoi(argv[1]),frame=atoi(argv[2]);
 if(frame>=0)render(dish,frame/20.f);
 else for(int i=0;i<120;i++)render(dish,i/20.f);
}
