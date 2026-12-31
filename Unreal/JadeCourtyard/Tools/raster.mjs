// The courtyard uses embedded non-interlaced RGB8 textures only.
import { crc32, deflateSync, inflateSync } from 'node:zlib'

export function decode(png) {
  if(png.toString('hex',0,8)!=='89504e470d0a1a0a' || png[24]!==8 || png[25]!==2 || png[28]!==0)throw Error('Expected RGB PNG')
  const w=png.readUInt32BE(16), h=png.readUInt32BE(20)
  const blocks=[]
  for(let i=8;i+12<=png.length;){
    const n=png.readUInt32BE(i)
    if(crc32(png.subarray(i+4,i+8+n))!==png.readUInt32BE(i+8+n))throw Error('PNG CRC')
    if(png.toString('ascii',i+4,i+8)==='IDAT')blocks.push(png.subarray(i+8,i+8+n))
    i+=n+12
  }
  const data=inflateSync(Buffer.concat(blocks))
  if(data.length!==h*(w*3+1))throw Error('Bad texture size')
  const pixels=Buffer.alloc(w*h*3)
  let index=0
  for(let y=0;y<h;y++){
    const k=y*(3*w+1),method=data[k]
    if(method>4)throw Error('Invalid PNG filter')
    for(let i=0;i<w*3;i++,index++){
      const a=i>=3?pixels[index-3]:0,b=y?pixels[index-w*3]:0,c=y&&i>=3?pixels[index-w*3-3]:0
      const da=Math.abs(b-c),db=Math.abs(a-c),dc=Math.abs(a+b-2*c)
      const p=da<=db&&da<=dc?a:db<=dc?b:c
      pixels[index]=data[k+1+i]+(method===0?0:method===1?a:method===2?b:method===3?(a+b)>>1:p)
    }
  }
  return {w,h,pixels}
}

export function encode(width,height,pixels){
  const row=width*3+1
  const raster=Buffer.alloc(row*height)
  if(pixels.length!==height*(row-1))throw Error('Incomplete render')
  for(let y=0;y<height;y++)pixels.copy(raster,y*row+1,y*(row-1),(y+1)*(row-1))
  const u32=n=>{const b=Buffer.alloc(4); b.writeUInt32BE(n); return b}
  const chunk=(id,data)=>{
    const body=Buffer.concat([Buffer.from(id),data])
    return Buffer.concat([u32(data.length),body,u32(crc32(body))])
  }
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',Buffer.concat([u32(width),u32(height),Buffer.from([8,2,0,0,0])])),
    chunk('IDAT',deflateSync(raster)),chunk('IEND',Buffer.alloc(0))])
}
