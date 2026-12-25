// Continuous closed cross-section: underside → outer wall → rounded lip → inner floor.
// Coordinates use a 3.2-unit height; it is a design study, not a manufacturing model.
export function vaseMeshData(twistDegrees = 38, widthPercent = 100) {
  const profile = [
    [0,.07],[.20,.07],[.38,.07],[.45,.085],[.47,.14],
    [.54,.27],[.69,.50],[.85,.82],[.96,1.12],[.97,1.38],
    [.90,1.64],[.76,1.91],[.60,2.15],[.52,2.35],[.54,2.52],
    [.60,2.70],[.68,2.88],[.72,3.03],[.72,3.08],
    [.709,3.105],[.688,3.115],[.665,3.105],[.655,3.08],
    [.65,3.02],[.61,2.87],[.53,2.69],[.47,2.52],[.45,2.35],
    [.53,2.15],[.69,1.91],[.83,1.64],[.90,1.38],[.89,1.12],
    [.78,.82],[.62,.50],[.47,.31],[.37,.22],[.22,.20],[0,.20]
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
    // Concentrate the turn at the shoulder, rather than distributing it uniformly.
    // A shifting center and a broad rounded facet give the reference its S silhouette.
    const s=Math.max(0,Math.min(1,(h-.28)/.64));
    const turn=(s*s*(3-2*s)-.43)*twistDegrees*Math.PI/180*1.45;
    const cx=.17*Math.sin(h*Math.PI*2)*Math.sin(h*Math.PI);
    const cz=.055*Math.sin(h*Math.PI), depth=.72;
    for(let i=0;i<=segments;i++){
      const u=i/segments,theta=u*Math.PI*2;
      const exponent=1-.17*Math.pow(Math.sin(Math.PI*h),2);
      const c=Math.cos(theta),sn=Math.sin(theta);
      const x=r*Math.sign(c)*Math.pow(Math.abs(c),exponent)*widthPercent/100;
      const z=r*Math.sign(sn)*Math.pow(Math.abs(sn),exponent)*depth;
      // Tilt grows only near the mouth; radial scaling keeps the rim continuous.
      const rimLift=.20*(r/.72)*Math.cos(theta+.2)*Math.pow(h,5);
      positions.push(x*Math.cos(turn)-z*Math.sin(turn)+cx,y-1.55+rimLift,x*Math.sin(turn)+z*Math.cos(turn)+cz);
      uvs.push(u,h);
      if(j<points.length-1 && i<segments){
        const a=j*(segments+1)+i,b=a+segments+1;
        indices.push(a,b,a+1,b,b+1,a+1);
      }
    }
  }
  return {positions,uvs,indices};
}
