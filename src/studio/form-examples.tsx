import { useId, useRef, useState } from 'react'
import { Eye, EyeOff, Minus, Plus } from 'lucide-react'
import { GlassLayer } from '../glass/glass-layer'
import { Alert, FormField, GlassButton, GlassInput } from '..'
import { passwordIndicators, stepQuantity, formatPhoneDigits } from '../dom/form-values.mjs'
import { showToast } from '../dom/feedback.js'
import { useCopy } from './strings'
import { Sample } from './sample'

function Validation() {
  const copy = useCopy()
  const prefix = useId()
  const summary = useRef<HTMLDivElement>(null)
  const [errors, setErrors] = useState<Record<string,string>>({})
  const [saved, setSaved] = useState('')
  const [dirty, setDirty] = useState(false)
  const fields = [
    ['name','text',copy('显示名称','Display name')],
    ['email','email',copy('电子邮箱','Email')],
    ['website','url',copy('网站','Website')],
  ] as const
  return <Sample id="validation" title={copy('表单与校验','Form validation')} wide>
    <form className="studio-stack" noValidate onReset={() => {
      setDirty(false); setErrors({}); setSaved('')
    }} onSubmit={event => {
      event.preventDefault()
      const form = event.currentTarget
      const problems: Record<string,string> = {}
      for (const [name,,label] of fields) {
        const field = form.elements.namedItem(name) as HTMLInputElement
        if (field.required && !field.value.trim()) problems[name] = copy('请填写' + label, label + ' is required')
        else if (!field.validity.valid) problems[name] = copy('请检查' + label + '的格式', 'Check the format of ' + label)
      }
      setErrors(problems)
      if (Object.keys(problems).length) {
        requestAnimationFrame(() => summary.current?.focus())
        return
      }
      const data = new FormData(form)
      setDirty(false)
      setSaved(String(data.get('name')) + ' · ' + String(data.get('email')))
      showToast({message: copy('已在本页保存','Saved on this page'), closeLabel: copy('关闭','Close')})
    }}>
      {!!Object.keys(errors).length && <Alert tone="danger" tabIndex={-1} ref={summary} title={copy('请修正以下输入项', 'Fix the following fields')}>
        <div className="studio-errors">
          {Object.entries(errors).map(([name,message]) => <button key={name} type="button" id={prefix+name+'-error'}
            onClick={() => document.getElementById(prefix+name)?.focus()}>{message}</button>)}
        </div>
      </Alert>}
      <fieldset className="studio-contact">
        <legend>{copy('联系信息','Contact details')}</legend>
        {fields.map(([name,type,label]) => <FormField key={name} label={label} htmlFor={prefix+name} required={name!=='website'}
          hint={name==='website' ? copy('可选', 'Optional') : undefined} error={errors[name]}>
          <GlassInput type={type} name={name} id={prefix+name} required={name!=='website'} maxLength={name==='name'?80:undefined}
            aria-invalid={!!errors[name]} aria-describedby={errors[name]?prefix+name+'-error':undefined}
            clearLabel={copy('清除','Clear')+' '+label} onValueChange={() => {
              setDirty(true)
              setErrors(old => {const next={...old}; delete next[name]; return next})
            }}/>
        </FormField>)}
      </fieldset>
      <div className="studio-row">
        <GlassButton type="submit">{copy('保存到本页','Save locally')}</GlassButton>
        <GlassButton type="reset">{copy('重置','Reset')}</GlassButton>
        <output className="studio-output">{dirty ? copy('有未保存的更改','Unsaved changes') : saved}</output>
      </div>
    </form>
  </Sample>
}

