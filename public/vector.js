// Display the same EPSG:3857 polygons if WebGL or the SDK is unavailable.
export function vectorMap({container, colors, onPoint, onDistrict}, districts) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.style.cssText = "height:100%;width:100%;touch-action:none;cursor:grab";
  container.replaceChildren(svg);
  const palette = ["#168693", "#60a46a", "#da9e33", "#a181ba", "#e07956", "#467cc1"];
  const paths = districts.map(({name,rings},i)=>{
    const bounds=[Infinity,Infinity,-Infinity,-Infinity];
    const path = rings.map(ring=>"M"+ring.map(([x,y])=>{
      x=Math.round(x); y=-Math.round(y);
      bounds[0]=Math.min(x,bounds[0]); bounds[1]=Math.min(y,bounds[1]);
      bounds[2]=Math.max(x,bounds[2]); bounds[3]=Math.max(y,bounds[3]);
      return x+","+y;
    }).join(" ")+"Z").join("");
    return {name,path,bounds,color:palette[i]};
  });
  const country = paths[0].bounds.map((_,i)=>(i<2?Math.min:Math.max)(...paths.map(p=>p.bounds[i])));
  const center = b=>[(b[0]+b[2])/2,(b[1]+b[3])/2];
  function project(d){
    const lon=d[2]/300-89.2, lat=18.55-d[3]/315;
    return [6378137*lon*Math.PI/180, -6378137*Math.asinh(Math.tan(lat*Math.PI/180))];
  }
  let cx,cy,width,height,scale,start;
  function render(){
    svg.setAttribute("viewBox",[cx-width/2,cy-height/2,width,height].join(" "));
    scale=Math.max(width/svg.clientWidth,height/svg.clientHeight);
    svg.querySelectorAll("circle").forEach(c=>c.setAttribute("r",scale*Number(c.dataset.radius)));
    svg.querySelectorAll("text").forEach(t=>t.setAttribute("font-size",scale*14));
  }
  function draw(rows,district,focused){
    const b=paths.find(p=>p.name===district)?.bounds||country;
    [cx,cy]=focused?project(focused):center(b);
    width=focused?25000:(b[2]-b[0])*1.25;
    height=focused?25000:(b[3]-b[1])*(svg.clientHeight<500?1.6:1.3);
    document.getElementById("pick").value=district||"";
    svg.innerHTML=paths.map(p=>`<path d="${p.path}" fill-rule="evenodd" stroke="white" stroke-width="1.5" vector-effect="non-scaling-stroke" fill="${p.color}" opacity="${district&&district!==p.name?0.38:1}" data-district="${p.name}" style="cursor:pointer"/>`).join("")+
      paths.map(p=>{
        const [x,y]=center(p.bounds);
        return `<text x="${x}" y="${y}" text-anchor="middle" fill="#123242" stroke="white" stroke-width="3" vector-effect="non-scaling-stroke" paint-order="stroke" font-weight="bold" pointer-events="none">${p.name}</text>`;
      }).join("")+
      rows.map(d=>{
        const [x,y]=project(d);
        return `<circle cx="${x}" cy="${y}" data-radius="${d===focused?9:6}" data-point="${window.data.indexOf(d)}" fill="${colors[d[0]]}" stroke="white" vector-effect="non-scaling-stroke" stroke-width="2" style="cursor:pointer"/>`;
      }).join("");
    render();
  }
  function zoom(delta){
    if ((height<3000&&delta>0)||(height>650000&&delta<0))return;
    width*=1.5**(-delta); height*=1.5**(-delta);render();
  }
  svg.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1:-1)};
  svg.onpointerdown=e=>{start=[e.clientX,e.clientY,cx,cy,e.target.dataset];svg.setPointerCapture(e.pointerId)};
  svg.onpointermove=e=>{if(start){cx=start[2]-(e.clientX-start[0])*scale;cy=start[3]-(e.clientY-start[1])*scale;render()}};
  svg.onpointerup=e=>{
    const s=start;start=null;
    if(!s||Math.hypot(e.clientX-s[0],e.clientY-s[1])>5)return;
    if(s[4].point!==undefined)onPoint(Number(s[4].point));
    else if(s[4].district)onDistrict(s[4].district);
  };
  svg.onpointercancel=()=>start=null;
  return {draw,zoom};
}
