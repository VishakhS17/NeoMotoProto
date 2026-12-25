// Adds the baked ambient occlusion to the body material (packed in the red channel of the metal/roughness texture).
import {NodeIO} from '@gltf-transform/core'; import {ALL_EXTENSIONS} from '@gltf-transform/extensions'; import sharp from 'sharp';
const [,,src,ao,out]=process.argv; const io=new NodeIO().registerExtensions(ALL_EXTENSIONS); const d=await io.read(src); const m=d.getRoot().listMaterials().find(m=>m.getName()==='bike'); const t=m.getMetallicRoughnessTexture();
const {data,info}=await sharp(Buffer.from(t.getImage())).removeAlpha().raw().toBuffer({resolveWithObject:true}); const a=await sharp(ao).resize(info.width,info.height).greyscale().raw().toBuffer();
for(let i=0;i<a.length;i++) data[i*3]=a[i];
t.setImage(await sharp(data,{raw:{width:info.width,height:info.height,channels:3}}).png().toBuffer()).setMimeType('image/png'); m.setOcclusionTexture(t).setOcclusionStrength(1); await io.write(out,d); console.log('ao packed',info.width);
