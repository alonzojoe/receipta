import { useForm } from '@tanstack/react-form'
import { useState } from 'react'

import { number_following_date } from '@/entities/receipt'

import { read_draft, write_draft } from './draft_storage'
import { make_default_values, type ReceiptFormValues } from './receipt_form_values'
import { clamp_step, type StepNumber } from './step_rules'

export type InitialReceipt = {
  values: ReceiptFormValues
  step: StepNumber
  /** A draft was stored but could not be read, so a fresh one was started. */
  unreadable: boolean
}

/**
 * Where the form starts: the saved draft with its step clamped back to the first step
 * whose predecessors do not all validate, or a fresh receipt. Read once, as the form's
 * initial values, so there is no frame of defaults and no spurious change event.
 */
export function load_initial_receipt(now: Date): InitialReceipt {
  const saved = read_draft()
  if (saved.status === 'ok') {
    const { step } = saved.draft
    let { values } = saved.draft
    // A draft saved before the number followed the date can disagree with it. The fix is
    // written back at once: the autosave writes nothing on mount, and without this every
    // reload would give the receipt a new number until something else was edited.
    const receipt_no = number_following_date(values.receipt_no, values.receipt_date, now)
    if (receipt_no !== values.receipt_no) {
      values = { ...values, receipt_no }
      write_draft({ ...saved.draft, values })
    }
    return { values, step: clamp_step(step, values, now), unreadable: false }
  }
  return {
    values: make_default_values(now),
    step: 1,
    unreadable: saved.status === 'unreadable',
  }
}

function useReceiptFormInstance(values: ReceiptFormValues) {
  return useForm({ defaultValues: values })
}

/** The one form instance for the whole receipt. Steps receive it; none owns state. */
export type ReceiptFormApi = ReturnType<typeof useReceiptFormInstance>

/** One TanStack Form for the whole receipt, seeded from the saved draft if there is one. */
export function useReceiptForm() {
  const [initial] = useState(() => load_initial_receipt(new Date()))
  const form = useReceiptFormInstance(initial.values)
  return { form, initial }
}
