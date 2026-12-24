// Resolve the browser's CDN import of three.js to the pinned npm copy.
export function resolve(specifier,context,next){
 return next(specifier.startsWith('https://cdn.jsdelivr.net/npm/three@0.160.0/')?'three':specifier,
  specifier.startsWith('https://')?{...context,parentURL:import.meta.url}:context);
}
