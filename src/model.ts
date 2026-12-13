export type Load = 'basal' | 'moderada' | 'elevada'
export type Reserve = 'conservada' | 'reducida'
export interface Input { load:Load; reserve:Reserve; shock:boolean }
export const labels = ['Resistencia vascular pulmonar','Tensión de la pared del VD','Flujo pulmonar','Llenado del VI','Gasto cardíaco']
export const loads:Load[]=['basal','moderada','elevada']
export const reserves:Reserve[]=['conservada','reducida']
export function opposite(input:Input):Input {
 return {...input,reserve:input.reserve==='conservada'?'reducida':'conservada'}
}
// Curated examples, never a clinical classifier. Shock is explicitly selected.
export function describe({load,reserve,shock}:Input){
 const burden=load!=='basal', high=load==='elevada', low=reserve==='reducida'
 const crisis=high&&shock
 const impaired=crisis||(burden&&low)
 const intermediate=high&&!impaired
 const response:'shock'|'failure'|'adapted'|'reserve'|'baseline'=crisis?'shock':impaired?'failure':burden?'adapted':low?'reserve':'baseline'
 const values=[
  !burden?'Basal':high?'Más alta':'Aumentada',
  !burden?'Basal':impaired?'Más alta':'Aumentada',
  ...Array(3).fill(crisis?'Muy reducido':impaired?'Reducido':'Conservado')
 ] as string[]
 // M06, M11–M13. Selected responses, not diagnostic criteria.
 const rate=!burden?'basal':crisis||high?'rápida':'acelerada'
 const pressure=crisis?'baja':'mantenida'
 return {rate,pressure,response,values,burden,impaired,crisis,intermediate}
}
