// Continuous closed cross-section: underside → outer wall → rounded lip → inner floor.
// Coordinates use a 3.2-unit height; it is a design study, not a manufacturing model.
export function vaseMeshData(twistDegrees = 38, widthPercent = 100) {
  const profile = [
    [0,.07],[.20,.07],[.38,.07],[.45,.085],[.47,.14],
    [.51,.27],[.62,.50],[.78,.82],[.88,1.12],[.90,1.38],
    [.86,1.64],[.76,1.91],[.63,2.15],[.54,2.35],[.53,2.52],
    [.56,2.70],[.60,2.88],[.62,3.03],[.62,3.08],
    [.609,3.105],[.588,3.115],[.565,3.105],[.555,3.08],
    [.55,3.02],[.53,2.87],[.49,2.69],[.46,2.52],[.47,2.35],
    [.56,2.15],[.69,1.91],[.79,1.64],[.83,1.38],[.81,1.12],
    [.71,.82],[.55,.50],[.44,.31],[.37,.22],[.22,.20],[0,.20]
  ];
  const points=[];
  const steps=5, segments=128;
  for(let i=0;i<profile.length-1;i++){
    const a=profile[Math.max(0,i-1)],b=profile[i],c=profile[i+1],d=profile[Math.min(profile.length-1,i+2)];
    for(let s=0;s<steps;s++){
      const t=s/steps;
      const cat=(k)=>.5*((2*b[k])+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(-a[k]+3*b[k]-3*c[k]+d[k])*t*t*t);
      points.push([Math.max(0,cat(0)),cat(1)]);
    }
  }
  points.push(profile.at(-1));
  const positions=[],uvs=[],indices=[];
  for(let j=0;j<points.length;j++){
    const [r,y]=points[j],h=Math.max(0,Math.min(1,(y-.07)/3.05));
    const turn=(h*h*(3-2*h)-.5)*twistDegrees*Math.PI/180;
    const cx=.075*Math.sin(h*Math.PI)*Math.sin(turn*1.5), depth=.64;
    for(let i=0;i<=segments;i++){
      const u=i/segments,theta=u*Math.PI*2;
      const x=r*Math.cos(theta)*widthPercent/100,z=r*Math.sin(theta)*depth;
      // A gently slanted opening and restrained asymmetry, shared by inner/outer walls.
      const rimLift=.075*Math.cos(theta+.2)*Math.pow(h,5);
      positions.push(x*Math.cos(turn)-z*Math.sin(turn)+cx,y-1.55+rimLift,x*Math.sin(turn)+z*Math.cos(turn));
      uvs.push(u,h);
      if(j<points.length-1 && i<segments){
        const a=j*(segments+1)+i,b=a+segments+1;
        indices.push(a,b,a+1,b,b+1,a+1);
      }
    }
  }
  return {positions,uvs,indices};
}
