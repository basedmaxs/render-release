// vendored three.js addon without published types (vendor/jsm/objects/SkyPreetham.js)
declare module "three/examples/jsm/objects/SkyPreetham.js" {
  import { Mesh, ShaderMaterial } from "three";
  export class Sky extends Mesh {
    constructor();
    material: ShaderMaterial;
  }
}
