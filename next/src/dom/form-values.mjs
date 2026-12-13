export function stepQuantity(value,direction,{min=0,max=Infinity,step=1}={}) {
  step=Number(step)>0?Number(step):1;const start=Number.isFinite(Number(value))?Number(value):min;
  const next=min+Math.round((start-min)/step+direction)*step;
  return Math.round(Math.min(max,Math.max(min,next))*1e9)/1e9;
}
export function passwordIndicators(value,minLength=12) {
  return {longEnough:value.length>=minLength,mixedCase:/[a-z]/.test(value)&&/[A-Z]/.test(value),number:/\d/.test(value),symbol:/[^\p{L}\p{N}\s]/u.test(value)};
}
export function formatPhoneDigits(value) {
  const digits=String(value).replace(/\D/g,'').slice(0,10);
  return {raw:digits,formatted:digits.length<=3?digits:digits.length<=6?`(${digits.slice(0,3)}) ${digits.slice(3)}`:`(${digits.slice(0,3)}) ${digits.slice(3,6)}-${digits.slice(6)}`};
}
