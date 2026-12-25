import {NodeIO} from '@gltf-transform/core'; import {simplify,weld} from '@gltf-transform/functions'; import {MeshoptSimplifier} from 'meshoptimizer';
const [,,a,b,target]=process.argv; const io=new NodeIO(); const d=await io.read(a); await MeshoptSimplifier.ready; await d.transform(weld());
const n=()=>d.getRoot().listMeshes()[0].listPrimitives()[0].getIndices().getCount()/3; const n0=n(); await d.transform(simplify({simplifier:MeshoptSimplifier,ratio:+target/n0,error:.002,lockBorder:a.includes('paint')})); console.log(a,n0,'->',n()); await io.write(b,d);
