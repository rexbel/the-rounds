/** A compact or phone-origin renderer never enables expensive desktop effects.
 * Keep the visual preset separate from the user's manual quality preference. */
export function usesMobileBudget(compact,phoneAtBoot){return !!(compact||phoneAtBoot)}
export function desktopEffects(mode,compactBudget,desktopAutoHigh=true){
 return !compactBudget&&(mode==='high'||mode==='auto'&&desktopAutoHigh);
}
export function mobileAdaptiveMode(mode,compactBudget){return compactBudget&&(mode==='auto'||mode==='high')}
export function mobileHighPressure(mode,compactBudget,elapsed){return mode==='high'&&compactBudget&&Number.isFinite(elapsed)&&elapsed>.22}
export function worldQualityLabel(mode,compactBudget,desktopHigh){
 if(compactBudget){if(mode==='auto')return 'Quality: auto (low)';if(mode==='high')return 'Quality: high (mobile adaptive)';return 'Quality: low (manual)'}
 return mode==='auto'?('Quality: auto ('+(desktopHigh?'high':'low')+')'):'Quality: '+mode+' (manual)';
}
