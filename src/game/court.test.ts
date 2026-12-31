import { expect, it } from 'vitest'
import { clearGround, sites } from './court'

for (const original of [true,false]) {
  it('has a continuous path to every objective on '+(original?'original':'revised')+' terrain',()=>{
    let x=-.25,z=7.55
    const walk=(endX:number,endZ:number,site?:number)=>{
      const steps=Math.ceil(Math.hypot(endX-x,endZ-z)/.05)
      for(let i=1;i<=steps;i++){
        expect(clearGround(x+(endX-x)*i/steps,z+(endZ-z)*i/steps,original)).toBe(true)
      }
      x=endX; z=endZ
      if(site!==undefined)expect(Math.hypot(x-sites[site].x,z-sites[site].z)).toBeLessThan(2.2)
    }
    walk(-.25,1.3)
    walk(-1.9,1.3,0)
    walk(1.79,1.3,1)
    walk(1.79,-4.5)
    walk(3.45,-4.5,2)
    walk(1.05,-4.5)
    walk(1.05,-10.4,3)
    for(const [a,b] of [[3,-7.6],[1,-12],[4,.6],[-3,1.3],[5,-4]]){
      expect(clearGround(a,b,original)).toBe(false)
    }
  })
}