export function FormExamples() {
  const copy = useCopy()
  const id = useId()
  const [quantity, setQuantity] = useState('2')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [shown, setShown] = useState(false)
  const [code, setCode] = useState('')
  const [phone, setPhone] = useState('')
  const mismatch = !!confirmation && confirmation !== password
  const indicators = passwordIndicators(password)
  const adjust = (direction:number) => setQuantity(String(stepQuantity(quantity, direction, {max:10, step:.5})))
  const control = {min:0,max:10,step:.5}
  return <>
    <Sample id="quantity" title={copy('数量与步进','Quantity and step size')}>
      <div className="studio-stepper">
        <GlassButton disabled={Number(quantity)<=0} onClick={() => adjust(-1)} aria-label={copy('减少','Decrease')}><Minus size={16}/></GlassButton>
        <GlassInput type="number" clearable={false} aria-label={copy('数量','Quantity')} value={quantity} {...control}
          onValueChange={setQuantity} onBlur={() => adjust(0)} />
        <GlassButton disabled={Number(quantity)>=10} onClick={() => adjust(1)} aria-label={copy('增加','Increase')}><Plus size={16}/></GlassButton>
      </div>
      <p className="studio-note">{copy('范围 0 至 10，每次调整 0.5。','From 0 to 10 in steps of 0.5.')}</p>
    </Sample>
    <Sample id="frequency" title={copy('单选组','Radio group')}>
      <fieldset className="studio-row"><legend>{copy('发送频率','Delivery frequency')}</legend>
        {[[copy('每周','Weekly'),'weekly'],[copy('每月','Monthly'),'monthly']].map(([text,value]) =>
          <label key={value} className="studio-radio" data-glass-host="">
            <GlassLayer swell={false} />
            <input type="radio" name={id+'frequency'} value={value} defaultChecked={value==='weekly'} />{text}
          </label>)}
      </fieldset>
    </Sample>
    <Sample id="password" title={copy('密码与确认','Password and confirmation')}>
      <div className="studio-stack">
        <div className="studio-password">
          <GlassInput type={shown?'text':'password'} clearable={false} autoComplete="new-password" minLength={12}
            aria-label={copy('新密码','New password')} placeholder={copy('新密码','New password')} value={password} onValueChange={setPassword} />
          <GlassButton aria-pressed={shown} aria-label={shown?copy('隐藏密码','Hide password'):copy('显示密码','Show password')}
            onClick={()=>setShown(!shown)}>{shown?<EyeOff size={16}/>:<Eye size={16}/>}</GlassButton>
        </div>
        <GlassInput type={shown?'text':'password'} clearable={false} autoComplete="new-password" aria-invalid={mismatch}
          aria-label={copy('确认密码','Confirm password')} placeholder={copy('确认密码','Confirm password')} value={confirmation} onValueChange={setConfirmation} />
        <output className="studio-output">{Object.values(indicators).filter(Boolean).length}/4 · {copy('至少 12 位、大小写字母、数字和符号','12+ characters, mixed case, number and symbol')}</output>
        {mismatch && <Alert tone="danger" title={copy('两次输入的密码不一致','Passwords do not match')} />}
      </div>
    </Sample>
    <Sample id="structured" title={copy('验证码与格式化输入','Codes and structured input')}>
      <div className="studio-stack">
        <FormField label={copy('六位验证码','Six-digit code')} htmlFor={id+'code'} hint={`${code.length} / 6`}>
          <GlassInput id={id+'code'} inputMode="numeric" autoComplete="one-time-code" value={code} clearLabel={copy('清除验证码','Clear code')}
            onValueChange={text=>setCode(text.replace(/[^0-9]/g,'').slice(0,6))} />
        </FormField>
        <label htmlFor={id+'phone'}>{copy('十位电话号码','Ten-digit phone number')}</label>
        <GlassInput id={id+'phone'} type="tel" value={formatPhoneDigits(phone).formatted} placeholder="(123) 456-7890"
          clearLabel={copy('清除号码','Clear phone')} onValueChange={text=>setPhone(formatPhoneDigits(text).raw)} />
        <output className="studio-output">{phone}</output>
      </div>
    </Sample>
    <Validation />
  </>
}
