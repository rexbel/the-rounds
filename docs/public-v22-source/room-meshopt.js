// Use Three's bundled same-version decoder only on actual mobile room requests.
export async function prepareRoomMeshopt(loader,valid){
 if(!valid()||typeof loader?.setMeshoptDecoder!=='function')return false;
 try{const {MeshoptDecoder}=await import('three/addons/libs/meshopt_decoder.module.js');if(!MeshoptDecoder.supported)return false;await MeshoptDecoder.ready;if(!valid())return false;loader.setMeshoptDecoder(MeshoptDecoder);return true}catch{return false}
}
