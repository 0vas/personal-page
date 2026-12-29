const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
export const settled=7.2;
export function contactPhase(t){
 return {
   morph:smooth((t-3.45)/2.25),
   seal:smooth((t-3.9)/1.23)*(1-smooth((t-5.53)/1.52)),
   face:smooth((t-4.7)/1.13),
   print:smooth((t-5.6)/1.34)
 };
}
