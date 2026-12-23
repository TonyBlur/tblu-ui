// Both renderers use this response for a press, including nested lenses.
export const pressShader = `
vec3 pressGlass(vec3 base, float amount, vec3 tint) {
  float luma = max(dot(base, vec3(.2126, .7152, .0722)), 1e-4);
  float paper = smoothstep(.45, .8, luma);
  vec3 raised = base * mix(pow(luma, 1.0 / (1.0 + amount)) / luma, 1.0, paper);
  return mix(raised, tint, paper * (1.0 - exp(-.14 * amount)));
}
`
