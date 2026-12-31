// Offline CPU lighting proof for the courtyard. See proof.mjs for the GLB reader.
// Direct light, cosine-weighted occlusion, a wet reflection bounce and aerial perspective.
#include <algorithm>
#include <array>
#include <atomic>
#include <cmath>
#include <cstdint>
#include <fstream>
#include <iostream>
#include <string>
#include <thread>
#include <vector>
using std::vector;
using std::max;
using std::min;
using std::abs;
using std::clamp;
using std::sqrt;
using std::exp;
using std::sin;
using std::cos;
using std::pow;
struct V {
    float x=0,y=0,z=0;
    V()=default;
    V(float a,float b,float c):x(a),y(b),z(c){}
    V(float s):V(s,s,s){}
    float operator[](int i) const {return i==0?x:(i==1?y:z);}
    V operator+(V b) const{return {x+b.x,y+b.y,z+b.z};}
    V operator-(V b) const{return {x-b.x,y-b.y,z-b.z};}
    V operator-()const{return {-x,-y,-z};}
    V operator*(V b)const{return {x*b.x,y*b.y,z*b.z};}
    V operator/(float k)const{return *this*(1.f/k);}
    V& operator+=(V b){return *this=*this+b;}
    float dot(V b) const{return x*b.x+y*b.y+z*b.z;}
    V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
    V unit() const{return *this/sqrt(max(1.e-25f,dot(*this)));}
};
V low(V a,V b){return {min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)};}
V high(V a,V b){return {max(a.x,b.x),max(a.y,b.y),max(a.z,b.z)};}
float sat(float x){return clamp(x,0.f,1.f);}
V mix(V a,V b,float v){return a+(b-a)*sat(v);}
thread_local uint32_t seed=1;
float rnd(){
    seed^=seed<<13;seed^=seed>>17;seed^=seed<<5;
    return (seed>>8)*(1.f/16777216);
}
V ball(){return {rnd()-.5f,rnd()-.5f,rnd()-.5f};}
float hash(int i,int j){
    uint32_t x=(uint32_t)i*0x236cd5u+(uint32_t)j*0xdaa31bu;
    x^=x>>16;x*=0x877e8391u;x^=x>>13;x*=0xa2913671u;
    return (x>>8)*(1.f/16777216);
}
float noise(float u,float v){
    int a=std::floor(u),b=std::floor(v);
    float x=u-a,y=v-b;
    x*=x*(3-2*x);y*=y*(3-2*y);
    return ((1-x)*hash(a,b)+x*hash(a+1,b))*(1-y)+((1-x)*hash(a,b+1)+x*hash(a+1,b+1))*y;
}
float fbm(float u,float v){
    return noise(u,v)*.47f+noise(u*2.1f,v*2.1f)*.25f+noise(u*4.3f,v*4.3f)*.145f+
        noise(u*8.9f,v*8.9f)*.08f+noise(u*18.1f,v*18.1f)*.055f;
}
struct Ray{
    V o,d,inv;
    Ray(V o,V d):o(o),d(d),inv(1.f/(d.x+1e-30f),1.f/(d.y+1e-30f),1.f/(d.z+1e-30f)){}
};
struct ST{float u,v;};
struct Tri{ V a,e,f,normal,center; ST st[3]; int mat; };
struct Box{
    V a=V(1.e9f),b=V(-1.e9f);
    void add(V p){a=low(a,p);b=high(b,p);}
    bool touches(const Ray&r,float far) const{
        V u=(a-r.o)*r.inv,v=(b-r.o)*r.inv,m=low(u,v),n=high(u,v);
        return max(max(m.x,m.y),max(m.z,.0001f))<=min(min(n.x,n.y),min(n.z,far));
    }
};
struct Node{ Box box; int begin,end,l=-1,r=-1,axis=0; };
vector<Node> tree;
vector<Tri> tris;
int build(int a,int b){
    int id=tree.size();
    tree.push_back({{},a,b});
    Box bounds;
    for(int i=a;i<b;i++){
        auto&t=tris[i];auto&box=tree[id].box;
        box.add(t.a);box.add(t.a+t.e);box.add(t.a+t.f);bounds.add(t.center);
    }
    if(b-a>6){
        V s=bounds.b-bounds.a;
        int d=s.x>s.y?0:1;
        if(s.z>s[d])d=2;
        int mid=(a+b)/2;
        std::nth_element(tris.begin()+a,tris.begin()+mid,tris.begin()+b,[=](const Tri&x,const Tri&y){return x.center[d]<y.center[d];});
        tree[id].axis=d;
        tree[id].l=build(a,mid);tree[id].r=build(mid,b);
    }
    return id;
}
struct Hit{float t=1.e5f,u=0,v=0;int index=-1;};
bool hit(const Ray&r,Hit&h,bool any=false){
    int todo[64]={0},size=1;
    while(size){
        const auto&node=tree[todo[--size]];
        if(!node.box.touches(r,h.t))continue;
        if(node.l>=0){
            const bool rev=r.d[node.axis]<0;
            todo[size++]=rev?node.l:node.r;
            todo[size++]=rev?node.r:node.l;
            continue;
        }
        for(int i=node.begin;i<node.end;i++){
            const auto&t=tris[i];V v=r.d.cross(t.f);
            float det=t.e.dot(v);
            if(abs(det)<1.e-10f)continue;
            V p=r.o-t.a;
            float u=p.dot(v)/det;
            if(u<0||u>1)continue;
            V q=p.cross(t.e);
            float b=r.d.dot(q)/det;
            if(b<0||u+b>1)continue;
            float dist=t.f.dot(q)/det;
            if(dist>.00025f && dist<h.t){
                if(any)return true;
                h={dist,u,b,i};
            }
        }
    }
    return h.index>=0;
}
struct Texture{
    int w,h;
    vector<uint8_t> raw;
    V sample(float s,float t) const{
        float u=(s-std::floor(s))*w,v=(t-std::floor(t))*h;
        int x=min(int(u),w-1),y=min(int(v),h-1);
        auto at=[&](int i,int j){const auto p=&raw[3*((j==h?0:j)*w+(i==w?0:i))];return V(p[0],p[1],p[2])/255.f;};
        return mix(mix(at(x,y),at(x+1,y),u-x),mix(at(x,y+1),at(x+1,y+1),u-x),v-y);
    }
};
struct Material{
    std::string name;
    V base,emit;
    float rough,metal;
    int color,normal;
    float scale;
    int gloss;
    bool flag,leaf,water,peak,wood;
};
vector<Texture> textures;
vector<Material> mats;
struct Light{V p;float power;};
vector<Light> bulbs;
V eye,target,key,keyColor,fill,mist;
float fov;
bool before;
void ingest(std::istream&in){
    auto read=[&](void*p,size_t bytes){in.read(static_cast<char*>(p),bytes);if(!in)throw std::runtime_error("Scene data incomplete");};
    auto num=[&](){float v;read(&v,4);return v;};
    auto vec=[&](){V v;read(&v,12);return v;};
    eye=vec();target=vec();fov=num();key=vec().unit();keyColor=vec();fill=vec();mist=vec();
    for(int n=num();n-->0;)bulbs.push_back({vec(),num()});
    for(int n=num();n-->0;){
        int w=num(),h=num();Texture t{w,h,vector<uint8_t>(w*h*3)};
        read(t.raw.data(),t.raw.size());textures.push_back(std::move(t));
    }
    for(int n=num();n-->0;){
        char id[32];read(id,32);std::string s=id;
        mats.push_back({s,vec(),vec(),num(),num(),int(num()),int(num()),num(),int(num()),
            s=="Silver"||s=="Rain"||s=="Pool",s=="Spring"||s=="Leaf"||s=="Pine"||s=="Jade"||s=="Moss",
            s=="Canal",s=="Ridge"||s=="Mist"||s=="Distant",s=="Bark"||s=="Teak"||s=="Beam"||s=="OldWood"});
    }
    for(int parts=num();parts-->0;){
        int mat=num(),n=num(),f=num();
        vector<V> p(n);vector<ST> uv(n);vector<uint32_t> index(f*3);
        read(p.data(),12*n);read(uv.data(),8*n);read(index.data(),12*f);
        for(int i=0;i<f*3;i+=3){
            int a=index[i],b=index[i+1],c=index[i+2];
            V e=p[b]-p[a],q=p[c]-p[a];
            tris.push_back({p[a],e,q,e.cross(q).unit(),(p[a]+p[b]+p[c])/3,{uv[a],uv[b],uv[c]},mat});
        }
    }
    build(0,tris.size());
}

