export function festival(){
 let stage=0
 return {
   get stage(){return stage},
   get task(){return ['Ask the tea keeper for a wish','Bring the wish to the lantern keeper','Release the lanterns at the moon gate','The river carries your wish'][stage]},
   atGate(p){return stage===2&&Math.hypot(p.x,p.z+6.3)<1.75},
   release(p){if(this.atGate(p))stage=3},
   speak(i){
     if(stage===0&&i===1){stage++;return 'Tea keeper · My son is on the far bank. Take this wish to the lantern keeper so he’ll see our lights.'}
     if(stage===1&&i===0){stage++;return 'Lantern keeper · I’ve tucked the wish inside the first lantern. Release them by the round gate at the far end of the court.'}
     if(stage===3)return 'The keeper · Look across the river. They’ve answered.'
   }
 }
}
