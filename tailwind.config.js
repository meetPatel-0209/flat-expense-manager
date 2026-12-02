const c=n=>`var(--${n})`;
export default { content:['./index.html','./src/**/*.{ts,tsx}'],
 theme:{extend:{colors:{bg:c('bg'),card:c('card'),ink:c('ink'),mute:c('mute'),line:c('line'),acc:c('acc'),onacc:c('onacc'),warn:c('warn'),bad:c('bad'),hero:c('hero'),heroink:c('heroink')}}}};
