import * as T from "three";

// Pre: a Three.js standard material. Post: adds filtered brick courses and mild color variation at walking scale.
export function detailMaterial(options, ground = false) {
  const material = new T.MeshStandardMaterial(options);
  // Pre: material shader variant. Post: separates wall and pavement shader programs.
  material.customProgramCacheKey = () =>
    ground ? "campus-pavement" : "campus-masonry";
  // Pre: uncompiled standard shader. Post: introduces metre-based surface coordinates before lighting.
  material.onBeforeCompile = (shader) => {
    const common =
      "varying vec3 surfacePoint; varying float localRun; varying float horizontal;\n";
    shader.vertexShader =
      common +
      shader.vertexShader.replace(
        "#include <project_vertex>",
        `
 #include <project_vertex>
 vec4 localPoint=vec4(transformed,1.);
 horizontal=abs(normal.y);
 localRun=position.x;
 #ifdef USE_INSTANCING
 localRun=abs(normal.z)>.5?position.x*length(instanceMatrix[0].xyz):position.z*length(instanceMatrix[2].xyz);
 localPoint=instanceMatrix*localPoint;
 #endif
 surfacePoint=(modelMatrix*localPoint).xyz;
 `,
      );
    // Integer row offsets produce a running bond. Fade out subpixel joints at distance.
    const brick = `
 vec2 grid=course/vec2(0.385,0.17);
 vec2 pixel=fwidth(grid);
 grid.x+=mod(floor(grid.y),2.)*.5;
 vec2 edge=abs(fract(grid)-.5);
 vec2 grout=smoothstep(vec2(.475,.443)-pixel*.45,vec2(.475,.443)+pixel*.45+.0001,edge);
 float joint=max(grout.x,grout.y);
 float visible=1.-smoothstep(.25,1.05,max(pixel.x,pixel.y));
 vec3 surface=diffuseColor.rgb*(.83+.31*grain(floor(grid)));
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(surface,vec3(.47,.34,.24),joint*.51),visible);
 `;
    const pavement =
      `
 vec2 course=mat2(.832,-.555,.555,.832)*surfacePoint.xz;
 if(diffuseColor.r>diffuseColor.g*1.67){
 ` +
      brick +
      `
 }else if(diffuseColor.g>diffuseColor.r){
 float change=grain(floor(course*9.));
 diffuseColor.rgb*=.97+.09*change+.045*sin(course.x*.72)*sin(course.y*.48);
 }
 `;
    const masonry =
      `
 vec3 hue=diffuseColor.rgb;
 if(hue.r>hue.g*1.75 && hue.r<.68 && hue.r>.19 && hue.g>hue.b*1.05){

 // Project the same brick spacing onto level paving instead of stretching a wall course across it.
 vec2 course=horizontal>.95 ? mat2(.832,-.555,.555,.832)*surfacePoint.xz : vec2(localRun,surfacePoint.y);
 ` +
      brick +
      `
 }else if(hue.b>hue.r*1.42&&hue.g>hue.r*1.19&&hue.r<.16){
 // Glazed bays reflect a cooler sky above the horizon.
 diffuseColor.rgb*=vec3(.76,.93,1.09)*(.8+smoothstep(0.,15.,surfacePoint.y)*.62);
 }
 `;
    shader.fragmentShader =
      common +
      `
 // Pre: lattice coordinates. Post: stable pseudo-random grain.
 float grain(vec2 uv){
 vec3 p=fract(vec3(uv.xyx)*.1031);
 p+=dot(p,p.yzx+33.33);
 return fract((p.x+p.y)*p.z);
 }
 ` +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        "#include <color_fragment>\n" + (ground ? pavement : masonry),
      );
  };
  return material;
}
