import { useId, useRef, useState } from 'react'
import { Alert, FormField, GlassButton, GlassInput, NumberStepper, OtpInput, PasswordInput, RadioGroup, RadioItem } from '..'
import { formatPhoneDigits } from '../dom/form-values.mjs'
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
  const [quantity, setQuantity] = useState(2)
  const [frequency, setFrequency] = useState('weekly')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [shown, setShown] = useState(false)
  const [code, setCode] = useState('')
  const [phone, setPhone] = useState('')
  const mismatch = !!confirmation && confirmation !== password
  return <>
    <Sample id="quantity" title={copy('数量与步进','Quantity and step size')}>
      <NumberStepper
        value={quantity}
        onChange={setQuantity}
        min={0}
        max={10}
        step={0.5}
        label={copy('数量', 'Quantity')}
        decreaseLabel={copy('减少', 'Decrease')}
        increaseLabel={copy('增加', 'Increase')}
      />
      <p className="studio-note">{copy('范围 0 至 10，每次调整 0.5。','From 0 to 10 in steps of 0.5.')}</p>
    </Sample>
    <Sample id="frequency" title={copy('单选组','Radio group')}>
      <RadioGroup label={copy('发送频率','Delivery frequency')} name={id+'frequency'} value={frequency} onChange={setFrequency}>
        <RadioItem value="weekly" label={copy('每周','Weekly')} />
        <RadioItem value="monthly" label={copy('每月','Monthly')} />
      </RadioGroup>
    </Sample>
    <Sample id="password" title={copy('密码与确认','Password and confirmation')}>
      <div className="studio-stack">
        <PasswordInput
          autoComplete="new-password"
          minLength={12}
          aria-label={copy('新密码','New password')}
          placeholder={copy('新密码','New password')}
          value={password}
          onValueChange={setPassword}
          revealed={shown}
          onRevealedChange={setShown}
          showLabel={copy('显示密码','Show password')}
          hideLabel={copy('隐藏密码','Hide password')}
          showStrength
          strengthHint={copy('至少 12 位、大小写字母、数字和符号','12+ characters, mixed case, number and symbol')}
        />
        <GlassInput type={shown?'text':'password'} clearable={false} autoComplete="new-password" aria-invalid={mismatch}
          aria-label={copy('确认密码','Confirm password')} placeholder={copy('确认密码','Confirm password')} value={confirmation} onValueChange={setConfirmation} />
        {mismatch && <Alert tone="danger" title={copy('两次输入的密码不一致','Passwords do not match')} />}
      </div>
    </Sample>
    <Sample id="structured" title={copy('验证码与格式化输入','Codes and structured input')}>
      <div className="studio-stack">
        <FormField label={copy('六位验证码','Six-digit code')} htmlFor={id+'code'} hint={`${code.length} / 6`}>
          <OtpInput
            id={id+'code'}
            length={6}
            value={code}
            onChange={setCode}
            label={copy('六位验证码','Six-digit code')}
            slotLabel={(n, total) => copy(`第 ${n} 位验证码（共 ${total} 位）`, `Digit ${n} of ${total}`)}
          />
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
