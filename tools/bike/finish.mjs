// Packs the baked groove shading of both tyres into their textures.
import {NodeIO} from '@gltf-transform/core'; import {ALL_EXTENSIONS} from '@gltf-transform/extensions'; import sharp from 'sharp';
const [,,src,ao,out,tread]=process.argv; const io=new NodeIO().registerExtensions(ALL_EXTENSIONS); const d=await io.read(src); for(const [name,file] of [['tyre',tread],['tyre_rear',tread.replace('tread_','treadr_')]]){
  const ty=d.getRoot().listMaterials().find(m=>m.getName()===name); const g=await sharp(file).removeAlpha().raw().toBuffer({resolveWithObject:true}); for(let i=0;i<g.data.length;i+=3){g.data[i+1]=158;g.data[i+2]=0}
  const tx=d.createTexture(name+'_orm').setImage(await sharp(g.data,{raw:{width:g.info.width,height:g.info.height,channels:3}}).png().toBuffer()).setMimeType('image/png'); ty.setOcclusionTexture(tx).setMetallicRoughnessTexture(tx).setRoughnessFactor(1).setMetallicFactor(1);
}
await io.write(out,d); console.log('ao packed');