V sky(V d){
    float n=fbm(d.x*5+11,d.y*14);
    return before?mix(V(.75,.81,.93),V(.27,.53,.84),d.y*1.9):
        mix(V(.26,.41,.68),V(.018,.05,.101),d.y*1.86)*(.35f+n*.71f);
}
V radiance(const Ray&r,int depth){
    Hit h;
    if(!hit(r,h))return sky(r.d);
    const auto&t=tris[h.index];const auto&m=mats[t.mat];
    V p=r.o+r.d*h.t,n=t.normal;
    if(n.dot(r.d)>0)n=-n;
    const V offset=p+n*.001f;
    const float s=t.st[0].u*(1-h.u-h.v)+t.st[1].u*h.u+t.st[2].u*h.v;
    const float v=t.st[0].v*(1-h.u-h.v)+t.st[1].v*h.u+t.st[2].v*h.v;
    V base=m.base;
    if(m.color>=0){V albedo=textures[m.color].sample(s,v);base=base*albedo*albedo;}
    float gloss=m.gloss<0?1.f:textures[m.gloss].sample(s,v).y;
    float rough=m.rough*gloss;
    if(m.normal>=0 && abs(n.y)>.9f){
        V normal=textures[m.normal].sample(s,v)*2-1;
        n=(n+V(normal.x,0,normal.y)*m.scale*(m.flag?gloss:1.f)).unit();
    }
    if(m.wood)base=base*(.62f+.76f*fbm(s*68,v*3));
    const float dist=h.t;
    V light=before?V(.61,.68,.74):fill*.392f;
    const V sun=before?V(.63,.68,.23).unit():key;
    const V daylight=before?V(1.28,1.08,.88):keyColor*.74f;
    if(!depth && dist<28 && !m.peak){
        V dir=(ball()*2.f).unit()+n;
        Hit occ{1.6f};
        if(hit({offset,dir.unit()},occ))light=light*(.26f+.62f*occ.t/1.6f);
        else light=light*(.89f+.44f*max(0.f,n.y));
    }
    const V incoming=(sun+ball()*.087f).unit();
    float diffuse=max(0.f,n.dot(incoming));
    Hit blocker;
    if(diffuse>0 && !hit({offset,incoming},blocker,true))light+=daylight*diffuse;
    V spec=0;
    const V reflected=r.d-n*(2*n.dot(r.d));
    if(p.z>-10){
        for(auto&lamp:bulbs){
            V l=lamp.p-p;
            float d2=l.dot(l);
            if(d2>55)continue;
            V ldir=l/sqrt(max(d2,.0001f));
            float attenuation=lamp.power*pow(1.f-d2/55.f,2);
            float ndl=max(0.f,n.dot(ldir));
            float shadow=1;
            if(!depth && ndl>.02 && d2>.36){
                Hit sh{sqrt(d2)-.293f};
                if(hit({offset,(l+ball()*.158f).unit()},sh,true))shadow=.14f;
            }
            V orange=V(1,.46,.141)*attenuation*shadow;
            light+=orange*((before?8.6f:3.46f)*(ndl+.053f)/(d2+.26f));
            const float sharp=2.f/(rough*rough+.011f);
            spec+=orange*((m.metal*.31f+.029f)*sharp*pow(max(0.f,ldir.dot(reflected)),sharp)/(d2+.5f));
        }
        // Warm diffuse spill from the recessed paper panes.
        if(p.x>-4.8f && p.x<0 && abs(p.z)<6.45)light+=V(1,.53,.218)*((before?1.30f:.27f)/(.91f+(p.x+4.72f)*(p.x+4.72f)));
    }
    if(!before && p.x>2.3f && p.z<.55f && p.z>-1.91f && p.y<3.6f){
        const float edge=max(.08f,n.dot(V(.88,.35,-.31)));
        light+=V(1,.73,.32)*(.21f+edge*1.79f)*(.83f+.44f*noise(p.x*11,p.z*4));
    }
    if(m.leaf && !before && p.z>-14){
        float back=max(0.f,(-r.d).dot(-sun));
        light+=V(.71,.64,.24)*(.104f+back*back*1.16f)*(.18f+1.f*noise(p.x*3,p.z*4));
    }
    if(!before && p.x>1.35f && p.z>-2.4f && p.z<1.7f){
        V edge=V(3.12f,3.72f,-1.79f)-p;
        light+=V(1,.59,.19)*(max(.08f,n.dot(edge.unit()))*3.06f/(.44f+edge.dot(edge)));
    }
    if(m.flag && n.y>.9f){
        float small=fbm(s*8,v*8);
        base=base*(.53f+small*.74f);
    }
    V c=base*light+spec;
    if(m.emit.x>0){
        float power=before?.74f:(m.name=="Honey"?1.96f:m.name=="Fire"?1.96f:m.name=="Rice"?.96f:.83f);
        if(p.z<-15)power*=p.y>14?2.81f:.84f;
        if(!before && p.z<-15)power*=.92f;
        c+=m.emit*(before?V(1):V(1,.58f,.49f))*power*(.84f+.28f*noise(p.z*7+p.x*5,p.y*8));
    }
    if(!depth && (m.flag||m.water||m.name=="Glaze"||m.name=="Celadon") && n.y>0){
        const float spread=m.water?.022f:rough*rough*1.39f;
        V dir=(reflected+ball()*spread).unit();
        if(dir.y>0){
            V bounce=radiance({offset,dir},1);
            float fresnel=.067f+.77f*pow(1-sat(-n.dot(r.d)),5);
            float wet=m.water?.84f:1.27f-gloss*.66f;
            c=mix(c,bounce*(m.flag?1.61f:1.f),wet*fresnel);
        }
    }
    if(!before && (m.name=="Tile" || m.name=="Glaze" || m.name=="Ink") && p.y>2.64f){
        c+=sky(reflected)*(.112f*sat(reflected.y*3)*(1-sat(n.dot(-r.d))));
    }
    if(!before && (m.peak || (m.name=="Pine" && p.z<-54))){
        float cloud=fbm(p.x*.23+p.z*.017,p.y*.59+.61*noise(p.x*.29,p.y*.093));
        float ridge=fbm(p.x*1.56f,p.y*1.6f);
        c=c*(.34f+ridge*.87f);
        c=mix(c,mist*.45f,(cloud-.44f)*1.85f);
    }
    float opacity=1-exp(-max(0.f,dist-3)*(before?.005f:.009f));
    if(!before && dist>12){
        float haze=fbm(p.x*.09,p.y*.67+p.z*.009);
        opacity+=.22f*sat((dist-12)*.075f)*sat((haze-.24f)*2)*exp(-max(0.f,p.y)*.19f);
    }
    c=mix(c,before?V(.62,.73,.87):mist*(.35f+.068f*sat(r.d.y*3)),opacity);
    if(!depth && !before){
        // Short shutter trails in successive depth slices, occluded by the first hit.
        for(float z:{1.93f,4.78f,8.5f,11.2f,17.f}){
            if(dist < z)break;
            V drop=r.o+r.d*z;
            if(drop.x<-3.81f || (drop.x>4.77f && drop.z< -2.2f))continue;
            float x=(drop.x+.052f*drop.y)*6, y=drop.y*2.62f;
            int i=std::floor(x),j=std::floor(y);
            float u=abs(x-i-hash(i,j)),v=abs(y-j-hash(j,i));
            if(u<.015f && v<.155f){
                float a=sat(1-u/.015f)*sat(1-v/.155f)*.53f;
                c+=mix(V(.152,.219,.31),V(.53,.29,.087),sat((-drop.x-1.35f)*.4f))*a;
            }
        }
    }
    return c;
}
vector<V> soften(vector<V> src,int w,int h,int radius){
    vector<V> dst(w*h);
    for(int pass=0;pass<4;pass++){
        int length=(pass%2)?h:w,lines=(pass%2)?w:h;
        for(int i=0;i<lines;i++){
            auto at=[&](int j){return pass%2?clamp(j,0,h-1)*w+i:i*w+clamp(j,0,w-1);};
            V acc;
            for(int j=-radius;j<=radius;j++)acc+=src[at(j)];
            for(int j=0;j<length;j++){
                dst[at(j)]=acc/(2*radius+1);
                acc+=src[at(j+radius+1)]-src[at(j-radius)];
            }
        }
        dst.swap(src);
    }
    return src;
}
int main(int argc,char**argv){
    if(argc!=7)return 1;
    std::ifstream file(argv[1],std::ios::binary);
    ingest(file);
    int w=std::stoi(argv[3]),h=std::stoi(argv[4]),samples=std::stoi(argv[5]);
    before=std::string(argv[6])=="before";
    V forward=(target-eye).unit(),right=forward.cross({0,1,0}).unit(),up=right.cross(forward);
    float half=std::tan(fov*.008726646f);
    vector<V> pixels(w*h),bright(w*h);
    std::atomic<int> scan{0};
    auto worker=[&](){
        for(int y;(y=scan++)<h;)for(int x=0;x<w;x++){
            int k=y*w+x;seed=0x1576a051u+uint32_t(k)*2366453u;
            V acc;
            for(int n=0;n<samples;n++){
                float dx=(2*(x+rnd())-w)*half/w,dy=(h-2*(y+rnd()))*half/w;
                acc+=radiance({eye,(forward+right*dx+up*dy).unit()},0);
            }
            pixels[k]=acc/samples;
            bright[k]=high(pixels[k]-V(.78f,.39f,.21f),V(0));
        }
    };
    std::vector<std::thread> tasks;
    for(int i=0;i<6;i++)tasks.emplace_back(worker);
    for(auto &t:tasks)t.join();
    auto bloom=soften(bright,w,h,max(2,w/132)),halo=soften(bright,w,h,w/38);
    std::ofstream out(argv[2],std::ios::binary);
    for(int y=0;y<h;y++)for(int x=0;x<w;x++){
        int k=y*w+x;
        V c=pixels[k]+bloom[k]*.161f+halo[k]*.089f;
        float dx=x/float(w)-.5f,dy=y/float(h)-.5f;
        c=c*((before?.82f:1.21f)*(1-.57f*(dx*dx+dy*dy)));
        for(int channel=0;channel<3;channel++){
            float a=max(c[channel],0.f);
            float film=(a*(2.51f*a+.03f))/(a*(2.43f*a+.59f)+.14f);
            out.put(char(std::lround(255*pow(sat(film+.0016f),.455f))));
        }
    }
    return out?0:1;
}
