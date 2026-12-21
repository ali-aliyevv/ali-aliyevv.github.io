varying vec3 vC;
varying float vA;
void main(){
  float d=length(gl_PointCoord-.5);
  float a=1.-smoothstep(0.,.5,d);
  gl_FragColor=vec4(vC,a*a*vA);
}
