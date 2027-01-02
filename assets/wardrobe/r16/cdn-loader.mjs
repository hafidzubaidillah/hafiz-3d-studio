// Resolve the browser's CDN import of three.js to the pinned npm copy.
export function resolve(specifier,context,next){
 if(specifier.endsWith('GLTFLoader.js'))return next('three/examples/jsm/loaders/GLTFLoader.js',{...context,parentURL:import.meta.url});return next(specifier.startsWith('https://cdn.jsdelivr.net/npm/three@0.160.0/')?'three':specifier,
  specifier.startsWith('https://')?{...context,parentURL:import.meta.url}:context);
}
